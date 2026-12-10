<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

/**
 * Unduh foto menu (image_url dari GoFood) ke public/images/menu/ lalu ganti
 * image_url di resources/data/kremes.json menjadi path lokal.
 *
 *   php artisan kremes:fetch-images            # unduh yang belum lokal
 *   php artisan kremes:fetch-images --force    # unduh ulang semua dari image_source
 *   php artisan kremes:fetch-images --width=800 --quality=78
 */
class FetchMenuImages extends Command
{
    protected $signature = 'kremes:fetch-images {--force : Unduh ulang semua foto} {--width=800 : Lebar maksimum (px)} {--quality=78 : Kualitas WebP (0-100)}';

    protected $description = 'Unduh foto menu GoFood ke public/images/menu dan pakai path lokal';

    public function handle(): int
    {
        $jsonPath = resource_path('data/kremes.json');
        $data = json_decode(file_get_contents($jsonPath), true, 512, JSON_THROW_ON_ERROR);
        $dir = public_path('images/menu');
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        $canWebp = function_exists('imagecreatefromstring') && function_exists('imagewebp');
        if (! $canWebp) {
            $this->warn('Ekstensi GD dengan WebP tidak tersedia — foto disimpan apa adanya (JPEG).');
        }

        $ok = $skip = $fail = 0;
        $bar = $this->output->createProgressBar(count($data['menus']));
        $bar->start();

        foreach ($data['menus'] as &$menu) {
            $bar->advance();
            $source = $menu['image_source'] ?? $menu['image_url'] ?? null;
            if (! $source || ! str_starts_with($source, 'http')) {
                $skip++;
                continue;
            }
            $isLocal = isset($menu['image_url']) && str_starts_with($menu['image_url'], '/images/menu/')
                && is_file(public_path(ltrim($menu['image_url'], '/')));
            if ($isLocal && ! $this->option('force')) {
                $skip++;
                continue;
            }

            try {
                $res = Http::timeout(30)->retry(2, 500)->withHeaders(['User-Agent' => 'Mozilla/5.0'])->get($source);
                if (! $res->successful()) {
                    throw new \RuntimeException('HTTP ' . $res->status());
                }
                $bytes = $res->body();
                $name = $menu['slug'];

                if ($canWebp && ($img = @imagecreatefromstring($bytes))) {
                    $w = imagesx($img);
                    $h = imagesy($img);
                    $max = (int) $this->option('width');
                    if ($w > $max) {
                        $nh = (int) round($h * $max / $w);
                        $dst = imagecreatetruecolor($max, $nh);
                        imagecopyresampled($dst, $img, 0, 0, 0, 0, $max, $nh, $w, $h);
                        imagedestroy($img);
                        $img = $dst;
                    }
                    $file = "{$name}.webp";
                    imagewebp($img, "{$dir}/{$file}", (int) $this->option('quality'));
                    imagedestroy($img);
                } else {
                    $file = "{$name}.jpg";
                    file_put_contents("{$dir}/{$file}", $bytes);
                }

                $menu['image_source'] = $source;
                $menu['image_url'] = "/images/menu/{$file}";
                $ok++;
            } catch (\Throwable $e) {
                $fail++;
                $this->newLine();
                $this->warn("Gagal: {$menu['name']} — {$e->getMessage()}");
            }
        }
        unset($menu);
        $bar->finish();
        $this->newLine(2);

        file_put_contents($jsonPath, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n");
        Cache::forget('kremes.mock');

        $this->info("Selesai: {$ok} diunduh, {$skip} dilewati, {$fail} gagal.");
        if ($fail) {
            $this->line('Foto yang gagal tetap memakai URL GoFood (fallback placeholder jika tidak bisa dimuat).');
        }

        return $fail && ! $ok ? self::FAILURE : self::SUCCESS;
    }
}
