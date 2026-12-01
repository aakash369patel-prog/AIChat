<?php

namespace App\Services;

use App\Models\Message;
use App\Models\User;
use Illuminate\Support\Carbon;

class UsageService
{
    public function __construct(private SubscriptionPlanService $subscriptionPlans) {}

    public function promptCount(User $user): int
    {
        $query = Message::query()
            ->where('role', 'user')
            ->whereHas('conversation', fn ($q) => $q->where('user_id', $user->id));

        $periodStart = $this->promptCountPeriodStart($user);
        if ($periodStart !== null) {
            $query->where('messages.created_at', '>=', $periodStart);
        }

        return $query->count();
    }

    /**
     * Subscribed plans with a finite chat limit use a rolling monthly window from subscribed_at.
     * Free tier uses lifetime counts (no period start).
     */
    public function promptCountPeriodStart(User $user): ?Carbon
    {
        if (! $user->is_subscribed || $user->subscribed_at === null) {
            return null;
        }

        $plan = $this->planForUser($user);
        if ($plan === null) {
            return null;
        }

        $limit = $plan['chat_prompt_limit'] ?? null;
        if ($limit === null) {
            return null;
        }

        $anchor = $user->subscribed_at->copy()->startOfSecond();
        $now = now();

        while ($anchor->copy()->addMonth()->lte($now)) {
            $anchor->addMonth();
        }

        return $anchor;
    }

    public function promptCountPeriodEnd(User $user): ?Carbon
    {
        $start = $this->promptCountPeriodStart($user);

        return $start?->copy()->addMonth();
    }

    /**
     * End of the current monthly subscription window (all paid plans).
     */
    public function subscriptionPeriodEnd(User $user): ?Carbon
    {
        if (! $user->is_subscribed || $user->subscribed_at === null) {
            return null;
        }

        $anchor = $user->subscribed_at->copy()->startOfSecond();
        $now = now();

        while ($anchor->copy()->addMonth()->lte($now)) {
            $anchor->addMonth();
        }

        return $anchor->copy()->addMonth();
    }

    public function freeLimit(): int
    {
        return config('billing.free_prompt_limit', 3);
    }

    /**
     * @return array<string, mixed>|null
     */
    public function planForUser(User $user): ?array
    {
        if (! $user->is_subscribed || ! $user->subscribed_plan) {
            return null;
        }

        return $this->subscriptionPlans->planArrayById($user->subscribed_plan);
    }

    public function chatPromptLimit(User $user): ?int
    {
        if (! $user->is_subscribed) {
            return $this->freeLimit();
        }

        $plan = $this->planForUser($user);
        if ($plan === null) {
            return $this->freeLimit();
        }

        $limit = $plan['chat_prompt_limit'] ?? null;

        return $limit !== null ? (int) $limit : null;
    }

    public function canUseImage(User $user): bool
    {
        if (! $user->is_subscribed) {
            return false;
        }

        $plan = $this->planForUser($user);
        if ($plan === null) {
            return false;
        }

        return (bool) ($plan['allows_image'] ?? false);
    }

    public function hasValidSubscriptionPlan(User $user): bool
    {
        if (! $user->is_subscribed) {
            return false;
        }

        return $this->planForUser($user) !== null;
    }

    public function canSendPrompt(User $user): bool
    {
        $limit = $this->chatPromptLimit($user);

        if ($limit === null) {
            return true;
        }

        return $this->promptCount($user) < $limit;
    }

    public function remaining(User $user): int
    {
        $limit = $this->chatPromptLimit($user);

        if ($limit === null) {
            return -1;
        }

        return max(0, $limit - $this->promptCount($user));
    }

    /**
     * @return array<string, mixed>
     */
    public function summary(User $user): array
    {
        $used = $this->promptCount($user);
        $limit = $this->chatPromptLimit($user);
        $plan = $this->planForUser($user);

        $periodStart = $this->promptCountPeriodStart($user);
        $periodEnd = $this->promptCountPeriodEnd($user);

        return [
            'is_subscribed' => (bool) $user->is_subscribed,
            'subscribed_plan' => $user->subscribed_plan,
            'plan_name' => $plan['name'] ?? null,
            'prompts_used' => $used,
            'prompts_limit' => $limit,
            'prompts_remaining' => $this->remaining($user),
            'prompts_count_scope' => $periodStart ? 'billing_period' : 'lifetime',
            'prompts_period_start' => $periodStart?->toIso8601String(),
            'prompts_period_end' => $periodEnd?->toIso8601String(),
            'allows_image' => $this->canUseImage($user),
            'is_unlimited' => $this->hasValidSubscriptionPlan($user) && $limit === null,
            'credit_limit_reached' => ! $this->canSendPrompt($user),
        ];
    }
}