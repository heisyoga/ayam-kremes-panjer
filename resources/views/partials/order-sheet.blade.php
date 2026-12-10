{{-- Pesan online: tidak ada pemesanan via web — pilih cabang lalu lanjut ke GrabFood / GoFood --}}
<div id="order-overlay" class="fixed inset-0 z-[110] hidden bg-black/40" style="opacity:0"></div>
<section id="order-sheet" class="fixed inset-x-0 bottom-0 z-[120] hidden max-h-[88dvh] flex-col overflow-hidden rounded-t-[28px] bg-white shadow-[0_-20px_60px_-20px_rgba(0,0,0,.3)] sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-[560px] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[28px]"
         role="dialog" aria-modal="true" aria-labelledby="order-title">
    <div class="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-fill-2 sm:hidden"></div>
    <div class="flex items-start justify-between gap-4 px-6 pb-2 pt-5 sm:px-8 sm:pt-7">
        <div>
            <p class="t-eyebrow flex items-center gap-1.5 !text-[15px]"><x-icon name="delivery_dining" class="!text-[18px]" />Pesan online</p>
            <h2 id="order-title" class="mt-1 font-display text-[28px] font-semibold leading-tight tracking-tight">Pilih cabang terdekat.</h2>
            <p class="mt-1 text-[15px] text-ink-2">Pemesanan dilakukan lewat GrabFood atau GoFood.</p>
        </div>
        <button type="button" data-order-close class="icon-btn shrink-0" aria-label="Tutup"><x-icon name="close" /></button>
    </div>
    <ul id="order-branches" class="flex-1 divide-y divide-black/[.07] overflow-y-auto px-6 sm:px-8"></ul>
    <div class="flex flex-wrap items-center justify-between gap-3 border-t border-black/[.07] bg-fill px-6 py-4 text-[14px] sm:px-8">
        <span class="text-ink-2">Mau makan di tempat?</span>
        <a href="#reservasi" data-order-close class="link-more !text-[15px]">Reservasi meja</a>
    </div>
</section>
