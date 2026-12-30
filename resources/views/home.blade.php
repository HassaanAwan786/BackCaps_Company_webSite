@php
    $studio = config('studio');
    $schema = [
        '@type' => 'Organization',
        'name' => 'BackCaps',
        'legalName' => $studio['legal_name'],
        'url' => route('home'),
        'logo' => asset('assets/site/touch-icon.png'),
        'email' => $studio['email'],
        'founder' => ['@type' => 'Person', 'name' => 'Zohaib Ahmed', 'url' => url('/zohaib').'/'],
    ];
@endphp
<x-studio title="BackCaps | Software and AI agents that work together" :schema="$schema"
    description="BackCaps designs and builds mobile apps, web platforms and AI agent workflows, with people in control of key decisions.">

    <section class="hero" id="top">
        <div class="wrap">
            <div class="hero-text">
                <h1>We build software and AI agents that work together.</h1>
                <p>BackCaps designs mobile apps, web platforms and the workflows behind them. We connect AI agents to the tools your team uses and put people in control of key decisions.</p>
                <div class="actions">
                    <a class="btn btn-main" href="#contact">Start a project</a>
                    <a class="btn btn-line" href="{{ route('services.agentic-ai') }}#office">See the AI office</a>
                </div>
            </div>
            @include('partials.office', ['variant' => 'hero'])
        </div>
        <div class="wrap">
            <p class="proof"><span>Recent work</span> <a href="{{ route('work.hezzni') }}">Ride booking in Morocco</a> <a href="{{ route('work.backcaps-logistics') }}">Parcels and fleet dispatch</a> <a href="{{ route('work.delicacia-sphere') }}">Restaurant orders</a></p>
        </div>
    </section>

    <section class="work" id="work" aria-labelledby="work-title">
        <div class="wrap">
            <h2 id="work-title">Selected work</h2>

            <article class="story story-hezzni">
                <div class="story-art">
                    @include('partials.screen', ['kind' => 'tablet', 'file' => 'hezzni-desk', 'w' => 1438, 'h' => 909, 'alt' => 'Hezzni operations dashboard with trips, drivers and regions. All figures are sample data.'])
                    @include('partials.screen', ['file' => 'hezzni-book', 'w' => 720, 'h' => 1559, 'alt' => 'Hezzni booking screen: a street map stays in view above the choice of car, motorcycle or airport ride.'])
                </div>
                <div class="story-text">
                    <h3><a href="{{ route('work.hezzni') }}">Hezzni</a></h3>
                    <p class="lead">Ride booking for Morocco, where the map stays on screen while every choice changes around it.</p>
                    <div>
                        <p>A passenger picking a ride still needs to see where they are. Booking happens in a sheet over the map, so changing the vehicle or the time never hides the street.</p>
                        <p class="scope">iOS, Android and an operations dashboard</p>
                        <a class="more" href="{{ route('work.hezzni') }}">Read the Hezzni story</a>
                    </div>
                </div>
            </article>

            <article class="story story-parcel">
                <div class="story-text">
                    <h3><a href="{{ route('work.backcaps-logistics') }}">BackCAPS Logistics</a></h3>
                    <p class="lead">One parcel, seen by the person sending it, the person driving it and the person dispatching it.</p>
                    <div>
                        <p>Three roles usually means three disconnected tools. Here the shipment is one record, and each role gets only the part of it they act on.</p>
                        <p class="scope">In-house project. Customer app, driver app and iPad dispatch</p>
                        <a class="more" href="{{ route('work.backcaps-logistics') }}">Follow the parcel</a>
                    </div>
                </div>
                <ol class="relay">
                    <li>@include('partials.screen', ['file' => 'parcel-send', 'w' => 720, 'h' => 1558, 'sizes' => '(min-width: 1000px) 15rem, 45vw', 'alt' => 'Customer app: parcel size, number of packages and weight.'])<p>The customer describes the parcel</p></li>
                    <li>@include('partials.screen', ['kind' => 'tablet', 'file' => 'parcel-dispatch', 'w' => 906, 'h' => 772, 'alt' => 'iPad dispatch view: route on a map, a vehicle and driver, and buttons to reject or assign. Names are sample data.'])<p>The dispatcher assigns a vehicle and driver</p></li>
                    <li>@include('partials.screen', ['file' => 'parcel-driver', 'w' => 430, 'h' => 932, 'sizes' => '(min-width: 1000px) 15rem, 45vw', 'alt' => 'Driver app: a map and a switch to set each truck as available.'])<p>The driver takes the job</p></li>
                </ol>
            </article>

            <article class="story story-order">
                <div class="story-text">
                    <h3><a href="{{ route('work.delicacia-sphere') }}">Delicacia Sphere</a></h3>
                    <p class="lead">Food ordering from the first search to the door.</p>
                    <p>Size, ingredients and toppings sit on one page, so a customer sees what they are building before it reaches the basket.</p>
                    <p class="scope">In-house product. Customer, restaurant and rider views</p>
                    <a class="more" href="{{ route('work.delicacia-sphere') }}">See the ordering journey</a>
                </div>
                <div class="story-art">
                    @foreach ([['order-find', 1496, 'Search with recent keywords and suggested dishes.'], ['order-build', 1561, 'A pizza with size, ingredient and topping choices on one page.'], ['order-track', 1561, 'Order tracking on a map with an estimated time.']] as [$file, $h, $alt])
                        @include('partials.screen', ['file' => $file, 'w' => 720, 'h' => $h, 'alt' => $alt, 'sizes' => '(min-width: 1000px) 14rem, 45vw'])
                    @endforeach
                </div>
            </article>

            <div class="index">
                <h3 id="index-title">More from the team</h3>
                <ul aria-labelledby="index-title">
                    @foreach ($studio['more_work'] as [$name, $text, $type, $link])
                        <li>
                            <span class="name">@if ($link)<a href="{{ $link }}" target="_blank" rel="noopener">{{ $name }}<span class="sr"> (opens in a new tab)</span></a>@else{{ $name }}@endif</span>
                            <span>{{ $text }}</span>
                            <span class="type">{{ $type }}</span>
                        </li>
                    @endforeach
                </ul>
            </div>
        </div>
    </section>

    <section class="agents" id="agentic-ai" aria-labelledby="agents-title">
        <div class="wrap grid">
            <div class="agents-art">
                <img src="{{ asset('assets/office/wide-review.webp') }}" srcset="{{ asset('assets/office/wide-review-small.webp') }} 800w, {{ asset('assets/office/wide-review.webp') }} 1600w" sizes="(min-width: 1000px) 56vw, 100vw" width="1600" height="1060" loading="lazy" decoding="async"
                     alt="A review table in warm light. An open copper folder holds a drafted reply with an empty signature line, beside a small card for the proposed time.">
            </div>
            <div class="agents-text">
                <h2 id="agents-title"><span class="say">One request.</span> <span class="say">A team of AI agents.</span> <span class="say">Your approval.</span></h2>
                <p>A customer wants to move a delivery. One agent identifies the order. Another checks the schedule and drafts a reply. Your dispatcher sees the proposed change before anyone makes a promise.</p>
                <p>We design that kind of workflow around your own process, connect it to your tools and support it once it runs.</p>
                <div class="actions">
                    <a class="btn btn-light" href="{{ route('services.agentic-ai') }}">How agentic AI works here</a>
                    <a class="more" href="{{ route('home') }}?service=ai#contact" data-service="AI &amp; Machine Learning">Discuss an AI workflow</a>
                </div>
            </div>
        </div>
    </section>

    <section class="services" id="services" aria-labelledby="services-title">
        <div class="wrap">
            <h2 id="services-title">What you can hand to us</h2>
            <ul class="service-list">
                @foreach ($studio['services'] as [$name, $text, $see, $route])
                    <li>
                        <h3>{{ $name }}</h3>
                        <p>{{ $text }}</p>
                        <a class="more" href="{{ route($route) }}"><span class="sr">{{ $name }}: </span>{{ $see }}</a>
                    </li>
                @endforeach
            </ul>
            <p class="also">We also take on {{ Str::of(collect($studio['also'])->map(fn ($name) => Str::startsWith($name, 'Dev') ? $name : lcfirst($name))->join(', ', ' and ')) }}, on their own or alongside a build.</p>
        </div>
    </section>

    <section class="studio" id="studio" aria-labelledby="studio-title">
        <div class="wrap">
            <div class="grid studio-head">
                <h2 id="studio-title">A small team that also builds for itself</h2>
                <p>You talk to the people who do the work. We test our habits on products of our own before we bring them to yours.</p>
            </div>

            <ul class="team" id="team" aria-label="Team">
                @foreach ($studio['team'] as [$file, $name, $role, $text, $page])
                    <li>
                        <img src="{{ asset("assets/site/person-{$file}-480.webp") }}" srcset="{{ asset("assets/site/person-{$file}-480.webp") }} 480w, {{ asset("assets/site/person-{$file}.webp") }} 900w" sizes="(min-width: 1000px) 17vw, 42vw" alt="Portrait of {{ $name }}" width="900" height="900" loading="lazy" decoding="async">
                        <h3>{{ $name }}</h3>
                        <p class="role">{{ $role }}</p>
                        <p>{{ $text }}</p>
                        @if ($page)<a class="more" href="{{ $page }}">Portfolio<span class="sr"> of {{ $name }}</span></a>@endif
                    </li>
                @endforeach
            </ul>

            <div class="own" id="own">
                <h3>Our own products</h3>
                <ul>
                    <li>
                        <div class="thumb"><img src="{{ asset('assets/site/own-karighar-560.webp') }}" alt="KariGhar booking screens" width="560" height="605" loading="lazy" decoding="async"></div>
                        <h4>KariGhar</h4>
                        <p>Book a plumber, electrician, mechanic, cleaner, carpenter or AC technician for a time that suits you.</p>
                    </li>
                    <li>
                        <div class="thumb thumb-phone"><img src="{{ asset('assets/site/work/loaders-360.webp') }}" alt="Loaders app: choosing a pickup truck for a delivery" width="360" height="792" loading="lazy" decoding="async"></div>
                        <h4>Loaders</h4>
                        <p>Goods transport in Pakistan. Set a route, choose a vehicle and schedule the delivery.</p>
                    </li>
                    <li>
                        <div class="thumb thumb-dark"><img src="{{ asset('assets/site/own-print.webp') }}" alt="A 3D printer lit from inside" width="710" height="600" loading="lazy" decoding="async"></div>
                        <h4>3D printing lab</h4>
                        <p>Custom prints on Bambu Lab machines, from models to working parts.</p>
                    </li>
                </ul>
                <p class="also"><a class="link" href="{{ route('work.delicacia-sphere') }}">Delicacia Sphere</a> and <a class="link" href="{{ route('work.backcaps-logistics') }}">BackCAPS Logistics</a> are ours too.</p>
            </div>
        </div>
    </section>

    @include('partials.inquiry')
</x-studio>
