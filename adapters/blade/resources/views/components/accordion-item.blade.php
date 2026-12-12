{{-- One row of <x-gs::accordion>. A closed panel is still found by the browser's find-in-page. --}}
@aware(['level' => 3])
@props(['title', 'open' => false])
<h{{ (int) $level }}><button type="button" data-accordion-trigger aria-expanded="{{ $open ? 'true' : 'false' }}">{{ $title }}</button></h{{ (int) $level }}>
<div data-accordion-panel @if(!$open) hidden="until-found" @endif {{ $attributes }}>{{ $slot }}</div>
