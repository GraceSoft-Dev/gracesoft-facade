{{-- One panel of <x-gs::tabs>; `name` is its key in :tabs. --}}
@aware(['id', 'selected'])
@props(['name'])
<div role="tabpanel" id="{{ $id }}-{{ $name }}" aria-labelledby="{{ $id }}-{{ $name }}-tab" tabindex="0" @if($name !== $selected) hidden @endif {{ $attributes }}>{{ $slot }}</div>
