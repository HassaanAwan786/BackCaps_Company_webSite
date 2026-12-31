{{-- A small 3D stage beside a list of projects. $items: [scene, name, text, link, explanation] --}}
@php($pictures = asset('assets/site/work').'/')
<div class="shelf shelf-long" data-shelf data-pictures="{{ $pictures }}">
    <div class="shelf-side">
        <div class="shelf-view">
            <img class="on" src="{{ $pictures }}shelf-{{ $items[0][0] }}.webp" alt="" width="1200" height="750" loading="lazy" decoding="async">
            <a href="{{ $items[0][3] }}" aria-label="Open {{ $items[0][1] }}" tabindex="-1"></a>
            <button type="button" class="shelf-pause" aria-label="Pause the moving pictures" aria-pressed="false" hidden><svg viewBox="0 0 16 16" aria-hidden="true"><path class="hold" d="M3 2h4v12H3zM9 2h4v12H9z"/><path class="go" d="M4 2l10 6-10 6z"/></svg></button>
        </div>
        <div class="shelf-notes">
            @foreach ($items as $i => [, $name, $text, $link, $about])
                <div data-note @if (! $i) class="on" @endif><p class="note-title"><strong>{{ $name }}</strong> {{ $text }}</p><p>{{ $about }}</p><a class="more" href="{{ $link }}">See the project<span class="sr">: {{ $name }}</span></a></div>
            @endforeach
        </div>
    </div>
    <ul class="shelf-list">
        @foreach ($items as [$scene, $name, $text, $link])
            <li data-scene-name="{{ $scene }}"><a href="{{ $link }}"><strong>{{ $name }}</strong> <span>{{ $text }}</span></a></li>
        @endforeach
    </ul>
</div>
