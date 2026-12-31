{{-- Projects one after the other, each with a small 3D stage. $projects comes from resources/data/showcase.json --}}
@php($pictures = asset('assets/site/work').'/')
<div class="showcase">
    @foreach ($projects as $project)
        <article id="{{ $project['id'] }}">
            <div class="shelf shelf-only" data-shelf data-pictures="{{ $pictures }}">
                <div class="shelf-view" data-scene-name="{{ $project['scene'] }}">
                    <img class="on" src="{{ $pictures }}shelf-{{ $project['scene'] }}.webp" alt="" width="1200" height="750" loading="lazy" decoding="async">
                    <button type="button" class="shelf-pause" aria-label="Pause the moving picture of {{ $project['name'] }}" aria-pressed="false" hidden><svg viewBox="0 0 16 16" aria-hidden="true"><path class="hold" d="M3 2h4v12H3zM9 2h4v12H9z"/><path class="go" d="M4 2l10 6-10 6z"/></svg></button>
                </div>
            </div>
            <div>
                <h3>{{ $project['name'] }}</h3>
                <p class="about-it">{{ $project['text'] }}</p>
                <ul class="points">@foreach ($project['points'] as [$lead, $text])<li><strong>{{ $lead }}</strong> {{ $text }}</li>@endforeach</ul>
                <dl>@foreach ($project['facts'] as [$term, $value])<div><dt>{{ $term }}</dt><dd>{{ $value }}</dd></div>@endforeach</dl>
            </div>
        </article>
    @endforeach
</div>
