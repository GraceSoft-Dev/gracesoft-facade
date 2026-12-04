{{-- Everything Facade needs in <head>: the pre-paint theme script first (CSP nonce from Vite, or
     allow the hash), then favicons, manifest and Open Graph tags. og:image is always brand/og.png. --}}
@props(['title' => null, 'description' => null, 'nonce' => null])
@php
    $init = \GraceSoft\Facade\FacadeServiceProvider::themeInit();
    $nonce ??= class_exists(\Illuminate\Support\Facades\Vite::class) ? \Illuminate\Support\Facades\Vite::cspNonce() : null;
    $icons = rtrim(config('facade.icons_url', '/'), '/').'/';
    $brand = rtrim(config('facade.brand_url', '/brand/'), '/').'/';
@endphp
<script @if($nonce) nonce="{{ $nonce }}" @endif>{!! $init['script'] !!}</script>
@if(config('facade.fonts_url'))<link rel="preload" href="{{ rtrim(config('facade.fonts_url'), '/') }}/montserrat-latin-normal.woff2" as="font" type="font/woff2" crossorigin>@endif
<link rel="icon" href="{{ $icons }}favicon.ico" sizes="48x48">
<link rel="icon" href="{{ $icons }}favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="{{ $icons }}apple-touch-icon.png">
<link rel="manifest" href="{{ $icons }}site.webmanifest">
<meta name="theme-color" media="(prefers-color-scheme: light)" content="{{ config('facade.theme_color', '#372aac') }}" data-gs-scheme="light">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="{{ config('facade.theme_color_dark', '#000000') }}" data-gs-scheme="dark">
@if($title)<meta property="og:title" content="{{ $title }}">@endif
@if($description)<meta name="description" content="{{ $description }}">
<meta property="og:description" content="{{ $description }}">@endif
<meta property="og:type" content="website">
<meta property="og:url" content="{{ url()->current() }}">
<meta property="og:image" content="{{ url($brand.'og.png') }}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
