<?php

use App\Http\Controllers\AccountController;
use App\Http\Controllers\Admin\AdminAccountController;
use App\Http\Controllers\Admin\AdminAiSettingsController;
use App\Http\Controllers\Admin\AdminUserActivityController;
use App\Http\Controllers\Admin\AdminUserController;
use App\Http\Controllers\Admin\AdminSubscriptionPlansController;
use App\Http\Controllers\Admin\AdminUserSubscriptionsController;
use App\Http\Controllers\AuthenticationController;
use App\Http\Controllers\BillingController;
use App\Http\Controllers\ConversationController;
use App\Http\Controllers\ImageGalleryController;
use App\Http\Controllers\MessageActionController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\PasswordResetController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\UsageController;
use App\Http\Controllers\UserSubscriptionController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthenticationController::class, 'register']);
Route::post('/login', [AuthenticationController::class, 'login']);
Route::post('/forgot-password', [PasswordResetController::class, 'forgot']);
Route::post('/reset-password', [PasswordResetController::class, 'reset']);

Route::get('/images/ideas', [ImageGalleryController::class, 'ideas']);

Route::middleware(['auth:sanctum', 'active'])->group(function () {
    Route::post('/logout', [AuthenticationController::class, 'logout']);
    Route::get('/me', [AuthenticationController::class, 'me']);
    Route::get('/account', [AccountController::class, 'show']);
    Route::patch('/account', [AccountController::class, 'update']);
    Route::get('/usage', [UsageController::class, 'show']);
    Route::get('/billing/plans', [BillingController::class, 'plans']);
    Route::post('/billing/subscribe', [BillingController::class, 'subscribe']);
    Route::post('/billing/cancel', [BillingController::class, 'cancel']);
    Route::get('/billing/subscription', [UserSubscriptionController::class, 'show']);
    Route::get('/billing/invoices/{subscriptionInvoice}/pdf', [UserSubscriptionController::class, 'downloadInvoicePdf']);
    Route::get('/billing/invoice/pdf', [UserSubscriptionController::class, 'downloadLatestInvoicePdf']);

    Route::get('/conversations', [ConversationController::class, 'index']);
    Route::post('/conversations', [ConversationController::class, 'store']);
    Route::get('/conversations/{conversation}', [ConversationController::class, 'show']);
    Route::patch('/conversations/{conversation}', [ConversationController::class, 'update']);
    Route::delete('/conversations/{conversation}', [ConversationController::class, 'destroy']);

    Route::get('/projects', [ProjectController::class, 'index']);
    Route::post('/projects', [ProjectController::class, 'store']);
    Route::patch('/projects/{project}', [ProjectController::class, 'update']);
    Route::delete('/projects/{project}', [ProjectController::class, 'destroy']);

    Route::post('/conversations/{conversation}/messages', [MessageController::class, 'store']);
    Route::patch('/conversations/{conversation}/messages/{message}', [MessageActionController::class, 'update']);

    Route::get('/images/mine', [ImageGalleryController::class, 'mine']);
    Route::post('/images/generate', [ImageGalleryController::class, 'generate']);

    Route::middleware('admin')->prefix('admin')->group(function () {
        Route::get('/account', [AdminAccountController::class, 'show']);
        Route::patch('/account', [AdminAccountController::class, 'update']);

        Route::get('/users', [AdminUserController::class, 'index']);
        Route::post('/users', [AdminUserController::class, 'store']);
        Route::patch('/users/{user}', [AdminUserController::class, 'update']);
        Route::delete('/users/{user}', [AdminUserController::class, 'destroy']);

        Route::get('/settings/ai', [AdminAiSettingsController::class, 'show']);
        Route::put('/settings/ai', [AdminAiSettingsController::class, 'update']);

        Route::get('/plans', [AdminSubscriptionPlansController::class, 'index']);
        Route::post('/plans', [AdminSubscriptionPlansController::class, 'store']);
        Route::patch('/plans/{subscription_plan}', [AdminSubscriptionPlansController::class, 'update']);
        Route::delete('/plans/{subscription_plan}', [AdminSubscriptionPlansController::class, 'destroy']);

        Route::get('/user-activity', [AdminUserActivityController::class, 'index']);

        Route::get('/subscriptions', [AdminUserSubscriptionsController::class, 'index']);
        Route::get('/subscriptions/invoices/{subscriptionInvoice}', [AdminUserSubscriptionsController::class, 'showInvoice']);
        Route::get('/subscriptions/invoices/{subscriptionInvoice}/pdf', [AdminUserSubscriptionsController::class, 'downloadInvoicePdf']);
        Route::get('/subscriptions/users/{user}/invoice/pdf', [AdminUserSubscriptionsController::class, 'downloadUserInvoicePdf']);
    });
});