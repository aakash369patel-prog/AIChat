<?php

namespace App\Services;

use App\Models\SubscriptionInvoice;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

class BillingService
{
    public function __construct(private SubscriptionPlanService $subscriptionPlans) {}

    public function planPriceInr(string $planId): ?int
    {
        $plan = $this->subscriptionPlans->planArrayById($planId);
        if ($plan === null) {
            return null;
        }

        return $this->subscriptionPlans->priceInrWithMarkup($plan);
    }

    /**
     * @return array<string, mixed>|null
     */
    public function planById(string $planId): ?array
    {
        return $this->subscriptionPlans->planArrayById($planId);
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