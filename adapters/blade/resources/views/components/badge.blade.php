{{-- <x-gs::badge variant="success">Active</x-gs::badge> --}}
@props(['variant' => 'neutral'])
<span {{ $attributes->class(['gs-badge', 'gs-badge--'.$variant]) }}>{{ $slot }}</span>
