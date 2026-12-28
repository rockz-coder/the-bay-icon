/**
 * Bay Icon: content of the complete website, from the company's old website (thebayicon.com)
 * and the brochure. Used by  npm run site:full  (scripts/site-full.ts).
 * "i(…)" = a picture in scripts/seed-images/site.
 */

export const PHONE = '+880 1332-842344'
export const EMAIL = 'info@thebayicon.com'
export const TEL = 'tel:+8801332842344'
export const MAP_DHAKA = 'https://www.google.com/maps?q=23.7819221,90.4163841'
export const OFFICE = 'Lotus Kamal Tower-2 (Level 19), Plot 59 & 61, Gulshan South Avenue, Gulshan-1, Dhaka 1212'
export const HOURS = 'Saturday to Thursday, 10:00 am to 6:30 pm, by appointment'

/** Sample price per square foot (Tk). The owner puts the real one in Hotel settings. */
export const SAMPLE_PRICE = 20000
export const SMALL_PRINT =
  'Sample price. The company projects a yearly profit of BDT 4,000 to 5,000 per sft (20% to 25% of the sample price). It is a projection, not a guarantee. The prospectus and your agreement decide.'

/** Every picture: file name (without .webp) and the text for Google and screen readers */
export const pictures: Record<string, string> = {
  'sugandha-hotel-front': 'The Bay Icon Sugandha, a curved hotel with a waterfall over the entrance, Cox’s Bazar',
  'sugandha-aerial-coast': 'The Bay Icon Sugandha and the long beach of Cox’s Bazar from the air',
  'sugandha-dusk-from-sea': 'The Bay Icon Sugandha with its lights on, seen from the sea',
  'sugandha-green-terraces': 'Curved terraces with plants at The Bay Icon Sugandha',
  'sugandha-waterfall-terraces': 'Waterfall between the green terraces of The Bay Icon Sugandha',
  'sugandha-garden-pool': 'Raised pool and garden deck at The Bay Icon Sugandha',
  'sugandha-bedroom': 'Hotel bedroom with a balcony and sea view at The Bay Icon Sugandha',
  'sugandha-lobby-reception': 'Two guests walk through the lobby of The Bay Icon Sugandha',
  'sugandha-evening-lawn': 'Evening lawn and pool deck at The Bay Icon Sugandha',
  'sugandha-suite-living-room': 'Living room of a suite at The Bay Icon Sugandha',
  'sugandha-canopy-deck': 'Sun deck with golden canopies above the sea at The Bay Icon Sugandha',
  'sugandha-sunset-dining': 'Outdoor restaurant at sunset over the Bay of Bengal, The Bay Icon Sugandha',
  'sugandha-ballroom': 'Ballroom set for a wedding at The Bay Icon Sugandha',
  'sugandha-lobby-atrium': 'High lobby full of daylight at The Bay Icon Sugandha',
  'sugandha-infinity-pool': 'Infinity pool at dusk, The Bay Icon Sugandha',
  'kolatoli-hotel-day': 'The Bay Icon Kolatoli on the beach at Marine Drive, Cox’s Bazar',
  'kolatoli-night-beach': 'Guests around a fire on the beach in front of The Bay Icon at night',
  'kolatoli-aerial-dome': 'The Bay Icon Kolatoli from the air, with the glass dome on the road side',
  'kolatoli-sunset-balconies': 'Green balconies of The Bay Icon Kolatoli at sunset',
  'kolatoli-rooftop-night': 'Rooftop of The Bay Icon Kolatoli at night',
  'kolatoli-night-lawn': 'Night lawn by the sea at The Bay Icon Kolatoli',
  'kolatoli-aerial-night': 'The Bay Icon Kolatoli with its pool, from the air at night',
  'kolatoli-entrance-night': 'Entrance of The Bay Icon Kolatoli at night',
  'kolatoli-corner-suite': 'Corner suite with windows to the sea at The Bay Icon Kolatoli',
  'kolatoli-family-room': 'Room with two beds and a balcony at The Bay Icon Kolatoli',
  'kolatoli-reception-lounge': 'Marble reception lounge at The Bay Icon Kolatoli',
  'kolatoli-restaurant': 'Restaurant with a sea view at The Bay Icon Kolatoli',
  'kolatoli-open-deck': 'Open deck with sofas in the evening at The Bay Icon Kolatoli',
  'kolatoli-pool': 'Swimming pool at The Bay Icon Kolatoli',
  'kolatoli-rooftop-restaurant': 'Rooftop restaurant in the evening at The Bay Icon Kolatoli',
  'kolatoli-dance-pavilion': 'Glass dome of the dance pavilion at The Bay Icon Kolatoli',
  'kolatoli-lawn-evening': 'Guests on the lawn next to the sea at The Bay Icon Kolatoli',
  'kolatoli-banquet-hall': 'Banquet hall of The Bay Icon Kolatoli',
  'kolatoli-coffee-corner': 'Coffee corner of The Bay Icon Kolatoli',
  'kolatoli-guest-lounge': 'Guest lounge of The Bay Icon Kolatoli',
  'kolatoli-spa': 'Spa with a sea view at The Bay Icon Kolatoli',
  'kolatoli-gym': 'Gym of The Bay Icon Kolatoli',
  'kolatoli-mosque-night': 'Mosque of The Bay Icon Kolatoli at night',
  'sabrang-master-plan': 'Master plan of The Bay Icon Sabrang City with its five zones, from the air',
  'sabrang-gate': 'Entrance gate of The Bay Icon Sabrang City',
  'sabrang-amusement-park': 'Family amusement park with a big wheel by the sea, Sabrang City',
  'sabrang-studio-apartments': 'Studio apartment buildings around a garden, Sabrang City',
  'sabrang-commercial-hub': 'Business towers and shops on the boulevard, Sabrang City',
  'sabrang-villas': 'Villas on green streets, Sabrang City',
  'sabrang-entertainment': 'Open-air stage and restaurants in the evening, Sabrang City',
  'about-hotel': 'The Bay Icon hotel by the sea at night, from the air',
  'brand-promise': 'The Bay Icon Kolatoli behind the beach on a clear day',
  'leader-1': 'Syed Alinur Islam, Chairman of The Bay Icon',
  'leader-2': 'Md. Hasebul Haque, Managing Director of The Bay Icon',
  'leader-3': 'Mohammad Julfiker Ali, Deputy Managing Director of The Bay Icon',
  'leader-4': 'Md. Moyenuddin Khan, Vice Chairman of The Bay Icon',
  'leader-5': 'Mohammad Mominul Islam, Director Finance of The Bay Icon',
  'leader-6': 'Mohammad Reduan, Director Procurement of The Bay Icon',
  'leader-7': 'Mohammad Atikur Rahman, Director of The Bay Icon',
  'leader-8': 'Jahid Amir Dovash (Rana), Director of The Bay Icon',
}

