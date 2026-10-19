{{-- <x-gs::logo kind="wordmark" alt="GraceSoft Capture" />
     Renders a CSS-switched light/dark pair when brand/<kind>.dark.svg exists (no flash). --}}
@props(['kind' => 'logo', 'alt'])
@php
    $url = rtrim(config('facade.brand_url', '/brand/'), '/').'/';
    $hasDark = is_file(rtrim(config('facade.brand_path'), '/\\').'/'.$kind.'.dark.svg');
    $class = 'gs-logo gs-logo--'.$kind;
@endphp
@if($hasDark)
<span class="gs-logo-swap"><img class="{{ $class }} gs-logo-swap__light" src="{{ $url.$kind }}.svg" alt="{{ $alt }}"><img class="{{ $class }} gs-logo-swap__dark" src="{{ $url.$kind }}.dark.svg" alt="{{ $alt }}"></span>
@else
<img class="{{ $class }}" src="{{ $url.$kind }}.svg" alt="{{ $alt }}" data-gs-logo data-gs-logo-dark="none">
@endif
