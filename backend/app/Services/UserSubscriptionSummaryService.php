<?php

namespace App\Services;

use App\Models\SubscriptionInvoice;
use App\Models\User;

class UserSubscriptionSummaryService
{
    public function __construct(
        private BillingService $billingService,
        private UsageService $usageService,
    ) {}

    /**
     * @return array<string, mixed>
     */
    public function forUser(User $user, ?int $recentInvoiceLimit = 5): array
    {
        $invoicesCount = $user->subscription_invoices_count
            ?? SubscriptionInvoice::query()->where('user_id', $user->id)->count();

        $recentInvoicesQuery = SubscriptionInvoice::query()
            ->where('user_id', $user->id)
            ->orderByDesc('paid_at');

        if ($recentInvoiceLimit !== null) {
            $recentInvoicesQuery->limit($recentInvoiceLimit);
        }

        $recentInvoices = $recentInvoicesQuery->get();

        $plan = $user->subscribed_plan
            ? $this->billingService->planById($user->subscribed_plan)
            : null;

        $periodEnd = $this->usageService->subscriptionPeriodEnd($user);
        $latestInvoice = $recentInvoices->first();

        if ($latestInvoice === null && $user->is_subscribed && $user->subscribed_plan && $user->subscribed_at) {
            $latestInvoice = $this->syntheticInvoice($user);
        }

        return [
            'is_subscribed' => (bool) $user->is_subscribed,
            'subscribed_plan' => $user->subscribed_plan,
            'plan_name' => $plan['name'] ?? null,
            'billing_period' => $plan['billing_period'] ?? null,
            'subscribed_at' => $user->subscribed_at?->toIso8601String(),
            'expires_at' => $periodEnd?->toIso8601String(),
            'latest_invoice' => $latestInvoice
                ? $this->invoicePayload($latestInvoice, $user, $plan)
                : null,
            'invoices_count' => (int) $invoicesCount,
            'recent_invoices' => $recentInvoices
                ->map(fn ($inv) => $this->invoicePayload(
                    $inv,
                    $user,
                    $this->billingService->planById($inv->plan_id),
                ))
                ->values()
                ->all(),
        ];
    }

    /**
     * @param  array<string, mixed>|null  $plan
     * @return array<string, mixed>
     */
    public function invoicePayload(
        SubscriptionInvoice|array $invoice,
        ?User $user,
        ?array $plan,
        bool $detailed = false,
    ): array {
        $isModel = $invoice instanceof SubscriptionInvoice;

        $base = [
            'id' => $isModel ? $invoice->id : null,
            'invoice_number' => $isModel ? $invoice->invoice_number : $invoice['invoice_number'],
            'plan_id' => $isModel ? $invoice->plan_id : $invoice['plan_id'],
            'plan_name' => $plan['name'] ?? ($isModel ? $invoice->plan_id : $invoice['plan_id']),
            'amount_inr' => $isModel ? $invoice->amount_inr : $invoice['amount_inr'],
            'currency' => $isModel ? $invoice->currency : ($invoice['currency'] ?? 'INR'),
            'status' => $isModel ? $invoice->status : ($invoice['status'] ?? 'paid'),
            'paid_at' => $isModel
                ? $invoice->paid_at?->toIso8601String()
                : ($invoice['paid_at'] ?? null),
            'synthetic' => ! $isModel,
        ];

        if (! $detailed) {
            return $base;
        }

        return [
            ...$base,
            'customer' => $user ? [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
            ] : null,
            'line_items' => [
                [
                    'description' => ($plan['name'] ?? $base['plan_id']).' subscription',
                    'billing_period' => $plan['billing_period'] ?? 'month',
                    'amount_inr' => $base['amount_inr'],
                ],
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function syntheticInvoice(User $user): array
    {
        $amount = $this->billingService->planPriceInr($user->subscribed_plan) ?? 0;

        return [
            'invoice_number' => sprintf(
                'INV-%s-%06d',
                $user->subscribed_at?->format('Ymd') ?? now()->format('Ymd'),
                $user->id,
            ),
            'plan_id' => $user->subscribed_plan,
            'amount_inr' => $amount,
            'currency' => config('billing.currency', 'INR'),
            'status' => 'paid',
            'paid_at' => $user->subscribed_at?->toIso8601String(),
        ];
    }
}