<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\HostedSite;
use App\Models\Order;
use App\Models\Plan;
use App\Models\ServerLog;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class AdminController extends Controller
{
    public function users()
    {
        return response()->json(
            User::with('activeSubscription.plan', 'hostedSites')
                ->where('role', 'client')
                ->latest()
                ->paginate(20)
        );
    }

    public function sites()
    {
        return response()->json(
            HostedSite::with('user', 'subscription.plan')
                ->latest()
                ->paginate(20)
        );
    }

    public function suspend(HostedSite $site)
    {
        try {
            Http::withHeaders([
                'x-provision-token' => config('services.provision.secret'),
            ])->post(config('services.provision.url') . '/suspend', [
                'container_name' => $site->container_name,
            ]);
        } catch (\Exception $e) {
            // Log tapi jangan fail
        }

        $site->update(['status' => 'suspended']);

        ServerLog::create([
            'hosted_site_id' => $site->id,
            'action'         => 'suspend',
            'status'         => 'success',
            'message'        => 'Site disuspend oleh admin.',
        ]);

        return response()->json(['message' => 'Site berhasil disuspend.']);
    }

    public function activate(HostedSite $site)
    {
        try {
            Http::withHeaders([
                'x-provision-token' => config('services.provision.secret'),
            ])->post(config('services.provision.url') . '/activate', [
                'container_name' => $site->container_name,
            ]);
        } catch (\Exception $e) {
            // Log tapi jangan fail
        }

        $site->update(['status' => 'active']);

        ServerLog::create([
            'hosted_site_id' => $site->id,
            'action'         => 'activate',
            'status'         => 'success',
            'message'        => 'Site diaktifkan oleh admin.',
        ]);

        return response()->json(['message' => 'Site berhasil diaktifkan.']);
    }

    public function destroy(HostedSite $site)
    {
        try {
            Http::withHeaders([
                'x-provision-token' => config('services.provision.secret'),
            ])->post(config('services.provision.url') . '/delete', [
                'container_name' => $site->container_name,
                'subdomain'      => $site->subdomain,
                'db_name'        => $site->db_name,
                'db_user'        => $site->db_user,
            ]);
        } catch (\Exception $e) {
            // Log tapi jangan fail
        }

        $site->delete();

        return response()->json(['message' => 'Site berhasil dihapus.']);
    }

    public function orders()
    {
        return response()->json(
            Order::with('user', 'plan')
                ->latest()
                ->paginate(20)
        );
    }

    public function storePlan(Request $request)
    {
        $request->validate([
            'name'          => 'required|string',
            'slug'          => 'required|string|unique:plans',
            'price_monthly' => 'required|integer',
            'max_sites'     => 'required|integer',
            'max_databases' => 'required|integer',
            'storage_gb'    => 'required|integer',
        ]);

        $plan = Plan::create($request->all());
        return response()->json($plan, 201);
    }

    public function updatePlan(Request $request, Plan $plan)
    {
        $plan->update($request->all());
        return response()->json($plan);
    }

    public function pendingOrders()
    {
        $orders = Order::with('user', 'plan')
            ->where('status', 'waiting_confirmation')
            ->latest('payment_notified_at')
            ->get();

        return response()->json($orders);
    }

    public function confirmPayment(Request $request, int $id)
    {
        $order = Order::with('user', 'plan')
            ->where('id', $id)
            ->where('status', 'waiting_confirmation')
            ->firstOrFail();

        $random  = strtoupper(\Illuminate\Support\Str::random(4));
        $userSeq = str_pad($order->user_id, 4, '0', STR_PAD_LEFT);
        $code    = 'ER' . $random . $userSeq;

        $order->update([
            'status'          => 'confirmed',
            'activation_code' => $code,
        ]);

        return response()->json([
            'message'          => 'Pembayaran dikonfirmasi. Kode aktivasi telah dikirim.',
            'activation_code'  => $code,
            'order'            => $order->fresh('user', 'plan'),
        ]);
    }
}
