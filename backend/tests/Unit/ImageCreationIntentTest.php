<?php

namespace Tests\Unit;

use App\Support\ImageCreationIntent;
use PHPUnit\Framework\TestCase;

class ImageCreationIntentTest extends TestCase
{
    public function test_detects_natural_language_create_image(): void
    {
        $this->assertTrue(ImageCreationIntent::detects('Create an image of a sunset over mountains'));
        $this->assertTrue(ImageCreationIntent::detects('please generate a picture of a cat'));
    }

    public function test_detects_slash_command(): void
    {
        $this->assertTrue(ImageCreationIntent::detects('/image red sports car'));
        $this->assertTrue(ImageCreationIntent::detects('/create-image'));
    }

    public function test_ignores_unrelated_chat(): void
    {
        $this->assertFalse(ImageCreationIntent::detects('Explain how JPEG compression works'));
        $this->assertFalse(ImageCreationIntent::detects(''));
    }

    public function test_extracts_prompt_after_phrase(): void
    {
        $this->assertSame(
            'a sunset over mountains',
            ImageCreationIntent::extractPrompt('Create an image of a sunset over mountains'),
        );
        $this->assertSame('red sports car', ImageCreationIntent::extractPrompt('/image red sports car'));
    }
}
