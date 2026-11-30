<?php

namespace App\Support;

use Illuminate\Support\Facades\Process;

class InvoiceBrandImageGenerator
{
    public static function iconSvgPath(): string
    {
        return resource_path('images/brand-mark-icon.svg');
    }

    public static function lockupSvgPath(): string
    {
        return resource_path('images/invoice-brand-lockup.svg');
    }

    public static function iconPngPath(): string
    {
        return resource_path('images/brand-mark-icon.png');
    }

    public static function defaultPath(): string
    {
        return resource_path('images/invoice-brand-lockup.png');
    }

    public static function ensureExists(?string $path = null): string
    {
        $path = $path ?? self::defaultPath();
        $dir = dirname($path);
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        self::syncRasterAssets();

        if (! is_file($path)) {
            self::generateFallback($path);
        }

        return $path;
    }

    public static function dataUri(?string $path = null): ?string
    {
        $path = self::ensureExists($path);
        if (! is_readable($path)) {
            return null;
        }

        return 'data:image/png;base64,'.base64_encode((string) file_get_contents($path));
    }

    public static function syncRasterAssets(): void
    {
        $lockupSvg = self::lockupSvgPath();
        $lockupPng = self::defaultPath();
        $iconSvg = self::iconSvgPath();
        $iconPng = self::iconPngPath();

        if (is_readable($iconSvg) && self::needsRegenerate($iconSvg, $iconPng)) {
            self::rasterizeSvg($iconSvg, $iconPng, 96, 96);
        }

        if (is_readable($lockupSvg) && self::needsRegenerate($lockupSvg, $lockupPng)) {
            self::rasterizeSvg($lockupSvg, $lockupPng, 560, 112);
        }
    }

    private static function needsRegenerate(string $source, string $target): bool
    {
        if (! is_file($target)) {
            return true;
        }

        return filemtime($source) > filemtime($target);
    }

    private static function rasterizeSvg(string $svgPath, string $pngPath, int $width, int $height): bool
    {
        $npmRoot = dirname(__DIR__, 3).DIRECTORY_SEPARATOR.'frontend';
        $command = sprintf(
            'npx --yes @resvg/resvg-js-cli "%s" "%s" --fit-width %d',
            $svgPath,
            $pngPath,
            $width,
        );

        try {
            $result = Process::path($npmRoot)->run($command);
            if ($result->successful() && is_file($pngPath)) {
                return true;
            }
        } catch (\Throwable) {
            // fall through to PHP GD fallback
        }

        return self::rasterizeSvgWithGd($svgPath, $pngPath, $width, $height);
    }

    /**
     * Fallback when Node/resvg is unavailable: icon-only via GD, lockup composited.
     */
    private static function rasterizeSvgWithGd(string $svgPath, string $pngPath, int $width, int $height): bool
    {
        if ($svgPath !== self::iconSvgPath() && $svgPath !== self::lockupSvgPath()) {
            return false;
        }

        if ($svgPath === self::lockupSvgPath()) {
            $iconPath = self::iconPngPath();
            if (! is_file($iconPath)) {
                self::rasterizeSvgWithGd(self::iconSvgPath(), $iconPath, 96, 96);
            }

            if (is_file($iconPath)) {
                self::composeLockupFromIcon($iconPath, $pngPath);

                return is_file($pngPath);
            }
        }

        self::generateIconFallback($pngPath, $width);

        return is_file($pngPath);
    }

