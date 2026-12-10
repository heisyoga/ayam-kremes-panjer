{{-- Scrollytelling: section dipin, tiga keunggulan bergantian saat di-scroll --}}
<section id="keunggulan" class="relative bg-black text-white" style="height:320vh">
    <div class="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">

        <div class="container-apple relative grid items-center gap-10 lg:grid-cols-[1fr_1.1fr]">
            <div>
                <p class="t-eyebrow !text-kremes-400">Kenapa Kremes Panjer</p>
                <h2 class="t-headline mt-2">Tiga alasan<br>untuk kembali.</h2>
                <ol id="pillar-steps" class="mt-10 hidden space-y-5 lg:block">
                    <li class="flex items-center gap-4 text-[17px] text-white/40 transition-colors duration-500" data-step="0"><span class="h-px w-8 bg-current transition-all duration-500"></span><x-icon name="schedule" class="!text-[20px]" />Buka 24 jam</li>
                    <li class="flex items-center gap-4 text-[17px] text-white/40 transition-colors duration-500" data-step="1"><span class="h-px w-8 bg-current transition-all duration-500"></span><x-icon name="rice_bowl" class="!text-[20px]" />Free refill</li>
                    <li class="flex items-center gap-4 text-[17px] text-white/40 transition-colors duration-500" data-step="2"><span class="h-px w-8 bg-current transition-all duration-500"></span><x-icon name="savings" class="!text-[20px]" />Harga mahasiswa</li>
                </ol>
            </div>

            <div class="relative h-[52vh] min-h-[340px]">
                <article data-pillar class="absolute inset-0 flex flex-col justify-center">
                    <p class="font-display text-[clamp(8rem,24vw,15rem)] font-semibold leading-[.85] tracking-[-0.05em] text-kremes-400">24</p>
                    <h3 class="t-title mt-4">jam sehari di cabang Panjer.</h3>
                    <p class="mt-3 max-w-md text-[17px] leading-relaxed text-white/60">Lembur, begadang tugas, atau pulang konser jam tiga pagi. Wajan kami tetap panas, termasuk hari libur.</p>
                </article>
                <article data-pillar class="absolute inset-0 flex flex-col justify-center" style="opacity:0">
                    <p class="font-display text-[clamp(8rem,24vw,15rem)] font-semibold leading-[.85] tracking-[-0.05em] text-kremes-400">∞</p>
                    <h3 class="t-title mt-4">Refill nasi dan es teh.</h3>
                    <p data-store="free_refill_rules" class="mt-3 max-w-md text-[17px] leading-relaxed text-white/60">Free refill nasi &amp; es teh berlaku khusus makan di tempat (dine-in). Tidak berlaku untuk dibungkus atau berbagi porsi.</p>
                </article>
                <article data-pillar class="absolute inset-0 flex flex-col justify-center" style="opacity:0">
                    <p class="font-display text-[clamp(6.5rem,19vw,12rem)] font-semibold leading-[.85] tracking-[-0.05em] text-kremes-400">18rb</p>
                    <h3 class="t-title mt-4">Harga yang ramah kantong.</h3>
                    <p class="mt-3 max-w-md text-[17px] leading-relaxed text-white/60">Paket nasi lengkap mulai Rp18.000. Kenyang tanpa harus menunggu tanggal gajian.</p>
                </article>
            </div>
        </div>

        <div class="absolute bottom-8 left-1/2 h-[3px] w-32 -translate-x-1/2 overflow-hidden rounded-full bg-white/15">
            <div id="pillar-progress" class="h-full w-full origin-left rounded-full bg-white" style="transform:scaleX(0)"></div>
        </div>
    </div>
</section>
