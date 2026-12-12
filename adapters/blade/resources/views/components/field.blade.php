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
    $v2 = config('facade.markup') === '2.x';
    $control = $v2 ? $attributes : $attributes->class(['input' => 'gs-input', 'textarea' => 'gs-textarea', 'select' => 'gs-select'][$as]);
    $value ??= old($name);
@endphp
<div @if($v2) data-field @else class="gs-field" @endif>
    <label @if(!$v2) class="gs-label" @endif for="{{ $id }}">{{ $label }}@if($hint) @if($v2)<small>{{ $hint }}</small>@else<span class="gs-label__hint">{{ $hint }}</span>@endif @endif</label>
    @if($as === 'textarea')
    <textarea id="{{ $id }}" name="{{ $name }}" {{ $control }} @if($describedBy) aria-describedby="{{ $describedBy }}" @endif @if($error) aria-invalid="true" @endif>{{ $value }}</textarea>
    @elseif($as === 'select')
    <select id="{{ $id }}" name="{{ $name }}" {{ $control }} @if($describedBy) aria-describedby="{{ $describedBy }}" @endif @if($error) aria-invalid="true" @endif>{{ $slot }}</select>
    @else
    <input id="{{ $id }}" name="{{ $name }}" type="{{ $type }}" @if(!is_null($value)) value="{{ $value }}" @endif {{ $control }} @if($describedBy) aria-describedby="{{ $describedBy }}" @endif @if($error) aria-invalid="true" @endif>
    @endif
    @if($help)<p @if($v2) data-hint @else class="gs-help" @endif id="{{ $id }}-help">{{ $help }}</p>@endif
    @if($error)<p @if($v2) data-error @else class="gs-error" @endif id="{{ $id }}-error">{{ $error }}</p>@endif
</div>
