{{-- <x-gs::stage-banner />: slot that facade.js fills with the dismissible stage notice. --}}
@if(\GraceSoft\Facade\Stage::normalise(config('facade.stage')) !== 'stable')
<div data-gs-stage-banner></div>
@endif
