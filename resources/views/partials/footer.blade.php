<footer class="cv-auto bg-fill text-[12px] leading-[1.4] text-ink-2">
    <div class="container-apple py-5">
        <div class="space-y-2 border-b border-black/10 pb-4 text-ink-3">
            <p>Harga di website ini adalah harga asli outlet, dapat berubah sewaktu-waktu. Free refill nasi &amp; es teh hanya berlaku untuk makan di tempat dan tidak untuk dibungkus atau berbagi porsi.</p>
            <p>Pesanan dikonfirmasi melalui WhatsApp. Ongkos kirim delivery dihitung terpisah sesuai jarak.</p>
        </div>

        <div class="flex items-center gap-2 py-3 text-[12px]">
            <img src="{{ asset('images/logo-akp-sm.webp') }}" alt="" class="h-5 w-5 object-contain" width="20" height="20" loading="lazy" decoding="async">
            <span class="text-ink-3">›</span>
            <span>Beranda</span>
        </div>

        <div class="grid grid-cols-2 gap-x-6 gap-y-6 py-2 sm:grid-cols-4">
            <div>
                <p class="mb-2 font-semibold text-ink">Menu</p>
                <ul class="space-y-1.5">
                    <li><a class="hover:underline" href="{{ url('/menu') }}">Semua Menu</a></li>
                    <li><a class="hover:underline" href="{{ url('/menu') }}">Paket Hemat</a></li>
                    <li><a class="hover:underline" href="{{ url('/menu') }}">Ayam Kremes</a></li>
                    <li><a class="hover:underline" href="{{ url('/menu') }}">Minuman</a></li>
                </ul>
            </div>
            <div>
                <p class="mb-2 font-semibold text-ink">Pesan</p>
                <ul class="space-y-1.5">
                    <li><a class="hover:underline" href="#lokasi" data-order>GrabFood &amp; GoFood</a></li>
                    <li><a class="hover:underline" href="#menu">Simulasi Pesanan</a></li>
                    <li><a class="hover:underline" href="#reservasi">Reservasi Meja</a></li>
                    {{-- <li><a class="hover:underline" href="{{ url('/promo-katering') }}">Katering Nasi Kotak</a></li> --}}
                    {{-- <li><a class="hover:underline" href="{{ url('/promo-katering') }}">Promo</a></li> --}}
                </ul>
            </div>
            <div>
                <p class="mb-2 font-semibold text-ink">Tentang</p>
                <ul class="space-y-1.5">
                    <li><a class="hover:underline" href="{{ url('/tentang-kami') }}">Cerita Kami</a></li>
                    <li><a class="hover:underline" href="{{ url('/galeri') }}">Galeri</a></li>
                    <li><a class="hover:underline" href="{{ url('/') }}#testimoni">Ulasan</a></li>
                </ul>
            </div>
            <div>
                <p class="mb-2 font-semibold text-ink">Bantuan</p>
                <ul class="space-y-1.5">
                    <li><a class="hover:underline" href="{{ url('/layanan') }}">FAQ &amp; Free Refill</a></li>
                    <li><a class="hover:underline" href="#lokasi">Cabang &amp; Lokasi</a></li>
                    <li><a class="hover:underline" href="#reservasi">Reservasi</a></li>
                    <li><a class="hover:underline" href="#" data-wa-link target="_blank" rel="noopener">WhatsApp</a></li>
                    <li><a class="hover:underline" href="#" data-store-href="tiktok" target="_blank" rel="noopener">TikTok</a></li>
                    <li><a class="hover:underline" href="#" data-store-href="linktree" target="_blank" rel="noopener">Linktree</a></li>
                </ul>
            </div>
        </div>

        <div class="mt-6 flex flex-col gap-2 border-t border-black/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p>Hak Cipta © <span data-year>2026</span> Ayam Kremes Panjer. Seluruh hak dilindungi.</p>
            <p data-store="address" class="text-ink-3">Jl. Tukad Pakerisan No. 99, Panjer, Denpasar Selatan, Kota Denpasar, Bali</p>
        </div>
    </div>
</footer>