/** Kolatoli: 12 room types, 495 rooms (brochure). Views and nightly rates are samples. */
type Bed = 'twin-queen' | 'queen-king' | 'king'
type View = 'sea' | 'partial-sea' | 'hill' | 'city'
export const kolatoliRooms: [title: string, rooms: number, sqft: number, bed: Bed, view: View, rate: number, line: string][] = [
  ['Ocean Lite', 10, 350, 'twin-queen', 'partial-sea', 9000, 'The smallest key to Marine Drive.'],
  ['Coastal Standard', 150, 387, 'twin-queen', 'hill', 10000, 'The room most guests book, with the green hills in front.'],
  ['Bay View Standard', 55, 390, 'twin-queen', 'sea', 11000, 'A standard room that looks at the bay.'],
  ['Kolatoli Standard', 10, 379, 'twin-queen', 'city', 9500, 'A quiet room on the road side, near the entrance.'],
  ['Kolatoli Classic', 45, 452, 'queen-king', 'partial-sea', 13000, 'More floor and a bigger bed, good for families.'],
  ['Ocean View Deluxe', 11, 479, 'king', 'sea', 15000, 'Wake up and see only water.'],
  ['Coral Executive Suite', 20, 487, 'king', 'sea', 16000, 'Room to work and a sofa for the evening.'],
  ['Ocean Horizon Premium', 80, 493, 'king', 'sea', 17000, 'High floors with a wide horizon.'],
  ['Bay View Deluxe', 15, 516, 'king', 'sea', 18000, 'A big room with the bay in the window.'],
  ['Kolatoli Premium', 33, 538, 'king', 'partial-sea', 18500, 'Space for a long stay on Marine Drive.'],
  ['Coral Executive', 55, 557, 'king', 'partial-sea', 19000, 'A large room with its own corner for work.'],
  ['Bay Icon Signature Suite', 11, 620, 'king', 'sea', 25000, 'The largest suite of Kolatoli, with the widest view.'],
]

