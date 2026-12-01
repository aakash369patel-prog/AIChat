<?php

namespace App\Http\Controllers;

use App\Models\Conversation;
use App\Services\AiChatService;
use App\Services\UsageService;
use App\Support\ImageCreationIntent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Throwable;

class MessageController extends Controller
{
    public function store(
        Request $request,
        Conversation $conversation,
        AiChatService $aiChat,
        UsageService $usage,
    ): JsonResponse {
        if ($conversation->user_id !== $request->user()->id) {
            abort(403, 'Unauthorized.');
        }

        $validated = $request->validate([
            'content' => ['nullable', 'string', 'max:10000'],
            'mode' => ['sometimes', 'string', 'in:chat,image'],
        ]);

        $content = trim($validated['content'] ?? '');
        $mode = $validated['mode'] ?? 'chat';
        $hasAttachment = $request->hasFile('attachment');

        if ($content === '' && ! $hasAttachment) {
            return response()->json([
                'message' => 'Enter a message or attach a file.',
            ], 422);
        }

        if ($mode === 'chat' && $content !== '' && ImageCreationIntent::detects($content)) {
            if (! $usage->canUseImage($request->user())) {
                return response()->json([
                    'message' => 'Image generation is available on Pro and Team plans only.',
                    'code' => 'image_not_allowed',
                    'usage' => $usage->summary($request->user()),
                ], 403);
            }

            $mode = 'image';
            $content = ImageCreationIntent::extractPrompt($content);
        }

        if ($mode === 'image' && ! $usage->canUseImage($request->user())) {
            return response()->json([
                'message' => 'Image generation is available on Pro and Team plans only.',
                'code' => 'image_not_allowed',
                'usage' => $usage->summary($request->user()),
            ], 403);
        }

        if (! $usage->canSendPrompt($request->user())) {
            return response()->json([
                'message' => 'You have reached your prompt limit for this plan.',
                'code' => 'credit_limit_reached',
                'usage' => $usage->summary($request->user()),
            ], 402);
        }

        $attachmentPath = null;
        $attachmentUrl = null;
        $attachmentMime = null;
        $attachmentBase64 = null;

        if ($hasAttachment) {
            $file = $request->file('attachment');
            $attachmentMime = $file->getMimeType() ?: 'application/octet-stream';
            $extension = $file->getClientOriginalExtension() ?: 'bin';
            $attachmentPath = 'attachments/'.Str::uuid().'.'.$extension;
            Storage::disk('public')->put($attachmentPath, file_get_contents($file->getRealPath()));
            $attachmentUrl = asset(Storage::url($attachmentPath));
            $attachmentBase64 = base64_encode(Storage::disk('public')->get($attachmentPath));
        }

        try {
            [$userMessage, $assistantMessage] = DB::transaction(function () use (
                $conversation,
                $content,
                $mode,
                $attachmentPath,
                $attachmentUrl,
                $attachmentMime,
                $attachmentBase64,
                $aiChat,
            ) {
                $userMessage = $conversation->messages()->create([
                    'role' => 'user',
                    'content' => $content !== '' ? $content : '[Attachment]',
                    'content_type' => 'text',
                    'attachment_path' => $attachmentPath,
                    'attachment_url' => $attachmentUrl,
                    'attachment_mime' => $attachmentMime,
                ]);

                if ($conversation->title === 'New Chat') {
                    $prefix = $mode === 'image' ? 'Image: ' : '';
                    $titleSource = $content !== '' ? $content : 'Attachment';
                    $conversation->update([
                        'title' => mb_substr($prefix.$titleSource, 0, 50),
                    ]);
                }

                $conversation->touch();

                if ($mode === 'image') {
                    $image = $aiChat->generateImage(
                        $content,
                        $attachmentBase64 ? $attachmentMime : null,
                        $attachmentBase64,
                    );
                    $extension = Str::contains($image['mime'], 'jpeg') ? 'jpg' : 'png';
                    $filename = 'chat-images/'.Str::uuid().'.'.$extension;
                    Storage::disk('public')->put($filename, base64_decode($image['data']));
                    $imageUrl = asset(Storage::url($filename));

                    $assistantMessage = $conversation->messages()->create([
                        'role' => 'assistant',
                        'content' => 'Generated image',
                        'content_type' => 'image',
                        'image_url' => $imageUrl,
                    ]);
                } else {
                    $history = $conversation->messages()
                        ->where('content_type', 'text')
                        ->orderBy('created_at')
                        ->get();
                    $assistantText = $aiChat->generateReply($history, $this->projectSystemContext($conversation));

                    $assistantMessage = $conversation->messages()->create([
                        'role' => 'assistant',
                        'content' => $assistantText,
                        'content_type' => 'text',
                    ]);
                }

                return [$userMessage, $assistantMessage];
            });
        } catch (Throwable $e) {
            if ($attachmentPath) {
                Storage::disk('public')->delete($attachmentPath);
            }

            $payload = [
                'message' => $mode === 'image'
                    ? 'Failed to generate an image.'
                    : 'Failed to get a response from the AI provider.',
            ];

            if (config('app.debug')) {
                $payload['error'] = $e->getMessage();
            }

            return response()->json($payload, 502);
        }

        return response()->json([
            'user_message' => $userMessage,
            'assistant_message' => $assistantMessage,
            'conversation' => $conversation->fresh(),
            'usage' => $usage->summary($request->user()),
        ]);
    }

    private function projectSystemContext(Conversation $conversation): ?string
    {
        $conversation->loadMissing('project');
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
