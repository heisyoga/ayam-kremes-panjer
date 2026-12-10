@php
    // Foto hero responsif: untuk URL Unsplash dibuat beberapa lebar (srcset), file lokal dipakai apa adanya.
    $heroSrc = $kremes['store']['hero_image'] ?? asset('images/hero.jpg');
    $heroIsCdn = str_contains($heroSrc, 'images.unsplash.com');
    $heroAt = fn ($w) => $heroIsCdn ? preg_replace('/([?&])w=\d+/', '${1}w=' . $w, $heroSrc) : $heroSrc;
    $heroSet = $heroIsCdn ? implode(', ', array_map(fn ($w) => $heroAt($w) . " {$w}w", [640, 960, 1280, 1600, 2048, 2560])) : ($kremes['store']['hero_srcset'] ?? '');
@endphp
<section id="top" class="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-[#1a120b] text-white" data-dark-hero>
    {{-- Foto latar (store.hero_image) --}}
    <div id="hero-bg-wrap" class="absolute inset-0 -z-10">
        <img id="hero-bg" src="{{ $heroAt(1600) }}" srcset="{{ $heroSet }}" sizes="100vw" alt="Suasana area makan Ayam Kremes Panjer"
             class="h-full w-full object-cover" fetchpriority="high" decoding="async" onerror="this.remove()">
    </div>
    <div class="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/45 to-black/30"></div>
        <div id="hero-shade" class="absolute inset-0 bg-black" style="opacity:0"></div>
    </div>

    <div id="hero-content" class="container-apple w-full pb-12 pt-40 sm:pb-16">
        <h1 class="t-hero max-w-3xl">
            <span data-hero-line class="block">Renyah. Gurih.</span>
            <span data-hero-line class="block text-kremes-400">Nasi &amp; teh sepuasnya.</span>
        </h1>
        <p data-hero class="mt-4 max-w-xl text-[clamp(1.1rem,1.8vw,1.35rem)] leading-[1.45] tracking-tight text-white/80">
            Ayam goreng kremes khas Panjer, paket nasi mulai <b class="font-semibold text-white">Rp18rb</b>. Makan di tempat, nasi dan es teh bisa <b class="font-semibold text-white">refill sepuasnya</b>.
        </p>
        <div data-hero class="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
            <a href="#lokasi" data-order class="btn-pill"><x-icon name="delivery_dining" class="!text-[20px]" />Pesan online</a>
            <a href="#" data-wa-reserve target="_blank" rel="noopener" class="link-more !text-white"><x-icon name="event" class="!text-[20px] mr-1" />Reservasi via WhatsApp</a>
        </div>

        <dl data-hero class="mt-14 grid max-w-2xl grid-cols-3 border-t border-white/20 pt-6 sm:mt-20">
            <div>
                <dd class="font-display text-[clamp(1.75rem,4vw,2.5rem)] font-semibold leading-none tracking-tight"><span data-count="5">5</span> cabang</dd>
                <dt class="mt-2 flex items-center gap-1.5 text-[13px] text-white/60"><x-icon name="storefront" class="!text-[16px]" />Denpasar &amp; Jimbaran</dt>
            </div>
            <div class="border-l border-white/20 pl-5">
                <dd class="font-display text-[clamp(1.75rem,4vw,2.5rem)] font-semibold leading-none tracking-tight"><x-icon name="all_inclusive" class="!text-[1em] !w-[1.2em] !align-[-0.12em]" /></dd>
                <dt class="mt-2 flex items-center gap-1.5 text-[13px] text-white/60"><x-icon name="rice_bowl" class="!text-[16px]" />Refill nasi &amp; es teh</dt>
            </div>
            <div class="border-l border-white/20 pl-5">
                <dd class="font-display text-[clamp(1.75rem,4vw,2.5rem)] font-semibold leading-none tracking-tight">Rp<span data-count="18">18</span>rb</dd>
                <dt class="mt-2 flex items-center gap-1.5 text-[13px] text-white/60"><x-icon name="payments" class="!text-[16px]" />Paket nasi mulai</dt>
            </div>
        </dl>
    </div>

    <a href="#menu" data-hero class="absolute bottom-6 right-6 hidden h-11 w-11 place-items-center rounded-full border border-white/30 text-white/80 transition hover:bg-white/10 sm:grid" aria-label="Gulir ke menu">
        <span data-scroll-cue class="grid"><x-icon name="arrow_downward" /></span>
    </a>
</section>
