<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Plan;
use Illuminate\Http\Request;

class PlanController extends Controller
{
    public function index(Request $request)
    {
        $plans = Plan::where('is_active', true)->get();
        $user  = $request->user();

        $hasNimDiscount = $user && $user->hasNimDiscount();

        $plans = $plans->map(function ($plan) use ($hasNimDiscount) {
            $plan->original_price  = $plan->price_monthly;
            $plan->discount_active = $hasNimDiscount;
            $plan->final_price     = $hasNimDiscount
                ? $plan->getPriceWithNimDiscount()
                : $plan->price_monthly;
            return $plan;
        });

        return response()->json($plans);
    }

    public function show(Plan $plan, Request $request)
    {
        $user           = $request->user();
        $hasNimDiscount = $user && $user->hasNimDiscount();

        $plan->original_price  = $plan->price_monthly;
        $plan->discount_active = $hasNimDiscount;
        $plan->final_price     = $hasNimDiscount
            ? $plan->getPriceWithNimDiscount()
            : $plan->price_monthly;

        return response()->json($plan);
    }
}