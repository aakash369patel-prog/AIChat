<?php

namespace App\Services;

use App\Models\AppSetting;

class AiConfigService
{
    public function geminiApiKey(): ?string
    {
        $fromDb = AppSetting::getValue('gemini_api_key');

        if ($fromDb !== null && $fromDb !== '') {
            return $fromDb;
        }

        $fromEnv = config('services.gemini.api_key');

        return is_string($fromEnv) && $fromEnv !== '' ? $fromEnv : null;
    }

    public function geminiModel(): string
    {
        $fromDb = AppSetting::getValue('gemini_model');

        if ($fromDb !== null && $fromDb !== '') {
            return $fromDb;
        }

        return (string) config('services.gemini.model', 'gemini-2.0-flash');
    }

    public function geminiImageModel(): string
    {
        $fromDb = AppSetting::getValue('gemini_image_model');

        if ($fromDb !== null && $fromDb !== '') {
            return $fromDb;
        }

        return (string) config('services.gemini.image_model', 'gemini-2.5-flash-image');
    }

    public function openAiApiKey(): ?string
    {
        $fromDb = AppSetting::getValue('openai_api_key');

        if ($fromDb !== null && $fromDb !== '') {
            return $fromDb;
        }

        $fromEnv = config('services.openai.api_key');

        return is_string($fromEnv) && $fromEnv !== '' ? $fromEnv : null;
    }

    public function openAiModel(): string
    {
        $fromDb = AppSetting::getValue('openai_model');

        if ($fromDb !== null && $fromDb !== '') {
            return $fromDb;
        }

        return (string) config('services.openai.model', 'gpt-4o-mini');
    }

    public function openAiImageModel(): string
    {
        $fromDb = AppSetting::getValue('openai_image_model');

        if ($fromDb !== null && $fromDb !== '') {
            return $fromDb;
        }

        return (string) config('services.openai.image_model', 'dall-e-3');
    }

    public function cloudflareAccountId(): ?string
    {
        $fromDb = AppSetting::getValue('cloudflare_account_id');

        if ($fromDb !== null && $fromDb !== '') {
            return $fromDb;
        }

        $fromEnv = config('services.cloudflare.account_id');

        return is_string($fromEnv) && $fromEnv !== '' ? $fromEnv : null;
    }

    public function cloudflareApiToken(): ?string
    {
        $fromDb = AppSetting::getValue('cloudflare_api_token');

        if ($fromDb !== null && $fromDb !== '') {
            return $fromDb;
        }

        $fromEnv = config('services.cloudflare.api_token');

        return is_string($fromEnv) && $fromEnv !== '' ? $fromEnv : null;
    }

    public function cloudflareImageModel(): string
    {
        $fromDb = AppSetting::getValue('cloudflare_image_model');

        if ($fromDb !== null && $fromDb !== '') {
            return $fromDb;
        }

        return (string) config('services.cloudflare.image_model', '@cf/black-forest-labs/flux-1-schnell');
    }

    public function cloudflareImageConfigured(): bool
    {
        $accountId = $this->cloudflareAccountId();
        $token = $this->cloudflareApiToken();

        return is_string($accountId) && $accountId !== ''
            && is_string($token) && $token !== '';
    }

    public function cloudflareCredentialsSource(): string
    {
        $fromDb = AppSetting::getValue('cloudflare_api_token');

        return $fromDb !== null && $fromDb !== '' ? 'database' : 'env';
    }

    public function apiKeySource(): string
    {
        $fromDb = AppSetting::getValue('gemini_api_key');

        return $fromDb !== null && $fromDb !== '' ? 'database' : 'env';
    }

    public function openAiApiKeySource(): string
    {
        $fromDb = AppSetting::getValue('openai_api_key');

        return $fromDb !== null && $fromDb !== '' ? 'database' : 'env';
    }

    public function maskSecret(?string $value): ?string
    {
        if ($value === null || $value === '') {
            return null;
        }

        $length = strlen($value);
        if ($length <= 4) {
            return str_repeat('•', 8);
        }

        return str_repeat('•', min(24, $length - 4)).substr($value, -4);
    }

