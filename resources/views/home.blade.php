@php
    $img = fn (string $file) => asset("assets/site/{$file}");

    $featured = [
        ['hezzni', 'Hezzni', 'Ride-hailing for Morocco. Passengers book cars, motorcycles and airport rides, and the company runs drivers and rentals from one dashboard.', 'iOS, Android, Web dashboard'],
        ['spoken-buddy', 'Spoken Buddy', 'Speaking practice for language learners. They talk with an AI partner and get a pronunciation score after each session.', 'Web, Mobile'],
        ['curevio', 'CureVio', 'An online pharmacy where patients upload a prescription, order from a pharmacy nearby or talk to a doctor.', 'Web, Mobile'],
        ['yorkshire-chai', 'Yorkshire Chai', 'Online shop for a tea brand. Customers browse the teas and spices, add them to the cart and order.', 'Web', 'http://yorkshirechaii.co.uk/'],
    ];

    $more = [
        ['gxg-trade', 'GXG Trade', 'Trading platform with live market data and its own CRM', 'Web', 'https://gxgtrade.com'],
        ['lifekarts', 'LifeKarts', 'Medicine ordering and doctor appointments', 'App design'],
        ['krixsen', 'Krixsen Cowork', 'Website and room booking for a coworking space', 'Web'],
        ['document-organiser', 'Document Organiser', 'File storage and sync across devices', 'API, Mobile'],
        ['material-scanner', 'Material Scanner', 'Scan paper documents to clean PDFs with a phone camera', 'Mobile'],
        ['car-listings', 'Car listings site', 'Search cars by make, model, year and price, or list your own', 'Web'],
        ['sunnis4marriage', 'Sunnis4Marriage', 'Faster database and cleaner code for a matchmaking app', 'Backend'],
    ];

    $products = [
        ['delicacia', 'Delicacia Sphere', 'Food ordering for delivery, dine-in and takeaway, with separate apps for customers, riders and the restaurant.'],
        ['logistics', 'BackCaps Logistics', 'Send a parcel, register a truck or hire a driver. Customers, drivers and dispatchers all work in the same system.'],
        ['karighar', 'KariGhar', 'Book a plumber, electrician, mechanic, cleaner, carpenter or AC technician, and pick the time that suits you.'],
        ['loaders', 'Loaders', 'Freight for heavy vehicles. Companies register their fleet, dispatch orders in bulk, hire drivers and track cargo live.', 'Loaders logo', 900, 460],
        ['print', '3D printing lab', 'Custom prints on Bambu Lab machines, from toys to medical devices and industrial parts.', 'A 3D printer in the dark', 710, 600],
    ];

    $services = [
        ['mobile', 'Mobile apps', 'Native iOS and Android, or one cross-platform codebase when that suits the budget better.'],
        ['web', 'Websites and web apps', 'Business sites, online shops, booking portals and the admin panels behind them.'],
        ['design', 'Product design', 'User research, wireframes, clickable prototypes and finished interface design in Figma.'],
        ['ai', 'AI features', 'Chatbots, automation and predictions, added to a product you already have or built into a new one.'],
    ];

    $extras = [
        ['Cloud hosting and DevOps', 'Servers, deployments and backups, set up and looked after.', 'M7 18.5a4.5 4.5 0 0 1-.6-8.96 6 6 0 0 1 11.5 1.02A4 4 0 0 1 17.5 18.5H7Z'],
        ['Security reviews', 'A check of your app and server, with a list of what to fix.', 'M12 3l7.5 2.8v5.4c0 4.6-3.1 8-7.5 9.8-4.4-1.8-7.5-5.2-7.5-9.8V5.8L12 3Zm-3.2 9 2.3 2.3 4.2-4.4'],
        ['Digital marketing', 'Search, social media and ads that bring people to your product.', 'M4 10v4h3.5L18 19V5L7.5 10H4Zm4 4 1.2 5.5h2.6L10.7 15.4M21 10v4'],
        ['Technical consulting', 'Advice on what to build, how to build it and what it takes.', 'M4 5h16v11h-8.5L7 20v-4H4V5Zm4.5 4h7m-7 3h4.5'],
    ];

    $team = [
        ['zohaib', 'Zohaib Ahmed', 'CEO and founder', 'Builds iOS and cross-platform apps, and cares as much about how they feel as how they work.', 'team.zohaib-ahmed'],
        ['hassaan', 'Muhammad Hassaan', 'COO and co-founder', 'Plans the architecture, from database schema to the finished screen.', 'team.muhammad-hassaan'],
        ['ibnay', 'Syed Ibnay Hussain', 'Full-stack web lead', 'Leads web projects in Laravel and React from first idea to deployment.', 'team.ibnay-hussain'],
        ['uzair', 'Uzair Ahmed', 'Product designer', 'Designs the interfaces, with a software engineering background to keep them buildable.', null],
        ['waqar', 'Waqar Ahmed', 'Mobile team lead', 'Runs the mobile team and keeps the apps fast and maintainable.', null],
    ];

    $description = 'BackCaps designs and builds mobile apps, websites and the systems behind them. See our work, meet the team and book a call.';
