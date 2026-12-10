<header id="site-header" class="fixed inset-x-0 top-0 z-50">
    {{-- Ribbon promo: disembunyikan selama promo belum aktif (store.promo_enabled). --}}
    @if ($kremes['store']['promo_enabled'] ?? false)
    {{-- Ribbon pengumuman (store.banner_text) --}}
    <div class="ribbon overflow-hidden bg-fill">
        <p class="flex h-10 items-center justify-center gap-1.5 px-4 text-center text-[13px] text-ink-2">
            <x-icon name="sell" class="!text-[17px] text-kremes-700" />
            <span data-store="banner_text" class="truncate">Promo Mahasiswa: Paket Mahasiswa cuma Rp12.000 — tunjukkan KTM di kasir!</span>
            <a href="#promo" class="hidden shrink-0 text-chili-600 hover:underline sm:inline">Lihat promo ›</a>
        </p>
    </div>
    @endif

    <nav id="navbar" class="nav-shell mx-auto flex items-center justify-between gap-2" aria-label="Navigasi utama">
        <a href="{{ url('/') }}" class="flex shrink-0 items-center gap-2.5 rounded-full py-1 pl-1 pr-2" aria-label="Ayam Kremes Panjer — Beranda">
            <img src="{{ asset('images/logo-akp-sm.webp') }}" alt="" class="h-9 w-9 object-contain" width="36" height="36" decoding="async">
            <span class="nav-brand-text text-[15px] font-semibold tracking-tight">Ayam Kremes Panjer</span>
        </a>

        <ul id="nav-links" class="relative hidden items-center xl:flex">
            <li aria-hidden="true" class="contents"><span id="nav-indicator" class="nav-indicator"></span></li>
            <li><a class="nav-link" href="#menu">Menu</a></li>
            <li><a class="nav-link" href="#keunggulan">Keunggulan</a></li>
            <li><a class="nav-link" href="#tentang">Tentang</a></li>
            <li><a class="nav-link" href="#refill">Free Refill</a></li>
            @if ($kremes['store']['promo_enabled'] ?? false)<li><a class="nav-link" href="#promo">Promo</a></li>@endif
            <li><a class="nav-link" href="#galeri">Galeri</a></li>
            <li><a class="nav-link" href="#testimoni">Ulasan</a></li>
            <li><a class="nav-link" href="#lokasi">Cabang</a></li>
        </ul>

        <div class="flex items-center gap-1.5">
            <button id="cart-button" type="button" class="icon-btn relative !bg-transparent hover:!bg-black/5" aria-label="Buka simulasi pesanan" title="Simulasi pesanan">
                <x-icon name="shopping_bag" class="!text-[21px]" />
                <span id="cart-count" class="absolute right-0 top-0 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-chili-600 px-1 text-[10px] font-semibold text-white" style="transform:scale(0)">0</span>
            </button>
            <a href="#lokasi" data-order class="btn-pill btn-pill-sm hidden sm:inline-flex">Pesan online</a>
            <button id="menu-toggle" type="button" class="icon-btn !bg-transparent hover:!bg-black/5 xl:hidden" aria-label="Buka menu" aria-expanded="false">
                <span data-menu-icon class="grid"><x-icon name="menu" class="!text-[22px]" /></span>
            </button>
        </div>
    </nav>

    {{-- Menu mobile --}}
    <div id="mobile-menu" class="glass mx-2.5 mt-2 hidden overflow-hidden rounded-[22px] border border-white/70 shadow-[0_20px_50px_-12px_rgba(0,0,0,.25)] xl:hidden">
        <ul class="px-6 py-4 text-[26px] font-semibold tracking-tight">
            <li><a class="flex items-center gap-4 py-2" href="#menu"><x-icon name="restaurant_menu" class="!text-[24px] text-ink-3" />Menu</a></li>
            <li><a class="flex items-center gap-4 py-2" href="#keunggulan"><x-icon name="verified" class="!text-[24px] text-ink-3" />Keunggulan</a></li>
            <li><a class="flex items-center gap-4 py-2" href="#tentang"><x-icon name="storefront" class="!text-[24px] text-ink-3" />Tentang</a></li>
            <li><a class="flex items-center gap-4 py-2" href="#refill"><x-icon name="all_inclusive" class="!text-[24px] text-ink-3" />Free Refill</a></li>
            @if ($kremes['store']['promo_enabled'] ?? false)<li><a class="flex items-center gap-4 py-2" href="#promo"><x-icon name="sell" class="!text-[24px] text-ink-3" />Promo</a></li>@endif
            <li><a class="flex items-center gap-4 py-2" href="#galeri"><x-icon name="photo_library" class="!text-[24px] text-ink-3" />Galeri</a></li>
            <li><a class="flex items-center gap-4 py-2" href="#testimoni"><x-icon name="reviews" class="!text-[24px] text-ink-3" />Ulasan</a></li>
            <li><a class="flex items-center gap-4 py-2" href="#lokasi"><x-icon name="storefront" class="!text-[24px] text-ink-3" />Cabang</a></li>
        </ul>
        <div class="border-t border-black/5 px-6 py-4">
            <a href="#lokasi" data-order class="btn-pill w-full"><x-icon name="delivery_dining" class="!text-[20px]" />Pesan online</a>
        </div>
    </div>
</header>
