@php
    $studio = config('studio');
    $schema = [
        '@type' => 'Organization',
        'name' => 'BackCAPS',
        'legalName' => $studio['legal_name'],
        'url' => route('home'),
        'logo' => asset('assets/brand/backcaps.svg'),
        'email' => $studio['email'],
        'founder' => ['@type' => 'Person', 'name' => 'Zohaib Ahmed', 'url' => url('/zohaib').'/'],
    ];
    $pic = fn (string $file) => asset("assets/site/work/{$file}.webp");
    $hq = fn (string $file) => asset("assets/hq/{$file}.webp?v=6");
@endphp
<x-studio title="BackCAPS | Digital products and intelligent systems" :schema="$schema"
    description="BackCAPS designs and engineers mobile apps, web platforms and AI agent workflows, with people in control of key decisions.">

    <div class="world" data-world data-assets="{{ asset('assets') }}/" aria-hidden="true">
        <picture class="world-still" data-still="evening">
            <source media="(max-aspect-ratio: 1/1)" srcset="{{ $hq('hero-evening-tall') }}" width="900" height="1400">
            <img src="{{ $hq('hero-evening') }}" alt="" width="1920" height="1080" fetchpriority="high">
        </picture>
        <picture class="world-still" data-still="day">
            <source media="(max-aspect-ratio: 1/1)" srcset="{{ $hq('hero-day-tall') }}" width="900" height="1400">
            <img src="{{ $hq('hero-day') }}" alt="" width="1920" height="1080" loading="lazy">
        </picture>
    </div>

    <section class="clear hero" id="top" data-view="hero" data-adapt aria-labelledby="hero-title">
        <div class="wrap"><div data-measure>
            <h1 id="hero-title" data-lines><span>Engineering digital products.</span> <span>Building intelligent systems.</span></h1>
            <p data-rise>We design and build mobile apps, web platforms and AI agents that work alongside your team, with people making the decisions that matter.</p>
            <div class="actions" data-rise>
                <a class="btn btn-main" href="#work" data-pull>Explore our work</a>
                <a class="btn btn-line" href="#agentic-ai" data-pull>Discover agentic AI</a>
                <a class="more" href="#contact">Start a project</a>
            </div>
        </div></div>
        <p class="hero-foot wrap" data-rise><span>Scroll to walk through the office</span></p>
    </section>

    <section class="clear passage" data-adapt data-view="desks">
        <div class="wrap"><p class="statement" data-words data-measure>Products are designed, built and argued over at these desks. Here are four.</p></div>
    </section>

    <section class="work" id="work" aria-labelledby="work-title">
        <h2 id="work-title" class="sr">Selected work</h2>

        <article class="launch launch-loaders" data-launch="loaders" style="--steps: 3; --pace: 1.35">
            <div class="launch-stage">
                <picture class="launch-still" aria-hidden="true"><source media="(max-width: 899px)" srcset="{{ $pic('scene-loaders-tall') }}" width="780" height="1200"><img src="{{ $pic('scene-loaders') }}" alt="" width="1440" height="900" loading="lazy" decoding="async"></picture>
                <canvas class="launch-scene" data-scene aria-hidden="true"></canvas>
                <img class="loaders-logo" src="{{ asset('assets/brand/loaders-white.svg') }}" alt="Loaders. The future where it begins" width="833" height="338" loading="lazy" data-logo>
                <div class="slab" data-slab><img src="{{ $pic('loaders-desk') }}" srcset="{{ $pic('loaders-desk-760') }} 760w, {{ $pic('loaders-desk') }} 1440w" sizes="(min-width: 1000px) 56vw, 92vw" width="1440" height="830" alt="Loaders company workspace with deliveries, drivers and vehicles" loading="lazy" decoding="async"></div>
                @include('partials.device', ['screens' => [['loaders-book', 1500, 'Choosing a pickup and a time'], ['loaders-load', 1500, 'Describing the load'], ['loaders-way', 1500, 'A driver on the way']]])
                <div class="launch-text">
                    <h3 class="sr">Loaders</h3>
                    <p class="line">Goods transport for Pakistan, built in-house</p>
                    <ol class="beats">
                        <li><strong>Pick a vehicle by its picture.</strong> From a courier bike to a large truck.</li>
                        <li><strong>Say what’s going in it.</strong> Appliances, furniture or boxes, with help to lift them.</li>
                        <li><strong>Run the whole fleet.</strong> Orders, drivers and vehicles for transport companies.</li>
                    </ol>
                </div>
            </div>
        </article>

        <article class="launch launch-order" data-launch="order" style="--steps: 4">
            <div class="launch-stage">
                <picture class="launch-still" aria-hidden="true"><source media="(max-width: 899px)" srcset="{{ $pic('scene-order-tall') }}" width="780" height="1200"><img src="{{ $pic('scene-order') }}" alt="" width="1440" height="900" loading="lazy" decoding="async"></picture>
                <canvas class="launch-scene" data-scene aria-hidden="true"></canvas>
                @include('partials.device', ['screens' => [['order-find', 1496, 'Search with suggested dishes'], ['order-build', 1561, 'One page for size, ingredients and toppings'], ['order-type', 1487, 'Choosing delivery, dine-in or takeaway'], ['order-track', 1561, 'Tracking the order on a map']]])
                <div class="launch-text">
                    <h3>Delicacia Sphere</h3>
                    <p class="line">Food ordering, from search to door</p>
                    <ol class="beats">
                        <li><strong>Find it.</strong> Recent words and a short list, for people who know what they want.</li>
                        <li><strong>Build it.</strong> Every choice on one page, in the order you’d say it aloud.</li>
                        <li><strong>Choose how.</strong> Delivery, dine-in or takeaway, asked once.</li>
                        <li><strong>Track it.</strong> A map and four plain stages.</li>
                    </ol>
                    <a class="more" href="{{ route('work.delicacia-sphere') }}">See the ordering journey</a>
                </div>
            </div>
        </article>

        <article class="launch launch-karighar" data-launch="karighar" style="--steps: 3">
            <div class="launch-stage">
                <picture class="launch-still" aria-hidden="true"><source media="(max-width: 899px)" srcset="{{ $pic('scene-karighar-tall') }}" width="780" height="1200"><img src="{{ $pic('scene-karighar') }}" alt="" width="1440" height="900" loading="lazy" decoding="async"></picture>
                <canvas class="launch-scene" data-scene aria-hidden="true"></canvas>
                @include('partials.device', ['screens' => [['karighar-home', 1500, 'Six kinds of home service to choose from'], ['karighar-time', 1500, 'Choosing a date and a time slot'], ['karighar-list', 1500, 'Scheduled bookings, one of them confirmed']]])
                <div class="launch-text">
                    <h3>KariGhar</h3>
                    <p class="line">Home services, booked by date and time</p>
                    <ol class="beats">
                        <li><strong>Choose the job.</strong> Plumbing, wiring, carpentry, cleaning, air conditioning or paint.</li>
                        <li><strong>Pick a time.</strong> A date first, then a slot in the morning, afternoon or evening.</li>
                        <li><strong>See who’s coming.</strong> Scheduled and past bookings sit in one list.</li>
                    </ol>
                    <a class="more" href="{{ url('/zohaib/work/karighar') }}/">See the booking screens</a>
                </div>
            </div>
        </article>

        <article class="launch launch-agentcaps" data-launch="agentcaps" style="--steps: 4">
            <div class="launch-stage">
                <picture class="launch-still" aria-hidden="true"><source media="(max-width: 899px)" srcset="{{ $pic('scene-agentcaps-tall') }}" width="780" height="1200"><img src="{{ $pic('scene-agentcaps') }}" alt="" width="1440" height="900" loading="lazy" decoding="async"></picture>
                <canvas class="launch-scene" data-scene aria-hidden="true"></canvas>
                <div class="launch-text">
                    <h3>AgentCAPS</h3>
                    <p class="line">A Mac workspace where AI agents share an office, with an iPhone companion</p>
                    <ol class="beats">
                        <li><strong>See who’s working.</strong> Every agent has a desk, so you know who is busy without opening a log.</li>
                        <li><strong>Pass on only what’s needed.</strong> A handoff might carry an order number and a date. The rest stays put.</li>
                        <li><strong>A person approves.</strong> Work that makes a promise stops at the table until someone says yes.</li>
                        <li><strong>Think here or elsewhere.</strong> Models run on your own machine or through a hosted provider.</li>
                    </ol>
                    <a class="more" href="{{ url('/zohaib/work/agentcaps') }}/">Why it’s an office</a>
                </div>
            </div>
        </article>
        <p class="wrap samples">People, places and figures inside product screens are sample data. The AgentCAPS scene is an illustration of the idea and doesn’t show the app.</p>
    </section>

    <section class="more-work" id="projects" aria-labelledby="projects-title">
        <div class="wrap">
            <header>
                <h2 id="projects-title">Projects by our people</h2>
                <p>Pick one to see how it was made.</p>
            </header>
            @include('partials.shelf', ['items' => $studio['projects']])
            <h3 class="also-title">On the web</h3>
            <ul class="also-list">
                @foreach ($studio['more_work'] as [$name, $text, $link])
                    <li>
                        @if ($link)<a href="{{ $link }}" target="_blank" rel="noopener">{{ $name }}<span class="sr"> (opens in a new tab)</span></a>@else<strong>{{ $name }}</strong>@endif
                        <span>{{ $text }}</span>
                    </li>
                @endforeach
            </ul>
        </div>
    </section>

    <section class="services" id="services" aria-labelledby="services-title">
        <div class="wrap">
            <h2 id="services-title">What you can hand to us</h2>
            <div class="explorer" data-explorer>
                <ul class="explorer-list">
                    @foreach ($studio['services'] as $i => [$key, $name, $text, $see, $route])
                        <li data-service="{{ $key }}" @if (! $i) class="on" @endif>
                            <h3><button type="button" aria-expanded="{{ $i ? 'false' : 'true' }}" aria-controls="service-{{ $key }}">{{ $name }}</button></h3>
                            <div class="fold" id="service-{{ $key }}"><div>
                                <p>{{ $text }}</p>
                                @if ($route)<a class="more" href="{{ $route }}"><span class="sr">{{ $name }}: </span>{{ $see }}</a>@endif
                            </div></div>
                        </li>
                    @endforeach
                </ul>
                <div class="explorer-view" data-explorer-view aria-hidden="true"></div>
            </div>
        </div>
    </section>

    <section class="clear agents" id="agentic-ai" data-view="agents" aria-labelledby="agents-title">
        <div class="wrap agents-lead" data-adapt>
            <h2 id="agents-title" data-lines><span>What if your business had</span> <span>an intelligent workforce?</span></h2>
            <p data-rise>AI agents that share out a task, work in parallel and stop when a person has to decide. Watch a job move through the building, or pick another one.</p>
        </div>
        <div class="agents-stage" data-stage>
            @include('partials.simulator')
        </div>
        <div class="wrap agents-after" data-adapt>
            <a class="btn btn-main" href="{{ route('services.agentic-ai') }}" data-pull>How we build this for you</a>
            <a class="more" href="{{ route('home') }}?service=ai#contact" data-service-link="AI &amp; Machine Learning">Discuss an AI workflow</a>
        </div>
    </section>

    <section class="clear passage" data-adapt data-view="back" id="studio">
        <div class="wrap"><p class="statement" data-words data-measure>A small team. You talk to the people who do the work.</p></div>
    </section>

    <section class="people" id="team" aria-label="Team">
        <div class="wrap">
            <ul>
                @foreach ($studio['team'] as [$file, $name, $role, $text, $page])
                    <li data-tilt>
                        <div class="face"><img src="{{ asset("assets/site/person-{$file}-480.webp") }}" srcset="{{ asset("assets/site/person-{$file}-480.webp") }} 480w, {{ asset("assets/site/person-{$file}.webp") }} 900w" sizes="(min-width: 1000px) 18vw, 60vw" alt="Portrait of {{ $name }}" width="900" height="900" loading="lazy" decoding="async"></div>
                        <h3>{{ $name }}</h3>
                        <p class="role">{{ $role }}</p>
                        <p>{{ $text }}</p>
                        @if ($page)<a class="more" href="{{ $page }}">Portfolio<span class="sr"> of {{ $name }}</span></a>@endif
                    </li>
                @endforeach
            </ul>
            <div class="own" id="own">
                <h2>Built for ourselves</h2>
                <p>Loaders and Delicacia Sphere are our own. So are KariGhar, which books a plumber or electrician for a time that suits you, and a 3D printing lab running Bambu Lab machines.</p>
            </div>
        </div>
    </section>

    <section class="clear closing" data-adapt data-view="reception">
        <div class="wrap"><p class="statement" data-words data-measure>Come in. The door is open.</p></div>
    </section>
    @include('partials.inquiry')
</x-studio>
