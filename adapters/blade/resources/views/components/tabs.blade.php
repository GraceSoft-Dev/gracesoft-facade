{{-- <x-gs::tabs id="account" label="Account" selected="profile" :tabs="['profile' => 'Profile', 'security' => 'Security']">
         <x-gs::tab-panel name="profile">…</x-gs::tab-panel>
         <x-gs::tab-panel name="security">…</x-gs::tab-panel>
     </x-gs::tabs>
     vertical: tabs down the side. manual: arrows move, Enter selects. --}}
@props(['id', 'label', 'tabs', 'selected', 'vertical' => false, 'manual' => false])
<div id="{{ $id }}" data-component="tabs" @if($vertical) data-orientation="vertical" @endif @if($manual) data-activation="manual" @endif {{ $attributes }}>
    <div role="tablist" aria-label="{{ $label }}">
        @foreach($tabs as $name => $text)
        <button type="button" role="tab" id="{{ $id }}-{{ $name }}-tab" aria-selected="{{ $name === $selected ? 'true' : 'false' }}" aria-controls="{{ $id }}-{{ $name }}">{{ $text }}</button>
        @endforeach
    </div>
    {{ $slot }}
</div>