const pillars = (form: string) => [
  {
    title: 'On the longest beach',
    text: 'Cox’s Bazar has the longest natural sea beach in the world. Families, couples and companies come here in every season.',
  },
  { title: 'Curved like the shore', text: form },
  {
    title: 'Calm service',
    text: 'A warm welcome, quiet places to rest and good food. Everything is planned so that guests do not have to hurry.',
  },
  {
    title: 'Built to stay',
    text: 'The hotel is a long-term business, not a quick sale. A professional team runs it for the people who own it.',
  },
]
const hotelFaq = (name: string, years: string) => [
  {
    title: `What do I own at ${name}?`,
    text: 'You own a registered number of square feet in the hotel company. You can take a whole room, a part of a room, or only the square feet you want. The Shareholder Agreement describes your rights.',
  },
  {
    title: 'When will the hotel be ready?',
    text: `The company expects to complete the project in ${years} years. Ask us for the newest schedule before you decide.`,
  },
  {
    title: 'How much profit can I expect?',
    text: 'The company projects a yearly profit of BDT 4,000 to 5,000 per square foot. This is a projection, not a guarantee. The official prospectus and your agreement count.',
  },
  {
    title: 'Can I check the land and approval papers?',
    text: 'Yes. Ask for the current land and approval documents of this site and check them, best together with your own lawyer.',
  },
]

