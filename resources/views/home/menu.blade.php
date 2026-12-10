<section id="menu" class="bg-fill pt-20 sm:pt-28">
    <div class="container-apple">
        <h2 data-motion class="t-headline max-w-[46rem]">
            Menu kami. <span class="text-ink-3">Lengkap dengan harga cabang Panjer.</span>
        </h2>
        <div data-motion class="mt-8 flex flex-wrap items-center justify-between gap-4">
            <div class="no-scrollbar -mx-1 max-w-full overflow-x-auto px-1 py-1">
                <div class="segmented" data-segmented="menu" id="menu-tabs" role="tablist" aria-label="Kategori menu">
                    <span class="seg-thumb"></span>
                </div>
            </div>
            <a href="{{ url('/menu') }}" class="link-more">Lihat semua menu</a>
        </div>
    </div>

    {{-- Rak kartu dirender JS dari data (agar perubahan Admin langsung tampil) --}}
    <div id="menu-shelf" class="shelf mt-2" aria-live="polite"></div>

    <div class="container-apple flex items-center justify-between gap-3 pb-20 sm:pb-28">
        <p class="gmp-attr">Foto menu provided by <span translate="no">GoFood</span>.</p>
        <div class="flex gap-3">
        <button type="button" data-shelf-prev="menu-shelf" class="icon-btn !h-9 !w-9 !bg-fill-2 hover:!bg-line" aria-label="Geser ke kiri">
            <x-icon name="chevron_left" />
        </button>
        <button type="button" data-shelf-next="menu-shelf" class="icon-btn !h-9 !w-9 !bg-fill-2 hover:!bg-line" aria-label="Geser ke kanan">
            <x-icon name="chevron_right" />
        </button>
        </div>
    </div>
</section>
