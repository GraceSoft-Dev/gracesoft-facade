{{-- <x-gs::accordion><x-gs::accordion-item title="Does it need a build?" open>No.</x-gs::accordion-item></x-gs::accordion>
     multiple: several open at once. level: heading level of the titles (default 3). --}}
@props(['multiple' => false, 'flush' => false, 'level' => 3])
<div data-component="accordion" @if($multiple) data-multiple="true" @endif @if($flush) data-variant="flush" @endif {{ $attributes }}>{{ $slot }}</div>
