<?php

namespace App\Http\Controllers;

use App\Models\Conversation;
use App\Models\Message;
use App\Services\AiChatService;
use App\Services\UsageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Throwable;

class MessageActionController extends Controller
{
    public function update(
        Request $request,
        Conversation $conversation,
        Message $message,
        AiChatService $aiChat,
        UsageService $usage,
    ): JsonResponse {
        if ($conversation->user_id !== $request->user()->id) {
            abort(403, 'Unauthorized.');
        }

        if ($message->conversation_id !== $conversation->id) {
            abort(404);
        }

        if ($message->role !== 'user') {
            return response()->json([
                'message' => 'Only user messages can be edited.',
            ], 422);
        }

        if ($message->content_type !== 'text' || $message->attachment_url) {
            return response()->json([
                'message' => 'Messages with attachments cannot be edited.',
            ], 422);
        }

        $validated = $request->validate([
            'content' => ['required', 'string', 'max:10000'],
        ]);

        $content = trim($validated['content']);
        if ($content === '') {
            return response()->json([
                'message' => 'Enter a message.',
            ], 422);
        }

        if (! $usage->canSendPrompt($request->user())) {
            return response()->json([
                'message' => 'You have reached your prompt limit for this plan.',
                'code' => 'credit_limit_reached',
                'usage' => $usage->summary($request->user()),
            ], 402);
        }

        try {
            [$userMessage, $assistantMessage, $removedIds] = DB::transaction(function () use (
                $conversation,
                $message,
                $content,
                $aiChat,
            ) {
                $message->update([
                    'content' => $content,
                ]);

                $removed = $conversation->messages()
                    ->where(function ($query) use ($message) {
                        $query->where('created_at', '>', $message->created_at)
                            ->orWhere(function ($inner) use ($message) {
                                $inner->where('created_at', $message->created_at)
                                    ->where('id', '>', $message->id);
                            });
                    })
                    ->pluck('id')
                    ->all();

                if ($removed !== []) {
                    $conversation->messages()->whereIn('id', $removed)->delete();
                }

                $conversation->touch();

                $history = $conversation->messages()
                    ->where('content_type', 'text')
                    ->orderBy('created_at')
                    ->get();

                $conversation->loadMissing('project');
                $systemContext = $this->projectSystemContext($conversation);
                $assistantText = $aiChat->generateReply($history, $systemContext);

                $assistantMessage = $conversation->messages()->create([
                    'role' => 'assistant',
                    'content' => $assistantText,
                    'content_type' => 'text',
                ]);

                return [$message->fresh(), $assistantMessage, $removed];
            });
        } catch (Throwable) {
            return response()->json([
                'message' => 'Failed to get a response from the AI provider.',
            ], 502);
        }

        return response()->json([
            'user_message' => $userMessage,
            'assistant_message' => $assistantMessage,
            'removed_message_ids' => $removedIds,
            'conversation' => $conversation->fresh(),
            'usage' => $usage->summary($request->user()),
        ]);
    }

    private function projectSystemContext(Conversation $conversation): ?string
    {
        $project = $conversation->project;

        if ($project === null) {
            return null;
        }

        $instructions = trim($project->description ?? '');
        if ($instructions === '') {
            return 'The user is working in a project titled "'.$project->name.'".';
        }

        return 'The user is working in a project titled "'.$project->name."\".\n\nProject instructions:\n".$instructions;
    }
}