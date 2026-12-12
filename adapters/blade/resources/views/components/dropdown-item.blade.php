{{-- One row of <x-gs::dropdown>: a button, or a link with href. separator: a line above it. --}}
@props(['href' => null, 'variant' => null, 'separator' => false])
@if($separator)
<li role="separator"></li>
@endif
<li role="none">
    @if($href)
    <a href="{{ $href }}" role="menuitem" @if($variant) data-variant="{{ $variant }}" @endif {{ $attributes }}>{{ $slot }}</a>
    @else
    <button type="button" role="menuitem" @if($variant) data-variant="{{ $variant }}" @endif {{ $attributes }}>{{ $slot }}</button>
    @endif
</li>
