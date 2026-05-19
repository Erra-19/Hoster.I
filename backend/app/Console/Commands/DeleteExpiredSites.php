<?php

namespace App\Console\Commands;

use App\Models\HostedSite;
use App\Models\ServerLog;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Http;

class DeleteExpiredSites extends Command
{
    protected $signature   = 'sites:delete-expired';
    protected $description = 'Delete sites that have been suspended for 2+ months';

    public function handle(): void
    {
        $cutoff = Carbon::now()->subMonths(2);

        $sites = HostedSite::where('status', 'suspended')
            ->whereHas('subscription', function ($q) use ($cutoff) {
                $q->where('expired_at', '<', $cutoff);
            })
            ->with('subscription')
            ->get();

        foreach ($sites as $site) {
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
                $this->warn("Provision delete failed for {$site->subdomain}: " . $e->getMessage());
            }

            ServerLog::create([
                'hosted_site_id' => $site->id,
                'action'         => 'delete',
                'status'         => 'success',
                'message'        => 'Site dihapus otomatis 2 bulan setelah langganan kadaluarsa.',
            ]);

            $site->delete();
            $this->info("Deleted: {$site->subdomain}");
        }

        $this->info('Done: ' . $sites->count() . ' site(s) deleted.');
    }
}