@endphp
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>BackCaps | Mobile apps, websites and the systems behind them</title>
    <meta name="description" content="{{ $description }}">
    <meta name="theme-color" content="#ffffff">
    <link rel="canonical" href="{{ route('home') }}">

    <meta property="og:type" content="website">
    <meta property="og:url" content="{{ route('home') }}">
    <meta property="og:title" content="BackCaps | Mobile apps, websites and the systems behind them">
    <meta property="og:description" content="{{ $description }}">
    <meta property="og:image" content="{{ $img('share.jpg') }}">
    <meta name="twitter:card" content="summary_large_image">

    <link rel="icon" type="image/svg+xml" href="{{ $img('mark.svg') }}">
    <link rel="apple-touch-icon" href="{{ $img('touch-icon.png') }}">

    <link rel="preload" as="font" type="font/woff2" href="{{ Vite::asset('resources/fonts/gabarito.woff2') }}" crossorigin>
    <link rel="preload" as="font" type="font/woff2" href="{{ Vite::asset('resources/fonts/instrument-sans.woff2') }}" crossorigin>
    @vite(['resources/css/site.css', 'resources/js/site.js'])
</head>
<body>
    <a class="skip" href="#main">Skip to content</a>

    <header class="site-header">
        <div class="wrap">
            <a class="brand" href="#top">
                <img src="{{ $img('mark-dark.svg') }}" alt="" width="40" height="35">
                BackCaps
            </a>
            <nav class="nav-wide" aria-label="Main">
                <a href="#work">Work</a>
                <a href="#services">Services</a>
                <a href="#team">Team</a>
                <a class="btn btn-ink" href="#contact">Book a call</a>
            </nav>
            <details class="nav-small">
                <summary>Menu</summary>
                <nav aria-label="Main">
                    <a href="#work">Work</a>
                    <a href="#services">Services</a>
                    <a href="#team">Team</a>
                    <a href="#contact">Book a call</a>
                </nav>
            </details>
        </div>
    </header>

    <main id="main">
        <section class="hero" id="top">
            <div class="wrap">
                <div class="hero-text">
                    <h1>Mobile apps, websites and the systems behind them.</h1>
                    <p>BackCaps is a small team of designers and engineers. Tell us what you need and we’ll design it, build it and get it live.</p>
                    <div class="actions">
                        <a class="btn btn-ink" href="#contact">Book a call</a>
                        <a class="btn btn-line" href="#work">See our work</a>
                    </div>
                </div>
                <div class="showcase">
                    <div class="stage" role="img" aria-label="Phones showing apps we have built, circling the BackCaps peak: ride-hailing, parcel delivery, food ordering and truck registration" data-screens="{{ $img('hero-screens.webp') }}">
                        <img src="{{ $img('hero.webp') }}" srcset="{{ $img('hero-640.webp') }} 640w, {{ $img('hero.webp') }} 1320w" sizes="(min-width: 1000px) 54vw, 100vw" alt="" width="1320" height="1200" fetchpriority="high">
                    </div>
                </div>
            </div>
        </section>

        <section class="section wrap" id="work">
            <h2>Some of what we’ve built</h2>
            <div class="featured">
                @foreach ($featured as $project)
                    @php([$file, $name, $text, $platforms] = $project)
                    <article class="{{ $file }}">
                        <div>
                            <h3>{{ $name }}</h3>
                            <p>{{ $text }}</p>
                            <p class="kind">{{ $platforms }}</p>
                            @isset($project[4])
                                <a class="btn btn-white" href="{{ $project[4] }}" target="_blank" rel="noopener" aria-label="Visit the {{ $name }} website">Visit the website</a>
                            @endisset
                        </div>
                        <img src="{{ $img("panel-{$file}.webp") }}"
                             srcset="{{ $img("panel-{$file}-640.webp") }} 640w, {{ $img("panel-{$file}.webp") }} 1200w"
                             sizes="(min-width: 700px) 52vw, 92vw"
                             alt="{{ $name }} screens" width="1200" height="1000" loading="lazy" decoding="async">
                    </article>
                @endforeach
            </div>

            <div class="more-head">
                <h3 id="more-title">Also from the team</h3>
                <div class="more-nav" hidden>
                    <button type="button" data-step="-1" aria-label="Previous project"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6"/></svg></button>
                    <button type="button" data-step="1" aria-label="Next project"><svg class="ring" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="26.5" pathLength="1"/></svg><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></button>
                </div>
            </div>
            <ul class="more" tabindex="0" aria-labelledby="more-title">
                @foreach ($more as $item)
                    @php([$file, $name, $text, $platforms] = $item)
                    <li class="{{ $file }}">
                        <div>
                            <h4>@isset($item[4])<a href="{{ $item[4] }}" target="_blank" rel="noopener">{{ $name }}</a>@else{{ $name }}@endisset</h4>
                            <p>{{ $text }}</p>
                            <p class="kind">{{ $platforms }}</p>
                        </div>
                        <img src="{{ $img("card-{$file}.webp") }}" alt="" width="1000" height="620" loading="lazy" decoding="async">
                    </li>
                @endforeach
            </ul>
        </section>

        <section class="peach" id="services">
            <div class="wrap section">
                <h2>What we take on</h2>
                <div class="takes">
                    @foreach ($services as [$file, $name, $text])
                        <div @class(['take', 'open' => $loop->first])>
                            <h3><button type="button" aria-expanded="{{ $loop->first ? 'true' : 'false' }}" aria-controls="take-{{ $file }}">{{ $name }}</button></h3>
                            <div class="fold" id="take-{{ $file }}"><div>
                                <p>{{ $text }}</p>
                                <div class="art">
                                    <img src="{{ $img("take-{$file}.webp") }}"
                                         srcset="{{ $img("take-{$file}-640.webp") }} 640w, {{ $img("take-{$file}.webp") }} 1200w"
                                         sizes="(min-width: 640px) 48vw, 92vw"
                                         alt="" width="1200" height="1060" loading="lazy" decoding="async">
                                </div>
                            </div></div>
                        </div>
                    @endforeach
                </div>
                <div class="also">
                    <h3>We also handle these, on their own or alongside a build</h3>
                    <ul>
                        @foreach ($extras as [$name, $text, $icon])
                            <li>
                                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="{{ $icon }}"/></svg>
                                <h4>{{ $name }}</h4>
                                <p>{{ $text }}</p>
                            </li>
                        @endforeach
                    </ul>
                </div>
            </div>
        </section>

        <section class="section wrap" id="own">
            <h2>Our own products</h2>
            <p class="lede">A few things we build and run ourselves.</p>
            <div class="own-row">
                @foreach ($products as $product)
                    @php([$file, $name, $text] = $product)
                    <article @class(["own-{$file}", 'open' => $loop->first])>
                        <button type="button" aria-expanded="{{ $loop->first ? 'true' : 'false' }}" aria-controls="own-{{ $file }}"><span>{{ $name }}</span></button>
                        <div class="own-body" id="own-{{ $file }}">
                            <div>
                                <h3>{{ $name }}</h3>
                                <p>{{ $text }}</p>
                            </div>
                            @if (isset($product[3]))
                                <img src="{{ $img("own-{$file}.webp") }}" alt="{{ $product[3] }}" width="{{ $product[4] }}" height="{{ $product[5] }}" loading="lazy" decoding="async">
                            @else
                                <img src="{{ $img("own-{$file}.webp") }}"
                                     srcset="{{ $img("own-{$file}-560.webp") }} 560w, {{ $img("own-{$file}.webp") }} 1000w"
                                     sizes="(min-width: 640px) 34vw, 92vw"
                                     alt="{{ $name }} app screens" width="1000" height="1080" loading="lazy" decoding="async">
                            @endif
                        </div>
                    </article>
                @endforeach
            </div>
        </section>

        <section class="peach" id="team">
            <div class="wrap section">
                <h2>Who you’ll work with</h2>
                <ul class="team">
                    @foreach ($team as [$file, $name, $role, $text, $page])
                        <li @class(['mono' => in_array($file, ['ibnay', 'uzair'])])>
                            <div class="photo">
                                <img src="{{ $img("person-{$file}.webp") }}"
                                     srcset="{{ $img("person-{$file}-480.webp") }} 480w, {{ $img("person-{$file}.webp") }} 900w"
                                     sizes="(min-width: 1000px) 32vw, (min-width: 640px) 40vw, 60vw"
                                     alt="{{ $name }}" width="900" height="900" loading="lazy" decoding="async">
                            </div>
                            <div class="about">
                                <h3>{{ $name }}</h3>
                                <p class="role">{{ $role }}</p>
                                <p>{{ $text }}</p>
                                @if ($page)
                                    <a class="btn btn-ink" href="{{ route($page) }}" aria-label="View portfolio of {{ $name }}">View portfolio</a>
                                @endif
                            </div>
                        </li>
                    @endforeach
                </ul>
            </div>
        </section>

        <section class="wrap section" id="contact">
            <div class="contact">
                <div class="contact-text">
                    <h2>Tell us what you need</h2>
                    <p>A few sentences is enough. Pick a time if you’d like to talk it through, or leave it blank and we’ll reply by email within 24 hours.</p>
                    <a href="mailto:hello@backcaps.com">hello@backcaps.com</a>
                </div>

                <div class="panel">
                    <div class="sent" tabindex="-1" @if (! session('success')) hidden @endif>
                        <h3>Thanks, we’ve got it.</h3>
                        <p>We’ll read it and reply by email within 24 hours.</p>
                    </div>

                    @unless (session('success'))
                        <form method="post" action="{{ route('inquiry.store') }}">
                            @csrf
                            <p class="form-error" role="alert" @if (! $errors->any()) hidden @endif>{{ $errors->first() }}</p>

                            <div class="form-project">
                                <div class="pair">
                                    <label>Your name
                                        <input name="name" autocomplete="name" maxlength="255" value="{{ old('name') }}" required>
                                    </label>
                                    <label>Email
                                        <input type="email" name="email" autocomplete="email" maxlength="255" value="{{ old('email') }}" required>
                                    </label>
                                </div>
                                <label>What do you want to build?
                                    <textarea name="message" rows="4">{{ old('message') }}</textarea>
                                </label>
                                <div class="pair">
                                    <label>Service
                                        <select name="service">
                                            @foreach (['Mobile App Development', 'Web Development', 'UI/UX Design', 'AI & Machine Learning', 'Cloud Infrastructure', 'Something else'] as $option)
                                                <option @selected(old('service') === $option)>{{ $option }}</option>
                                            @endforeach
                                        </select>
                                    </label>
                                    <label>Budget
                                        <select name="budget">
                                            @foreach (['Not sure yet', 'Under $25k', '$25k - $50k', '$50k - $100k', '$100k+'] as $option)
                                                <option @selected(old('budget') === $option)>{{ $option }}</option>
                                            @endforeach
                                        </select>
                                    </label>
                                </div>
                                <label>Company <small>(optional)</small>
                                    <input name="company" autocomplete="organization" maxlength="255" value="{{ old('company') }}">
                                </label>
                            </div>

                            <div class="form-call">
                                @if ($timeSlots->isNotEmpty())
                                    <fieldset>
                                        <legend>Book a call <small>(optional)</small></legend>
                                        <p class="hint">Times are in Pakistan time (UTC+5).</p>
                                        <label>Date
                                            <input type="date" name="meeting_date" min="{{ now('Asia/Karachi')->toDateString() }}" value="{{ old('meeting_date') }}">
                                        </label>
                                        <div class="slots">
                                            @foreach ($timeSlots as $slot)
                                                <label><input type="radio" name="meeting_time" value="{{ $slot }}" @checked(old('meeting_time') === $slot)><span>{{ $slot }}</span></label>
                                            @endforeach
                                        </div>
                                        <p class="local-time" aria-live="polite"></p>
                                    </fieldset>
                                @endif
                                <button class="btn btn-ink" type="submit">Send</button>
                            </div>
                        </form>
                    @endunless
                </div>
            </div>
        </section>
    </main>

    <footer class="site-footer">
        <div class="wrap">
            <a class="brand" href="#top">
                <img src="{{ $img('mark-dark.svg') }}" alt="" width="40" height="35" loading="lazy">
                BackCaps
            </a>
            <nav aria-label="Footer">
                <a href="#work">Work</a>
                <a href="#services">Services</a>
                <a href="#own">Products</a>
                <a href="#team">Team</a>
                <a href="#contact">Contact</a>
            </nav>
            <a class="mail" href="mailto:hello@backcaps.com">hello@backcaps.com</a>
            <p>© {{ date('Y') }} BackCaps Software Solutions</p>
            <div class="wordmark" aria-hidden="true"><span>BackCaps</span></div>
        </div>
    </footer>
</body>
</html>
