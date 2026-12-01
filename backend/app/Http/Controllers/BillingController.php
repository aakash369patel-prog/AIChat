<?php

namespace App\Http\Controllers;

use App\Services\BillingService;
use App\Services\SubscriptionPlanService;
use App\Services\UserSubscriptionSummaryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BillingController extends Controller
{
    public function __construct(
        private BillingService $billingService,
        private SubscriptionPlanService $subscriptionPlans,
        private UserSubscriptionSummaryService $subscriptionSummary,
    ) {}

    public function plans(): JsonResponse
    {
        $markup = (int) config('billing.markup_percent', 20);
        $currency = config('billing.currency', 'INR');

        $plans = $this->subscriptionPlans->activeOrdered()->map(function ($plan) use ($markup) {
            $public = $plan->toPlanArray();
            unset($public['is_active'], $public['sort_order']);

            return $this->subscriptionPlans->withPricing($public, $markup);
        })->values();

        return response()->json([
            'currency' => $currency,
            'markup_percent' => $markup,
            'plans' => $plans,
        ]);
    }

    public function subscribe(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'plan_id' => ['required', 'string'],
        ]);

        if (! in_array($validated['plan_id'], $this->subscriptionPlans->activeIds(), true)) {
            return response()->json(['message' => 'Invalid plan selected.'], 422);
        }

        $user = $request->user();
        $paidAt = now();

        $user->forceFill([
            'is_subscribed' => true,
            'subscribed_plan' => $validated['plan_id'],
            'subscribed_at' => $paidAt,
        ])->save();

        $this->billingService->recordSubscriptionInvoice($user, $validated['plan_id'], $paidAt);

        $user = $user->fresh();

        return response()->json([
            'message' => 'Subscription activated. You can continue chatting.',
            'user' => $user,
            'subscription' => $this->subscriptionSummary->forUser($user),
        ]);
    }

    public function cancel(Request $request): JsonResponse
    {
        $user = $request->user();

        if (! $user->is_subscribed) {
            return response()->json(['message' => 'You do not have an active subscription.'], 422);
        }

        $user->forceFill([
            'is_subscribed' => false,
            'subscribed_plan' => null,
            'subscribed_at' => null,
        ])->save();

        $user = $user->fresh();

        return response()->json([
            'message' => 'Subscription cancelled. You are on the free trial limits again.',
            'user' => $user,
            'subscription' => $this->subscriptionSummary->forUser($user),
        ]);
    }
}