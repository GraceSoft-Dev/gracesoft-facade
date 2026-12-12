{{-- <x-gs::breadcrumb :items="['Home' => '/', 'Projects' => '/projects', 'Website' => null]" />
     The last item is the current page. --}}
@props(['items', 'label' => 'Breadcrumb'])
<nav aria-label="{{ $label }}" data-breadcrumb {{ $attributes }}>
    <ol>
        @foreach($items as $text => $url)
        <li>@if($loop->last)<a @if($url) href="{{ $url }}" @endif aria-current="page">{{ $text }}</a>@else<a href="{{ $url }}">{{ $text }}</a>@endif</li>
        @endforeach
    </ol>
</nav>
