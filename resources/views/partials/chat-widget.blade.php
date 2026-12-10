{{-- Floating chat: kapsul melebar ke kiri (width), lalu panel chat terbuka --}}
<div id="chat-root" class="fixed bottom-4 right-4 z-[80] flex flex-col items-end sm:bottom-6 sm:right-6">
    <div id="chat-teaser" class="relative bg-white mb-3 hidden max-w-[17rem] cursor-pointer rounded-[18px] border border-white/70 px-4 py-3 text-[14px] leading-snug shadow-[0_12px_40px_-10px_rgba(0,0,0,.25)]">
        <button type="button" data-teaser-close class="absolute -left-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-ink text-[12px] text-white" aria-label="Tutup">×</button>
        <span class="font-semibold">Ada pertanyaan?</span> <span class="text-ink-2">KremesBot siap bantu pilih menu, cek free refill, atau cari cabang terdekat.</span>
    </div>

    <section id="chat-panel" class="mb-3 hidden flex-col overflow-hidden rounded-[28px] border border-black/[.06] bg-white shadow-[0_30px_80px_-20px_rgba(0,0,0,.35)]"
             style="width:min(380px, calc(100vw - 2rem)); height:min(600px, calc(100dvh - 7.5rem)); transform-origin: bottom right;"
             role="dialog" aria-label="Chat dengan KremesBot">
        <header class="relative z-10 bg-white flex flex-col items-center border-b border-black/[.06] px-4 pb-3 pt-4">
            <button type="button" id="chat-reset" class="icon-btn absolute left-3 top-3 !h-8 !w-8 text-chili-600" aria-label="Mulai ulang obrolan" title="Mulai ulang"><x-icon name="refresh" class="!text-[19px]" /></button>
            <div class="grid h-12 w-12 place-items-center rounded-full bg-kremes-400">
                <img src="{{ asset('images/logo-akp-sm.webp') }}" alt="" class="h-10 w-10 object-contain" width="40" height="40" loading="lazy" decoding="async">
            </div>
            <p class="mt-1.5 text-[13px] font-semibold">KremesBot</p>
            <p class="flex items-center gap-1 text-[11px] text-ink-3"><x-icon name="bolt" class="!text-[13px] text-kremes-600" fill />Biasanya membalas seketika</p>
        </header>

        <div id="chat-messages" class="flex-1 space-y-2 overflow-y-auto px-3.5 py-4" aria-live="polite"></div>

        <div id="chat-quick" class="no-scrollbar flex gap-2 overflow-x-auto px-3.5 pb-2">
            <button type="button" data-prompt="Rekomendasi paket hemat dong" class="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-black/10 pl-2.5 pr-3.5 py-1.5 text-[13px] text-ink transition hover:bg-fill"><x-icon name="savings" class="!text-[16px] text-kremes-700" />Rekomendasi paket hemat</button>
            <button type="button" data-prompt="Aturan free refill gimana?" class="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-black/10 pl-2.5 pr-3.5 py-1.5 text-[13px] text-ink transition hover:bg-fill"><x-icon name="rice_bowl" class="!text-[16px] text-kremes-700" />Aturan free refill</button>
            <button type="button" data-prompt="Menu paling pedas apa?" class="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-black/10 pl-2.5 pr-3.5 py-1.5 text-[13px] text-ink transition hover:bg-fill"><x-icon name="local_fire_department" class="!text-[16px] text-kremes-700" />Menu paling pedas</button>
            <button type="button" data-prompt="Cabang di mana saja?" class="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-black/10 pl-2.5 pr-3.5 py-1.5 text-[13px] text-ink transition hover:bg-fill"><x-icon name="location_on" class="!text-[16px] text-kremes-700" />Cabang terdekat</button>
            <button type="button" data-prompt="Mau reservasi meja" class="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-black/10 pl-2.5 pr-3.5 py-1.5 text-[13px] text-ink transition hover:bg-fill"><x-icon name="event" class="!text-[16px] text-kremes-700" />Reservasi meja</button>
        </div>

        <form id="chat-form" class="flex items-center gap-2 px-3 pb-3 pt-1">
            <div class="flex flex-1 items-center rounded-full border border-black/15 pl-4 pr-1 focus-within:border-kremes-600">
                <input id="chat-input" type="text" autocomplete="off" maxlength="500" placeholder="Pesan" class="min-h-[38px] flex-1 bg-transparent text-[15px] outline-none" aria-label="Pesan">
                <button type="submit" class="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full bg-chili-600 text-white transition active:scale-90" aria-label="Kirim">
                    <x-icon name="arrow_upward" class="msr-bold !text-[18px]" />
                </button>
            </div>
        </form>
    </section>

    <button id="chat-bar" type="button" class="relative bg-ink flex h-14 items-center overflow-hidden rounded-full text-white shadow-[0_16px_40px_-10px_rgba(0,0,0,.45)]" style="width:56px" aria-expanded="false" aria-controls="chat-panel" aria-label="Buka chat KremesBot">
        <span data-chat-icon class="grid h-14 w-14 shrink-0 place-items-center">
            <x-icon name="forum" class="!text-[24px]" fill />
        </span>
        <span data-chat-label class="flex min-w-0 flex-1 flex-col items-start whitespace-nowrap text-left" style="opacity:0">
            <span class="text-[15px] font-semibold leading-tight">KremesBot</span>
            <span class="text-[12px] text-white/60">Asisten 24 jam</span>
        </span>
        <span data-chat-close class="mr-2.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/15" style="opacity:0">
            <x-icon name="expand_more" class="!text-[20px]" />
        </span>
        <span data-chat-dot class="absolute right-3.5 top-3.5 h-2.5 w-2.5 rounded-full bg-kremes-400 ring-2 ring-ink"></span>
    </button>
</div>
