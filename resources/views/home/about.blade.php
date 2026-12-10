{{-- Tentang: satu gambar di kiri, judul + deskripsi di kanan --}}
<section id="tentang" class="cv-auto bg-white py-20 sm:py-28">
    <div class="container-apple grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div data-motion="right" class="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-fill sm:aspect-[4/3] lg:aspect-[4/5]">
            <img data-store-img="about_image" src="{{ $kremes['store']['about_image'] ?? asset('images/tentang.jpg') }}" srcset="{{ $kremes['store']['about_srcset'] ?? '' }}" sizes="(min-width: 1024px) 50vw, 100vw" alt="Suasana area makan di dalam Ayam Kremes Panjer"
                 class="h-full w-full object-cover" loading="lazy" decoding="async" width="1200" height="1500" onerror="this.remove()">
        </div>

        <div>
            <p data-motion="left" class="t-eyebrow flex items-center gap-1.5"><x-icon name="storefront" class="!text-[18px]" />Tentang kami</p>
            <h2 data-motion="left" class="t-headline mt-2">Dari satu wajan di Panjer.</h2>
            <p data-motion="left" class="t-lead mt-5">
                Sejak {{ $kremes['store']['since'] ?? 2008 }} kami menggoreng satu hal dengan sungguh-sungguh: <b>ayam kremes</b> yang renyahnya terdengar dan gurihnya terasa sampai suapan terakhir.
                Racikan bumbu yang sama kini hadir di <b>lima cabang</b> di Denpasar dan Jimbaran, dengan harga yang tetap ramah untuk anak kos.
            </p>

            <dl data-stagger class="mt-10 grid grid-cols-3 gap-4 border-t border-black/10 pt-8">
                <div>
                    <x-icon name="event" class="!text-[24px] text-kremes-600" />
                    <dd class="mt-3 font-display text-[28px] font-semibold leading-none tracking-tight"><span data-count="{{ $kremes['store']['since'] ?? 2008 }}" data-count-from="1990">{{ $kremes['store']['since'] ?? 2008 }}</span></dd>
                    <dt class="mt-1.5 text-[13px] text-ink-2">Mulai menggoreng</dt>
                </div>
                <div>
                    <x-icon name="storefront" class="!text-[24px] text-kremes-600" />
                    <dd class="mt-3 font-display text-[28px] font-semibold leading-none tracking-tight"><span data-count="5">5</span></dd>
                    <dt class="mt-1.5 text-[13px] text-ink-2">Cabang</dt>
                </div>
                <div>
                    <x-icon name="local_fire_department" class="!text-[24px] text-kremes-600" />
                    <dd class="mt-3 font-display text-[28px] font-semibold leading-none tracking-tight">Fresh</dd>
                    <dt class="mt-1.5 text-[13px] text-ink-2">Digoreng saat dipesan</dt>
                </div>
            </dl>
            <a data-motion="left" href="{{ url('/tentang-kami') }}" class="link-more mt-8">Baca cerita kami</a>
        </div>
    </div>
</section>
