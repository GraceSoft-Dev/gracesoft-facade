{{-- <x-gs::dialog id="confirm" title="Delete project?">…<x-slot:footer>…</x-slot:footer></x-gs::dialog>
     Open with <button data-gs-dialog-open="confirm"> (2.x markup: data-modal-open="confirm").
     facade.js handles focus, Esc and backdrop. --}}
@props(['id', 'title', 'size' => null, 'static' => false])
@if(config('facade.markup') === '2.x')
<x-gs::modal :id="$id" :title="$title" :size="$size" :static="$static" :attributes="$attributes">
    {{ $slot }}
    @isset($footer)
    <x-slot:footer>{{ $footer }}</x-slot:footer>
    @endisset
</x-gs::modal>
@else
<dialog id="{{ $id }}" aria-labelledby="{{ $id }}-title" {{ $attributes->class(['gs-dialog', 'gs-dialog--'.$size => $size]) }} @if($static) data-gs-dialog-static @endif>
    <header class="gs-dialog__header">
        <h2 class="gs-dialog__title" id="{{ $id }}-title">{{ $title }}</h2>
        <button type="button" class="gs-dialog__close" data-gs-dialog-close aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
    </header>
    <div class="gs-dialog__body">{{ $slot }}</div>
    @isset($footer)
    <footer class="gs-dialog__footer">{{ $footer }}</footer>
    @endisset
</dialog>
@endif
