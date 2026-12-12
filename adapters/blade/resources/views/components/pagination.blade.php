{{-- <x-gs::pagination :paginator="$invoices" /> takes paginate() or simplePaginate() results and
     renders nothing for a single page. --}}
@props(['paginator', 'label' => 'Pagination'])
@php
    $pages = [];
    if ($paginator instanceof \Illuminate\Contracts\Pagination\LengthAwarePaginator) {
        foreach (array_filter(\Illuminate\Pagination\UrlWindow::make($paginator)) as $group) {
            $pages[] = $group;
        }
    }
@endphp
@if($paginator->hasPages())
<nav aria-label="{{ $label }}" data-pagination {{ $attributes }}>
    <ul>
        <li><a @if($paginator->previousPageUrl()) href="{{ $paginator->previousPageUrl() }}" rel="prev" @else role="link" aria-disabled="true" @endif>Previous</a></li>
        @foreach($pages as $group)
        @if(!$loop->first)<li><span aria-hidden="true">…</span></li>@endif
        @foreach($group as $page => $url)
        <li><a href="{{ $url }}" aria-label="Page {{ $page }}" @if($page === $paginator->currentPage()) aria-current="page" @endif>{{ $page }}</a></li>
        @endforeach
        @endforeach
        <li><a @if($paginator->nextPageUrl()) href="{{ $paginator->nextPageUrl() }}" rel="next" @else role="link" aria-disabled="true" @endif>Next</a></li>
    </ul>
</nav>
@endif
