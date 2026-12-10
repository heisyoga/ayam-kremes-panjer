{{-- Galeri coverflow: foto aktif besar di tengah, tetangga mengecil & memudar --}}
<section id="galeri" class="cv-auto overflow-hidden bg-white py-20 sm:py-28">
    <div class="container-apple flex flex-wrap items-end justify-between gap-4">
        <h2 data-motion class="t-headline max-w-[40rem]">
            Galeri. <span class="text-ink-3">Suasana dan sajian kami.</span>
        </h2>
        <a data-motion href="{{ url('/galeri') }}" class="link-more">Lihat semua foto</a>
    </div>

    <div id="gallery-stage" data-motion="zoom" class="relative mt-10 select-none sm:mt-14" role="region" aria-roledescription="carousel" aria-label="Galeri foto" tabindex="0">
        <div id="gallery-track" class="relative" style="height:var(--cf-h, 420px)"></div>

        <button type="button" data-cf="prev" class="cf-btn left-3 sm:left-6" aria-label="Foto sebelumnya"><x-icon name="chevron_left" class="!text-[20px]" /></button>
        <button type="button" data-cf="next" class="cf-btn right-3 sm:right-6" aria-label="Foto berikutnya"><x-icon name="chevron_right" class="!text-[20px]" /></button>
    </div>

    <div class="mt-8 flex items-center justify-center gap-4">
        <div id="gallery-dots" class="flex items-center gap-2.5 rounded-full bg-fill-2/80 px-4 py-3"></div>
        <button type="button" id="gallery-play" class="icon-btn !bg-fill-2/80" aria-label="Jeda putar otomatis" aria-pressed="true"></button>
    </div>
</section>
