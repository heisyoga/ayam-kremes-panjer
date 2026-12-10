<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <meta name="theme-color" content="#ffffff">
    <title>@yield('title', 'Ayam Kremes Panjer — Nasi & Teh Sepuasnya')</title>
    <meta name="description" content="Ayam Kremes Panjer — nasi &amp; teh sepuasnya. Paket ayam kremes + nasi mulai Rp18rb di 5 cabang: Panjer, Jimbaran, Pemogan, Pemecutan, dan Gunung Agung. Pesan &amp; reservasi via WhatsApp.">
    <link rel="icon" type="image/png" sizes="64x64" href="{{ asset('images/favicon.png') }}">
    <link rel="preload" as="image" href="{{ asset('images/logo-akp.webp') }}" type="image/webp">
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body class="font-sans antialiased overflow-x-hidden">
    @include('partials.splash')
    @include('partials.navbar')

    <main id="main" class="relative">
        @yield('content')
    </main>

    @include('partials.footer')
    @include('partials.cart-drawer')
    @include('partials.order-sheet')
    @include('partials.chat-widget')
    @include('partials.lightbox')

    <div id="toast-root" class="pointer-events-none fixed inset-x-0 top-20 z-[120] flex flex-col items-center gap-2 px-4"></div>

    <script>
        window.__KREMES__ = @json($kremes);
        window.__KREMES_ENDPOINTS__ = { chat: "{{ url('/api/chat') }}" };
    </script>
</body>
</html>
