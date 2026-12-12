{{-- <x-gs::card title="Invite a teammate" variant="elevated">…<x-slot:footer>…</x-slot:footer></x-gs::card> --}}
@props(['title' => null, 'subtitle' => null, 'variant' => null])
@if(config('facade.markup') === '2.x')
<article data-card {{ $attributes }}>
    @if($title)<h3>{{ $title }}</h3>@endif
    @if($subtitle)<p data-card-eyebrow>{{ $subtitle }}</p>@endif
    <div>{{ $slot }}</div>
    @isset($footer)
    <div data-actions>{{ $footer }}</div>
    @endisset
</article>
@else
<article {{ $attributes->class(['gs-card', 'gs-card--'.$variant => $variant]) }}>
    @if($title)
    <header class="gs-card__header">
        <h3 class="gs-card__title">{{ $title }}</h3>
        @if($subtitle)<p class="gs-card__subtitle">{{ $subtitle }}</p>@endif
    </header>
    @endif
    <div class="gs-card__body">{{ $slot }}</div>
    @isset($footer)
    <footer class="gs-card__footer">{{ $footer }}</footer>
    @endisset
</article>
@endif
