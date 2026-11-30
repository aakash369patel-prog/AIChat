<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SubscriptionInvoice;
use App\Models\User;
use App\Services\BillingService;
use App\Services\SubscriptionInvoicePdfService;
use App\Services\UserSubscriptionSummaryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class AdminUserSubscriptionsController extends Controller
{
    public function __construct(
        private BillingService $billingService,
        private SubscriptionInvoicePdfService $invoicePdfService,
        private UserSubscriptionSummaryService $subscriptionSummary,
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
            $summary = $this->subscriptionSummary->forUser($user);

            return [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                ...$summary,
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
            'invoice' => $this->subscriptionSummary->invoicePayload($subscriptionInvoice, $user, $plan, detailed: true),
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
}