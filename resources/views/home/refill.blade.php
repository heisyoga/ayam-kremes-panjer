{{-- Free refill: teks di kiri, gambar di kanan --}}
<section id="refill" class="cv-auto bg-fill py-20 sm:py-28">
    <div class="container-apple grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div class="order-2 lg:order-1">
            <p data-motion="right" class="t-eyebrow flex items-center gap-1.5"><x-icon name="all_inclusive" class="!text-[18px]" />Free refill</p>
            <h2 data-motion="right" class="t-headline mt-2">Nasi &amp; teh sepuasnya.</h2>
            <p data-motion="right" class="t-lead mt-5">Makan di tempat? Tambah nasi dan es teh sebanyak yang Anda mau, <b>tanpa biaya tambahan</b>.</p>

            <ul data-stagger class="mt-9 space-y-4 text-[17px]">
                <li class="flex items-start gap-3.5">
                    <span class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-500/10 text-emerald-600"><x-icon name="check_circle" class="!text-[20px]" /></span>
                    <span class="pt-1.5"><b class="font-semibold">Nasi putih &amp; es teh</b> <span class="text-ink-2">bisa diisi ulang berkali-kali.</span></span>
                </li>
                <li class="flex items-start gap-3.5">
                    <span class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-500/10 text-emerald-600"><x-icon name="restaurant" class="!text-[20px]" /></span>
                    <span class="pt-1.5"><b class="font-semibold">Khusus makan di tempat</b> <span class="text-ink-2">(dine-in) di semua meja.</span></span>
                </li>
                <li class="flex items-start gap-3.5">
                    <span class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-chili-600/10 text-chili-600"><x-icon name="takeout_dining" class="!text-[20px]" /></span>
                    <span class="pt-1.5"><b class="font-semibold">Tidak untuk dibungkus</b> <span class="text-ink-2">atau dibawa pulang.</span></span>
                </li>
                <li class="flex items-start gap-3.5">
                    <span class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-chili-600/10 text-chili-600"><x-icon name="block" class="!text-[20px]" /></span>
                    <span class="pt-1.5"><b class="font-semibold">Tidak untuk berbagi porsi</b> <span class="text-ink-2">— satu refill untuk satu pemesan.</span></span>
                </li>
            </ul>
            <a data-motion="right" href="#lokasi" class="link-more mt-9">Cari cabang terdekat</a>
        </div>

        <div data-motion="left" class="relative order-1 aspect-[4/3] overflow-hidden rounded-[28px] bg-kremes-100 lg:order-2 lg:aspect-[4/5]">
            <img data-store-img="refill_image" src="{{ $kremes['store']['refill_image'] ?? asset('images/refill.jpg') }}" srcset="{{ $kremes['store']['refill_srcset'] ?? '' }}" sizes="(min-width: 1024px) 50vw, 100vw" alt="Pojok gratis refill nasi dan es teh"
                 class="h-full w-full object-cover" loading="lazy" decoding="async" width="1200" height="1500" onerror="this.remove()">
            <div class="absolute bottom-5 left-5 flex items-center gap-3 rounded-[18px] bg-white px-4 py-3 shadow-[0_10px_30px_-10px_rgba(0,0,0,.3)]">
                <span class="grid h-10 w-10 place-items-center rounded-full bg-kremes-400 text-ink"><x-icon name="all_inclusive" class="!text-[22px]" /></span>
                <div>
                    <p class="text-[15px] font-semibold leading-tight">Refill tanpa batas</p>
                    <p class="text-[12px] text-ink-3">Nasi &amp; es teh · dine-in</p>
                </div>
            </div>
        </div>
    </div>
</section>