export const projects = [
  {
    slug: 'sugandha',
    title: 'Sugandha',
    model: 'sugandha',
    stage: 'open',
    order: 1,
    place: 'Sugandha Point, Cox’s Bazar',
    heading: 'A waterfall,\na garden, *the sea.*',
    intro:
      'The Bay Icon Sugandha is a five-star hotel with 522 rooms at Sugandha Point, the busiest beach of Cox’s Bazar. You can own a part of it.',
    summary: '522 rooms at the busiest beach of Cox’s Bazar. Green terraces, a waterfall and a pool on the roof of the lobby.',
    numbers: [
      { value: '522', label: 'rooms and suites' },
      { value: '150', label: 'decimals of land' },
      { value: 'B+G+13', label: 'floors' },
      { value: '80 ft', label: 'wide front road' },
      { value: '5 years', label: 'to completion (target)' },
    ],
    cardImage: 'sugandha-green-terraces',
    cardImage2: 'sugandha-hotel-front',
    storyHeading: 'It grows\n*while you read.*',
    story:
      'The Bay Icon Sugandha stands on 150 decimals of government-allotted land. It faces west, so every evening ends with a sunset.\n\nInter Space Limited drew the building. Its floors bend like the shore and carry gardens on every level.',
    pillars: pillars(
      'Every floor bends towards the sea and has plants on the edge. The sea wind comes in, and the sunset reaches almost every balcony.',
    ),
    spaces: [
      { image: 'sugandha-lobby-reception', title: 'The lobby', text: 'You walk in, and the light of the sea comes in with you. Marble, wood and a desk where somebody knows your name.' },
      { image: 'sugandha-infinity-pool', title: 'The infinity pool', text: 'The water of the pool ends where the Bay of Bengal begins. Best time: the last hour of the day.' },
      { image: 'sugandha-sunset-dining', title: 'Dinner at sunset', text: 'Fresh fish from the bay and dishes from around the world, on a terrace over the beach.' },
      { image: 'sugandha-canopy-deck', title: 'The canopy deck', text: 'Golden roofs, soft beds and shade. A long afternoon needs nothing more.' },
      { image: 'sugandha-ballroom', title: 'The ballroom', text: 'For weddings, company meetings and big family days.' },
    ],
    gallery: [
      ['sugandha-aerial-coast', 'The hotel and the beach'],
      ['sugandha-bedroom', 'A standard room'],
      ['sugandha-lobby-atrium', 'Daylight in the lobby'],
      ['sugandha-garden-pool', 'Pool and garden deck'],
      ['sugandha-suite-living-room', 'Living room of a suite'],
      ['sugandha-evening-lawn', 'The lawn in the evening'],
      ['sugandha-waterfall-terraces', 'The waterfall'],
      ['sugandha-dusk-from-sea', 'Seen from a boat'],
    ],
    facts: [
      ['Type', 'Commercial space and five-star hotel'],
      ['Address', 'Plot 03 & 04, Road 01, Sugandha Point, Cox’s Bazar'],
      ['Land', '150 decimals, government-allotted, facing west'],
      ['Building', 'Basement, ground floor and 13 floors (B+G+13)'],
      ['Rooms', '522 rooms and suites in 12 types, 352 to 610 sft'],
      ['Front road', '80 feet wide'],
      ['Architect', 'Inter Space Limited'],
      ['Structure', 'Tarifur Rahman Siddique'],
      ['Electrical and mechanical', 'Abdullah Al Hossain Chowdhury (Rizvi)'],
      ['Completion', '5 years (target)'],
    ],
    placeHeading: 'In the middle\n*of the holiday*',
    placeText: 'Sugandha Point is the centre of the beach life in Cox’s Bazar: umbrellas, horses, kites and the evening market.',
    places: [
      ['Sugandha beach', 'Across the road'],
      ['Marine Drive', 'Close by'],
      ['Himchari hills', 'Along the coast'],
      ['Inani beach', 'Along Marine Drive'],
      ['Saint Martin’s Island', 'Day trips by ship'],
    ],
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Sugandha+Point+Cox%27s+Bazar',
    faq: hotelFaq('Sugandha', 'five'),
    formHeading: 'Your part\n*of Sugandha*',
    formText: 'Tell us how you want to own: a room, a half, a quarter or some square feet. We send you the prices and the papers.',
    meta: {
      title: 'Bay Icon Sugandha: own a share of a five-star hotel in Cox’s Bazar',
      description:
        'The Bay Icon Sugandha: 522 rooms at Sugandha Point, Cox’s Bazar, on 150 decimals of land. See the 3D hotel, the room types from 352 sft, facts and how to own a share.',
    },
  },
  {
    slug: 'kolatoli',
    title: 'Kolatoli',
    model: 'kolatoli',
    stage: 'open',
    order: 2,
    place: 'Kolatoli, start of Marine Drive',
    heading: 'Where Marine Drive\n*begins.*',
    intro:
      'The Bay Icon Kolatoli is a five-star hotel with 495 rooms on 205 decimals of land, between the green hills and the open sea.',
    summary: '495 rooms at the start of Marine Drive. A long wave of green balconies, a glass dome and a lawn next to the sea.',
    numbers: [
      { value: '495', label: 'rooms and suites' },
      { value: '205', label: 'decimals of land' },
      { value: 'B+G+13', label: 'floors' },
      { value: '80 ft', label: 'wide front road' },
      { value: '4 years', label: 'to completion (target)' },
    ],
    cardImage: 'kolatoli-hotel-day',
    cardImage2: 'kolatoli-sunset-balconies',
    storyHeading: 'A wave\n*made of balconies*',
    story:
      'The land is 89,298 square feet, allotted by the government, and it faces west to the Bay of Bengal. The road in front is 80 feet wide. Here Marine Drive starts its way along the coast.\n\nInter Space Limited gave the building the line of a wave.',
    pillars: pillars(
      'The long front moves in and out like water. Planted balconies and big windows take in the sea wind and the sunset.',
    ),
    spaces: [
      { image: 'kolatoli-aerial-dome', title: 'The dance pavilion', text: 'A dome of glass over the entrance. Up to 250 guests can dance here with the stars above them.' },
      { image: 'kolatoli-night-lawn', title: 'The night lawn', text: 'Soft grass, warm lights and the sound of the waves. For weddings, dinners and long talks.' },
      { image: 'kolatoli-rooftop-night', title: 'The rooftop', text: 'Dinner on the highest floor, with the whole coast in front of you.' },
      { image: 'kolatoli-restaurant', title: 'The restaurant', text: 'Breakfast with the sea, seafood in the evening.' },
      { image: 'kolatoli-reception-lounge', title: 'The reception lounge', text: 'Marble floors, a high ceiling and a seat for everybody who arrives.' },
    ],
    gallery: [
      ['kolatoli-aerial-night', 'The hotel at night'],
      ['kolatoli-corner-suite', 'Corner suite'],
      ['kolatoli-pool', 'The pool'],
      ['kolatoli-spa', 'The spa'],
      ['kolatoli-open-deck', 'Open deck in the evening'],
      ['kolatoli-family-room', 'Room for a family'],
      ['kolatoli-coffee-corner', 'The coffee corner'],
      ['kolatoli-entrance-night', 'The entrance'],
    ],
    facts: [
      ['Type', 'Commercial space and five-star hotel'],
      ['Address', 'Kolatoli Marine Drive, Cox’s Bazar'],
      ['Land', '205 decimals (89,298 sft), government-allotted, facing west'],
      ['Building', 'Basement, ground floor and 13 floors (B+G+13)'],
      ['Rooms', '495 rooms and suites in 12 types, 350 to 620 sft'],
      ['Front road', '80 feet wide, at the starting point of Marine Drive'],
      ['Architect', 'Inter Space Limited'],
      ['Structure', 'Tarifur Rahman Siddique'],
      ['Electrical and mechanical', 'Abdullah Al Hossain Chowdhury (Rizvi)'],
      ['Completion', '4 years (target)'],
    ],
    placeHeading: 'Hills behind,\n*sea in front*',
    placeText: 'From the front door you can walk to the beach or drive along the most beautiful road of Bangladesh.',
    places: [
      ['Kolatoli beach', 'At the front'],
      ['Marine Drive', 'Starts here'],
      ['Sea View Park', 'Nearby'],
      ['Darianagar bridge', 'Nearby'],
      ['Inani beach', 'Along Marine Drive'],
    ],
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Kolatoli+Marine+Drive+Cox%27s+Bazar',
    faq: hotelFaq('Kolatoli', 'four'),
    formHeading: 'Your part\n*of Kolatoli*',
    formText: 'Tell us how you want to own: a room, a half, a quarter or some square feet. We send you the prices and the papers.',
    meta: {
      title: 'Bay Icon Kolatoli: five-star hotel shares on Marine Drive',
      description:
        'The Bay Icon Kolatoli: 495 rooms on 205 decimals at the start of Marine Drive, Cox’s Bazar. See the 3D hotel, room types from 350 sft, facts and how to own a share.',
    },
  },
  {
    slug: 'sabrang',
    title: 'Sabrang City',
    model: 'sabrang',
    stage: 'launch',
    order: 3,
    place: 'Sabrang, at the end of Marine Drive',
    heading: 'A whole city\n*by the sea.*',
    intro:
      'The Bay Icon Sabrang City is a new town of 200 acres: plots, villas, studio apartments, business, a park and a big wheel over the beach. It is in the planning phase.',
    summary: 'A new coastal town of 200 acres with five zones. In planning: put your name on the first list.',
    numbers: [
      { value: '200', label: 'acres' },
      { value: '5', label: 'zones' },
      { value: 'Pre-launch', label: 'you can register now' },
    ],
    cardImage: 'sabrang-master-plan',
    storyHeading: 'Five places\n*in one plan*',
    story:
      'The master plan keeps the quiet streets with villas away from the lively places at the beach. Between them is a park with a lake.\n\nScroll on: the city shows you one zone after the other.',
    pillars: [],
    zones: [
      { image: 'sabrang-commercial-hub', title: 'Hotels and business', text: 'Towers on the sea road with hotels, offices, shops and a long promenade.' },
      { image: 'sabrang-studio-apartments', title: 'Studio apartments', text: 'Small, ready homes around green courtyards. For holidays, or to rent out. The floor plans come with the launch.' },
      { image: 'sabrang-villas', title: 'Plots and villas', text: 'Marked plots on quiet, green streets for a private villa or a family house. The plot sizes come with the launch.' },
      { image: 'sabrang-amusement-park', title: 'Amusement and evenings', text: 'A big wheel, rides for families, restaurants, a cinema and an open-air stage.' },
      { image: 'sabrang-gate', title: 'The park in the middle', text: 'A lake, old trees and wide paths. Every part of the city is a walk away.' },
    ],
    spaces: [],
    gallery: [
      ['sabrang-master-plan', 'The master plan'],
      ['sabrang-entertainment', 'An evening at the open-air stage'],
      ['sabrang-amusement-park', 'The big wheel'],
      ['sabrang-villas', 'Villas'],
      ['sabrang-commercial-hub', 'The boulevard'],
    ],
    facts: [
      ['Type', 'Planned coastal town'],
      ['Place', 'Sabrang, Cox’s Bazar'],
      ['Land', '200 acres'],
      ['Zones', 'Hotels and business, studio apartments, plots and villas, amusement, central park'],
      ['Phase', 'Pre-launch planning'],
      ['Plot sizes and floor plans', 'To be announced at the launch'],
    ],
    placeHeading: 'The south end\n*of the long road*',
    placeText: 'Marine Drive runs from Kolatoli to the south, always along the water. Sabrang is where it arrives.',
    places: [
      ['Sabrang beach', 'At the front'],
      ['Marine Drive', 'To Cox’s Bazar'],
      ['Teknaf', 'The next town'],
      ['Saint Martin’s Island', 'Across the water'],
    ],
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Sabrang+Teknaf+Cox%27s+Bazar',
    faq: [
      { title: 'Can I buy a plot today?', text: 'Not yet. The project is in pre-launch planning. People on the list get the brochure, the plot sizes, the prices and the launch date first.' },
      { title: 'What can I register for?', text: 'A plot or villa, a studio apartment, business space, the entertainment zone, or simply for the news about the launch.' },
      { title: 'Does it cost anything to register?', text: 'No. You only leave your name and number. You decide after you have seen the official papers.' },
    ],
    formHeading: 'Be on\n*the first list*',
    formText: 'Leave your name. When the plan is official, you get the brochure, the plot sizes and the prices first.',
    meta: {
      title: 'Bay Icon Sabrang City: 200-acre coastal town near Cox’s Bazar',
      description:
        'The Bay Icon Sabrang City: a planned coastal town of 200 acres with plots, villas, studio apartments, hotels and an amusement park. See the 3D plan and register early.',
    },
  },
]

