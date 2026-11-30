<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SubscriptionInvoice;
use App\Models\User;
use App\Services\BillingService;
use App\Services\SubscriptionInvoicePdfService;
use App\Services\UsageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class AdminUserSubscriptionsController extends Controller
{
    public function __construct(
        private UsageService $usageService,
        private BillingService $billingService,
        private SubscriptionInvoicePdfService $invoicePdfService,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $search = $request->string('search')->trim()->toString();
        $filter = $request->string('filter')->trim()->toString();

        $query = User::query()
            ->withCount('subscriptionInvoices')
            ->with(['subscriptionInvoices' => fn ($q) => $q->orderByDesc('paid_at')->limit(5)])
            ->orderByDesc('is_subscribed')
            ->orderByDesc('subscribed_at')
            ->orderByDesc('created_at');

        if ($search !== '') {
            $query->where(function ($builder) use ($search) {
                $builder
                    ->where('name', 'like', '%'.$search.'%')
                    ->orWhere('email', 'like', '%'.$search.'%');
            });
        }

        if ($filter === 'subscribed') {
            $query->where('is_subscribed', true);
        } elseif ($filter === 'free') {
            $query->where('is_subscribed', false);
        }

        $users = $query->paginate(20)->through(function (User $user) {
            $plan = $user->subscribed_plan
                ? $this->billingService->planById($user->subscribed_plan)
                : null;

            $periodEnd = $this->usageService->subscriptionPeriodEnd($user);
            $latestInvoice = $user->subscriptionInvoices->first();

            if ($latestInvoice === null && $user->is_subscribed && $user->subscribed_plan && $user->subscribed_at) {
                $latestInvoice = $this->syntheticInvoice($user);
            }

            return [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'is_subscribed' => (bool) $user->is_subscribed,
                'subscribed_plan' => $user->subscribed_plan,
                'plan_name' => $plan['name'] ?? null,
                'billing_period' => $plan['billing_period'] ?? null,
                'subscribed_at' => $user->subscribed_at?->toIso8601String(),
                'expires_at' => $periodEnd?->toIso8601String(),
                'latest_invoice' => $latestInvoice ? $this->invoicePayload($latestInvoice, $user, $plan) : null,
                'invoices_count' => (int) ($user->subscription_invoices_count ?? 0),
                'recent_invoices' => $user->subscriptionInvoices
                    ->map(fn ($inv) => $this->invoicePayload($inv, $user, $this->billingService->planById($inv->plan_id)))
                    ->values(),
            ];
        });

        return response()->json($users);
    }

    public function showInvoice(SubscriptionInvoice $subscriptionInvoice): JsonResponse
    {
        $subscriptionInvoice->load('user:id,name,email');
        $user = $subscriptionInvoice->user;
        $plan = $this->billingService->planById($subscriptionInvoice->plan_id);

        return response()->json([
            'invoice' => $this->invoicePayload($subscriptionInvoice, $user, $plan, detailed: true),
        ]);
    }

    public function downloadInvoicePdf(SubscriptionInvoice $subscriptionInvoice): Response
    {
        return $this->invoicePdfService->streamInvoicePdf($subscriptionInvoice);
    }

    public function downloadUserInvoicePdf(User $user): Response
    {
        return $this->invoicePdfService->streamSyntheticUserPdf($user);
    }

    /**
     * @param  array<string, mixed>|null  $plan
     * @return array<string, mixed>
     */
    private function invoicePayload(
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