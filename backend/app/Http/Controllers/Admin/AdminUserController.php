<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\BillingService;
use App\Services\SubscriptionPlanService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AdminUserController extends Controller
{
    public function __construct(
        private BillingService $billingService,
        private SubscriptionPlanService $subscriptionPlans,
    ) {}

    /**
     * @return list<string>
     */
    private function billingPlanIds(): array
    {
        return $this->subscriptionPlans->allIds();
    }

    /**
     * @param  array<string, mixed>  $validated
     * @param  array<string, mixed>  $resolved
     */
    private function subscriptionValidationError(array $validated, array $resolved): ?JsonResponse
    {
        $isSubscribed = array_key_exists('is_subscribed', $validated)
            ? (bool) $validated['is_subscribed']
            : (bool) $resolved['is_subscribed'];

        if (! $isSubscribed) {
            return null;
        }

        $planId = array_key_exists('subscribed_plan', $validated)
            ? $validated['subscribed_plan']
            : $resolved['subscribed_plan'];

        $planIds = $this->billingPlanIds();

        if ($planId === null || $planId === '' || ! in_array($planId, $planIds, true)) {
            return response()->json([
                'message' => 'Subscribed users must have a valid subscribed_plan from your subscription plans.',
            ], 422);
        }

        return null;
    }

    public function index(Request $request): JsonResponse
    {
        $search = $request->string('search')->trim()->toString();

        $query = User::query()->orderByDesc('created_at');

        if ($search !== '') {
            $query->where(function ($builder) use ($search) {
                $builder
                    ->where('name', 'like', '%'.$search.'%')
                    ->orWhere('email', 'like', '%'.$search.'%');
            });
        }

        $users = $query->paginate(20);

        return response()->json($users);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'is_admin' => ['sometimes', 'boolean'],
            'is_active' => ['sometimes', 'boolean'],
            'is_subscribed' => ['sometimes', 'boolean'],
            'subscribed_plan' => ['nullable', 'string', 'max:64', Rule::in($this->billingPlanIds())],
        ]);

        $subscriptionError = $this->subscriptionValidationError($validated, [
            'is_subscribed' => $validated['is_subscribed'] ?? false,
            'subscribed_plan' => $validated['subscribed_plan'] ?? null,
        ]);
        if ($subscriptionError) {
            return $subscriptionError;
        }

        $subscribed = $validated['is_subscribed'] ?? false;
        $subscribedAt = $subscribed ? now() : null;

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
            'is_admin' => $validated['is_admin'] ?? false,
            'is_active' => $validated['is_active'] ?? true,
            'is_subscribed' => $subscribed,
            'subscribed_plan' => $validated['subscribed_plan'] ?? null,
            'subscribed_at' => $subscribedAt,
        ]);

        if ($subscribed && ! empty($validated['subscribed_plan'])) {
            $this->billingService->recordSubscriptionInvoice($user, $validated['subscribed_plan'], $subscribedAt);
        }

        return response()->json(['user' => $user], 201);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'email' => ['sometimes', 'string', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'password' => ['sometimes', 'nullable', 'string', 'min:8'],
            'is_admin' => ['sometimes', 'boolean'],
            'is_active' => ['sometimes', 'boolean'],
            'is_subscribed' => ['sometimes', 'boolean'],
            'subscribed_plan' => ['nullable', 'string', 'max:64', Rule::in($this->billingPlanIds())],
        ]);

        $subscriptionError = $this->subscriptionValidationError($validated, [
            'is_subscribed' => $user->is_subscribed,
            'subscribed_plan' => $user->subscribed_plan,
        ]);
        if ($subscriptionError) {
            return $subscriptionError;
        }

        if (array_key_exists('is_admin', $validated) && ! $validated['is_admin'] && $user->id === $request->user()->id) {
            return response()->json(['message' => 'You cannot remove your own admin role.'], 422);
        }

        if (array_key_exists('is_active', $validated) && ! $validated['is_active'] && $user->id === $request->user()->id) {
            return response()->json(['message' => 'You cannot deactivate your own account.'], 422);
        }

        if (array_key_exists('name', $validated)) {
            $user->name = $validated['name'];
        }

        if (array_key_exists('email', $validated)) {
            $user->email = $validated['email'];
        }

        if (! empty($validated['password'] ?? null)) {
            $user->password = $validated['password'];
        }

        if (array_key_exists('is_admin', $validated)) {
            $user->is_admin = $validated['is_admin'];
        }

        if (array_key_exists('is_active', $validated)) {
            $wasActive = $user->is_active;
            $user->is_active = $validated['is_active'];
            if ($wasActive && ! $validated['is_active']) {
                $user->tokens()->delete();
            }
        }

        $wasSubscribed = $user->is_subscribed;
        $previousPlan = $user->subscribed_plan;

        if (array_key_exists('is_subscribed', $validated)) {
            $user->is_subscribed = $validated['is_subscribed'];
            if ($validated['is_subscribed']) {
                $user->subscribed_at = $user->subscribed_at ?? now();
            } else {
                $user->subscribed_plan = null;
                $user->subscribed_at = null;
            }
        }

        if (array_key_exists('subscribed_plan', $validated)) {
            $user->subscribed_plan = $validated['subscribed_plan'];
        }

        $user->save();

        $becameSubscribed = ! $wasSubscribed && $user->is_subscribed;
        $planChanged = $user->is_subscribed
            && $user->subscribed_plan
            && ($previousPlan !== $user->subscribed_plan || $becameSubscribed);

        if ($planChanged && $user->subscribed_plan) {
            $this->billingService->recordSubscriptionInvoice($user, $user->subscribed_plan);
        }

        return response()->json(['user' => $user->fresh()]);
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        if ($user->id === $request->user()->id) {
            return response()->json(['message' => 'You cannot delete your own account from the admin panel.'], 422);
        }

        $user->tokens()->delete();
        $user->delete();

        return response()->json(['message' => 'User deleted.']);
    }
}