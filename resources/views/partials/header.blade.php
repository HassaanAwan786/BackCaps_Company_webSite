@php
    $links = [
        ['Work', route('home').'#work', request()->is('work/*')],
        ['Agentic AI', route('services.agentic-ai'), request()->routeIs('services.agentic-ai')],
        ['Services', route('home').'#services', false],
        ['Studio', route('home').'#studio', false],
    ];
    // Pages that carry the form keep visitors where they are.
    $start = request()->routeIs('home', 'services.agentic-ai') ? '#contact' : route('home').'#contact';
@endphp
<header class="site-header">
    <div class="wrap">
        <a class="brand" href="{{ route('home') }}" @if (request()->routeIs('home')) aria-current="page" @endif>
            <img src="{{ asset('assets/site/mark-dark.svg') }}" alt="" width="34" height="30">
            BackCaps
        </a>
        <nav class="nav-wide" aria-label="Main">
            @foreach ($links as [$label, $href, $here])
                <a href="{{ $href }}" @if ($here) aria-current="page" @endif>{{ $label }}</a>
            @endforeach
        </nav>
        <a class="btn btn-main btn-small" href="{{ $start }}">Start a project</a>
        <details class="nav-small">
            <summary>Menu</summary>
            <nav aria-label="Main, small screens">
                @foreach ($links as [$label, $href, $here])
                    <a href="{{ $href }}" @if ($here) aria-current="page" @endif>{{ $label }}</a>
                @endforeach
                <a href="{{ $start }}">Start a project</a>
            </nav>
        </details>
    </div>
</header>
