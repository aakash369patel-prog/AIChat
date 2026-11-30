<?php

namespace App\Http\Controllers;

use App\Models\SubscriptionInvoice;
use App\Services\SubscriptionInvoicePdfService;
use App\Services\UserSubscriptionSummaryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class UserSubscriptionController extends Controller
{
    public function __construct(
        private UserSubscriptionSummaryService $subscriptionSummary,
        private SubscriptionInvoicePdfService $invoicePdfService,
    ) {}

    public function show(Request $request): JsonResponse
    {
        return response()->json([
            'subscription' => $this->subscriptionSummary->forUser($request->user(), recentInvoiceLimit: null),
        ]);
    }

    public function downloadInvoicePdf(Request $request, SubscriptionInvoice $subscriptionInvoice): Response
    {
        $user = $request->user();

        if ($subscriptionInvoice->user_id !== $user->id) {
            abort(403);
        }

        return $this->invoicePdfService->streamInvoicePdf($subscriptionInvoice);
    }

    public function downloadLatestInvoicePdf(Request $request): Response
    {
        return $this->invoicePdfService->streamSyntheticUserPdf($request->user());
    }
}