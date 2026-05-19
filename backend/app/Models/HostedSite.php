<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HostedSite extends Model
{
    protected $fillable = [
        'user_id', 'subscription_id',
        'subdomain', 'custom_domain',
        'container_name', 'nginx_port',
        'db_name', 'db_user', 'db_password',
        'status', 'storage_used_mb',
    ];

    protected $hidden = [];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function subscription()
    {
        return $this->belongsTo(Subscription::class);
    }

    public function logs()
    {
        return $this->hasMany(ServerLog::class);
    }

    public function getDomainAttribute(): string
    {
        return $this->custom_domain ?? $this->subdomain . '.erri.online';
    }

    public function isActive(): bool
    {
        return $this->status === 'active';
    }
}