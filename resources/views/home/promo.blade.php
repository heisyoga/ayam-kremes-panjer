<section id="promo" class="cv-auto bg-fill pt-20 sm:pt-28">
    <div class="container-apple">
        <h2 data-motion class="t-headline max-w-[44rem]">
            Promo. <span class="text-ink-3">Hemat sendiri, lebih hemat lagi bareng teman.</span>
        </h2>
    </div>
    <div id="promo-shelf" class="shelf mt-4"></div>

    {{-- Konfigurator katering: disembunyikan sampai info katering tersedia (store.catering_enabled di kremes.json). --}}
    @if ($kremes['store']['catering_enabled'] ?? false)
    <div class="container-apple pb-20 pt-6 sm:pb-28">
        <div data-motion class="tile grid overflow-hidden lg:grid-cols-[1fr_1.1fr]">
            <div class="relative flex flex-col justify-between overflow-hidden bg-kremes-100 p-8 sm:p-10">
                <div class="relative z-10">
                    <p class="t-eyebrow">Katering</p>
                    <h3 class="t-headline mt-1 !text-[clamp(2.25rem,4.5vw,3.25rem)]">Nasi kotak untuk acara Anda.</h3>
                    <p class="mt-4 max-w-sm text-[17px] leading-relaxed text-ink/70">Rapat kantor, acara kampus, syukuran. Hitung estimasinya di sini, lalu konfirmasi lewat WhatsApp.</p>
                </div>
                <dl class="relative z-10 mt-10 grid grid-cols-2 gap-6">
                    <div><dt class="flex items-center gap-1.5 text-[13px] text-ink/60"><x-icon name="lunch_dining" class="!text-[17px]" />Pesanan minimal</dt><dd class="font-display text-[28px] font-semibold tracking-tight"><span data-catering-min>10</span> porsi</dd></div>
                    <div><dt class="flex items-center gap-1.5 text-[13px] text-ink/60"><x-icon name="event" class="!text-[17px]" />Pesan paling lambat</dt><dd class="font-display text-[28px] font-semibold tracking-tight">H-1</dd></div>
                </dl>
                <img src="{{ asset('images/logo-akp.webp') }}" alt="" class="pointer-events-none absolute -bottom-12 -right-10 w-60 opacity-20 sm:w-72" width="336" height="299" loading="lazy" decoding="async">
            </div>

            <form id="catering-form" class="bg-white p-8 sm:p-10">
                <p class="text-[17px] font-semibold">Pilih paket.</p>
                <div id="catering-packages" class="mt-3 grid gap-3"></div>

                <div class="mt-7 grid gap-6 sm:grid-cols-2">
                    <div>
                        <p class="text-[17px] font-semibold">Jumlah porsi.</p>
                        <div class="mt-3 flex items-center gap-3">
                            <div class="stepper">
                                <button type="button" data-portion="-10" aria-label="Kurangi 10 porsi"><x-icon name="remove" class="!text-[18px]" /></button>
                                <input id="catering-qty" type="number" min="10" step="1" value="50" class="w-14 bg-transparent text-center text-[17px] font-semibold outline-none" inputmode="numeric" aria-label="Jumlah porsi">
                                <button type="button" data-portion="10" aria-label="Tambah 10 porsi"><x-icon name="add" class="!text-[18px]" /></button>
                            </div>
                        </div>
                    </div>
                    <label class="block">
                        <span class="text-[17px] font-semibold">Tanggal acara.</span>
                        <input id="catering-date" type="date" class="field mt-3">
                    </label>
                </div>
                <input id="catering-range" type="range" min="10" max="500" step="5" value="50" class="mt-5 w-full accent-chili-600" aria-label="Geser jumlah porsi">

                <div class="mt-7 flex flex-wrap items-end justify-between gap-4 border-t border-black/10 pt-6">
                    <div>
                        <p class="text-[13px] text-ink-3">Estimasi total</p>
                        <p class="font-display text-[34px] font-semibold leading-none tracking-tight">Rp<span id="catering-total">0</span></p>
                        <p id="catering-note" class="mt-1.5 text-[13px] text-ink-3">min. 10 porsi</p>
                    </div>
                    <button type="submit" class="btn-pill"><x-icon name="chat" class="!text-[19px]" />Konsultasi via WhatsApp</button>
                </div>
            </form>
        </div>
    </div>
    @else
        <div class="pb-14 sm:pb-20"></div>
    @endif
</section>
