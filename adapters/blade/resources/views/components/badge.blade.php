{{-- <x-gs::badge variant="success">Active</x-gs::badge> --}}
@props(['variant' => 'neutral'])
@if(config('facade.markup') === '2.x')
@php($tone = ['danger' => 'error'][$variant] ?? $variant)
<span data-badge @if($tone !== 'neutral') data-variant="{{ $tone }}" @endif {{ $attributes }}>{{ $slot }}</span>
@else
<span {{ $attributes->class(['gs-badge', 'gs-badge--'.$variant]) }}>{{ $slot }}</span>
@endif
