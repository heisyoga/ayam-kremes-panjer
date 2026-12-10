<?php

namespace App\Support;

/**
 * Ikon SVG inline (resources/icons/icons.json) — tanpa font/CDN, selalu tampil.
 * Pakai di Blade: <x-icon name="schedule" class="!text-[20px]" />  (ukuran = font-size)
 */
class Icon
{
    protected static ?array $icons = null;

    public static function svg(string $name, string $class = '', bool $fill = false): string
    {
        static::$icons ??= json_decode(file_get_contents(resource_path('icons/icons.json')), true);

        $body = static::$icons[$name] ?? static::$icons['image'];
        $fillAttr = 'none';
        if ($fill && isset(static::$icons[$name . '_fill'])) {
            $body = static::$icons[$name . '_fill'];
        } elseif ($fill) {
            $fillAttr = 'currentColor';
        }
        $class = e(trim('msr ' . $class));

        return '<svg class="' . $class . '" viewBox="0 0 24 24" fill="' . $fillAttr . '" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' . $body . '</svg>';
    }
}
