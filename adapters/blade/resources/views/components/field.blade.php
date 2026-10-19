{{-- <x-gs::field name="email" label="Email" type="email" help="We never share it." />
     as="textarea" | as="select" (options in the slot). The error defaults to $errors->first($name). --}}
@props([
    'name',
    'label',
    'as' => 'input',
    'type' => 'text',
    'id' => null,
    'help' => null,
    'error' => null,
    'hint' => null,
    'value' => null,
])
@php
    $id ??= 'field-'.\Illuminate\Support\Str::slug($name);
    // Laravel shares $errors with every view (ShareErrorsFromSession); components read it from there.
    $bag = $errors ?? view()->shared('errors');
    $error ??= $bag ? ($bag->first($name) ?: null) : null;
    $describedBy = collect([$error ? $id.'-error' : null, $help ? $id.'-help' : null])->filter()->implode(' ');
    $controlClass = ['input' => 'gs-input', 'textarea' => 'gs-textarea', 'select' => 'gs-select'][$as];
    $value ??= old($name);
@endphp
<div class="gs-field">
    <label class="gs-label" for="{{ $id }}">{{ $label }}@if($hint) <span class="gs-label__hint">{{ $hint }}</span>@endif</label>
    @if($as === 'textarea')
    <textarea id="{{ $id }}" name="{{ $name }}" {{ $attributes->class($controlClass) }} @if($describedBy) aria-describedby="{{ $describedBy }}" @endif @if($error) aria-invalid="true" @endif>{{ $value }}</textarea>
    @elseif($as === 'select')
    <select id="{{ $id }}" name="{{ $name }}" {{ $attributes->class($controlClass) }} @if($describedBy) aria-describedby="{{ $describedBy }}" @endif @if($error) aria-invalid="true" @endif>{{ $slot }}</select>
    @else
    <input id="{{ $id }}" name="{{ $name }}" type="{{ $type }}" @if(!is_null($value)) value="{{ $value }}" @endif {{ $attributes->class($controlClass) }} @if($describedBy) aria-describedby="{{ $describedBy }}" @endif @if($error) aria-invalid="true" @endif>
    @endif
    @if($help)<p class="gs-help" id="{{ $id }}-help">{{ $help }}</p>@endif
    @if($error)<p class="gs-error" id="{{ $id }}-error">{{ $error }}</p>@endif
</div>
