<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Jobs\ProvisionSiteJob;
use App\Models\HostedSite;
use App\Models\ServerLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class HostedSiteController extends Controller
{
    public function store(Request $request)
    {
        $user         = $request->user();
        $subscription = $user->activeSubscription;

        if (!$subscription || !$subscription->isActive()) {
            return response()->json(['message' => 'Kamu tidak memiliki paket aktif.'], 422);
        }

        $plan          = $subscription->plan;
        $activeSiteCount = HostedSite::where('user_id', $user->id)
            ->whereIn('status', ['active', 'building', 'pending'])
            ->count();

        if ($activeSiteCount >= $plan->max_sites) {
            return response()->json([
                'message' => 'Kamu sudah mencapai batas ' . $plan->max_sites . ' site untuk paket ' . $plan->name . '.',
            ], 422);
        }

        ProvisionSiteJob::dispatch($subscription);

        return response()->json(['message' => 'Website sedang disiapkan!'], 201);
    }

    public function index(Request $request)
    {
        $sites = HostedSite::where('user_id', $request->user()->id)
            ->with('subscription.plan')
            ->latest()
            ->get();

        return response()->json($sites);
    }

    public function show(HostedSite $site, Request $request)
    {
        if ($site->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return response()->json($site->load('subscription.plan', 'logs'));
    }

    public function destroy(HostedSite $site, Request $request)
    {
        if ($site->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        try {
            Http::timeout(30)->withHeaders([
                'x-provision-token' => config('services.provision.secret'),
            ])->post(config('services.provision.url') . '/delete', [
                'container_name' => $site->container_name,
                'subdomain'      => $site->subdomain,
                'db_name'        => $site->db_name,
                'db_user'        => $site->db_user,
            ]);
        } catch (\Exception $e) {
            // Log tapi jangan block delete dari DB
        }

        ServerLog::create([
            'hosted_site_id' => $site->id,
            'action'         => 'delete',
            'status'         => 'success',
            'message'        => 'Site dihapus oleh user.',
        ]);

        $site->delete();

        return response()->json(['message' => 'Site berhasil dihapus.']);
    }
}
