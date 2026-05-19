<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $fillable = [
        'user_id', 'plan_id', 'subscription_id',
        'amount', 'discount_amount', 'final_amount',
        'coupon_code', 'nim_discount_applied',
        'xendit_invoice_id', 'xendit_invoice_url',
        'activation_code', 'payment_notified_at',
        'status', 'paid_at',
    ];

    protected $casts = [
        'nim_discount_applied'  => 'boolean',
        'paid_at'               => 'datetime',
        'payment_notified_at'   => 'datetime',
    ];

    public function user()       { return $this->belongsTo(User::class); }
    public function plan()       { return $this->belongsTo(Plan::class); }
    public function subscription() { return $this->belongsTo(Subscription::class); }
    public function isPaid(): bool { return $this->status === 'paid'; }
}
