<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Plan extends Model
{
    protected $fillable = [
        'name', 'slug', 'description',
        'price_monthly', 'max_sites',
        'max_databases', 'storage_gb',
        'duration_days', 'is_trial',
        'one_per_user', 'is_active',
    ];

    protected $casts = [
        'is_active'    => 'boolean',
        'is_trial'     => 'boolean',
        'one_per_user' => 'boolean',
    ];

    public function subscriptions()
    {
        return $this->hasMany(Subscription::class);
    }

    public function orders()
    {
        return $this->hasMany(Order::class);
    }

    public function getPriceWithNimDiscount(): int
    {
        return (int) ($this->price_monthly * 0.5);
    }
}