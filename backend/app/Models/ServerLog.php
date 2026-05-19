<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ServerLog extends Model
{
    protected $fillable = [
        'hosted_site_id', 'action',
        'status', 'message',
    ];

    public function hostedSite()
    {
        return $this->belongsTo(HostedSite::class);
    }
}