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
@if(config('facade.markup') === '2.x')
@php
    $tone = $variant === 'ghost' ? 'tertiary' : $variant;
    $v2 = ['data-variant' => $tone, 'data-size' => $size, 'data-width' => $block ? 'full' : null];
@endphp
@if($href)
<a href="{{ $href }}" {{ $attributes->merge(array_filter($v2)) }} @if($disabled) aria-disabled="true" @endif>{{ $slot }}</a>
@else
<button type="{{ $type }}" {{ $attributes->merge(array_filter($v2)) }} @if($loading) aria-busy="true" aria-disabled="true" @elseif($disabled) disabled @endif>{{ $slot }}</button>
@endif
@else
@if($href)
<a href="{{ $href }}" {{ $attributes->class($classes) }} @if($disabled) aria-disabled="true" @endif>{{ $slot }}</a>
@else
<button type="{{ $type }}" {{ $attributes->class($classes) }} @if($loading) aria-busy="true" aria-disabled="true" @elseif($disabled) disabled @endif>{{ $slot }}</button>
@endif
@endif
