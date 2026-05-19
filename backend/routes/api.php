<?php

use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\HostedSiteController;
use App\Http\Controllers\API\OrderController;
use App\Http\Controllers\API\PlanController;
use App\Http\Controllers\API\AdminController;
use App\Http\Controllers\API\WebhookController;
use App\Http\Controllers\API\FileManagerController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::post('/register',        [AuthController::class, 'register']);
Route::post('/login',           [AuthController::class, 'login']);
Route::get('/plans',            [PlanController::class, 'index']);
Route::get('/plans/{plan}',     [PlanController::class, 'show']);
Route::post('/webhook/xendit',  [WebhookController::class, 'xendit']);

// Email & password (public)
Route::post('/email/verify',    [AuthController::class, 'verifyEmail']);
Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
Route::post('/reset-password',  [AuthController::class, 'resetPassword']);

// Authenticated routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout',          [AuthController::class, 'logout']);
    Route::get('/me',               [AuthController::class, 'me']);
    Route::put('/me',               [AuthController::class, 'updateProfile']);
    Route::put('/me/password',      [AuthController::class, 'updatePassword']);
    Route::post('/email/resend',    [AuthController::class, 'resendVerification']);

    Route::get('/orders',           [OrderController::class, 'index']);
    Route::post('/orders',          [OrderController::class, 'store']);
    Route::get('/orders/{order}',   [OrderController::class, 'show']);
    Route::get('/orders/{id}/invoice',      [OrderController::class, 'invoice']);
    Route::post('/orders/{id}/notify-payment', [OrderController::class, 'notifyPayment']);
    Route::post('/orders/activate',         [OrderController::class, 'activate']);

    Route::get('/sites',            [HostedSiteController::class, 'index']);
    Route::post('/sites',           [HostedSiteController::class, 'store']);
    Route::get('/sites/{site}',     [HostedSiteController::class, 'show']);
    Route::delete('/sites/{site}',  [HostedSiteController::class, 'destroy']);

    Route::prefix('files')->group(function () {
        Route::get('/{site}',           [FileManagerController::class, 'index']);
        Route::delete('/{site}',        [FileManagerController::class, 'destroy']);
        Route::post('/{site}/mkdir',    [FileManagerController::class, 'mkdir']);
        Route::post('/{site}/upload',   [FileManagerController::class, 'upload']);
        Route::post('/{site}/rename',   [FileManagerController::class, 'rename']);
        Route::get('/{site}/download',  [FileManagerController::class, 'download']);
        Route::post('/{site}/import-sql', [FileManagerController::class, 'importSql']);
    });

    // Admin only
    Route::middleware('can:admin')->prefix('admin')->group(function () {
        Route::get('/users',                  [AdminController::class, 'users']);
        Route::get('/sites',                  [AdminController::class, 'sites']);
        Route::post('/sites/{site}/suspend',  [AdminController::class, 'suspend']);
        Route::post('/sites/{site}/activate', [AdminController::class, 'activate']);
        Route::delete('/sites/{site}',        [AdminController::class, 'destroy']);
        Route::get('/orders',                 [AdminController::class, 'orders']);
        Route::get('/orders/pending',         [AdminController::class, 'pendingOrders']);
        Route::post('/orders/{id}/confirm',   [AdminController::class, 'confirmPayment']);
        Route::post('/plans',                 [AdminController::class, 'storePlan']);
        Route::put('/plans/{plan}',           [AdminController::class, 'updatePlan']);
    });
});
