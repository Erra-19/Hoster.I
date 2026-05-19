<?php

namespace App\Console\Commands;

use App\Models\HostedSite;
use App\Models\ServerLog;
use App\Models\Subscription;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;

class SuspendExpiredSites extends Command
{
    protected $signature   = 'sites:suspend-expired';
    protected $description = 'Suspend sites with expired subscriptions';

    public function handle(): void
    {
        $expired = Subscription::where('status', 'active')
            ->where('expired_at', '<', now())
            ->with('hostedSite')
            ->get();

        foreach ($expired as $subscription) {
            $subscription->update(['status' => 'expired']);

            $site = $subscription->hostedSite;
            if (!$site || $site->status === 'suspended') continue;

            try {
                Http::withHeaders([
                    'x-provision-token' => config('services.provision.secret'),
                ])->post(config('services.provision.url') . '/suspend', [
                    'container_name' => $site->container_name,
                ]);
            } catch (\Exception $e) {
                // Log tapi lanjut
            }

            $site->update(['status' => 'suspended']);

            ServerLog::create([
                'hosted_site_id' => $site->id,
                'action'         => 'suspend',
                'status'         => 'success',
                'message'        => 'Site disuspend otomatis karena langganan kadaluarsa.',
            ]);

            $this->info("Suspended: {$site->subdomain}");
        }

        $this->info('Done: ' . $expired->count() . ' subscription(s) expired.');
    }
}
