{{-- <x-gs::modal id="rename" title="Rename project">…<x-slot:footer>…</x-slot:footer></x-gs::modal>
     Open with <button data-modal-open="rename">. side="right" makes it a drawer; static keeps Esc
     and the backdrop from closing it (a decision people must make). --}}
@props(['id', 'title', 'size' => null, 'side' => null, 'static' => false])
<dialog id="{{ $id }}" data-component="modal" aria-labelledby="{{ $id }}-title" @if($size) data-size="{{ $size }}" @endif @if($side) data-variant="drawer" data-side="{{ $side }}" @endif @if($static) data-dismissible="false" @endif {{ $attributes }}>
    <header>
        <h2 id="{{ $id }}-title">{{ $title }}</h2>
        <button type="button" data-close data-modal-close aria-label="Close"></button>
    </header>
    <div class="flow">{{ $slot }}</div>
    @isset($footer)
    <footer>{{ $footer }}</footer>
    @endisset
</dialog>