export const events = [
  {
    slug: 'investor-briefing',
    title: 'Bay Icon Investor Briefing',
    order: 1,
    time: '10:30 am – 1:30 pm',
    venue: 'Venue to be announced',
    cover: 'kolatoli-banquet-hall',
    excerpt: 'One morning with our team: the plans, the numbers and your questions. Lunch is on us.',
    text: 'You see the two hotels in Cox’s Bazar in detail and meet the people behind them.\n\nWe explain how a hotel share works, what an owner receives and what stands in the agreement. Bring your questions, and bring your family or your lawyer if you like.\n\nThe briefing is free. Seats are limited, so please register.',
    videoUrl: 'https://www.youtube.com/watch?v=QZx-pW-FoRI',
    programme: [
      { time: '10:30 am', title: 'Welcome and our idea of hospitality', text: 'Coffee, then a walk through the plans of Sugandha and Kolatoli.' },
      { time: '11:15 am', title: 'How a hotel share works', text: 'Square feet, papers, yearly profit, free nights and the club levels.' },
      { time: '12:30 pm', title: 'Questions and lunch', text: 'Sit down with an advisor and talk about your own plan.' },
    ],
  },
  {
    slug: 'site-tour',
    title: 'Oceanfront Site Tour',
    order: 2,
    time: 'A half day',
    venue: 'Kolatoli and Sugandha Point, Cox’s Bazar',
    cover: 'kolatoli-aerial-dome',
    excerpt: 'Stand on the land, look at the sea, and see where your room will be.',
    text: 'We visit both sites with you: Kolatoli at the start of Marine Drive and Sugandha Point in the centre.\n\nYou see the land, the road and the way to the beach, and we show you on the plan where each part of the hotel stands.',
    programme: [
      { time: 'First', title: 'Kolatoli, Marine Drive', text: 'The land between the hills and the sea.' },
      { time: 'Then', title: 'Sugandha Point', text: 'The plot, the front road and the beach.' },
      { time: 'At the end', title: 'Tea and questions', text: 'With the plans on the table.' },
    ],
  },
  {
    slug: 'co-ownership-summit',
    title: 'Co-Ownership Summit',
    order: 3,
    time: 'One day',
    venue: 'Venue to be announced',
    cover: 'kolatoli-night-beach',
    excerpt: 'Owners, future owners and the board in one room.',
    text: 'A day about owning a hotel together: how the hotel will be run, how the profit is shared and what the club gives to its members.\n\nThe programme comes as soon as the date is fixed. Leave your name and we send it to you.',
    programme: [],
  },
]

