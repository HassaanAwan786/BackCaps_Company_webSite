@php
    $home = request()->routeIs('home');
    $links = [
        ['Work', route('home').'#work', request()->is('work/*'), 'work'],
        ['Services', route('home').'#services', false, 'services'],
        ['Agentic AI', route('services.agentic-ai'), request()->routeIs('services.agentic-ai'), 'agentic-ai'],
        ['Studio', route('home').'#studio', false, 'studio'],
    ];
    // Pages that carry the form keep visitors where they are.
    $start = request()->routeIs('home', 'services.agentic-ai') ? '#contact' : route('home').'#contact';
@endphp
<header @class(['bar', 'bar-over' => $home])>
    <div class="wrap">
        <a class="logo" href="{{ $home ? '#top' : route('home') }}" aria-label="BackCAPS, home">@include('partials.logo')</a>
        <nav class="bar-links" aria-label="Main">
            @foreach ($links as [$label, $href, $here, $id])
                <a href="{{ $href }}" data-for="{{ $id }}" @if ($here) aria-current="page" @endif>{{ $label }}</a>
            @endforeach
        </nav>
        <button type="button" class="clock" data-clock hidden aria-pressed="false" aria-label="Evening light"><svg viewBox="0 0 24 24" aria-hidden="true"><circle class="disc" cx="12" cy="12" r="5"/><path class="rays" d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1"/></svg></button>
        <a class="btn btn-main btn-small" href="{{ $start }}" data-pull>Start a project</a>
        <details class="sheet">
            <summary aria-label="Menu"><span></span><span></span></summary>
            <nav aria-label="Main, small screens">
                @foreach ($links as [$label, $href, $here])
                    <a href="{{ $href }}" @if ($here) aria-current="page" @endif>{{ $label }}</a>
                @endforeach
                <a href="{{ $start }}">Start a project</a>
                <a class="sheet-mail" href="mailto:{{ config('studio.email') }}">{{ config('studio.email') }}</a>
            </nav>
        </details>
    </div>
</header>
