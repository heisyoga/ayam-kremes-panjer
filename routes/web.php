<?php

use App\Http\Controllers\Api\ChatController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\PageController;
use Illuminate\Support\Facades\Route;

Route::get('/', HomeController::class)->name('home');

// Proxy AI Chat (PRD §5.2). Diletakkan di web.php agar memakai CSRF + session,
// tanpa perlu `php artisan install:api`. Path tetap /api/chat.
Route::post('/api/chat', ChatController::class)
    ->middleware('throttle:kremesbot') // per pengunjung + per IP, lihat AppServiceProvider
    ->name('api.chat');

// Halaman detail (sementara placeholder "segera hadir").
Route::get('/{page}', [PageController::class, 'show'])
    ->whereIn('page', array_keys(PageController::PAGES))
    ->name('page');