    private static function composeLockupFromIcon(string $iconPng, string $outputPath): void
    {
        $width = 560;
        $height = 112;
        $canvas = imagecreatetruecolor($width, $height);
        imagesavealpha($canvas, true);
        $transparent = imagecolorallocatealpha($canvas, 0, 0, 0, 127);
        imagefill($canvas, 0, 0, $transparent);

        $white = imagecolorallocate($canvas, 255, 255, 255);
        $border = imagecolorallocate($canvas, 199, 210, 254);
        $jakzen = imagecolorallocate($canvas, 15, 23, 42);
        $aiA = imagecolorallocate($canvas, 56, 189, 248);
        $aiI = imagecolorallocate($canvas, 124, 58, 237);

        $scale = 2;
        $tile = 46 * $scale;
        imagefilledrectangle($canvas, 0, (int) (5 * $scale), $tile, (int) (5 * $scale) + $tile, $white);
        imagerectangle($canvas, 0, (int) (5 * $scale), $tile, (int) (5 * $scale) + $tile, $border);

        $icon = imagecreatefrompng($iconPng);
        if ($icon !== false) {
            $iconSize = (int) (32 * $scale);
            $ix = (int) (8 * $scale);
            $iy = (int) (13.25 * $scale);
            imagecopyresampled($canvas, $icon, $ix, $iy, 0, 0, $iconSize, $iconSize, imagesx($icon), imagesy($icon));
            imagedestroy($icon);
        }

        $backendRoot = dirname(__DIR__, 2);
        $fontBoldOblique = $backendRoot.'/vendor/dompdf/dompdf/lib/fonts/DejaVuSans-BoldOblique.ttf';
        $fontBold = $backendRoot.'/vendor/dompdf/dompdf/lib/fonts/DejaVuSans-Bold.ttf';

        if (is_readable($fontBoldOblique) && is_readable($fontBold)) {
            imagettftext($canvas, 19 * $scale, 0, (int) (58 * $scale), (int) (36 * $scale), $jakzen, $fontBoldOblique, 'Jakzen');
            $aiX = (int) (138 * $scale);
            imagettftext($canvas, 19 * $scale, 0, $aiX, (int) (36 * $scale), $aiA, $fontBold, 'A');
            imagettftext($canvas, 19 * $scale, 0, $aiX + (int) (16 * $scale), (int) (36 * $scale), $aiI, $fontBold, 'i');
        }

        imagepng($canvas, $outputPath);
        imagedestroy($canvas);
    }

    private static function generateIconFallback(string $outputPath, int $size): void
    {
        $image = imagecreatetruecolor($size, $size);
        imagesavealpha($image, true);
        $transparent = imagecolorallocatealpha($image, 0, 0, 0, 127);
        imagefill($image, 0, 0, $transparent);

        $navy = imagecolorallocate($image, 3, 15, 63);
        $white = imagecolorallocate($image, 255, 255, 255);
        $padding = (int) round($size * 0.08);
        self::drawChatMarkPaths($image, $padding, $padding, $size - ($padding * 2), $navy, $white);

        imagepng($image, $outputPath);
        imagedestroy($image);
    }

    private static function generateFallback(string $outputPath): void
    {
        self::composeLockupFromIcon(self::iconPngPath(), $outputPath);
    }

    /**
     * Approximate vector icon at low resolution (last-resort fallback).
     */
    private static function drawChatMarkPaths(\GdImage $image, int $x, int $y, int $size, int $navy, int $face): void
    {
        $scale = $size / 48.0;
        $cx = (int) ($x + 24 * $scale);
        imagefilledellipse($image, $cx, (int) ($y + 7 * $scale), (int) (4 * $scale), (int) (4 * $scale), $navy);
        imageline($image, $cx, (int) ($y + 9 * $scale), $cx, (int) ($y + 12 * $scale), $navy);

        $left = (int) ($x + 13.5 * $scale);
        $top = (int) ($y + 13.25 * $scale);
        imagefilledrectangle($image, $left, $top, $left + (int) (21 * $scale), $top + (int) (28 * $scale), $navy);

        $faceCy = (int) ($y + 24.5 * $scale);
        imagefilledellipse($image, (int) ($x + 24 * $scale), $faceCy, (int) (18.5 * $scale), (int) (14.5 * $scale), $face);
        $eye = (int) (2.35 * $scale);
        imagefilledellipse($image, (int) ($x + 19.75 * $scale), $faceCy, $eye * 2, $eye * 2, $navy);
        imagefilledellipse($image, (int) ($x + 28.25 * $scale), $faceCy, $eye * 2, $eye * 2, $navy);
    }
}