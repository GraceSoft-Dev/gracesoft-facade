{{-- <x-gs::alert variant="warning" title="Storage almost full">You have used 92%.</x-gs::alert> --}}
@props(['variant' => 'info', 'title' => null])
@php
    $icons = [
        'info' => '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
        'success' => '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
        'warning' => '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
        'danger' => '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/>',
        'neutral' => '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
        'brand' => '<path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.14-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.14a.5.5 0 0 1 .96 0L14.06 8.5A2 2 0 0 0 15.5 9.94l6.14 1.58a.5.5 0 0 1 0 .96L15.5 14.06a2 2 0 0 0-1.44 1.44l-1.58 6.14a.5.5 0 0 1-.96 0z"/>',
    ];
@endphp
@if(config('facade.markup') === '2.x')
@php($tone = ['danger' => 'error', 'neutral' => 'info', 'brand' => 'info'][$variant] ?? $variant)
<div data-alert data-variant="{{ $tone }}" {{ $attributes->merge(['role' => $tone === 'error' ? 'alert' : 'status']) }}>
    <div>
        @if($title)<p><strong>{{ $title }}</strong></p>@endif
        <p>{{ $slot }}</p>
    </div>
</div>
@else
<div {{ $attributes->class(['gs-alert', 'gs-alert--'.$variant])->merge(['role' => $variant === 'danger' ? 'alert' : 'status']) }}>
    <svg class="gs-alert__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{!! $icons[$variant] ?? $icons['info'] !!}</svg>
    <div class="gs-alert__content">
        @if($title)<p class="gs-alert__title">{{ $title }}</p>@endif
        <p class="gs-alert__body">{{ $slot }}</p>
    </div>
</div>
@endif
