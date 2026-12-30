<x-case-study name="BackCAPS Logistics" route="work.backcaps-logistics" tone="parcel" :next="['work.delicacia-sphere', 'Delicacia Sphere']"
    lead="One parcel, followed across a customer, a dispatch team and a driver."
    description="BackCAPS Logistics is an in-house project that follows one parcel across a customer app, a driver app and an iPad dispatch view."
    :facts="['For' => 'In-house project', 'What we made' => 'Customer app, driver app, iPad dispatch', 'Built with' => 'Flutter and Firebase']">

    <div class="wrap case-hero case-tablet">
        @include('partials.screen', ['kind' => 'tablet', 'file' => 'parcel-dispatch', 'w' => 906, 'h' => 772, 'loading' => 'eager', 'alt' => 'iPad dispatch view with a route map, parcel details, and vehicle and driver to assign'])
    </div>
    <p class="wrap caption">Dispatch view. Names, addresses and vehicles are sample data.</p>

    <section class="wrap grid case-text">
        <h2>The problem</h2>
        <div><p>A parcel changes hands several times, and each handover is a chance to lose track of it. The customer asks where it is, the driver asks where to go, and the dispatcher has to know both.</p></div>
    </section>

    <section class="wrap decisions">
        <div>
            @include('partials.screen', ['file' => 'parcel-send', 'w' => 720, 'h' => 1558, 'alt' => 'Send parcel form with package size, count and weight'])
            <h2>1. The customer describes it</h2>
            <p>Sizes are drawn as boxes with a weight range, because few people know a parcel’s dimensions but most can point at one.</p>
        </div>
        <div>
            @include('partials.screen', ['file' => 'parcel-driver', 'w' => 430, 'h' => 932, 'alt' => 'Driver home with a switch for each truck'])
            <h2>2. The driver says what’s free</h2>
            <p>Availability is a switch on each vehicle, right on the home screen. A dispatcher then sees only trucks that can take the job.</p>
        </div>
        <div>
            @include('partials.screen', ['file' => 'parcel-track', 'w' => 430, 'h' => 932, 'alt' => 'Tracking screen with the route, estimated time and shipment number'])
            <h2>3. Everyone sees one status</h2>
            <p>Route, estimate and shipment number come from the same record the dispatcher works on.</p>
        </div>
    </section>

    <section class="wrap grid case-text">
        <h2>Where it came from</h2>
        <div>
            <p>The project began as Zohaib Ahmed’s final-year university project and stayed with the studio. It is separate from Loaders, our app for goods transport.</p>
            <p><a class="link" href="/zohaib/work/backcaps-logistics/">Read how he took it from Figma to Flutter.</a></p>
        </div>
    </section>
</x-case-study>
