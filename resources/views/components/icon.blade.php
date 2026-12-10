@props(['name', 'fill' => false])
{!! \App\Support\Icon::svg($name, $attributes->get('class', ''), (bool) $fill) !!}
