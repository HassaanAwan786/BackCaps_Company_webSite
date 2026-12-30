@php($admin = str_starts_with($page['component'], 'Admin/'))
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" @class(['dark' => ! $admin])>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        <title inertia>{{ config('app.name', 'BackCaps') }}</title>
        @if ($admin)
            <meta name="robots" content="noindex">
            <link rel="icon" type="image/svg+xml" href="{{ asset('assets/site/mark.svg') }}">
        @else
        <meta name="description" content="A tight-knit team of engineers and designers who obsess over product quality — from the first wireframe to production-scale deployment.">

        <!-- Open Graph / Facebook -->
        <meta property="og:type" content="website">
        <meta property="og:url" content="{{ url()->current() }}">
        <meta property="og:title" content="BackCaps | Premium Product Engineering Agency">
        <meta property="og:description" content="A tight-knit team of engineers and designers who obsess over product quality. We build applications that ship.">
        <meta property="og:image" content="{{ asset('assets/images/who_1.png') }}">

        <!-- Twitter -->
        <meta property="twitter:card" content="summary_large_image">
        <meta property="twitter:url" content="{{ url()->current() }}">
        <meta property="twitter:title" content="BackCaps | Premium Product Engineering Agency">
        <meta property="twitter:description" content="A tight-knit team of engineers and designers who obsess over product quality. We build applications that ship.">
        <meta property="twitter:image" content="{{ asset('assets/images/who_1.png') }}">

        <!-- Favicon -->
        <link rel="icon" type="image/jpeg" href="{{ asset('assets/Website icons/Backcaps.jpeg') }}">
        <link rel="apple-touch-icon" href="{{ asset('assets/Website icons/Backcaps.jpeg') }}">

        <!-- Fonts -->
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:ital,wght@0,400..700;1,400..700&family=Rubik:ital,wght@0,300..900;1,300..900&display=swap" rel="stylesheet">
        @endif

        <!-- Scripts -->
        @if ($admin)
            @php(Vite::prefetch(concurrency: 3))
        @endif
        @routes
        @viteReactRefresh
        @vite(['resources/js/app.jsx', "resources/js/Pages/{$page['component']}.jsx"])
        @if ($admin)
            @vite('resources/css/admin.css')
        @endif
        @inertiaHead
    </head>
    <body class="font-sans antialiased bg-brand-dark text-white">
        @inertia
    </body>
</html>
