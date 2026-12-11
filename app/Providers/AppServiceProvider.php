<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // Di belakang reverse proxy (Nginx aaPanel → container): bila APP_URL https,
        // paksa semua URL (aset Vite, asset(), url()) memakai https agar tidak diblokir browser.
        if (str_starts_with((string) config('app.url'), 'https://')) {
            URL::forceScheme('https');
        }

        // Batas chat KremesBot dihitung PER PENGUNJUNG (sesi/cookie browser), bukan hanya per IP.
        // Jadi walaupun proxy tidak meneruskan IP asli (semua terlihat satu IP), batas tidak
        // berlaku untuk semua orang sekaligus. Batas per IP dibuat longgar (Wi-Fi kampus/kantor
        // bisa dipakai banyak orang) dan hanya untuk mencegah penyalahgunaan.
        RateLimiter::for('kremesbot', function (Request $request) {
            $visitor = $request->hasSession() ? $request->session()->getId() : null;
            $tooMany = fn () => response()->json(['reply' => null, 'error' => 'Terlalu banyak pesan, coba lagi sebentar.'], 429);

            return [
                Limit::perMinute((int) config('ai.per_visitor_per_minute', 20))
                    ->by('kremesbot:visitor:'.($visitor ?: $request->ip()))
                    ->response($tooMany),
                Limit::perMinute((int) config('ai.per_ip_per_minute', 60))
                    ->by('kremesbot:ip:'.$request->ip())
                    ->response($tooMany),
            ];
        });
    }
}
