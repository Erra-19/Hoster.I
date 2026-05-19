<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('plans', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->integer('price_monthly');
            $table->integer('max_sites')->default(1);
            $table->integer('max_databases')->default(1);
            $table->integer('storage_gb')->default(1);
            $table->integer('duration_days')->default(30);
            $table->boolean('is_trial')->default(false);
            $table->boolean('one_per_user')->default(false);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('plans');
    }
};