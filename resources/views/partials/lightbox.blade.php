<div id="lightbox" class="fixed inset-0 z-[150] hidden flex-col items-center justify-center bg-black/95 p-4 " role="dialog" aria-modal="true" aria-label="Galeri foto" style="opacity:0">
    <button type="button" data-lb="close" class="absolute right-5 top-5 grid h-9 w-9 place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/25" aria-label="Tutup">
        <x-icon name="close" />
    </button>
    <figure id="lb-figure" class="w-full max-w-5xl">
        <div id="lb-media" class="aspect-[16/10] overflow-hidden rounded-[24px]"></div>
        <figcaption class="mt-5 text-center">
            <p id="lb-caption" class="text-[17px] font-semibold text-white"></p>
            <p id="lb-count" class="mt-1 text-[13px] text-white/50"></p>
        </figcaption>
    </figure>
    <div class="mt-6 flex gap-3">
        <button type="button" data-lb="prev" class="grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/25" aria-label="Sebelumnya">
            <x-icon name="chevron_left" class="!text-[24px]" />
        </button>
        <button type="button" data-lb="next" class="grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/25" aria-label="Berikutnya">
            <x-icon name="chevron_right" class="!text-[24px]" />
        </button>
    </div>
</div>
