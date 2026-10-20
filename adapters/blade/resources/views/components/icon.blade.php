{{-- <x-gs::icon name="lucide:house" />  ·  <x-gs::icon name="ph-bold:gear" label="Settings" class="gs-icon--lg" />
     Uses the same-origin sprites copied by `npx facade icons --out public/icons` (URL: config facade.icons_sprite_url). --}}
@props(['name', 'label' => null])
@php
    if (! preg_match('/^(lucide|ph|ph-thin|ph-light|ph-bold|ph-fill|ph-duotone):([a-z0-9][a-z0-9-]*)$/', $name, $m)) {
        throw new \InvalidArgumentException("Unknown icon \"{$name}\". Use \"<set>:<icon>\", e.g. \"lucide:house\".");
    }
    $base = rtrim(config('facade.icons_sprite_url', '/icons/'), '/').'/';
@endphp
<svg {{ $attributes->class('gs-icon') }} data-icon="{{ $m[1] }}:{{ $m[2] }}" @if($label) role="img" aria-label="{{ $label }}" @else aria-hidden="true" focusable="false" @endif><use href="{{ $base.$m[1] }}.svg#{{ $m[2] }}"></use></svg>
