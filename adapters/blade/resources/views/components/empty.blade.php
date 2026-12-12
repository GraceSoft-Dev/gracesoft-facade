{{-- <x-gs::empty title="No projects yet">Create one to get started.<x-slot:actions>…</x-slot:actions></x-gs::empty> --}}
@props(['title'])
@if(config('facade.markup') === '2.x')
<section data-card data-variant="empty" {{ $attributes }}>
    @isset($icon){{ $icon }}@endisset
    <h3>{{ $title }}</h3>
    <p>{{ $slot }}</p>
    @isset($actions)<div data-actions>{{ $actions }}</div>@endisset
</section>
@else
<div {{ $attributes->class('gs-empty') }}>
    @isset($icon)<div class="gs-empty__icon">{{ $icon }}</div>@endisset
    <h3 class="gs-empty__title">{{ $title }}</h3>
    <p class="gs-empty__body">{{ $slot }}</p>
    @isset($actions)<div class="gs-empty__actions">{{ $actions }}</div>@endisset
</div>
@endif
