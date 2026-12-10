<?php

namespace App\Http\Controllers;

use App\Repositories\KremesRepository;
use Illuminate\Contracts\View\View;

/**
 * Placeholder halaman detail (PRD §4.2–4.9). Diganti satu per satu
 * dengan view khusus saat halaman detail dikerjakan.
 */
class PageController extends Controller
{
    public const PAGES = [
        'menu' => 'Menu Lengkap',
        'tentang-kami' => 'Tentang Kami',
        'galeri' => 'Galeri',
        'testimoni' => 'Testimoni',
        'promo-katering' => 'Promo & Katering',
        'layanan' => 'FAQ & Layanan',
        'kontak' => 'Kontak & Lokasi',
        'pesan' => 'Checkout Pesanan',
    ];

    public function show(string $page, KremesRepository $repo): View
    {
        return view('pages.soon', [
            'pageTitle' => self::PAGES[$page],
            'kremes' => $repo->forFrontend(),
        ]);
    }
}
