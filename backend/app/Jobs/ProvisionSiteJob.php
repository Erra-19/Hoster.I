<?php

namespace App\Jobs;

use App\Models\HostedSite;
use App\Models\ServerLog;
use App\Models\Subscription;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Http;

class ProvisionSiteJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;
    public int $timeout = 120;

    public function __construct(public Subscription $subscription) {}

    public function handle(): void
    {
        $user = $this->subscription->user;
        $plan = $this->subscription->plan;

        // Reuse existing site on retry — jangan bikin site baru tiap retry gagal
        $site = HostedSite::where('subscription_id', $this->subscription->id)->first();

        if (!$site) {
            $subdomain     = Str::slug($user->name) . '-' . Str::random(4);
            $containerName = 'client-' . $user->id . '-' . Str::random(4);
            $port          = $this->getAvailablePort();
            $dbName        = 'client_' . $user->id . '_' . Str::random(4);
            $dbUser        = 'u' . $user->id . Str::random(6);
            $dbPassword    = Str::random(20);

            $site = HostedSite::create([
                'user_id'         => $user->id,
                'subscription_id' => $this->subscription->id,
                'subdomain'       => $subdomain,
                'container_name'  => $containerName,
                'nginx_port'      => $port,
                'db_name'         => $dbName,
                'db_user'         => $dbUser,
                'db_password'     => $dbPassword,
                'status'          => 'building',
            ]);
        } else {
            $site->update(['status' => 'building']);
        }

        $log = ServerLog::create([
            'hosted_site_id' => $site->id,
            'action'         => 'create',
            'status'         => 'pending',
            'message'        => 'Memulai provisioning...',
        ]);

        try {
            $response = Http::timeout(120)
                ->withHeaders([
                    'x-provision-token' => config('services.provision.secret'),
                ])
                ->post(config('services.provision.url') . '/provision', [
                    'subdomain'      => $site->subdomain,
                    'container_name' => $site->container_name,
                    'nginx_port'     => $site->nginx_port,
                    'db_name'        => $site->db_name,
                    'db_user'        => $site->db_user,
                    'db_password'    => $site->db_password,
                    'plan'           => [
                        'slug'       => $plan->slug,
                        'storage_gb' => $plan->storage_gb,
                    ],
                ]);

            if ($response->successful() && $response->json('success')) {
                $site->update(['status' => 'active']);
                $log->update([
                    'status'  => 'success',
                    'message' => 'Provisioning berhasil! Domain: ' . $site->subdomain . '.erri.online',
                ]);
            } else {
                throw new \Exception($response->json('error') ?? 'Provisioning service error');
            }

        } catch (\Exception $e) {
            $site->update(['status' => 'failed']);
            $log->update([
                'status'  => 'failed',
                'message' => $e->getMessage(),
            ]);
            throw $e;
        }
    }

    private function getAvailablePort(): int
    {
        $dbPorts = HostedSite::pluck('nginx_port')->filter()->toArray();

        // Tanya provisioning service untuk port yang sedang dipakai Docker (docker ps tidak bisa dari dalam container)
        $dockerPorts = [];
        try {
            $res = Http::timeout(5)
                ->withHeaders(['x-provision-token' => config('services.provision.secret')])
                ->get(config('services.provision.url') . '/ports');
            if ($res->successful()) {
                $dockerPorts = $res->json('ports') ?? [];
            }
        } catch (\Exception $e) {}

        $usedPorts = array_unique(array_merge($dbPorts, $dockerPorts));

        $port = 9100;
        while (in_array($port, $usedPorts)) {
            $port++;
        }
        return $port;
    }
}
