<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Cek subscription expired setiap jam 01:00
Schedule::command('sites:suspend-expired')->dailyAt('01:00');

// Hapus site yang sudah 2 bulan suspended setiap jam 02:00
Schedule::command('sites:delete-expired')->dailyAt('02:00');
