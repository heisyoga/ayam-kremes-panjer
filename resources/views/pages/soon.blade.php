@extends('layouts.app')

@section('title', $pageTitle . ' — Ayam Kremes Panjer')

@section('content')
    <section class="grid min-h-[85vh] place-items-center bg-white px-6 pb-24 pt-40 text-center">
        <div>
            <img src="{{ asset('images/logo-akp.webp') }}" alt="" class="animate-float-soft mx-auto w-32" width="128" height="114">
            <p class="t-eyebrow mt-8">Segera hadir</p>
            <h1 class="t-headline mt-1">{{ $pageTitle }}</h1>
            <p class="t-lead mx-auto mt-4 max-w-md">Halaman ini sedang kami siapkan. Sementara itu, ringkasannya ada di beranda.</p>
            <a href="{{ url('/') }}" class="link-more mt-6">Kembali ke beranda</a>
        </div>
    </section>
@endsection
