@php
    $pic = fn (string $file) => asset("assets/site/work/{$file}.webp");
    $schema = ['@type' => 'Person', 'name' => 'Waqar Ahmed', 'jobTitle' => 'Mobile team lead', 'url' => route('team.waqar-ahmed'), 'image' => asset('assets/site/person-waqar-ahmed.webp'), 'worksFor' => ['@type' => 'Organization', 'name' => 'BackCAPS', 'url' => route('home')]];
@endphp
<x-studio title="Waqar Ahmed | Mobile team lead at BackCAPS" :schema="$schema"
    description="Waqar Ahmed leads the mobile team at BackCAPS and made Revstamp, SkyBill, DeenAI and Khushu.">
    <section class="profile" aria-labelledby="profile-title">
        <div class="wrap">
            <div class="profile-text">
                <a class="back" href="{{ route('home') }}#team">The team</a>
                <h1 id="profile-title">Waqar Ahmed</h1>
                <p class="lead">Leads the mobile team at BackCAPS and keeps the apps fast and maintainable.</p>
                <div class="actions">
                    <a class="btn btn-main" href="#revstamp" data-pull>See Revstamp</a>
                    <a class="more" href="#apps">See the apps</a>
                </div>
            </div>
            <img src="{{ asset('assets/site/person-waqar-ahmed.webp') }}" alt="Portrait of Waqar Ahmed" width="900" height="900" fetchpriority="high">
        </div>
    </section>

    <section class="work" id="revstamp" aria-labelledby="made-title">
        <h2 id="made-title" class="sr">Made by Waqar</h2>
        <article class="launch launch-revstamp" data-launch="revstamp" style="--steps: 4">
            <div class="launch-stage">
                <picture class="launch-still" aria-hidden="true"><source media="(max-width: 899px)" srcset="{{ $pic('scene-revstamp-tall') }}" width="780" height="1200"><img src="{{ $pic('scene-revstamp') }}" alt="" width="1440" height="900" loading="lazy" decoding="async"></picture>
                <canvas class="launch-scene" data-scene aria-hidden="true"></canvas>
                @foreach ([['review', 'The review queue: each document with its type, revision, waiting time and status'], ['progress', 'Submission progress: documents approved, returned and overdue, with a chart for each day']] as [$file, $alt])
                <div class="slab" data-slab><img src="{{ $pic("revstamp-{$file}") }}" srcset="{{ $pic("revstamp-{$file}-760") }} 760w, {{ $pic("revstamp-{$file}") }} 1280w" sizes="(min-width: 1000px) 46vw, 92vw" width="1280" height="800" alt="{{ $alt }}" loading="lazy" decoding="async"></div>
                @endforeach
                <div class="launch-text">
                    <h3>Revstamp</h3>
                    <p class="line">Document control for construction projects</p>
                    <ol class="beats">
                        <li><strong>One register.</strong> Drawings, method statements, inspections: 20 document types, each with its number, revision and dates.</li>
                        <li><strong>A clear answer.</strong> A, go ahead. B, go ahead with comments. C, revise. D, rejected. U, under review.</li>
                        <li><strong>Then work moves.</strong> The team hears right away, and every earlier revision is kept.</li>
                        <li><strong>See where it stands.</strong> Weekly submissions, approval rates and what is overdue, on one page.</li>
                    </ol>
                    <a class="more" href="https://revstamp.vercel.app/" target="_blank" rel="noopener">Open Revstamp<span class="sr"> (opens in a new tab)</span></a>
                </div>
            </div>
        </article>
        <p class="wrap samples">Names, documents and figures inside the product pictures are sample data.</p>
    </section>

    <section class="apps" id="apps" aria-labelledby="apps-title">
        <div class="wrap">
            <h2 id="apps-title">Apps for the phone</h2>
            @include('partials.showcase', ['projects' => json_decode(file_get_contents(resource_path('data/showcase.json')), true)['waqar']])
            <p class="small-note">The scenes are illustrations. They don’t show the apps’ own screens.</p>
        </div>
    </section>

    <section class="tools" aria-labelledby="tools-title">
        <div class="wrap">
            <h2 id="tools-title">What Waqar works with</h2>
            <dl class="facts">
                @foreach (['Mobile' => 'Flutter, Dart, Kotlin', 'State' => 'Bloc and Cubit, Provider, Riverpod, GetX', 'On the device' => 'Hive, SQFlite, ObjectBox', 'Cloud and data' => 'Firebase, Supabase, AWS, MongoDB', 'Backend' => 'Node.js, Express.js, Python, Django', 'Connections' => 'REST and GraphQL APIs, push notifications, in-app purchases, Google AdMob'] as $term => $value)
                    <div><dt>{{ $term }}</dt><dd>{{ $value }}</dd></div>
                @endforeach
            </dl>
        </div>
    </section>

    <section class="profile-end">
        <div class="wrap">
            <h2>Working on something mobile?</h2>
            <div class="actions">
                <a class="btn btn-main" href="{{ route('home') }}#contact" data-pull>Write to BackCAPS</a>
                <a class="more" href="{{ route('home') }}#projects">More projects by the team</a>
            </div>
        </div>
    </section>
</x-studio>
