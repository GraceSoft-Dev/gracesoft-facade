{{-- <x-gs::check name="terms" label="I agree" />  ·  type="radio" | switch --}}
@props(['name', 'label', 'type' => 'checkbox', 'value' => '1', 'checked' => false])
@php
    $class = ['checkbox' => 'gs-checkbox', 'radio' => 'gs-radio', 'switch' => 'gs-switch'][$type];
@endphp
@if(config('facade.markup') === '2.x')
<label><input type="{{ $type === 'radio' ? 'radio' : 'checkbox' }}" name="{{ $name }}" value="{{ $value }}" @if($type === 'switch') role="switch" @endif {{ $attributes }} @checked($checked)> {{ $label }}</label>
@else
<label class="gs-check"><input type="{{ $type === 'radio' ? 'radio' : 'checkbox' }}" name="{{ $name }}" value="{{ $value }}" @if($type === 'switch') role="switch" @endif {{ $attributes->class($class) }} @checked($checked)> {{ $label }}</label>
@endif
