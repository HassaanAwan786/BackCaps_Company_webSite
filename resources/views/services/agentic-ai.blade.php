@php
    $schema = [
        '@type' => 'Service',
        'name' => 'Agentic AI workflows',
        'serviceType' => 'Design and integration of AI agent workflows with human approval',
        'url' => route('services.agentic-ai'),
        'provider' => ['@type' => 'Organization', 'name' => 'BackCAPS', 'url' => route('home')],
    ];
    $phases = [
        ['Map', 'We take one repetitive process and write down its steps, systems, exceptions and decisions. You see where an agent would help and where it shouldn’t be used.'],
        ['Prototype', 'We build it on sample data and measure it against today’s baseline, such as elapsed review time or number of corrections.'],
        ['Agree the limits', 'Together we set tool access, approval rules, logs, what happens when something fails and how to roll back.'],
        ['Pilot', 'It runs on a limited set of real cases. Your staff review the results with us before anything widens.'],
    ];
    $uses = [
        ['Customer intake and scheduling', 'Agents check availability and draft a response. Unusual requests go straight to a person.'],
        ['Logistics coordination', 'Agents match an order with a proposed slot and flag conflicts. Every change is left to a dispatcher.'],
        ['Document operations', 'Agents compare fields in two records you supply and list the mismatches for review. Extraction can be wrong, so a person confirms the list, and payments are never approved unattended.'],
    ];
    $questions = [
        ['Which tools can agents work with?', 'Usually ones with an API, an export or a database we can reach safely. We check each system during mapping, and some will turn out to be read-only or not worth connecting.'],
        ['Where does a person step in?', 'Wherever you decide a mistake would matter. Typical points are before a message is sent, a booking is changed or a record is overwritten.'],
        ['Does our data leave our systems?', 'That depends on the model. Some work can run on models hosted on your own hardware, and some needs a hosted provider. We agree which data goes where before we connect anything.'],
        ['What happens when an agent gets stuck?', 'It stops, says why and passes the case to a person with what it has found so far. A failed check is never treated as a pass.'],
        ['How do we start?', 'Tell us about one process your team repeats every week. If it is a poor fit for agents, we will say so.'],
    ];
@endphp
<x-studio title="Agentic AI with human approval | BackCAPS" :schema="$schema"
    description="BackCAPS designs AI agent workflows around your own process, with assigned roles, limited tool access and a person approving what matters.">

    <div class="world" data-world data-assets="{{ asset('assets') }}/" aria-hidden="true">
        <picture class="world-still" data-still="evening"><img src="{{ asset('assets/hq/hero-evening.webp?v=6') }}" alt="" width="1920" height="1080" loading="lazy"></picture>
        <picture class="world-still" data-still="day"><img src="{{ asset('assets/hq/hero-day.webp?v=6') }}" alt="" width="1920" height="1080" loading="lazy"></picture>
    </div>

    <section class="page-head">
        <div class="wrap grid">
            <h1><span class="say">One request.</span> <span class="say">A team of AI agents.</span> <span class="say">Your approval.</span></h1>
            <div>
                <p>A customer wants to move a delivery. One agent identifies the order. Another checks the schedule and drafts a reply. Your dispatcher sees the proposed change before anyone makes a promise.</p>
                <div class="actions">
                    <a class="btn btn-main" href="#contact">Discuss an AI workflow</a>
                    <a class="more" href="#office">Try it on a task</a>
                </div>
            </div>
        </div>
    </section>

    <section class="clear agents" id="office" aria-labelledby="office-title">
        <h2 id="office-title" class="sr">Follow a task through the office</h2>
        <div class="agents-stage" data-view="agents">@include('partials.simulator')</div>
    </section>

    <section class="differs" aria-labelledby="differs-title">
        <div class="wrap grid">
            <h2 id="differs-title">A chat answers. An agent has a job.</h2>
            <div>
                <p>When you ask a chatbot something, you get text back and the work is still yours. An agent is set up more like a colleague at a desk.</p>
                <dl class="facts">
                    <div><dt>A role</dt><dd>It does one kind of task and knows when a case isn’t its own.</dd></div>
                    <div><dt>A few tools</dt><dd>It can use the systems you allow and nothing else.</dd></div>
                    <div><dt>A handoff</dt><dd>It passes on what the next agent needs, and leaves out the rest.</dd></div>
                    <div><dt>A review point</dt><dd>It stops where a person has to decide.</dd></div>
                </dl>
                <p>Several agents working this way are often called multi-agent orchestration. Our approach is informed by AgentCAPS, a workspace for coordinating agents that our founder <a class="link" href="/zohaib/work/agentcaps/">Zohaib Ahmed</a> created. What you commission from us is the design, integration and support of your own workflow.</p>
            </div>
        </div>
    </section>

    <section class="uses" aria-labelledby="uses-title">
        <div class="wrap">
            <h2 id="uses-title">Where it can help</h2>
            <ul class="service-list two">
                @foreach ($uses as [$name, $text])
                    <li><h3>{{ $name }}</h3><p>{{ $text }}</p></li>
                @endforeach
            </ul>
        </div>
    </section>

    <section class="phases" aria-labelledby="phases-title">
        <div class="wrap">
            <div class="grid studio-head">
                <h2 id="phases-title">How we would go about it</h2>
                <p>This is our proposed approach. The scope, timing and cost depend on your process, so we agree those after mapping it.</p>
            </div>
            <ol class="phase-list">
                @foreach ($phases as [$name, $text])
                    <li><h3>{{ $name }}</h3><p>{{ $text }}</p></li>
                @endforeach
            </ol>
        </div>
    </section>

    <section class="questions" aria-labelledby="questions-title">
        <div class="wrap grid">
            <h2 id="questions-title">Before you ask us in</h2>
            <div>
                @foreach ($questions as [$question, $answer])
                    <details>
                        <summary>{{ $question }}</summary>
                        <p>{{ $answer }}</p>
                    </details>
                @endforeach
                <p class="hint">Each answer depends on the systems involved and the scope we agree.</p>
            </div>
        </div>
    </section>

    @include('partials.inquiry', ['service' => 'AI & Machine Learning'])
</x-studio>
