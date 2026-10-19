{{-- <x-gs::stage-badge />: renders nothing when the product is stable. --}}
@php($stage = \GraceSoft\Facade\Stage::normalise(config('facade.stage')))
@if($stage !== 'stable')
<span class="gs-stage-badge gs-stage-badge--{{ $stage }}" data-gs-stage-badge>{{ \GraceSoft\Facade\Stage::LABELS[$stage] }}</span>
@endif
