<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SubscriptionPlan;
use App\Models\User;
use App\Services\SubscriptionPlanService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AdminSubscriptionPlansController extends Controller
{
    public function __construct(private SubscriptionPlanService $plans) {}

    public function index(): JsonResponse
    {
        $markup = (int) config('billing.markup_percent', 20);

        $plans = $this->plans->allOrdered()->map(function (SubscriptionPlan $plan) use ($markup) {
            return $this->plans->withPricing($plan->toPlanArray(), $markup);
        })->values();

        return response()->json([
            'currency' => config('billing.currency', 'INR'),
            'markup_percent' => $markup,
            'plans' => $plans,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validatePlan($request, creating: true);

        if (SubscriptionPlan::query()->where('id', $validated['id'])->exists()) {
            return response()->json(['message' => 'A plan with this ID already exists.'], 422);
        }

        $plan = SubscriptionPlan::query()->create($validated);

        return response()->json([
            'message' => 'Subscription plan created.',
            'plan' => $this->plans->withPricing($plan->toPlanArray()),
        ], 201);
    }

    public function update(Request $request, SubscriptionPlan $subscription_plan): JsonResponse
    {
        $validated = $this->validatePlan($request, creating: false);

        $subscription_plan->fill($validated);
        $subscription_plan->save();

        return response()->json([
            'message' => 'Subscription plan updated.',
            'plan' => $this->plans->withPricing($subscription_plan->fresh()->toPlanArray()),
        ]);
    }

    public function destroy(SubscriptionPlan $subscription_plan): JsonResponse
    {
        $inUse = User::query()
            ->where('subscribed_plan', $subscription_plan->id)
            ->where('is_subscribed', true)
            ->exists();

        if ($inUse) {
            return response()->json([
                'message' => 'This plan has active subscribers. Deactivate it instead of deleting.',
            ], 422);
        }

        $subscription_plan->delete();

        return response()->json(['message' => 'Subscription plan deleted.']);
    }

    /**
     * @return array<string, mixed>
     */
    private function validatePlan(Request $request, bool $creating): array
    {
        $rules = [
            'name' => [$creating ? 'required' : 'sometimes', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:2000'],
            'base_price_inr' => [$creating ? 'required' : 'sometimes', 'integer', 'min:0', 'max:99999999'],
            'billing_period' => ['sometimes', 'string', 'max:32', Rule::in(['month', 'year'])],
            'prompts_included' => ['nullable', 'string', 'max:500'],
            'chat_prompt_limit' => ['nullable', 'integer', 'min:1', 'max:1000000'],
            'allows_image' => ['sometimes', 'boolean'],
            'is_active' => ['sometimes', 'boolean'],
            'sort_order' => ['sometimes', 'integer', 'min:0', 'max:9999'],
        ];

        if ($creating) {
            $rules['id'] = [
                'required',
                'string',
                'max:64',
                'regex:/^[a-z][a-z0-9_]*$/',
            ];
        }

        return $request->validate($rules);
    }
}