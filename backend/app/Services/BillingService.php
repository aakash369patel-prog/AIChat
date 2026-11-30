<?php

namespace App\Services;

use App\Models\SubscriptionInvoice;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

class BillingService
{
    public function planPriceInr(string $planId): ?int
    {
        $plan = collect(config('billing.plans', []))->firstWhere('id', $planId);
        if (! is_array($plan)) {
            return null;
        }

        $markup = (int) config('billing.markup_percent', 20);
        $base = (float) ($plan['base_price_inr'] ?? 0);
        $markupAmount = round($base * ($markup / 100));

        return (int) round($base + $markupAmount);
    }

    /**
     * @return array<string, mixed>|null
     */
    public function planById(string $planId): ?array
    {
        $plan = collect(config('billing.plans', []))->firstWhere('id', $planId);

        return is_array($plan) ? $plan : null;
    }

    public function recordSubscriptionInvoice(User $user, string $planId, ?Carbon $paidAt = null): ?SubscriptionInvoice
    {
        $amount = $this->planPriceInr($planId);
        if ($amount === null) {
            return null;
        }

        $paidAt = $paidAt ?? now();

        return SubscriptionInvoice::create([
            'user_id' => $user->id,
            'invoice_number' => $this->generateInvoiceNumber($user),
            'plan_id' => $planId,
            'amount_inr' => $amount,
            'currency' => config('billing.currency', 'INR'),
            'status' => 'paid',
            'paid_at' => $paidAt,
        ]);
    }

    private function generateInvoiceNumber(User $user): string
    {
        do {
            $number = sprintf(
                'INV-%s-%06d-%s',
                now()->format('Ymd'),
                $user->id,
                strtoupper(Str::random(4)),
            );
        } while (SubscriptionInvoice::query()->where('invoice_number', $number)->exists());

        return $number;
    }
}