{{-- <x-gs::dropdown label="Actions"><x-gs::dropdown-item>Rename</x-gs::dropdown-item></x-gs::dropdown>
     align="end" lines the menu up with the button's far edge. For site navigation use a menu. --}}
@props(['label', 'align' => null, 'variant' => 'secondary'])
<div data-component="dropdown" @if($align) data-align="{{ $align }}" @endif {{ $attributes }}>
    <button type="button" data-variant="{{ $variant }}" data-dropdown-trigger aria-haspopup="menu" aria-expanded="false">{{ $label }}</button>
    <ul role="menu" data-dropdown-menu aria-label="{{ $label }}" hidden>{{ $slot }}</ul>
</div>
