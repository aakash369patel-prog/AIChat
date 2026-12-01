<?php

namespace App\Http\Controllers;

use App\Models\Conversation;
use App\Models\Message;
use App\Services\AiChatService;
use App\Services\GeminiService;
use App\Services\UsageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Throwable;

class ImageGalleryController extends Controller
{
    private const GALLERY_TITLE = 'Image gallery';

    public function ideas(): JsonResponse
    {
        return response()->json([
            'trending' => config('image_gallery.trending', []),
            'templates' => config('image_gallery.templates', []),
        ]);
    }

    public function mine(Request $request): JsonResponse
    {
        $user = $request->user();

        $images = Message::query()
            ->where('role', 'assistant')
            ->where('content_type', 'image')
            ->whereNotNull('image_url')
            ->whereHas('conversation', fn ($q) => $q->where('user_id', $user->id))
            ->with(['conversation:id,title'])
            ->orderByDesc('created_at')
            ->limit(100)
            ->get()
            ->map(function (Message $message) {
                $userPrompt = Message::query()
                    ->where('conversation_id', $message->conversation_id)
                    ->where('role', 'user')
                    ->where('created_at', '<=', $message->created_at)
                    ->orderByDesc('created_at')
                    ->value('content');

                return [
                    'id' => $message->id,
                    'image_url' => $message->image_url,
                    'prompt' => $userPrompt && $userPrompt !== '[Attachment]'
                        ? $userPrompt
                        : 'Generated image',
                    'title' => $this->titleFromPrompt($userPrompt),
                    'created_at' => $message->created_at?->toIso8601String(),
                ];
            });

        return response()->json(['images' => $images]);
    }

    public function generate(
        Request $request,
        AiChatService $aiChat,
        GeminiService $gemini,
        UsageService $usage,
    ): JsonResponse {
        $validated = $request->validate([
            'prompt' => ['required', 'string', 'max:4000'],
            'think' => ['sometimes'],
            'aspect_ratio' => ['sometimes', 'string', 'in:auto,1:1,16:9,9:16,4:3,3:4'],
        ]);

        if (! $usage->canUseImage($request->user())) {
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

        $prompt = trim($validated['prompt']);
        $think = filter_var($validated['think'] ?? false, FILTER_VALIDATE_BOOLEAN);

        $attachmentPath = null;
        $attachmentMime = null;
        $attachmentBase64 = null;
        $attachmentUrl = null;

        if ($request->hasFile('attachment')) {
            $file = $request->file('attachment');
            $attachmentMime = $file->getMimeType() ?: 'application/octet-stream';
            $extension = $file->getClientOriginalExtension() ?: 'bin';
            $attachmentPath = 'attachments/'.Str::uuid().'.'.$extension;
            Storage::disk('public')->put($attachmentPath, file_get_contents($file->getRealPath()));
            $attachmentUrl = asset(Storage::url($attachmentPath));
            $attachmentBase64 = base64_encode(Storage::disk('public')->get($attachmentPath));
        }

        $generationPrompt = $prompt;

        $aspect = $validated['aspect_ratio'] ?? 'auto';
        if (is_string($aspect) && $aspect !== '' && $aspect !== 'auto') {
            $generationPrompt .= "\n\nCompose the image with aspect ratio {$aspect}.";
        }

        if ($think) {
            try {
                $generationPrompt = $gemini->expandImagePrompt($prompt);
            } catch (Throwable) {
                $generationPrompt = $prompt;
            }
        }

        try {
            $imageRecord = DB::transaction(function () use (
                $request,
                $prompt,
                $generationPrompt,
                $attachmentPath,
                $attachmentUrl,
                $attachmentMime,
                $attachmentBase64,
                $aiChat,
            ) {
                $conversation = $this->galleryConversation($request->user()->id);

                $userMessage = $conversation->messages()->create([
                    'role' => 'user',
                    'content' => $prompt,
                    'content_type' => 'text',
                    'attachment_path' => $attachmentPath,
                    'attachment_url' => $attachmentUrl,
                    'attachment_mime' => $attachmentMime,
                ]);

                $image = $aiChat->generateImage(
                    $generationPrompt,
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

                $conversation->touch();

                return [
                    'id' => $assistantMessage->id,
                    'image_url' => $imageUrl,
                    'prompt' => $prompt,
                    'title' => $this->titleFromPrompt($prompt),
                    'created_at' => $assistantMessage->created_at?->toIso8601String(),
                    'user_message_id' => $userMessage->id,
                ];
            });
        } catch (Throwable $e) {
            if ($attachmentPath) {
                Storage::disk('public')->delete($attachmentPath);
            }

            Log::warning('Image gallery generation failed.', ['error' => $e->getMessage()]);

            $payload = ['message' => 'Failed to generate an image.'];

            if (config('app.debug')) {
                $payload['error'] = $e->getMessage();
            }

            return response()->json($payload, 502);
        }

        return response()->json([
            'image' => $imageRecord,
            'usage' => $usage->summary($request->user()),
        ]);
    }

    private function galleryConversation(int $userId): Conversation
    {
        $existing = Conversation::query()
            ->where('user_id', $userId)
            ->where('title', self::GALLERY_TITLE)
            ->first();

        if ($existing !== null) {
            return $existing;
        }

        return Conversation::query()->create([
            'user_id' => $userId,
            'title' => self::GALLERY_TITLE,
        ]);
    }

    private function titleFromPrompt(?string $prompt): string
    {
        if (! is_string($prompt) || trim($prompt) === '' || $prompt === '[Attachment]') {
            return 'Generated image';
        }

        $trimmed = trim($prompt);
        if (mb_strlen($trimmed) <= 32) {
            return $trimmed;
        }

        return mb_substr($trimmed, 0, 29).'…';
    }
}
