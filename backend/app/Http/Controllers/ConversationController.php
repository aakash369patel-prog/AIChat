<?php

namespace App\Http\Controllers;

use App\Models\Conversation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ConversationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $conversations = $request->user()
            ->conversations()
            ->withCount('messages')
            ->latest('updated_at')
            ->get();

        return response()->json(['conversations' => $conversations]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['sometimes', 'string', 'max:255'],
        ]);

        $conversation = $request->user()->conversations()->create([
            'title' => $validated['title'] ?? 'New Chat',
        ]);

        return response()->json(['conversation' => $conversation], 201);
    }

    public function show(Request $request, Conversation $conversation): JsonResponse
    {
        $this->authorizeConversation($request, $conversation);

        $conversation->load('messages');

        return response()->json(['conversation' => $conversation]);
    }

    public function update(Request $request, Conversation $conversation): JsonResponse
    {
        $this->authorizeConversation($request, $conversation);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
        ]);

        $conversation->update($validated);

        return response()->json(['conversation' => $conversation]);
    }

    public function destroy(Request $request, Conversation $conversation): JsonResponse
    {
        $this->authorizeConversation($request, $conversation);

        $conversation->load('messages');
        $this->deleteMessageStorageFiles($conversation->messages);

        $conversation->delete();

        return response()->json(['message' => 'Conversation deleted.']);
    }

    private function authorizeConversation(Request $request, Conversation $conversation): void
    {
        if ($conversation->user_id !== $request->user()->id) {
            abort(403, 'Unauthorized.');
        }
    }

    /**
     * @param  iterable<\App\Models\Message>  $messages
     */
    private function deleteMessageStorageFiles(iterable $messages): void
    {
        $disk = Storage::disk('public');

        foreach ($messages as $message) {
            if ($message->attachment_path) {
                $disk->delete($message->attachment_path);
            }

            if ($message->image_url) {
                $path = parse_url($message->image_url, PHP_URL_PATH);
                if (is_string($path) && str_starts_with($path, '/storage/')) {
                    $relative = substr($path, strlen('/storage/'));
                    $disk->delete($relative);
                }
            }
        }
    }
}