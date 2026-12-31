<x-case-study name="Delicacia Sphere" route="work.delicacia-sphere" tone="order" :next="['services.agentic-ai', 'Agentic AI']"
    lead="An order from the first search to the door, without losing track of what you asked for."
    description="Delicacia Sphere is an in-house food ordering product. See its ordering journey from search to delivery."
    :facts="['For' => 'In-house product', 'What we made' => 'Customer, restaurant and rider views', 'Platforms' => 'iOS and Android']">

    <ol class="wrap journey">
        @foreach ([
            ['order-find', 1496, 'Find it', 'Recent keywords and a short list of suggestions, for people who already know what they want.', 'Search screen'],
            ['order-build', 1561, 'Make it yours', 'Size, ingredients and toppings on one scrolling page, with the dish itself always at the top.', 'Pizza with choices for size, ingredients and toppings'],
            ['order-type', 1487, 'Say how you want it', 'Delivery, dine-in or takeaway. It is asked once and can be changed later.', 'Dialog to choose delivery, dine-in or takeaway'],
            ['order-track', 1561, 'Watch it arrive', 'The map, the courier and four plain stages from accepted to delivered.', 'Order tracking on a map'],
        ] as [$file, $h, $name, $text, $alt])
            <li>
                @include('partials.screen', ['file' => $file, 'w' => 720, 'h' => $h, 'alt' => $alt, 'loading' => $loop->index < 2 ? 'eager' : 'lazy', 'sizes' => '(min-width: 1000px) 18rem, 70vw'])
                <h2>{{ $name }}</h2>
                <p>{{ $text }}</p>
            </li>
        @endforeach
    </ol>
    <p class="wrap caption">Dishes, prices and people are sample data.</p>

    <section class="wrap grid case-text">
        <h2>The decision</h2>
        <div>
            <p>Customising a dish usually spreads over several pop-ups. We put every choice on one page in the order you would say it out loud: what, how big, what’s in it, what’s on it. The customer can check the whole order by scrolling up.</p>
            <p>The restaurant and the rider each have their own view of that order.</p>
        </div>
    </section>
</x-case-study>
