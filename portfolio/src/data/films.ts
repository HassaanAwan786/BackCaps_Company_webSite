export interface Film {
  scene: string;
  slug: string;
  title: string;
  line: string;
  beats: [string, string][];
  screens?: [string, number, string][];
  desk?: { file: string; width: number; height: number; alt: string };
  relay?: boolean;
}

export const films: Film[] = [
  {
    scene: 'hezzni', slug: 'hezzni', title: 'Hezzni', line: 'Ride booking for Morocco',
    beats: [
      ['The map never leaves.', 'Vehicle, time and destination change in a sheet over the street, so riders keep their place.'],
      ['Two people find each other.', 'Quick replies and voice notes do the work on a busy pavement.'],
      ['The company sees the city.', 'Trips, drivers and regions come together in one operations view.'],
    ],
    screens: [['hezzni-book', 1559, 'Booking a ride: the street map stays above the vehicle choices'], ['hezzni-pickup', 1021, 'Chat at pickup with quick replies and voice notes'], ['hezzni-arrived', 1559, 'Arrival summary with distance, time and price']],
    desk: { file: 'hezzni-desk', width: 1438, height: 909, alt: 'Hezzni operations dashboard with trips, drivers and regions' },
  },
  {
    scene: 'parcel', slug: 'backcaps-logistics', title: 'BackCAPS Logistics', line: 'One parcel, three people', relay: true,
    beats: [
      ['The customer describes it.', 'Four drawn boxes are easier than centimetres.'],
      ['The dispatcher assigns it.', 'Route, vehicle and driver sit in one view.'],
      ['The driver takes it.', 'Each truck has a switch: available, or not.'],
    ],
  },
  {
    scene: 'buddy', slug: 'spoken-buddy', title: 'Spoken Buddy', line: 'Speaking practice with an AI partner',
    beats: [
      ['Say it out loud.', 'Learners talk with an AI partner that listens and answers.'],
      ['Hear what was off.', 'Pronunciation comes back sound by sound, so there is something to try again.'],
      ['Practise with someone.', 'Learners can also meet each other, and see how far they have come.'],
    ],
  },
  {
    scene: 'order', slug: 'delicacia-sphere', title: 'Delicacia Sphere', line: 'Food ordering, from search to door',
    beats: [
      ['Find it.', 'Recent words and a short list, for people who know what they want.'],
      ['Build it.', 'Every choice on one page, in the order you’d say it aloud.'],
      ['Choose how.', 'Delivery, dine-in or takeaway, asked once.'],
      ['Track it.', 'A map and four plain stages.'],
    ],
    screens: [['order-find', 1496, 'Search with suggested dishes'], ['order-build', 1561, 'One page for size, ingredients and toppings'], ['order-type', 1487, 'Choosing delivery, dine-in or takeaway'], ['order-track', 1561, 'Tracking the order on a map']],
  },
];

/** The 3D scene that belongs to each project page. */
export const sceneOf: Record<string, string> = {
  hezzni: 'hezzni', 'backcaps-logistics': 'parcel', 'delicacia-sphere': 'order', 'spoken-buddy': 'buddy', lifekarts: 'lifekarts',
  loaders: 'loaders', sellnest: 'sellnest', 'material-scanner': 'scanner', karighar: 'karighar', web: 'cowork',
};
