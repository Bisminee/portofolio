<?php

namespace App\Support;

final class ImageSize
{
    /**
     * Intrinsic dimensions for a public image, cached per request.
     *
     * @return array{width: int, height: int}
     */
    public static function for(string $relativePath, int $fallbackWidth = 1200, int $fallbackHeight = 900): array
    {
        static $sizes = [];

        $relativePath = ltrim($relativePath, '/');

        if (isset($sizes[$relativePath])) {
            return $sizes[$relativePath];
        }

        $file = public_path($relativePath);
        $size = is_file($file) ? @getimagesize($file) : false;

        return $sizes[$relativePath] = $size === false
            ? ['width' => $fallbackWidth, 'height' => $fallbackHeight]
            : ['width' => (int) $size[0], 'height' => (int) $size[1]];
    }
}
