import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/screens/*.png', { eager: true });
const screen = (name: string, alt: string, more: Partial<Shot> = {}): Shot => {
  const file = files[`../assets/screens/${name}.png`];
  if (!file) throw new Error(`Missing screen: ${name}`);
  return { src: file.default, alt, kind: 'phone', ...more };
};

export interface Shot {
  src: ImageMetadata;
  alt: string;
  /** framed: the picture already includes a device */
  kind: 'phone' | 'tablet' | 'framed';
}

export interface Project {
  slug: string;
  title: string;
  line: string;
  summary: string;
  facts: Record<string, string>;
  hero: Shot[];
  constraint?: string;
  decisions: { title: string; text: string; shot?: Shot }[];
  made: string;
  reflection?: string;
  studio?: string;
  feature: boolean;
}

export const projects: Project[] = [
  {
    slug: 'hezzni',
    title: 'Hezzni',
    line: 'Lead interface design and native iOS front end',
    summary: 'When a rider chooses a pickup point, the map is the information they still need. I kept it visible as the booking controls changed and built the iOS interface in SwiftUI.',
    facts: { Role: 'Lead UX and UI, iOS front end', Built: 'SwiftUI', Status: 'Client project, Morocco', 'With the team': 'Android, dashboard and backend' },
    hero: [
      screen('hezzni-book', 'Booking: a street map above car, motorcycle and airport ride options'),
      screen('hezzni-pickup', 'Chat between rider and driver, with quick replies and voice notes'),
      screen('hezzni-help', 'Support assistant that begins with a list of topics'),
    ],
    constraint: 'A phone screen is small, and a map only helps if enough of it is left. Every control I added had to earn the street it covered.',
    decisions: [
      {
        title: 'One sheet, not four pages',
        text: 'Vehicle, time, pickup and destination share a sheet over the lower half of the map. Choosing a motorcycle changes the sheet and nothing else, so the rider never loses their place.',
        shot: screen('hezzni-book', 'The booking sheet with the map above it'),
      },
      {
        title: 'Help two strangers find each other',
        text: 'At pickup the rider needs the car, the plate and a quick way to say “I’m here”. Quick replies sit above the keyboard, and voice notes are there when typing is awkward.',
        shot: screen('hezzni-pickup', 'Pickup chat with quick replies along the bottom'),
      },
      {
        title: 'End on the facts',
        text: 'The last screen repeats distance, time, price and driver before it asks for a rating. If something looks wrong, this is where a rider will notice.',
        shot: screen('hezzni-arrived', 'Arrival summary with distance, time and price'),
      },
    ],
    made: 'I drew the screens around native patterns such as sheets, tab bars and system type, so the SwiftUI views follow the design closely.',
    reflection: 'I have no usage numbers to publish for this project, so I won’t claim the map-first flow is faster. What the design does is let a rider check their pickup at every step, and that can be judged from the screens.',
    feature: true,
  },
  {
    slug: 'backcaps-logistics',
    title: 'BackCAPS Logistics',
    line: 'From Figma to Flutter and Firebase',
    summary: 'A customer sends a parcel, a dispatcher assigns it and a driver delivers it. I designed all three views and built the mobile apps around one shared record.',
    facts: { Role: 'Design and development', Built: 'Flutter, Firebase', Status: 'In-house, began as my final-year project', Views: 'Customer, driver, dispatcher' },
    hero: [
      screen('parcel-send', 'Customer app: parcel size, count and weight'),
      screen('parcel-dispatch', 'iPad dispatch view with a route, a vehicle and a driver. Names are sample data.', { kind: 'tablet' }),
      screen('parcel-driver', 'Driver app: availability switches for each truck'),
    ],
    constraint: 'Three roles look at the same parcel and need different things from it. I had one component set and one database to serve them all.',
    decisions: [
      {
        title: 'Ask for a size people can picture',
        text: 'Few customers know their parcel in centimetres. Four drawn boxes with weight ranges let them point at the closest one, and the exact weight comes after.',
        shot: screen('parcel-send', 'Four box sizes with weight ranges'),
      },
      {
        title: 'Put the driver’s answer first',
        text: 'A dispatcher mainly needs to know which trucks are free. So availability is a switch on the driver’s home screen instead of a setting two levels down.',
        shot: screen('parcel-driver', 'Availability switches on the driver home screen'),
      },
      {
        title: 'One status, read everywhere',
        text: 'The customer’s tracking screen and the dispatch view read the same Firebase record. When a driver is assigned, there is no second place to update.',
        shot: screen('parcel-track', 'Tracking with route, estimate and shipment number'),
      },
    ],
    made: 'Because I would be building it, I drew the Figma components to match Flutter widgets one to one. Customer and driver apps share them, and the iPad view rearranges the same parts around the map.',
    reflection: 'It started as a university project and has not been proven with a real fleet. The next thing I would test is the dispatch view with someone who assigns trucks all day.',
    feature: true,
  },
  {
    slug: 'spoken-buddy',
    title: 'Spoken Buddy',
    line: 'Web and mobile design for speaking practice',
    summary: 'People learning English rarely get to practise speaking out loud. In Spoken Buddy they talk with an AI partner and get feedback on their pronunciation.',
    facts: { Role: 'Interface design', Platforms: 'Web and mobile', For: 'People learning English' },
    hero: [],
    decisions: [
      { title: 'A partner you’re not shy of', text: 'Talking to a machine can feel like an exam. The AI tutor has a face and takes turns, and captions appear while it speaks.' },
      { title: 'Feedback you can act on', text: 'A score alone doesn’t tell anyone what to change. The feedback points at the sounds that were off, so there is something to say again.' },
      { title: 'People as well as AI', text: 'Learners can look for someone else to practise with. If nobody is free, the screen says so and offers another try.' },
    ],
    made: 'I designed the web and mobile screens: onboarding, the conversation with the AI tutor, practice with another learner, and progress over time.',
    feature: true,
  },
  {
    slug: 'delicacia-sphere',
    title: 'Delicacia Sphere',
    line: 'Ordering experience and customer app',
    summary: 'Customising food usually means a stack of pop-ups. I put size, ingredients and toppings on one page, so people can read back their order by scrolling up.',
    facts: { Role: 'Design and customer app', Built: 'Flutter, Swift, Kotlin, Firebase', Status: 'In-house product', Platforms: 'iOS and Android' },
    hero: [
      screen('order-find', 'Search with recent keywords and suggested dishes'),
      screen('order-build', 'A pizza with size, ingredient and topping choices'),
      screen('order-track', 'Order tracking on a map'),
    ],
    constraint: 'A pizza has more options than a phone screen has room for, and hiding them makes the order easy to get wrong.',
    decisions: [
      {
        title: 'The order you’d say it in',
        text: 'What, how big, what’s in it, what’s on it. The page follows the way people order at a counter, and pictures of each ingredient make it quick to scan.',
        shot: screen('order-build', 'Choices for one dish on a single page'),
      },
      {
        title: 'Ask once how it should arrive',
        text: 'Delivery, dine-in or takeaway changes the rest of the flow, so it is asked early. The dialog also says it can be changed later, which makes it easier to answer.',
        shot: screen('order-type', 'Dialog for delivery, dine-in or takeaway'),
      },
      {
        title: 'Four stages, then the door',
        text: 'Tracking shows accepted, preparing, on the way and delivered under the map. Someone who only glances at it still gets the answer.',
        shot: screen('order-track', 'Four delivery stages under a map'),
      },
    ],
    made: 'I designed the ordering journey and built the customer app, with order state coming from Firebase. The restaurant and rider views belong to the wider product.',
    reflection: 'The ingredient grid works because the menu is short. A larger menu would need search or grouping inside the page, and I would design for that earlier next time.',
    studio: '/work/delicacia-sphere',
    feature: true,
  },
  {
    slug: 'lifekarts',
    title: 'LifeKarts',
    line: 'Product design and prototype for an online pharmacy',
    summary: 'A prototype for ordering medicine and booking a doctor, with a step where people check the medicines matched to their prescription before they pay.',
    facts: { Role: 'Product design', Made: 'Figma prototype', Status: 'Client design work' },
    hero: [screen('life-start', 'First screen about finding medicines'), screen('life-doctor', 'Doctor profile with dates and time slots. All details are sample data.')],
    decisions: [
      { title: 'A person confirms the match', text: 'Reading a prescription from a photo can go wrong. In the flow, matched medicines are a suggestion the customer reviews, and nothing reaches the basket unseen.' },
      { title: 'Booking stays on the profile', text: 'Date and time sit under the doctor’s details, so people can compare both without going back and forth.' },
    ],
    made: 'I designed the customer and pharmacy flows and a shared set of components, and linked them into a clickable prototype. I did not build the app.',
    feature: false,
  },
  {
    slug: 'loaders',
    title: 'Loaders',
    line: 'Interface design for goods transport',
    summary: 'Set a route, choose a vehicle from a bike to a large truck, and schedule the pickup.',
    facts: { Role: 'Product design', Made: 'Figma', Status: 'BackCAPS product' },
    hero: [screen('loaders-route', 'Map with pickup, destination and vehicle choice'), screen('loaders-vehicle', 'Choosing a pickup truck and a time')],
    decisions: [{ title: 'Show the vehicle', text: 'People moving furniture think in vehicles, so each option is a picture of the actual type and its load, with the price in the same view.' }],
    made: 'I designed the booking flow for customers and the request cards for drivers.',
    feature: false,
  },
  {
    slug: 'sellnest',
    title: 'SellNest',
    line: 'Interface design for a marketplace',
    summary: 'A buy-and-sell app where listing something takes three short steps.',
    facts: { Role: 'Interface design', Made: 'Figma', Status: 'Design only' },
    hero: [screen('nest-search', 'Search results with filters'), screen('nest-sell', 'First step of selling a product')],
    decisions: [{ title: 'Photos first', text: 'The sell flow starts with pictures, because they are what a seller already has. The design proposes a title and price from them, and the seller edits both.' }],
    made: 'I designed browsing, product pages and the sell flow. The suggested listing is a design idea, not a trained model.',
    feature: false,
  },
  {
    slug: 'material-scanner',
    title: 'Material Scanner',
    line: 'Android document scanner, designed and built',
    summary: 'Turns paper into clean pages with crop, filters and folders, following Material 3.',
    facts: { Role: 'Design and development', Built: 'Android', Status: 'Android app' },
    hero: [screen('scan-1', 'Saved documents and folders', { kind: 'framed' }), screen('scan-2', 'Adjusting the crop', { kind: 'framed' }), screen('scan-3', 'Choosing a filter', { kind: 'framed' })],
    decisions: [{ title: 'Keep the page large', text: 'Cropping and filters use controls along the bottom edge, so the scan itself fills the screen while it is being corrected.' }],
    made: 'I designed and built the capture, crop and filter flow on Material 3 components.',
    feature: false,
  },
  {
    slug: 'karighar',
    title: 'KariGhar',
    line: 'Booking design for home services',
    summary: 'Pick a service, then a day and a time that suits the household.',
    facts: { Role: 'Interface design', Made: 'Figma', Status: 'BackCAPS product' },
    hero: [screen('ghar-services', 'Air conditioning services with prices', { kind: 'framed' }), screen('ghar-time', 'Choosing a date and time slot', { kind: 'framed' })],
    decisions: [{ title: 'Times grouped by part of the day', text: 'Morning, afternoon and evening come before exact slots, which is how most people think about being at home.' }],
    made: 'I designed the booking experience. The service behind it is a team effort.',
    feature: false,
  },
  {
    slug: 'web',
    title: 'Krixsen Cowork',
    line: 'Website and room-booking portal',
    summary: 'A company website and a portal where coworking members book rooms.',
    facts: { Role: 'Design and development', Built: 'WordPress', Status: 'Work at Krixsen, 2021 to 2022' },
    hero: [screen('krixsen', 'Krixsen Cowork member portal', { kind: 'tablet' })],
    decisions: [{ title: 'Availability before the form', text: 'Room availability is laid out as a grid, so members can see what is free before they book.' }],
    made: 'I designed and built the corporate site and the portal, including room scheduling, member management and email notifications.',
    feature: false,
  },
];

export const archive = projects.filter((project) => !project.feature);
