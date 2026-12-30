@props(['title', 'description', 'image' => 'assets/site/share-studio.jpg', 'schema' => null])
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $title }}</title>
    <meta name="description" content="{{ $description }}">
    <meta name="theme-color" content="#f6f4ef">
    <link rel="canonical" href="{{ url()->current() }}">

    <meta property="og:type" content="website">
    <meta property="og:site_name" content="BackCaps">
    <meta property="og:url" content="{{ url()->current() }}">
    <meta property="og:title" content="{{ $title }}">
    <meta property="og:description" content="{{ $description }}">
    <meta property="og:image" content="{{ asset($image) }}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta name="twitter:card" content="summary_large_image">

    <link rel="icon" type="image/svg+xml" href="{{ asset('assets/site/mark.svg') }}">
    <link rel="apple-touch-icon" href="{{ asset('assets/site/touch-icon.png') }}">
    <link rel="preload" as="font" type="font/woff2" href="{{ Vite::asset('resources/fonts/instrument-sans.woff2') }}" crossorigin>
    {{ $head ?? '' }}
    @vite(['resources/css/studio.css', 'resources/js/studio.js'])
    @if ($schema)
        <script type="application/ld+json">{!! json_encode(['@context' => 'https://schema.org'] + $schema, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG) !!}</script>
    @endif
</head>
<body>
    <a class="skip" href="#main">Skip to content</a>
    @include('partials.header')
    <main id="main">{{ $slot }}</main>
    @include('partials.footer')
</body>
</html>
