<section id="lokasi" class="cv-auto bg-white py-20 sm:py-28">
    <div class="container-apple">
        <h2 data-motion class="t-headline max-w-[44rem]">
            Cabang kami. <span class="text-ink-3">Lima lokasi di Denpasar dan Jimbaran.</span>
        </h2>

        {{-- Pilihan cabang (tombol dirender JS dari data branches) --}}
        <div data-motion class="no-scrollbar -mx-1 mt-8 max-w-full overflow-x-auto px-1 py-1">
            <div class="segmented" data-segmented="branch" id="branch-tabs" role="tablist" aria-label="Pilih cabang">
                <span class="seg-thumb"></span>
            </div>
        </div>

        <div class="mt-6 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
            <div data-motion="right" class="tile relative min-h-[340px] overflow-hidden bg-fill lg:min-h-[560px]" id="map-tile">
                {{-- Peta asli (Leaflet + OpenStreetMap) dengan pin logo. Dimuat saat bagian ini hampir terlihat. --}}
                <div id="branch-map" class="absolute inset-0 z-0" data-pin-logo="{{ asset('images/logo-akp-sm.webp') }}" aria-label="Peta lokasi cabang Ayam Kremes Panjer"></div>
                <div id="map-loading" class="pointer-events-none absolute inset-0 z-[1] grid place-items-center bg-fill text-[13px] text-ink-3 transition-opacity duration-500">Memuat peta…</div>
                <div class="absolute inset-x-4 bottom-4 z-[500] flex flex-wrap items-center justify-between gap-3 rounded-[18px] bg-white/95 p-4 shadow-[0_8px_24px_-8px_rgba(0,0,0,.2)] backdrop-blur">
                    <div data-branch-anim class="min-w-0">
                        <p class="text-[15px] font-semibold">Cabang <span data-branch="name">Panjer</span></p>
                        <p data-branch="address" class="truncate text-[13px] text-ink-2">Jl. Tukad Pakerisan No. 99E, Panjer, Denpasar Selatan</p>
                    </div>
                    <a href="#" data-branch-link="maps_url" target="_blank" rel="noopener" class="btn-pill btn-pill-sm !min-h-[36px] !px-4 !text-[14px]"><x-icon name="map" class="!text-[16px]" />Buka di Google Maps</a>
                </div>
            </div>

            <div data-motion="left" class="tile flex flex-col bg-fill p-8">
                <div class="flex items-center gap-3">
                    <img src="{{ asset('images/logo-akp-sm.webp') }}" alt="" class="h-12 w-12 object-contain" width="48" height="48" loading="lazy" decoding="async">
                    <div data-branch-anim>
                        <p class="text-[21px] font-semibold tracking-tight">Cabang <span data-branch="name">Panjer</span></p>
                        <p id="branch-hours" class="flex items-center gap-1.5 text-[14px] font-medium text-emerald-600"><x-icon name="schedule" class="!text-[16px]" /><span data-branch="hours">Buka 24 jam</span></p>
                    </div>
                </div>

                <dl class="mt-7 divide-y divide-black/10 text-[15px]">
                    <div class="pb-4" data-branch-anim>
                        <dt class="t-label flex items-center gap-1.5"><x-icon name="location_on" class="!text-[14px]" />Alamat</dt>
                        <dd data-branch="address" class="mt-1 leading-relaxed">Jl. Tukad Pakerisan No. 99E, Panjer, Denpasar Selatan</dd>
                    </div>
                    <div class="py-4" data-branch-anim>
                        <dt class="t-label flex items-center gap-1.5"><x-icon name="delivery_dining" class="!text-[14px]" />Pesan antar</dt>
                        <dd class="mt-2 flex flex-wrap gap-2">
                            <a data-branch-link="grabfood" href="#" target="_blank" rel="noopener" aria-label="Pesan lewat GrabFood" class="inline-flex h-10 items-center rounded-full px-4 text-[14px] font-medium transition active:scale-95 bg-white text-ink shadow-[inset_0_0_0_1px_rgba(0,0,0,.1)] hover:shadow-[inset_0_0_0_1px_rgba(0,0,0,.18),0_3px_10px_rgba(0,0,0,.08)]"><img src="{{ asset('images/apps/grabfood.webp') }}" alt="GrabFood" height="20" class="block h-[20px] w-auto" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:'GrabFood'}))"></a>
                            <a data-branch-link="gofood" href="#" target="_blank" rel="noopener" aria-label="Pesan lewat GoFood" class="inline-flex h-10 items-center rounded-full px-4 text-[14px] font-medium transition active:scale-95 bg-white text-ink shadow-[inset_0_0_0_1px_rgba(0,0,0,.1)] hover:shadow-[inset_0_0_0_1px_rgba(0,0,0,.18),0_3px_10px_rgba(0,0,0,.08)]"><img src="{{ asset('images/apps/gofood.webp') }}" alt="GoFood" height="22" class="block h-[22px] w-auto" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:'GoFood'}))"></a>
                        </dd>
                    </div>
                    <div class="py-4" data-branch-anim>
                        <dt class="t-label flex items-center gap-1.5"><x-icon name="call" class="!text-[14px]" />WhatsApp &amp; reservasi</dt>
                        <dd class="mt-1"><a href="#" data-tel-link class="font-medium text-ink hover:underline"><span data-store-phone>+62 812-3706-6575</span></a></dd>
                    </div>
                </dl>

                <div class="mt-auto grid gap-2 pt-4">
                    <div class="grid grid-cols-2 gap-2">
                        <a href="#reservasi" class="btn-pill btn-pill-ghost"><x-icon name="event" class="!text-[18px]" />Reservasi</a>
                        <a href="#" data-wa-link target="_blank" rel="noopener" class="btn-pill btn-pill-ghost"><x-icon name="chat" class="!text-[18px]" />WhatsApp</a>
                    </div>
                    <a href="#" data-branch-link="reviews_url" target="_blank" rel="noopener" class="link-more mt-2 justify-center text-[14px]"><x-icon name="reviews" class="!text-[17px] mr-1" />Ulasan cabang ini di Google Maps</a>
                </div>
            </div>
        </div>

        {{-- Reservasi meja → WhatsApp (nomor "WhatsApp / Reservasi" dari Linktree) --}}
        <form id="reservasi" data-motion class="tile mt-4 scroll-mt-28 bg-fill p-8 sm:p-10">
            <div class="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p class="t-eyebrow flex items-center gap-1.5"><x-icon name="event" class="!text-[18px]" />Reservasi</p>
                    <h3 class="t-title mt-1">Pesan meja untuk rombongan.</h3>
                    <p class="mt-2 max-w-lg text-[15px] text-ink-2">Isi detailnya, lalu kirim ke WhatsApp kami. Tim kami akan mengonfirmasi ketersediaan meja.</p>
                </div>
            </div>
            <div class="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_.8fr_auto]">
                <label class="block"><span class="sr-only">Cabang</span><select name="branch" class="field" aria-label="Cabang"></select></label>
                <label class="block"><span class="sr-only">Nama</span><input name="name" class="field" placeholder="Nama" autocomplete="name"></label>
                <label class="block"><span class="sr-only">Tanggal</span><input name="date" type="date" class="field" aria-label="Tanggal"></label>
                <label class="block"><span class="sr-only">Jam</span><input name="time" type="time" class="field" value="19:00" aria-label="Jam"></label>
                <div class="flex items-center justify-between gap-3 rounded-[12px] border border-line bg-white px-2 sm:col-span-2 lg:col-span-1">
                    <span class="pl-2 text-[14px] text-ink-2">Orang</span>
                    <div class="stepper !bg-transparent">
                        <button type="button" data-people="-1" aria-label="Kurangi"><x-icon name="remove" class="!text-[18px]" /></button>
                        <input name="people" type="number" min="1" max="200" value="4" class="w-10 bg-transparent text-center text-[16px] font-semibold outline-none" aria-label="Jumlah orang">
                        <button type="button" data-people="1" aria-label="Tambah"><x-icon name="add" class="!text-[18px]" /></button>
                    </div>
                </div>
            </div>
            <div class="mt-3 flex flex-col gap-3 sm:flex-row">
                <input name="note" class="field" placeholder="Catatan (opsional), mis. acara ulang tahun, butuh meja panjang">
                <button type="submit" class="btn-pill shrink-0"><x-icon name="chat" class="!text-[18px]" />Kirim reservasi</button>
            </div>
        </form>
    </div>
</section>

{{-- Ajakan penutup --}}
<section class="cv-auto relative overflow-hidden bg-black py-28 text-center text-white sm:py-40">
    <div class="container-apple relative">
        <img data-motion src="{{ asset('images/logo-akp.webp') }}" alt="" class="mx-auto w-24" width="96" height="85" loading="lazy" decoding="async">
        <h2 data-motion class="t-hero mt-8">Lapar jam 3 pagi?<br><span class="text-kremes-400">Panjer tetap buka.</span></h2>
        <div data-motion class="mt-10 flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
            <a href="#lokasi" data-order class="btn-pill"><x-icon name="delivery_dining" class="!text-[20px]" />Pesan online</a>
            <a href="#" data-wa-link target="_blank" rel="noopener" class="link-more !text-kremes-400"><x-icon name="chat" class="!text-[20px] mr-1" />Chat WhatsApp</a>
        </div>
    </div>
</section>
