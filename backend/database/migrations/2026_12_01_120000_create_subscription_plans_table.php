<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('subscription_plans', function (Blueprint $table) {
            $table->string('id', 64)->primary();
            $table->string('name');
            $table->text('description')->nullable();
            $table->unsignedInteger('base_price_inr');
            $table->string('billing_period', 32)->default('month');
            $table->string('prompts_included', 500)->nullable();
            $table->unsignedInteger('chat_prompt_limit')->nullable();
            $table->boolean('allows_image')->default(false);
            $table->boolean('is_active')->default(true);
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();
        });

        $now = now();
        $rows = collect(config('billing.plans', []))->values()->map(function (array $plan, int $index) use ($now) {
            return [
                'id' => $plan['id'],
                'name' => $plan['name'],
                'description' => $plan['description'] ?? null,
                'base_price_inr' => (int) ($plan['base_price_inr'] ?? 0),
                'billing_period' => $plan['billing_period'] ?? 'month',
                'prompts_included' => $plan['prompts_included'] ?? null,
                'chat_prompt_limit' => array_key_exists('chat_prompt_limit', $plan) && $plan['chat_prompt_limit'] !== null
                    ? (int) $plan['chat_prompt_limit']
                    : null,
                'allows_image' => (bool) ($plan['allows_image'] ?? false),
                'is_active' => true,
                'sort_order' => $index,
                'created_at' => $now,
                'updated_at' => $now,
            ];
        })->all();

        if ($rows !== []) {
            DB::table('subscription_plans')->insert($rows);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('subscription_plans');
    }
};