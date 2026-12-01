<?php

namespace App\Services;

use App\Models\SubscriptionPlan;
use Illuminate\Support\Collection;

class SubscriptionPlanService
{
    /**
     * @return Collection<int, SubscriptionPlan>
     */
    public function allOrdered(): Collection
    {
        if ($this->usesDatabase()) {
            return SubscriptionPlan::query()
                ->orderBy('sort_order')
                ->orderBy('name')
                ->get();
        }

        return $this->configAsModels();
    }

    /**
     * @return Collection<int, SubscriptionPlan>
     */
    public function activeOrdered(): Collection
    {
        if ($this->usesDatabase()) {
            return SubscriptionPlan::query()
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('name')
                ->get();
        }

        return $this->configAsModels()->filter(fn (SubscriptionPlan $p) => $p->is_active);
    }

    /**
     * @return list<string>
     */
    public function allIds(): array
    {
        return $this->allOrdered()->pluck('id')->all();
    }

    /**
     * @return list<string>
     */
    public function activeIds(): array
    {
        return $this->activeOrdered()->pluck('id')->all();
    }

    public function find(string $planId): ?SubscriptionPlan
    {
        if ($this->usesDatabase()) {
            return SubscriptionPlan::query()->find($planId);
        }

        return $this->configAsModels()->firstWhere('id', $planId);
    }

    /**
     * @return array<string, mixed>|null
     */
    public function planArrayById(string $planId): ?array
    {
        $plan = $this->find($planId);

        return $plan ? $plan->toPlanArray() : null;
    }

    public function priceInrWithMarkup(SubscriptionPlan|array $plan, ?int $markupPercent = null): int
    {
        $markup = $markupPercent ?? (int) config('billing.markup_percent', 20);
        $base = is_array($plan)
            ? (float) ($plan['base_price_inr'] ?? 0)
            : (float) $plan->base_price_inr;
        $markupAmount = round($base * ($markup / 100));

        return (int) round($base + $markupAmount);
    }

    /**
     * @return array<string, mixed>
     */
    public function withPricing(array $planArray, ?int $markupPercent = null): array
    {
        $markup = $markupPercent ?? (int) config('billing.markup_percent', 20);
        $base = (float) ($planArray['base_price_inr'] ?? 0);
        $markupAmount = round($base * ($markup / 100));
        $total = round($base + $markupAmount);

        return [
            ...$planArray,
            'markup_percent' => $markup,
            'markup_amount_inr' => (int) $markupAmount,
            'price_inr' => (int) $total,
        ];
    }

    private function usesDatabase(): bool
    {
        return SubscriptionPlan::query()->exists();
    }

    /**
     * @return Collection<int, SubscriptionPlan>
     */
    private function configAsModels(): Collection
    {
        return collect(config('billing.plans', []))->values()->map(function (array $row, int $index) {
            $plan = new SubscriptionPlan([
                'id' => $row['id'],
                'name' => $row['name'],
                'description' => $row['description'] ?? null,
                'base_price_inr' => (int) ($row['base_price_inr'] ?? 0),
                'billing_period' => $row['billing_period'] ?? 'month',
                'prompts_included' => $row['prompts_included'] ?? null,
                'chat_prompt_limit' => array_key_exists('chat_prompt_limit', $row) && $row['chat_prompt_limit'] !== null
                    ? (int) $row['chat_prompt_limit']
                    : null,
                'allows_image' => (bool) ($row['allows_image'] ?? false),
                'is_active' => true,
                'sort_order' => $index,
            ]);
            $plan->exists = false;

            return $plan;
        });
    }
}