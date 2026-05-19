<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void {}

    public function boot(): void
    {
        Gate::define('admin', function (User $user) {
            return $user->isAdmin();
        });

        // Email verification link → frontend /verify-email page
        VerifyEmail::createUrlUsing(function ($notifiable) {
            $id      = $notifiable->getKey();
            $hash    = sha1($notifiable->getEmailForVerification());
            $expires = now()->addHour()->timestamp;
            $sig     = hash_hmac('sha256', "$id|$hash|$expires", config('app.key'));
            $base    = rtrim(config('services.frontend_url'), '/');
            return "$base/verify-email?id=$id&hash=$hash&expires=$expires&sig=$sig";
        });

        // Password reset link → frontend /reset-password page
        ResetPassword::createUrlUsing(function ($user, string $token) {
            $base  = rtrim(config('services.frontend_url'), '/');
            $email = urlencode($user->email);
            return "$base/reset-password?token=$token&email=$email";
        });
    }
}