    /**
     * @return array<string, mixed>
     */
    public function adminSnapshot(): array
    {
        $apiKey = $this->geminiApiKey();

        $openAiKey = $this->openAiApiKey();

        $cloudflareToken = $this->cloudflareApiToken();

        return [
            'gemini_api_key_masked' => $this->maskSecret($apiKey),
            'gemini_api_key_configured' => $apiKey !== null && $apiKey !== '',
            'gemini_api_key_source' => $this->apiKeySource(),
            'gemini_model' => $this->geminiModel(),
            'gemini_image_model' => $this->geminiImageModel(),
            'cloudflare_account_id' => $this->cloudflareAccountId(),
            'cloudflare_api_token_masked' => $this->maskSecret($cloudflareToken),
            'cloudflare_api_token_configured' => $cloudflareToken !== null && $cloudflareToken !== '',
            'cloudflare_credentials_source' => $this->cloudflareCredentialsSource(),
            'cloudflare_image_model' => $this->cloudflareImageModel(),
            'cloudflare_image_enabled' => $this->cloudflareImageConfigured(),
            'openai_api_key_masked' => $this->maskSecret($openAiKey),
            'openai_api_key_configured' => $openAiKey !== null && $openAiKey !== '',
            'openai_api_key_source' => $this->openAiApiKeySource(),
            'openai_model' => $this->openAiModel(),
            'openai_image_model' => $this->openAiImageModel(),
            'openai_backup_enabled' => $openAiKey !== null && $openAiKey !== '',
        ];
    }

    /**
     * @param  array<string, mixed>  $validated
     */
    public function persistAdminSettings(array $validated): void
    {
        if (array_key_exists('gemini_api_key', $validated) && $validated['gemini_api_key'] !== null) {
            AppSetting::setValue('gemini_api_key', $validated['gemini_api_key']);
        }

        if (array_key_exists('clear_gemini_api_key', $validated) && $validated['clear_gemini_api_key']) {
            AppSetting::setValue('gemini_api_key', null);
        }

        if (array_key_exists('gemini_model', $validated) && $validated['gemini_model'] !== null) {
            AppSetting::setValue('gemini_model', $validated['gemini_model']);
        }

        if (array_key_exists('gemini_image_model', $validated) && $validated['gemini_image_model'] !== null) {
            AppSetting::setValue('gemini_image_model', $validated['gemini_image_model']);
        }

        if (array_key_exists('openai_api_key', $validated) && $validated['openai_api_key'] !== null) {
            AppSetting::setValue('openai_api_key', $validated['openai_api_key']);
        }

        if (array_key_exists('clear_openai_api_key', $validated) && $validated['clear_openai_api_key']) {
            AppSetting::setValue('openai_api_key', null);
        }

        if (array_key_exists('openai_model', $validated) && $validated['openai_model'] !== null) {
            AppSetting::setValue('openai_model', $validated['openai_model']);
        }

        if (array_key_exists('openai_image_model', $validated) && $validated['openai_image_model'] !== null) {
            AppSetting::setValue('openai_image_model', $validated['openai_image_model']);
        }

        if (array_key_exists('cloudflare_account_id', $validated) && $validated['cloudflare_account_id'] !== null) {
            AppSetting::setValue('cloudflare_account_id', $validated['cloudflare_account_id']);
        }

        if (array_key_exists('cloudflare_api_token', $validated) && $validated['cloudflare_api_token'] !== null) {
            AppSetting::setValue('cloudflare_api_token', $validated['cloudflare_api_token']);
        }

        if (array_key_exists('clear_cloudflare_api_token', $validated) && $validated['clear_cloudflare_api_token']) {
            AppSetting::setValue('cloudflare_api_token', null);
        }

        if (array_key_exists('cloudflare_image_model', $validated) && $validated['cloudflare_image_model'] !== null) {
            AppSetting::setValue('cloudflare_image_model', $validated['cloudflare_image_model']);
        }
    }
}
