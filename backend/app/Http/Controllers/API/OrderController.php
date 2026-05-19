<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Jobs\ProvisionSiteJob;
use App\Models\Order;
use App\Models\Plan;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'plan_id' => 'required|exists:plans,id',
        ]);

        $user = $request->user();
        $plan = Plan::findOrFail($request->plan_id);

        // Validasi khusus plan trial
        if ($plan->is_trial) {
            if (!$user->hasVerifiedEmail()) {
                return response()->json([
                    'message' => 'Verifikasi email kamu terlebih dahulu sebelum mengaktifkan free trial.',
                ], 422);
            }
            if (!$user->nim || !preg_match('/^19\d{6}$/', $user->nim)) {
                return response()->json([
                    'message' => 'Free trial hanya tersedia untuk mahasiswa UBSI Bogor dengan NIM angkatan 2019. Lengkapi NIM kamu di halaman profil.',
                ], 422);
            }
        }

        $hasNimDiscount  = $user->hasNimDiscount();
        $amount          = $plan->price_monthly;
        $discountAmount  = ($hasNimDiscount && $amount > 0) ? (int)($amount * 0.5) : 0;
        $finalAmount     = $amount - $discountAmount;

        // FREE TRIAL — langsung aktifkan tanpa payment
        if ($plan->is_trial || $finalAmount === 0) {
            $result = DB::transaction(function () use ($user, $plan) {
                User::lockForUpdate()->find($user->id);

                if ($plan->one_per_user) {
                    $alreadyUsed = Order::where('user_id', $user->id)
                        ->where('plan_id', $plan->id)
                        ->where('status', 'paid')
                        ->exists();

                    if ($alreadyUsed) {
                        return ['error' => 'Kamu sudah pernah menggunakan paket ' . $plan->name . ' sebelumnya.'];
                    }
                }

                $order = Order::create([
                    'user_id'              => $user->id,
                    'plan_id'              => $plan->id,
                    'amount'               => 0,
                    'discount_amount'      => 0,
                    'final_amount'         => 0,
                    'nim_discount_applied' => false,
                    'status'               => 'paid',
                    'paid_at'              => Carbon::now(),
                ]);

                $subscription = Subscription::create([
                    'user_id'    => $user->id,
                    'plan_id'    => $plan->id,
                    'status'     => 'active',
                    'started_at' => Carbon::now(),
                    'expired_at' => Carbon::now()->addDays($plan->duration_days),
                ]);

                $order->update(['subscription_id' => $subscription->id]);

                return ['order' => $order, 'subscription' => $subscription];
            });

            if (isset($result['error'])) {
                return response()->json(['message' => $result['error']], 422);
            }

            ProvisionSiteJob::dispatch($result['subscription']);

            return response()->json([
                'message'     => 'Free trial berhasil diaktifkan! Website sedang disiapkan.',
                'order'       => $result['order'],
                'is_free'     => true,
            ], 201);
        }

        // Cek one_per_user untuk plan berbayar
        if ($plan->one_per_user) {
            $alreadyUsed = Order::where('user_id', $user->id)
                ->where('plan_id', $plan->id)
                ->where('status', 'paid')
                ->exists();

            if ($alreadyUsed) {
                return response()->json([
                    'message' => 'Kamu sudah pernah menggunakan paket ' . $plan->name . ' sebelumnya.',
                ], 422);
            }
        }

        // PAID — buat order, arahkan ke halaman invoice manual
        $order = Order::create([
            'user_id'              => $user->id,
            'plan_id'              => $plan->id,
            'amount'               => $amount,
            'discount_amount'      => $discountAmount,
            'final_amount'         => $finalAmount,
            'nim_discount_applied' => $hasNimDiscount,
            'status'               => 'pending',
        ]);

        return response()->json([
            'message'  => 'Order berhasil dibuat! Silakan selesaikan pembayaran.',
            'order'    => $order->fresh(),
            'is_free'  => false,
        ], 201);
    }

    public function index(Request $request)
    {
        $orders = Order::where('user_id', $request->user()->id)
            ->with('plan')
            ->latest()
            ->paginate(10);

        return response()->json($orders);
    }

    public function show(Order $order, Request $request)
    {
        if ($order->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return response()->json($order->load('plan'));
    }

    public function invoice(Request $request, int $id)
    {
        $order = Order::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->with('plan', 'user')
            ->firstOrFail();

        return response()->json($order);
    }

    public function notifyPayment(Request $request, int $id)
    {
        $order = Order::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->where('status', 'pending')
            ->firstOrFail();

        $order->update([
            'status'              => 'waiting_confirmation',
            'payment_notified_at' => Carbon::now(),
        ]);

        return response()->json(['message' => 'Admin telah dinotifikasi. Tunggu konfirmasi pembayaran.']);
    }

    public function activate(Request $request)
    {
        $request->validate(['code' => 'required|string|size:10']);

        $order = Order::where('activation_code', strtoupper($request->code))
            ->where('status', 'confirmed')
            ->first();

        if (!$order) {
            return response()->json(['message' => 'Kode aktivasi tidak valid atau sudah digunakan.'], 422);
        }

        if ($order->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Kode aktivasi tidak valid.'], 422);
        }

        $result = DB::transaction(function () use ($order, $request) {
            User::lockForUpdate()->find($request->user()->id);

            $subscription = Subscription::create([
                'user_id'    => $order->user_id,
                'plan_id'    => $order->plan_id,
                'status'     => 'active',
                'started_at' => Carbon::now(),
                'expired_at' => Carbon::now()->addDays($order->plan->duration_days),
            ]);

            $order->update([
                'subscription_id' => $subscription->id,
                'status'          => 'paid',
                'paid_at'         => Carbon::now(),
            ]);

            return $subscription;
        });

        ProvisionSiteJob::dispatch($result);

        return response()->json(['message' => 'Paket berhasil diaktifkan! Website sedang disiapkan.']);
    }
}
