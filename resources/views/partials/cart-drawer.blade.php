<div id="cart-overlay" class="fixed inset-0 z-[90] hidden bg-black/40" style="opacity:0"></div>

<aside id="cart-drawer" class="fixed bottom-0 right-0 top-0 z-[100] flex w-full max-w-[440px] flex-col bg-white shadow-[-20px_0_60px_-20px_rgba(0,0,0,.25)] sm:bottom-3 sm:right-3 sm:top-3 sm:rounded-[28px]" style="transform:translateX(110%)" aria-hidden="true" aria-label="Simulasi pesanan" role="dialog">
    <div class="flex items-center justify-between px-6 pb-2 pt-6">
        <div>
            <h2 class="font-display text-[28px] font-semibold tracking-tight">Simulasi pesanan</h2>
            <p class="text-[13px] text-ink-3"><span id="cart-count-label">0 item</span> · harga di tempat</p>
        </div>
        <button id="cart-close" type="button" class="icon-btn" aria-label="Tutup simulasi">
            <x-icon name="close" class="!text-[20px]" />
        </button>
    </div>

    <div class="flex-1 overflow-y-auto px-6">
        <div id="cart-empty" class="flex h-full flex-col items-center justify-center pb-16 text-center">
            <div class="grid h-20 w-20 place-items-center rounded-full bg-fill">
                <x-icon name="shopping_bag" class="!text-[38px] text-ink-3" />
            </div>
            <p class="mt-5 text-[21px] font-semibold tracking-tight">Simulasi masih kosong.</p>
            <p class="mt-1 text-[15px] text-ink-2">Tambahkan menu untuk menghitung estimasi biaya sebelum pesan di aplikasi.</p>
            <a href="#menu" data-close-cart class="link-more mt-4">Lihat menu</a>
        </div>
        <ul id="cart-items" class="divide-y divide-black/[.07]"></ul>
    </div>

    <form id="checkout-form" class="hidden space-y-3 border-t border-black/[.07] px-6 pb-6 pt-4" novalidate>
        <label class="block">
            <span class="text-[13px] font-medium text-ink-2">Lanjut pesan dari cabang</span>
            <select name="branch" class="field mt-1.5" aria-label="Cabang"></select>
        </label>
        <div class="flex items-baseline justify-between pt-1">
            <span class="text-[17px] font-semibold">Estimasi total</span>
            <span class="font-display text-[24px] font-semibold tracking-tight">Rp<span id="cart-total">0</span></span>
        </div>
        <p class="flex items-start gap-1.5 text-[12px] leading-snug text-ink-3"><x-icon name="sell" class="mt-px !text-[14px]" />Harga sesuai menu makan di tempat cabang Panjer. Harga di GrabFood/GoFood biasanya lebih tinggi. Pemesanan tidak dilakukan di website ini.</p>
        <div class="grid grid-cols-2 gap-2 pt-1">
            <a data-app="grabfood" href="#" target="_blank" rel="noopener" aria-label="Lanjut ke GrabFood" class="btn-pill !bg-white !text-ink !shadow-[inset_0_0_0_1px_rgba(0,0,0,.12)] hover:!bg-fill"><img src="{{ asset('images/apps/grabfood.webp') }}" alt="GrabFood" height="20" class="block h-[20px] w-auto" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:'GrabFood'}))"></a>
            <a data-app="gofood" href="#" target="_blank" rel="noopener" aria-label="Lanjut ke GoFood" class="btn-pill !bg-white !text-ink !shadow-[inset_0_0_0_1px_rgba(0,0,0,.12)] hover:!bg-fill"><img src="{{ asset('images/apps/gofood.webp') }}" alt="GoFood" height="22" class="block h-[22px] w-auto" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:'GoFood'}))"></a>
        </div>
        <button type="button" id="cart-copy" class="btn-pill btn-pill-ghost w-full !text-ink !shadow-[inset_0_0_0_1px_var(--color-line)] hover:!bg-fill"><x-icon name="edit_note" class="!text-[18px]" />Salin daftar pesanan</button>
    </form>
</aside>
