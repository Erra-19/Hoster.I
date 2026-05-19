<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@erri.online'],
            [
                'name'     => 'Erra Admin',
                'email'    => 'erra1904@gmail.com',
                'password' => Hash::make('Erra-1904!!'),
                'role'     => 'admin',
            ]
        );
    }
}