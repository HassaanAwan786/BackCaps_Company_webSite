@props(['name', 'lead', 'description', 'facts', 'next', 'route', 'tone'])
@php
    $schema = [
        '@type' => 'CreativeWork',
        'name' => $name,
        'description' => $description,
        'url' => route($route),
        'creator' => ['@type' => 'Organization', 'name' => 'BackCaps', 'url' => route('home')],
    ];
@endphp
<x-studio :title="$name.' | Work by BackCaps'" :description="$description" :schema="$schema">
    <article class="case case-{{ $tone }}">
        <header class="page-head">
            <div class="wrap">
                <a class="back" href="{{ route('home') }}#work">All work</a>
                <h1>{{ $name }}</h1>
                <p class="lead">{{ $lead }}</p>
                <dl class="facts">
                    @foreach ($facts as $label => $value)
                        <div><dt>{{ $label }}</dt><dd>{{ $value }}</dd></div>
                    @endforeach
                </dl>
            </div>
        </header>
        {{ $slot }}
        <footer class="wrap case-end">
            <a href="{{ route($next[0]) }}"><span>Next</span> {{ $next[1] }}</a>
            <a class="btn btn-main" href="{{ route('home') }}#contact">Start a project</a>
        </footer>
    </article>
</x-studio>
