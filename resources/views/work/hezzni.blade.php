<x-case-study name="Hezzni" route="work.hezzni" tone="hezzni" :next="['work.backcaps-logistics', 'BackCAPS Logistics']"
    lead="Ride booking for Morocco, designed so the street is always in view."
    description="How BackCAPS kept the map in view through booking, pickup and support in Hezzni, a ride-booking platform for Morocco."
    :facts="['For' => 'Client project, Morocco', 'What we made' => 'Passenger and driver apps, operations dashboard', 'Platforms' => 'iOS, Android, web']">

    <div class="wrap story-art case-hero">
        @include('partials.screen', ['kind' => 'tablet', 'file' => 'hezzni-desk', 'w' => 1438, 'h' => 909, 'loading' => 'eager', 'alt' => 'Hezzni operations dashboard with trips, drivers and regions'])
        @include('partials.screen', ['file' => 'hezzni-book', 'w' => 720, 'h' => 1559, 'loading' => 'eager', 'alt' => 'Hezzni booking screen with a street map above the ride types'])
    </div>
    <p class="wrap caption">Figures, names and vehicles in these screens are sample data.</p>

    <section class="wrap grid case-text">
        <h2>The problem</h2>
        <div><p>Booking a ride takes several small decisions: which vehicle, now or later, from where, to where. Put each on its own page and the passenger loses the one thing that tells them the pickup is right, which is the map.</p></div>
    </section>

    <section class="wrap decisions">
        <div>
            @include('partials.screen', ['file' => 'hezzni-book', 'w' => 720, 'h' => 1559, 'alt' => 'The booking sheet covering the lower half of the map'])
            <h2>Choices sit on the map</h2>
            <p>Vehicle, time and destination share one sheet over the lower half of the screen. Nearby cars and the surrounding streets stay visible above it.</p>
        </div>
        <div>
            @include('partials.screen', ['file' => 'hezzni-pickup', 'w' => 402, 'h' => 1021, 'alt' => 'Chat between a passenger and driver with a car description, voice notes and quick replies'])
            <h2>Pickup is a conversation</h2>
            <p>Two people have to find each other on a busy street. Quick replies and voice notes make that possible without typing.</p>
        </div>
        <div>
            @include('partials.screen', ['file' => 'hezzni-help', 'w' => 720, 'h' => 1559, 'alt' => 'Support assistant offering topics such as ride, payment or account'])
            <h2>Support starts with a topic</h2>
            <p>The assistant asks what the problem is about before it asks for details, so a payment question goes to the right team.</p>
        </div>
    </section>

    <section class="wrap grid case-text">
        <h2>Who did what</h2>
        <div>
            <p>BackCAPS worked across the platform: the apps, the operations dashboard and the services behind them.</p>
            <p>Zohaib Ahmed led the interface design and built the native iOS front end in SwiftUI. <a class="link" href="/zohaib/work/hezzni/">He describes that part in his own portfolio.</a></p>
        </div>
    </section>
</x-case-study>
