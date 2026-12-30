{{--
    One request followed through the office. The pictures and the live scene come from the same
    3D model (resources/js/office). Without JavaScript the first picture and all the words remain.
    $variant: "hero" (compact) or "walk" (full walkthrough)
--}}
@php
    $variant ??= 'walk';
    $at = fn (string $file) => asset("assets/office/{$file}.webp");
    $steps = [
        ['overview', $variant === 'hero' ? 'Request' : 'The request', '“Can you move my delivery to Friday?”', null],
        ['intake', 'Intake', 'The intake agent finds the order and passes on the requested date.', null],
        ['scheduling', 'Scheduling', 'The scheduling agent finds Friday at 2 pm and drafts a reply.', 'Friday is full. The scheduling agent marks two other openings and books neither.'],
        ['review', $variant === 'hero' ? 'Review' : 'Human review', 'Your dispatcher checks the change. The booking and reply are still on hold.', 'Your dispatcher sees both alternatives and decides what to offer. Nothing has been booked or sent.'],
    ];
@endphp
<div class="office office-{{ $variant }}" data-office data-assets="{{ asset('assets/office') }}/">
    <div class="office-stage">
        <picture>
            <source media="(max-width: 767px)" srcset="{{ $at('tall-overview-small') }} 500w, {{ $at('tall-overview') }} 1000w" sizes="100vw" width="1000" height="800">
            <img src="{{ $at('wide-overview') }}" srcset="{{ $at('wide-overview-small') }} 800w, {{ $at('wide-overview') }} 1600w"
                 sizes="(min-width: 1000px) 62vw, 100vw" width="1600" height="1060" fetchpriority="high"
                 alt="A sunlit office seen from above, open on one side: two desks, a glass partition, and two armchairs at a review table. A copper folder lies on the first desk.">
        </picture>
    </div>
    <div class="office-guide">
        <p class="note">Illustrative workflow</p>
        <ol class="office-steps">
            @foreach ($steps as $i => [$file, $name, $text, $full])
                <li data-step="{{ $file }}">
                    <div class="step-name"><span class="num">{{ $i + 1 }}</span> <span class="label">{{ $name }}</span></div>
                    <p data-plan="open">{{ $text }}</p>
                    @if ($full)
                        <p data-plan="full"><span class="only-plain">If Friday is full: </span>{{ $full }}</p>
                    @endif
                </li>
            @endforeach
        </ol>
        <div class="office-controls" hidden>
            <button type="button" class="btn btn-line btn-small" data-go="back">Previous</button>
            <button type="button" class="btn btn-line btn-small" data-go="next">Next</button>
            @if ($variant === 'walk')
                <button type="button" class="btn btn-line btn-small" data-go="full" aria-pressed="false">What if Friday is full?</button>
            @endif
            <button type="button" class="link" data-go="live" hidden>View in 3D</button>
        </div>
        <p class="sr" aria-live="polite" data-said></p>
    </div>
</div>
