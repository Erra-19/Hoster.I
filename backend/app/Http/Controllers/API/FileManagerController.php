<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\HostedSite;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class FileManagerController extends Controller
{
    private function provisionRequest(string $method, string $path, array $data = [])
    {
        return Http::timeout(60)
            ->withHeaders(['x-provision-token' => config('services.provision.secret')])
            ->$method(config('services.provision.url') . $path, $data);
    }

    private function getSite(Request $request, int $siteId): ?HostedSite
    {
        return HostedSite::where('id', $siteId)
            ->where('user_id', $request->user()->id)
            ->where('status', 'active')
            ->first();
    }

    private function updateStorage(HostedSite $site): void
    {
        try {
            $response = $this->provisionRequest('get', "/files/{$site->container_name}/size");
            if ($response->successful()) {
                $mb = $response->json('size_mb') ?? 0;
                $site->update(['storage_used_mb' => $mb]);
            }
        } catch (\Exception $e) {
            // Jangan fail operasi utama hanya karena storage calc gagal
        }
    }

    public function index(Request $request, int $site)
    {
        $hostedSite = $this->getSite($request, $site);
        if (!$hostedSite) return response()->json(['message' => 'Site not found'], 404);

        $path     = $request->query('path', '');
        $response = $this->provisionRequest('get', "/files/{$hostedSite->container_name}", ['path' => $path]);

        return response()->json($response->json());
    }

    public function destroy(Request $request, int $site)
    {
        $hostedSite = $this->getSite($request, $site);
        if (!$hostedSite) return response()->json(['message' => 'Site not found'], 404);

        $response = $this->provisionRequest('delete', "/files/{$hostedSite->container_name}", [
            'path' => $request->input('path'),
        ]);

        if ($response->json('success')) {
            $this->updateStorage($hostedSite);
        }

        return response()->json($response->json());
    }

    public function mkdir(Request $request, int $site)
    {
        $hostedSite = $this->getSite($request, $site);
        if (!$hostedSite) return response()->json(['message' => 'Site not found'], 404);

        $response = $this->provisionRequest('post', "/files/{$hostedSite->container_name}/mkdir", [
            'path' => $request->input('path'),
        ]);

        return response()->json($response->json());
    }

    public function upload(Request $request, int $site)
    {
        $hostedSite = $this->getSite($request, $site);
        if (!$hostedSite) return response()->json(['message' => 'Site not found'], 404);

        $plan    = $hostedSite->subscription->plan;
        $limitMb = $plan->storage_gb * 1024;
        $usedMb  = $hostedSite->storage_used_mb ?? 0;

        // Blok langsung kalau sudah penuh sebelum upload
        if ($usedMb >= $limitMb) {
            return response()->json([
                'message' => "Storage penuh! Dipakai {$usedMb} MB dari limit {$limitMb} MB.",
                'success' => false,
            ], 422);
        }

        $uploadPath = $request->input('path', '');
        $filename   = $request->input('filename');
        $isExtract  = $request->boolean('extract');

        $response = $this->provisionRequest('post', "/files/{$hostedSite->container_name}/upload", [
            'path'     => $uploadPath,
            'filename' => $filename,
            'content'  => $request->input('content'),
            'extract'  => $isExtract,
        ]);

        if (!$response->json('success')) {
            return response()->json($response->json());
        }

        // Update storage dengan ukuran real (penting untuk ZIP yang sudah di-extract)
        $this->updateStorage($hostedSite);
        $hostedSite->refresh();

        // Post-upload check: kalau setelah extract ternyata over quota, hapus file & return error
        if ($hostedSite->storage_used_mb > $limitMb) {
            $deletePath = $isExtract
                ? rtrim($uploadPath, '/') . '/' . pathinfo($filename, PATHINFO_FILENAME)
                : rtrim($uploadPath, '/') . '/' . $filename;

            $this->provisionRequest('delete', "/files/{$hostedSite->container_name}", [
                'path' => $deletePath,
            ]);
            $this->updateStorage($hostedSite);

            return response()->json([
                'message' => "Upload melebihi batas storage {$limitMb} MB. File telah dihapus otomatis.",
                'success' => false,
            ], 422);
        }

        return response()->json($response->json());
    }

    public function rename(Request $request, int $site)
    {
        $hostedSite = $this->getSite($request, $site);
        if (!$hostedSite) return response()->json(['message' => 'Site not found'], 404);

        $response = $this->provisionRequest('post', "/files/{$hostedSite->container_name}/rename", [
            'old_path' => $request->input('old_path'),
            'new_name' => $request->input('new_name'),
        ]);

        return response()->json($response->json());
    }

    public function download(Request $request, int $site)
    {
        $hostedSite = $this->getSite($request, $site);
        if (!$hostedSite) return response()->json(['message' => 'Site not found'], 404);

        $filePath = $request->query('path', '');
        $filename = basename($filePath);

        // Ambil konten file dari provision service
        $response = $this->provisionRequest('get', "/files/{$hostedSite->container_name}/download", [
            'path' => $filePath,
        ]);

        if (!$response->successful() || !$response->json('success')) {
            return response()->json(['message' => $response->json('error') ?? 'File tidak ditemukan'], 404);
        }

        $content = base64_decode($response->json('content'));
        return response($content, 200, [
            'Content-Type'        => 'application/octet-stream',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ]);
    }

    public function importSql(Request $request, int $site)
    {
        $hostedSite = $this->getSite($request, $site);
        if (!$hostedSite) return response()->json(['message' => 'Site not found'], 404);

        $request->validate(['path' => 'required|string']);

        $filePath = $request->input('path');
        if (!str_ends_with(strtolower($filePath), '.sql')) {
            return response()->json(['message' => 'Hanya file .sql yang bisa diimport'], 422);
        }

        $response = $this->provisionRequest('post', "/files/{$hostedSite->container_name}/import-sql", [
            'file_path'   => $filePath,
            'db_name'     => $hostedSite->db_name,
            'db_user'     => $hostedSite->db_user,
            'db_password' => $hostedSite->db_password,
        ]);

        if ($response->successful() && $response->json('success')) {
            return response()->json(['message' => 'Database berhasil diimport!']);
        }

        return response()->json(['message' => $response->json('error') ?? 'Import gagal'], 500);
    }
}