/* ---------------- The journal ---------------- */

type Part = string | { h: string } | { list: string[] }
export const stories: {
  slug: string
  title: string
  date: string
  image: string
  description: string
  body: Part[]
}[] = [
  {
    slug: 'kolatoli-marine-drive-hotel-design',
    title: 'Kolatoli: a hotel in the line of a wave',
    date: '2026-12-10',
    image: 'kolatoli-sunset-balconies',
    description: 'Why the new Bay Icon hotel at the start of Marine Drive bends in and out, and what the guests get from it.',
    body: [
      'Marine Drive starts at Kolatoli. On one side there are green hills, on the other side there is only the sea. The Bay Icon Kolatoli stands exactly here, on 205 decimals of land that looks to the west.',
      { h: 'Why the front is not straight' },
      'A straight wall gives every room the same view. A wave gives more rooms a corner, more wind and more evening light. The architects of Inter Space Limited drew long floors that move in and out like water, with plants along every edge.',
      { h: 'The road side has its own face' },
      'Guests arrive on the other side, from the 80 feet wide road. There a glass dome stands over the terrace. In the evening it glows, and up to 250 people can celebrate under it.',
      { h: 'The hotel in numbers' },
      { list: ['495 rooms and suites in 12 types', 'From 350 to 620 square feet', 'Basement, ground floor and 13 floors', 'Completion planned in four years'] },
      'You can walk around the hotel in 3D on the Kolatoli page of this website.',
    ],
  },
  {
    slug: 'sugandha-point-522-rooms',
    title: 'Sugandha Point: 522 rooms and one waterfall',
    date: '2026-12-06',
    image: 'sugandha-aerial-coast',
    description: 'A look at The Bay Icon Sugandha: green terraces, a pool above the lobby and 12 kinds of rooms.',
    body: [
      'Sugandha Point is where Cox’s Bazar is most alive. Umbrellas, kites, horses, fried fish in the evening. The Bay Icon Sugandha stands on Plot 03 and 04, Road 01.',
      { h: 'A garden on every floor' },
      'The building steps back from floor to floor, and every step carries plants. Between the two parts of the house water falls from the pool deck down to the entrance.',
      { h: 'Rooms for different people' },
      'There are 522 rooms in 12 types. The smallest, the Ocean Lite, has 352 square feet. The Signature Suite has 610. About a third of the rooms are the Coastal Standard, the size that works for most travellers.',
      { h: 'Life outside the room' },
      { list: ['An infinity pool with a sun terrace', 'A restaurant and a sunset lounge over the beach', 'A spa and a gym', 'A ballroom for weddings and conferences'] },
      'On the Sugandha page you can choose a room type and see its windows light up in the 3D hotel.',
    ],
  },
  {
    slug: 'sabrang-city-five-zones',
    title: 'Sabrang City: one plan, five zones',
    date: '2026-12-02',
    image: 'sabrang-master-plan',
    description: 'How the 200-acre plan for a new coastal town at Sabrang keeps quiet streets quiet and lively places lively.',
    body: [
      'At the south end of Marine Drive lies Sabrang. Here we plan more than a hotel: a coastal town of 200 acres.',
      { h: 'What goes where' },
      {
        list: [
          'Hotels and business on the sea road',
          'Studio apartments around green courtyards',
          'Plots and villas on quiet streets',
          'Amusement park, restaurants and an open-air stage',
          'A park with a lake in the middle',
        ],
      },
      { h: 'Why a park in the middle' },
      'The park separates the evening noise from the villas. At the same time everybody can reach it on foot. It is the living room of the town.',
      { h: 'Where we are now' },
      'Sabrang City is in pre-launch planning. Plot sizes, floor plans and prices will be published with the launch. If you register now, you get them first.',
    ],
  },
  {
    slug: 'club-membership-silver-to-icon',
    title: 'The six club levels, explained simply',
    date: '2026-11-27',
    image: 'kolatoli-reception-lounge',
    description: 'From Silver to Icon: how many square feet you need, how many free nights you get and what your guests save.',
    body: [
      'Everybody who owns 300 square feet or more becomes a member of the Bay Icon club. The more you own, the more nights and discounts you have.',
      { h: 'The levels' },
      {
        list: [
          'Silver, 300 sft: 7 free nights a year, 45% personal discount',
          'Gold, 600 sft: 15 nights, 50% discount',
          'Elite, 1,000 sft: 20 nights, 55% discount',
          'Signature, 2,000 sft: 25 nights, 60% discount',
          'Royal, 3,000 sft: 30 nights, 70% discount',
          'Icon, 5,000 sft: 30 nights, 80% discount',
        ],
      },
      { h: 'Good for your guests too' },
      'Friends and clients who come through you get 40% off on every level. You receive a reward of 5% to 15% when you refer somebody.',
      { h: 'What is behind it' },
      'The hotel gives these nights to its owners because owners bring guests. All details stand in the member agreement. Read them before you sign.',
    ],
  },
  {
    slug: 'what-is-in-every-room',
    title: 'What waits in every room',
    date: '2026-11-21',
    image: 'kolatoli-corner-suite',
    description: 'Mattress, pillows, towels, coffee: the small things that decide how well you sleep at The Bay Icon.',
    body: [
      'Nobody remembers the number of a room. Everybody remembers how they slept. So the list for our rooms begins with the bed.',
      { h: 'The bed' },
      {
        list: [
          'Simmons Beautyrest mattress',
          'Polish goose down bedding with a 100% cotton cover',
          'Five kinds of pillows to choose from',
          'Anti-allergy bedding when you ask for it',
          'King 180 × 203 cm, Queen 150 × 203 cm, Twin 122 × 203 cm',
        ],
      },
      { h: 'The bathroom' },
      'Zero-twist towels, a terry bathrobe, a hair dryer, a shaving mirror and a scale. You may ignore the scale. You are on holiday.',
      { h: 'The rest' },
      'A 55-inch UHD television with streaming, fast internet, a Bluetooth speaker, a safe and a phone charger. Capsule coffee, tea and water are free.',
    ],
  },
  {
    slug: 'eating-by-the-bay-of-bengal',
    title: 'Eating by the Bay of Bengal',
    date: '2026-11-15',
    image: 'kolatoli-restaurant',
    description: 'Breakfast with the waves, fresh fish at sunset, tea on the rooftop: the food places planned at The Bay Icon.',
    body: [
      'The fishing boats of Cox’s Bazar come back in the morning. By noon their catch is in the kitchen.',
      { h: 'The restaurant' },
      'Open the whole day, with big windows to the sea. Fish from the bay stands next to dishes from other parts of the world.',
      { h: 'The sunset terrace' },
      'At Sugandha the tables stand outside, above the beach. Tea, mocktails and small plates while the sun goes down.',
      { h: 'The rooftop' },
      'At Kolatoli dinner is served on the highest floor. You see the lights of the boats and the whole curve of the coast.',
      'Owners and members get 10% to 20% off in the hotel restaurants.',
    ],
  },
  {
    slug: 'who-builds-the-bay-icon',
    title: 'Who builds The Bay Icon',
    date: '2026-11-08',
    image: 'kolatoli-aerial-dome',
    description: 'The architects and engineers behind the two hotels, and what a building next to the sea needs.',
    body: [
      'A house at the sea has a hard life. Salt, wind and rain work on it every day. So the team matters as much as the picture.',
      { h: 'The people' },
      {
        list: [
          'Architecture: Inter Space Limited',
          'Structure: Tarifur Rahman Siddique',
          'Electrical and mechanical: Abdullah Al Hossain Chowdhury (Rizvi)',
        ],
      },
      { h: 'The plan' },
      'Both hotels have a basement, a ground floor and 13 floors. The company expects to complete Kolatoli in four years and Sugandha in five.',
      { h: 'Ask for the newest state' },
      'Building plans change on the way. Ask our team for the current schedule and the current papers whenever you want to know more. We are happy to show them to you.',
    ],
  },
]

