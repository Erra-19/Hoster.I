<?php

namespace Database\Seeders;

use App\Models\Plan;
use Illuminate\Database\Seeder;

class PlanSeeder extends Seeder
{
    public function run(): void
    {
        $plans = [
            [
                'name'          => 'Free Trial',
                'slug'          => 'free-trial',
                'description'   => 'Coba gratis selama 7 hari. Cocok untuk eksplor fitur Hoster.i.',
                'price_monthly' => 0,
                'max_sites'     => 1,
                'max_databases' => 1,
                'storage_gb'    => 1,
                'duration_days' => 7,
                'is_trial'      => true,
                'one_per_user'  => true,
                'is_active'     => true,
            ],
            [
                'name'          => 'Standar',
                'slug'          => 'standar',
                'description'   => 'Untuk tugas kuliah dan portfolio pribadi.',
                'price_monthly' => 50000,
                'max_sites'     => 1,
                'max_databases' => 1,
                'storage_gb'    => 4,
                'duration_days' => 30,
                'is_trial'      => false,
                'one_per_user'  => false,
                'is_active'     => true,
            ],
            [
                'name'          => 'Personal',
                'slug'          => 'personal',
                'description'   => 'Untuk project lebih besar dengan 2 website dan storage lebih luas.',
                'price_monthly' => 100000,
                'max_sites'     => 2,
                'max_databases' => 2,
                'storage_gb'    => 10,
                'duration_days' => 30,
                'is_trial'      => false,
                'one_per_user'  => false,
                'is_active'     => true,
            ],
        ];

        foreach ($plans as $plan) {
            Plan::updateOrCreate(['slug' => $plan['slug']], $plan);
        }

        // Hapus plan lama yang tidak dipakai
        Plan::whereIn('slug', ['starter', 'business'])->delete();
    }
}