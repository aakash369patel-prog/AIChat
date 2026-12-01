<?php

namespace App\Support;

final class ImageCreationIntent
{
    public static function detects(string $content): bool
    {
        $text = trim($content);
        if ($text === '') {
            return false;
        }

        if (preg_match('/^\/(?:image|img|create-image|createimage)\b/i', $text) === 1) {
            return true;
        }

        return preg_match(
            '/\b(create|generate|make|draw|render|design)\s+(?:me\s+)?(?:an?\s+)?(?:ai\s+)?(?:image|picture|photo|illustration|artwork|poster)\b/i',
            $text,
        ) === 1;
    }

    public static function extractPrompt(string $content): string
    {
        $text = trim($content);
        if ($text === '') {
            return '';
        }

        if (preg_match('/^\/(?:image|img|create-image|createimage)\s*(.*)$/is', $text, $matches) === 1) {
            return trim($matches[1]);
        }

        $patterns = [
            '/^(?:please\s+)?(?:can you\s+)?(?:could you\s+)?(?:i want (?:you )?to\s+)?(?:create|generate|make|draw|render|design)\s+(?:me\s+)?(?:an?\s+)?(?:ai\s+)?(?:image|picture|photo|illustration|artwork|poster)\s*(?:of\s+)?/iu',
            '/^(?:create|generate)\s+image\s*(?:of\s+)?/iu',
        ];

        foreach ($patterns as $pattern) {
            $stripped = preg_replace($pattern, '', $text, 1, $count);
            if ($count > 0 && is_string($stripped)) {
                return trim($stripped);
            }
        }

        return $text;
    }
}
