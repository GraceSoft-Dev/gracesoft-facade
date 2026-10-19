{{-- <x-gs::button variant="primary" size="lg" block>Save</x-gs::button>  ·  href="…" renders <a> --}}
@props([
    'variant' => 'secondary',
    'size' => null,
    'href' => null,
    'type' => 'button',
    'block' => false,
    'icon' => false,
    'loading' => false,
    'disabled' => false,
])
@php
    $classes = collect([
        'gs-btn',
        'gs-btn--'.$variant,
        $size ? 'gs-btn--'.$size : null,
        $icon ? 'gs-btn--icon' : null,
        $block ? 'gs-btn--block' : null,
    ])->filter()->implode(' ');
@endphp
@if($href)
<a href="{{ $href }}" {{ $attributes->class($classes) }} @if($disabled) aria-disabled="true" @endif>{{ $slot }}</a>
@else
<button type="{{ $type }}" {{ $attributes->class($classes) }} @if($loading) aria-busy="true" aria-disabled="true" @elseif($disabled) disabled @endif>{{ $slot }}</button>
@endif
