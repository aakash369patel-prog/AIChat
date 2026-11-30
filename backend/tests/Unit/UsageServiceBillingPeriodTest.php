<?php

namespace Tests\Unit;

use App\Models\Conversation;
use App\Models\Message;
use App\Models\User;
use App\Services\UsageService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UsageServiceBillingPeriodTest extends TestCase
{
    use RefreshDatabase;

    public function test_starter_plan_counts_prompts_in_current_billing_period_only(): void
    {
        $user = User::factory()->create([
            'is_subscribed' => true,
            'subscribed_plan' => 'gemini_starter',
            'subscribed_at' => now()->subDays(10),
        ]);

        $conversation = Conversation::query()->create([
            'user_id' => $user->id,
            'title' => 'Test',
        ]);

        $old = Message::query()->create([
            'conversation_id' => $conversation->id,
            'role' => 'user',
            'content' => 'old',
            'content_type' => 'text',
        ]);
        $old->forceFill(['created_at' => now()->subMonths(2)])->saveQuietly();

        Message::query()->create([
            'conversation_id' => $conversation->id,
            'role' => 'user',
            'content' => 'current period',
            'content_type' => 'text',
        ]);

        $service = app(UsageService::class);

        $this->assertSame(1, $service->promptCount($user));
        $this->assertSame('billing_period', $service->summary($user)['prompts_count_scope']);
    }
}