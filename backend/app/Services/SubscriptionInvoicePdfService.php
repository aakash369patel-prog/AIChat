<?php

namespace App\Services;

use App\Models\SubscriptionInvoice;
use App\Models\User;
use App\Support\InvoiceBrandImageGenerator;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Response;
use Illuminate\Support\Carbon;

class SubscriptionInvoicePdfService
{
    public function __construct(private BillingService $billingService) {}

    public function streamInvoicePdf(SubscriptionInvoice $invoice): Response
    {
        $invoice->loadMissing('user');

        return $this->stream($this->viewDataFromModel($invoice), $invoice->invoice_number);
    }

    public function streamSyntheticUserPdf(User $user): Response
    {
        if (! $user->is_subscribed || ! $user->subscribed_plan || ! $user->subscribed_at) {
            abort(404, 'No subscription invoice available for this user.');
        }

        $synthetic = $this->syntheticInvoiceData($user);

        return $this->stream($synthetic, $synthetic['invoice_number']);
    }

    /**
     * @return array<string, mixed>
     */
    private function viewDataFromModel(SubscriptionInvoice $invoice): array
    {
        $user = $invoice->user;
        $plan = $this->billingService->planById($invoice->plan_id);
        $paidAt = $invoice->paid_at ?? $invoice->created_at;

        return $this->buildViewData(
            invoiceNumber: $invoice->invoice_number,
            plan: $plan,
            planId: $invoice->plan_id,
            amountInr: $invoice->amount_inr,
            currency: $invoice->currency,
            status: $invoice->status,
            paidAt: $paidAt,
            customerName: $user?->name ?? 'Customer',
            customerEmail: $user?->email ?? '',
            synthetic: false,
        );
    }

    /**
     * @return array<string, mixed>
     */
    private function syntheticInvoiceData(User $user): array
    {
        $plan = $this->billingService->planById($user->subscribed_plan);
        $amount = $this->billingService->planPriceInr($user->subscribed_plan) ?? 0;
        $invoiceNumber = sprintf(
            'INV-%s-%06d',
            $user->subscribed_at?->format('Ymd') ?? now()->format('Ymd'),
            $user->id,
        );

        return $this->buildViewData(
            invoiceNumber: $invoiceNumber,
            plan: $plan,
            planId: $user->subscribed_plan,
            amountInr: $amount,
            currency: config('billing.currency', 'INR'),
            status: 'paid',
            paidAt: $user->subscribed_at,
            customerName: $user->name,
            customerEmail: $user->email,
            synthetic: true,
        );
    }

    /**
     * @param  array<string, mixed>|null  $plan
     * @return array<string, mixed>
     */
    private function buildViewData(
        string $invoiceNumber,
        ?array $plan,
        string $planId,
        int $amountInr,
        string $currency,
        string $status,
        ?Carbon $paidAt,
        string $customerName,
        string $customerEmail,
        bool $synthetic,
    ): array {
        $planName = $plan['name'] ?? $planId;
        $billingPeriod = $plan['billing_period'] ?? 'month';
        $markupPercent = (int) config('billing.markup_percent', 20);
        $basePrice = (int) ($plan['base_price_inr'] ?? $amountInr);
        $platformFee = max(0, $amountInr - $basePrice);

        $issuedAt = $paidAt ?? now();
        $periodLabel = $billingPeriod === 'month' ? 'Monthly' : ucfirst($billingPeriod);

        $company = config('billing.invoice', []);
        $logoSrc = $this->resolveLogoDataUri();

        return [
            'invoice_number' => $invoiceNumber,
            'issued_at' => $issuedAt->timezone(config('app.timezone'))->format('d M Y'),
            'issued_at_iso' => $issuedAt->toIso8601String(),
            'paid_at' => $paidAt?->timezone(config('app.timezone'))->format('d M Y'),
            'status' => strtoupper($status),
            'status_paid' => strtolower($status) === 'paid',
            'synthetic' => $synthetic,
            'currency' => $currency,
            'customer' => [
                'name' => $customerName,
                'email' => $customerEmail,
            ],
            'company' => [
                'name' => $company['company_name'] ?? config('app.name'),
                'address_lines' => $company['address_lines'] ?? [],
                'gstin' => $company['gstin'] ?? null,
                'pan' => $company['pan'] ?? null,
                'email' => $company['support_email'] ?? config('mail.from.address'),
                'website' => $company['website'] ?? null,
            ],
            'line_items' => [
                [
                    'description' => $planName.' subscription',
                    'detail' => $plan['description'] ?? 'AI chat platform access',
                    'period' => $periodLabel.' billing cycle',
                    'qty' => 1,
                    'unit_price' => $this->formatInr($amountInr),
                    'amount' => $this->formatInr($amountInr),
                ],
            ],
            'summary' => [
                'subtotal' => $this->formatInr($amountInr),
                'base_plan' => $this->formatInr($basePrice),
                'platform_fee' => $this->formatInr($platformFee),
                'platform_fee_percent' => $markupPercent,
                'total' => $this->formatInr($amountInr),
                'total_raw' => $amountInr,
            ],
            'plan_name' => $planName,
            'plan_id' => $planId,
            'logo_src' => $logoSrc,
            'use_brand_lockup' => $logoSrc === null,
            'brand_lockup_src' => $logoSrc === null ? InvoiceBrandImageGenerator::dataUri() : null,
        ];
    }

    private function resolveLogoDataUri(): ?string
    {
        $configured = config('billing.invoice.logo_path');
        if ($configured === null || $configured === '') {
            return null;
        }

        $candidates = array_values(array_filter([
            $this->resolvePath($configured),
        ]));

        foreach ($candidates as $path) {
            if (! is_readable($path)) {
                continue;
            }

            $mime = match (strtolower(pathinfo($path, PATHINFO_EXTENSION))) {
                'svg' => 'image/svg+xml',
                'png' => 'image/png',
                'jpg', 'jpeg' => 'image/jpeg',
                'webp' => 'image/webp',
                default => mime_content_type($path) ?: 'application/octet-stream',
            };

            return 'data:'.$mime.';base64,'.base64_encode((string) file_get_contents($path));
        }

        return null;
    }

    private function resolvePath(string $path): string
    {
        if ($path !== '' && ($path[0] === '/' || preg_match('/^[A-Za-z]:[\\\\\\/]/', $path))) {
            return $path;
        }

        return base_path($path);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function stream(array $data, string $invoiceNumber): Response
    {
        $safeName = preg_replace('/[^A-Za-z0-9\-_]/', '-', $invoiceNumber) ?: 'invoice';
        $filename = 'invoice-'.$safeName.'.pdf';

        $pdf = Pdf::loadView('pdf.subscription-invoice', $data)
            ->setPaper('a4', 'portrait')
            ->setOption('isRemoteEnabled', true)
            ->setOption('defaultFont', 'DejaVu Sans')
            ->setOption('chroot', [base_path(), resource_path(), storage_path()]);

        return $pdf->stream($filename);
    }

    private function formatInr(int $amount): string
    {
        return '₹'.number_format($amount, 0, '.', ',');
    }
}