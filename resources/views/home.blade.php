@extends('layouts.app')

@section('content')
    @include('home.hero')
    @include('home.statement')
    @include('home.menu')
    @include('home.pillars')
    @include('home.about')
    @include('home.refill')
    {{-- Promo disembunyikan dulu (store.promo_enabled di kremes.json). --}}
    @if ($kremes['store']['promo_enabled'] ?? false)
        @include('home.promo')
    @endif
    @include('home.galeri')
    @include('home.testimoni')
    @include('home.lokasi')
@endsection
