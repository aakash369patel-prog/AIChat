<?php

namespace App\Services;

use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;

class CloudflareWorkersAiService
{
    public function __construct(
        private readonly AiConfigService $aiConfig,
    ) {}

    /**
     * @return array{mime: string, data: string}
     */
    public function generateImage(
        string $prompt,
        ?string $referenceMime = null,
        ?string $referenceBase64 = null,
    ): array {
        $token = $this->aiConfig->cloudflareApiToken();
        $accountId = $this->aiConfig->cloudflareAccountId();
        $model = $this->aiConfig->cloudflareImageModel();

        if ($token === null || $token === '' || $accountId === null || $accountId === '') {
            throw new RuntimeException('Cloudflare Workers AI is not configured.');
        }

        $text = trim($prompt);
        if ($text === '') {
            $text = $referenceBase64
                ? 'Create a new image inspired by the attached reference.'
                : 'Generate a creative image.';
        }

        if ($referenceBase64 && $referenceMime && Str::startsWith($referenceMime, 'image/')) {
            $text .= ' (Use the user\'s reference image as visual guidance.)';
        }

        if (! preg_match('/^@cf\/[a-z0-9_.\/-]+$/i', $model)) {
            throw new RuntimeException('Invalid Cloudflare image model id.');
        }

        $url = sprintf(
            'https://api.cloudflare.com/client/v4/accounts/%s/ai/run/%s',
            rawurlencode($accountId),
            $model,
        );

        try {
            $response = Http::timeout(180)
                ->withToken($token)
                ->acceptJson()
                ->post($url, [
                    'prompt' => mb_substr($text, 0, 2048),
                    'steps' => 4,
                ]);

            $response->throw();

            $json = $response->json();
            $image = data_get($json, 'result.image');

            if (! is_string($image) || $image === '') {
                $cfErrors = data_get($json, 'errors', []);
                $detail = is_array($cfErrors) && $cfErrors !== []
                    ? json_encode($cfErrors)
                    : 'No image data in response.';

                throw new RuntimeException('Cloudflare Workers AI did not return image data: '.$detail);
            }

            return [
                'mime' => 'image/jpeg',
                'data' => $image,
            ];
        } catch (RequestException $e) {
            $message = $this->messageFromCloudflareResponse($e);
            throw new RuntimeException('Cloudflare Workers AI error: '.$message, 0, $e);
        }
    }

    private function messageFromCloudflareResponse(RequestException $e): string
    {
        $json = $e->response?->json();
        if (! is_array($json)) {
            return $e->getMessage();
        }

        $errors = $json['errors'] ?? [];
        if (is_array($errors) && $errors !== []) {
            $parts = [];
            foreach ($errors as $error) {
                if (is_array($error) && isset($error['message']) && is_string($error['message'])) {
                    $parts[] = $error['message'];
                }
            }
            if ($parts !== []) {
                return implode(' ', $parts);
            }
        }

        $message = data_get($json, 'messages.0.message');
        if (is_string($message) && $message !== '') {
            return $message;
        }

        return $e->getMessage();
    }
}
