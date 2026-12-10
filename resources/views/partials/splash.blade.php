{{-- Splash: logo fade-in + latar warna primer → putih → fade-out ke halaman --}}
<div id="splash" class="fixed inset-0 z-[200] grid place-items-center bg-white" aria-hidden="true">
    <div id="splash-bg" class="absolute inset-0" style="opacity:0;background:#F59E0B"></div>
    <div class="relative flex flex-col items-center">
        <img id="splash-logo" src="{{ asset('images/logo-akp.webp') }}" alt="" class="w-40 sm:w-48" style="opacity:0;filter:drop-shadow(0 20px 40px rgba(146,64,14,.35))" width="336" height="299" fetchpriority="high">
        <p id="splash-caption" class="mt-6 text-[15px] font-medium tracking-tight text-white" style="opacity:0">Nasi &amp; teh sepuasnya.</p>
    </div>
</div>
