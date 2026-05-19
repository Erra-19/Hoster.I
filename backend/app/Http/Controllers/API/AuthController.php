<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $request->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|email|unique:users',
            'password' => 'required|min:8|confirmed',
            'phone'    => 'nullable|string|max:20',
        ]);

        $user = User::create([
            'name'     => $request->name,
            'email'    => $request->email,
            'password' => Hash::make($request->password),
            'phone'    => $request->phone,
            'role'     => 'client',
        ]);

        $user->sendEmailVerificationNotification();

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message'       => 'Registrasi berhasil! Cek email kamu untuk verifikasi.',
            'user'          => $user,
            'token'         => $token,
            'needs_verify'  => true,
        ], 201);
    }

    public function login(Request $request)
    {
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required',
        ]);

        if (!Auth::attempt($request->only('email', 'password'))) {
            throw ValidationException::withMessages([
                'email' => ['Email atau password salah.'],
            ]);
        }

        $user  = Auth::user();
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Login berhasil!',
            'user'    => $user,
            'token'   => $token,
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Logout berhasil!']);
    }

    public function me(Request $request)
    {
        return response()->json($request->user()->load('activeSubscription.plan'));
    }

    public function updateProfile(Request $request)
    {
        $request->validate([
            'name'  => 'sometimes|string|max:255',
            'phone' => 'sometimes|nullable|string|max:20',
            'nim'   => 'sometimes|nullable|string|max:30',
        ]);

        $user = $request->user();

        if ($request->has('nim') && $request->nim !== $user->nim) {
            $request->merge(['is_nim_verified' => true]);
        }

        $user->update($request->only('name', 'phone', 'nim', 'is_nim_verified'));

        return response()->json([
            'message' => 'Profil berhasil diupdate!',
            'user'    => $user->fresh(),
        ]);
    }

    public function updatePassword(Request $request)
    {
        $request->validate([
            'current_password' => 'required',
            'password'         => 'required|min:8|confirmed',
        ]);

        $user = $request->user();

        if (!Hash::check($request->current_password, $user->password)) {
            return response()->json([
                'message' => 'Password saat ini tidak sesuai.',
                'errors'  => ['current_password' => ['Password saat ini tidak sesuai.']]
            ], 422);
        }

        $user->update(['password' => Hash::make($request->password)]);
        return response()->json(['message' => 'Password berhasil diubah!']);
    }

    // Verifikasi email dari link di email
    public function verifyEmail(Request $request)
    {
        $request->validate([
            'id'      => 'required|integer',
            'hash'    => 'required|string',
            'expires' => 'required|integer',
            'sig'     => 'required|string',
        ]);

        if (now()->timestamp > (int)$request->expires) {
            return response()->json(['message' => 'Link verifikasi sudah kadaluarsa. Minta kirim ulang.'], 422);
        }

        $expected = hash_hmac('sha256', "$request->id|$request->hash|$request->expires", config('app.key'));
        if (!hash_equals($expected, $request->sig)) {
            return response()->json(['message' => 'Link verifikasi tidak valid.'], 422);
        }

        $user = User::find($request->id);
        if (!$user) {
            return response()->json(['message' => 'User tidak ditemukan.'], 404);
        }

        if (!hash_equals($request->hash, sha1($user->getEmailForVerification()))) {
            return response()->json(['message' => 'Link verifikasi tidak valid.'], 422);
        }

        if ($user->hasVerifiedEmail()) {
            return response()->json(['message' => 'Email sudah terverifikasi sebelumnya.']);
        }

        $user->markEmailAsVerified();
        return response()->json(['message' => 'Email berhasil diverifikasi! Kamu sudah bisa menggunakan semua fitur.']);
    }

    // Kirim ulang email verifikasi
    public function resendVerification(Request $request)
    {
        $user = $request->user();

        if ($user->hasVerifiedEmail()) {
            return response()->json(['message' => 'Email sudah terverifikasi.'], 422);
        }

        $user->sendEmailVerificationNotification();
        return response()->json(['message' => 'Email verifikasi telah dikirim ulang!']);
    }

    // Kirim link reset password
    public function forgotPassword(Request $request)
    {
        $request->validate(['email' => 'required|email']);

        $status = Password::sendResetLink($request->only('email'));

        return response()->json([
            'message' => $status === Password::RESET_LINK_SENT
                ? 'Link reset password telah dikirim ke email kamu.'
                : 'Tidak bisa mengirim email reset. Pastikan email terdaftar.',
        ], $status === Password::RESET_LINK_SENT ? 200 : 422);
    }

    // Reset password dengan token dari email
    public function resetPassword(Request $request)
    {
        $request->validate([
            'token'    => 'required',
            'email'    => 'required|email',
            'password' => 'required|min:8|confirmed',
        ]);

        $status = Password::reset(
            $request->only('email', 'password', 'password_confirmation', 'token'),
            function ($user, $password) {
                $user->forceFill(['password' => Hash::make($password)])->save();
            }
        );

        if ($status === Password::PASSWORD_RESET) {
            return response()->json(['message' => 'Password berhasil direset! Silakan login.']);
        }

        return response()->json([
            'message' => 'Gagal reset password. Token tidak valid atau sudah kadaluarsa.',
            'errors'  => ['token' => [__($status)]],
        ], 422);
    }
}