/* ---------------- Questions ---------------- */

export const questions = [
  {
    heading: 'The project',
    items: [
      ['How can I own a part of the hotel?', 'You buy a number of square feet. It can be a whole room, half of it, a quarter, or only some square feet. The club levels start at 300 sft and go up to 5,000 sft.'],
      ['How many shares are for sale?', 'The official prospectus says how much is for sale. Ask us for the newest number. Please check every number with the papers of the company.'],
      ['What does one square foot cost?', 'The price depends on your level and on the current terms. The website shows a sample price. Ask us for a written price list before you decide.'],
      ['What does the registration cost?', 'That depends on the charges and on the final papers. We give you a list with every cost before you go on.'],
      ['Who owns the land?', 'The land of both hotels is government-allotted. Ask for the current land papers of the site you like and check them with your lawyer.'],
      ['Which approvals are there?', 'We show you the current approval papers when you ask. Please look at the originals.'],
      ['Where are the hotels?', 'One is at Sugandha Point, Plot 03 & 04, Road 01. The other one is at Kolatoli, where Marine Drive starts. Both are in Cox’s Bazar.'],
    ],
  },
  {
    heading: 'Building and time',
    items: [
      ['When will the hotels be ready?', 'The company expects four years for Kolatoli and five years for Sugandha. These are targets. Ask us for the newest schedule.'],
      ['How big are the hotels?', 'Both have a basement, a ground floor and 13 floors. Sugandha has 522 rooms on 150 decimals. Kolatoli has 495 rooms on 205 decimals.'],
      ['How much green space is planned?', 'The company wants to keep 55% green space. The approved site plan shows the details.'],
      ['Who designs and builds?', 'The architect is Inter Space Limited. Tarifur Rahman Siddique does the structure, Abdullah Al Hossain Chowdhury (Rizvi) the electrical and mechanical part.'],
      ['Can I visit the site?', 'Yes. Book a visit and we show you the land and the plans.'],
    ],
  },
  {
    heading: 'Profit and selling',
    items: [
      ['How much profit is planned?', 'The company projects BDT 4,000 to 5,000 per square foot in a year. This is a projection. Nobody can guarantee a profit.'],
      ['When is the profit paid?', 'The policy of the company and your agreement say when and how it is paid. Ask for these terms in writing before you invest.'],
      ['Can I sell my share later?', 'Yes, within the rules of your agreement, the company and the law. We explain the steps to you.'],
    ],
  },
  {
    heading: 'Running the hotel',
    items: [
      ['Who runs the hotel?', 'The company will announce the hotel management officially. Until then, please do not trust rumours.'],
      ['Will an international hotel brand join?', 'If a brand joins, we will announce it here. Today there is no announcement.'],
      ['Do owners meet the company?', 'The rules for meetings of shareholders stand in the papers of the company and in the law. We send you the details when you ask.'],
      ['What do I get as a club member?', 'Free nights every year, a personal discount, discounts for your guests and more. The Membership page compares all levels.'],
    ],
  },
]
