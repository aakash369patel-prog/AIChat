<?php

namespace App\Services;

use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Log;
use Throwable;

class AiChatService
{
    public function __construct(
        private readonly GeminiService $gemini,
        private readonly OpenAiService $openAi,
        private readonly CloudflareWorkersAiService $cloudflare,
        private readonly AiConfigService $aiConfig,
    ) {}

    public function generateReply(Collection $messages, ?string $systemContext = null): string
    {
        return $this->withGeminiFallback(
            fn () => $this->gemini->generateReply($messages, $systemContext),
            fn () => $this->openAi->generateReply($messages, $systemContext),
            'chat',
        );
    }

    /**
     * @return array{mime: string, data: string}
     */
    public function generateImage(
        string $prompt,
        ?string $referenceMime = null,
        ?string $referenceBase64 = null,
    ): array {
        return $this->withImageProviderChain($prompt, $referenceMime, $referenceBase64);
    }

    /**
     * @return array{mime: string, data: string}
     */
    private function withImageProviderChain(
        string $prompt,
        ?string $referenceMime,
        ?string $referenceBase64,
    ): array {
        /** @var list<array{label: string, callable(): array{mime: string, data: string}}> */
        $providers = [];

        if ($this->aiConfig->cloudflareImageConfigured()) {
            $providers[] = [
                'label' => 'cloudflare',
                'run' => fn () => $this->cloudflare->generateImage($prompt, $referenceMime, $referenceBase64),
            ];
        }

        $providers[] = [
            'label' => 'gemini',
            'run' => fn () => $this->gemini->generateImage($prompt, $referenceMime, $referenceBase64),
        ];

        $last = null;

        foreach ($providers as $index => $provider) {
            try {
                return $provider['run']();
            } catch (Throwable $e) {
                $last = $e;

                $hasMore = $index < count($providers) - 1
                    || $this->aiConfig->openAiApiKey() !== null;

                if (! $hasMore || ! $this->shouldFallbackImageProvider($e)) {
                    throw $e;
                }

                Log::warning('Image provider unavailable; trying next provider.', [
                    'provider' => $provider['label'],
                    'error' => $e->getMessage(),
                ]);
            }
        }

        if (! $this->aiConfig->openAiApiKey()) {
            throw $last ?? new \RuntimeException('No image provider is configured.');
        }

        try {
            return $this->openAi->generateImage($prompt, $referenceMime, $referenceBase64);
        } catch (Throwable $e) {
            Log::warning('OpenAI image fallback failed.', ['error' => $e->getMessage()]);

            throw $last ?? $e;
        }
    }

    /**
     * @template T
     *
     * @param  callable(): T  $primary
     * @param  callable(): T  $fallback
     * @return T
     */
    private function withGeminiFallback(callable $primary, callable $fallback, string $mode): mixed
    {
        try {
            return $primary();
        } catch (Throwable $e) {
            if (! $this->shouldFallbackToOpenAi($e)) {
                throw $e;
            }

            if (! $this->aiConfig->openAiApiKey()) {
                throw $e;
            }

            Log::warning('Gemini unavailable; using OpenAI backup.', [
                'mode' => $mode,
                'error' => $e->getMessage(),
            ]);

            return $fallback();
        }
    }

    private function shouldFallbackImageProvider(Throwable $e): bool
    {
        return $this->shouldFallbackToOpenAi($e);
    }

    public function shouldFallbackToOpenAi(Throwable $e): bool
    {
        $previous = $e->getPrevious();
        if ($previous instanceof RequestException) {
            $status = $previous->response?->status();
            if (in_array($status, [401, 403, 429, 500, 502, 503, 504], true)) {
                return true;
            }
        }

        $haystack = strtolower($e->getMessage());

        $patterns = [
            'quota',
            'resource exhausted',
            'resource_exhausted',
            'exceeded',
            'billing',
            'expired',
            'invalid api key',
            'api key not valid',
            'permission denied',
            'rate limit',
            'too many requests',
            'not configured',
            'not return image',
            'cloudflare workers ai error',
        ];

        foreach ($patterns as $pattern) {
            if (str_contains($haystack, $pattern)) {
                return true;
            }
        }

        return false;
    }
}
