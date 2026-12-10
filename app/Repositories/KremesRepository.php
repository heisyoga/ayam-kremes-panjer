<?php

namespace App\Repositories;

use Illuminate\Support\Facades\Cache;

/**
 * Fase 1: membaca data mock dari resources/data/kremes.json.
 * Struktur atribut identik dengan rencana tabel MySQL (PRD §7.2),
 * sehingga di fase 2 cukup mengganti isi method ini dengan query Eloquent.
 */
class KremesRepository
{
    protected function data(): array
    {
        return Cache::rememberForever('kremes.mock', function () {
            $json = file_get_contents(resource_path('data/kremes.json'));

            return json_decode($json, true, 512, JSON_THROW_ON_ERROR);
        });
    }

    public function store(): array
    {
        return $this->data()['store'];
    }

    public function categories(): array
    {
        return collect($this->data()['categories'])->sortBy('sort_order')->values()->all();
    }

    public function menus(): array
    {
        return $this->data()['menus'];
    }

    public function bestSellers(int $limit = 6): array
    {
        return collect($this->menus())->where('is_best_seller', true)->take($limit)->values()->all();
    }

    public function galleries(): array
    {
        return collect($this->data()['galleries'])->sortBy('sort_order')->values()->all();
    }

    public function testimonials(): array
    {
        return collect($this->data()['testimonials'])->where('is_approved', true)->values()->all();
    }

    public function promos(): array
    {
        if (! ($this->data()['store']['promo_enabled'] ?? false)) {
            return [];
        }

        return collect($this->data()['promos'])->where('is_active', true)->values()->all();
    }

    public function branches(): array
    {
        return $this->data()['branches'] ?? [];
    }

    public function catering(): array
    {
        return $this->data()['catering'];
    }

    /** Payload yang di-inject ke window.__KREMES__ untuk state frontend. */
    public function forFrontend(): array
    {
        return [
            'store' => $this->store(),
            'categories' => $this->categories(),
            'menus' => $this->menus(),
            'galleries' => $this->galleries(),
            'testimonials' => $this->testimonials(),
            'promos' => $this->promos(),
            'catering' => $this->catering(),
            'branches' => $this->branches(),
        ];
    }

    /** System prompt untuk AI Chat (PRD §5.2). */
    /** System prompt KremesBot (pengetahuan + guardrails), lihat App\Support\KremesAssistant. */
    public function aiSystemPrompt(): string
    {
        return (new \App\Support\KremesAssistant($this))->systemPrompt();
    }
}
