<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Jobs\ProvisionSiteJob;
use App\Models\Order;
use App\Models\Subscription;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class WebhookController extends Controller
{
    public function xendit(Request $request)
    {
        // Verifikasi webhook token
        $webhookToken = $request->header('x-callback-token');
        if ($webhookToken !== config('services.xendit.webhook_token')) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        $status     = $request->input('status');
        $externalId = $request->input('external_id');

        // Ambil order ID dari external_id
        $orderId = str_replace('hoster-i-', '', $externalId);
        $order   = Order::find($orderId);

        if (!$order) {
            return response()->json(['message' => 'Order not found'], 404);
        }

        if ($status === 'PAID' && $order->status !== 'paid') {
            $order->update([
                'status'  => 'paid',
                'paid_at' => Carbon::now(),
            ]);

            // Buat subscription
            $subscription = Subscription::create([
                'user_id'    => $order->user_id,
                'plan_id'    => $order->plan_id,
                'status'     => 'active',
                'started_at' => Carbon::now(),
                'expired_at' => Carbon::now()->addMonth(),
            ]);

            $order->update(['subscription_id' => $subscription->id]);

            // Dispatch job provisioning
            ProvisionSiteJob::dispatch($subscription);
        }

        if ($status === 'EXPIRED') {
            $order->update(['status' => 'expired']);
        }

        return response()->json(['message' => 'OK']);
    }
}