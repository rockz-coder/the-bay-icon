/**
 * Bay Icon: demo content taken from the brochure ("The Bay Icon Shugondha Brochure").
 * Room names, room counts, sizes, beds, membership levels, amenities and project facts are
 * from the brochure. PRICES, NIGHTLY RATES, VIEWS AND ROOM NUMBERS ARE DEMO VALUES — the
 * owner changes them in the admin (Hotel settings → price per sft, Room types → each room).
 */

export type ImageKey =
  | 'buildingHero'
  | 'buildingTall'
  | 'reception'
  | 'lobby'
  | 'goldenFoyer'
  | 'seasideDining'
  | 'roomBedroom'
  | 'locationMap'
  | 'cardSilver'
  | 'cardGold'
  | 'cardElite'
  | 'cardSignature'
  | 'cardRoyal'
  | 'cardIcon'

/** file in scripts/seed-images + the alt text ("Demo ·" marks it as demo). */
export const demoImages: Record<ImageKey, { file: string; alt: string }> = {
  buildingHero: { file: 'building-hero.jpg', alt: 'Demo · The Bay Icon building at Sugandha Point' },
  buildingTall: { file: 'building-tall.jpg', alt: 'Demo · The Bay Icon tower, B+G+13 floors' },
  reception: { file: 'reception.jpg', alt: 'Demo · Cozy & sophisticated reception' },
  lobby: { file: 'lobby.jpg', alt: 'Demo · Modern & minimalist lobby' },
  goldenFoyer: { file: 'golden-foyer.jpg', alt: 'Demo · The Golden Foyer' },
  seasideDining: { file: 'seaside-dining.jpg', alt: 'Demo · Seaside al fresco dining' },
  roomBedroom: { file: 'room-bedroom.jpg', alt: 'Demo · Guest room with king bed' },
  locationMap: { file: 'location-map.jpg', alt: 'Demo · Location map, Sugandha Point' },
  cardSilver: { file: 'card-silver.jpg', alt: 'Demo · Silver membership card' },
  cardGold: { file: 'card-gold.jpg', alt: 'Demo · Gold membership card' },
  cardElite: { file: 'card-elite.jpg', alt: 'Demo · Elite membership card' },
  cardSignature: { file: 'card-signature.jpg', alt: 'Demo · Signature membership card' },
  cardRoyal: { file: 'card-royal.jpg', alt: 'Demo · Royal membership card' },
  cardIcon: { file: 'card-icon.jpg', alt: 'Demo · Icon membership card' },
}

/* ------------------------------------------------------------------ */
/* Room types (brochure page 6)                                         */
/* ------------------------------------------------------------------ */

type Bed = 'twin-queen' | 'queen-king' | 'king'
type View = 'sea' | 'partial-sea' | 'hill' | 'city'

export type DemoRoom = {
  title: string
  slug: string
  totalRooms: number
  sizeSqft: number
  bedType: Bed
  /** Demo: the brochure does not say which view each room has. */
  view: View
  /** Demo nightly rate (Tk) for the income example. */
  nightlyRate: number
  /** Floors the demo rooms are spread over. */
  floors: [number, number]
  tagline: string
  summary: string
  highlights: string[]
  featured?: boolean
}

export const demoRooms: DemoRoom[] = [
  {
    title: 'Ocean Lite',
    slug: 'ocean-lite',
    totalRooms: 12,
    sizeSqft: 352,
    bedType: 'twin-queen',
    view: 'partial-sea',
    nightlyRate: 9000,
    floors: [1, 2],
    tagline: 'The easiest way into Bay Icon.',
    summary:
      'A bright, smart room with a twin or queen bed and a glimpse of the Bay of Bengal. The lowest entry price in the building.',
    highlights: ['Twin or queen bed', 'Partial sea view', 'UHD 55" TV with OTT', 'Rain shower'],
  },
  {
    title: 'Coastal Standard',
    slug: 'coastal-standard',
    totalRooms: 161,
    sizeSqft: 385,
    bedType: 'twin-queen',
    view: 'hill',
    nightlyRate: 10000,
    floors: [1, 6],
    tagline: 'Our most popular room — and the most rooms to choose from.',
    summary:
      'Calm, well-planned and easy to rent out all year. With 161 rooms, this is the type with the widest choice of floors.',
    highlights: ['Twin or queen bed', 'Hill view', 'Work desk', 'In-room safe'],
    featured: true,
  },
  {
    title: 'Bay View Standard',
    slug: 'bay-view-standard',
    totalRooms: 55,
    sizeSqft: 358,
    bedType: 'twin-queen',
    view: 'sea',
    nightlyRate: 11000,
    floors: [3, 7],
    tagline: 'A standard room that faces the bay.',
    summary:
      'Compact and sea-facing: wake up to the turquoise water of the Bay of Bengal from your bed.',
    highlights: ['Twin or queen bed', 'Sea view', 'Bluetooth speaker', 'Capsule coffee'],
    featured: true,
  },
  {
    title: 'Sugandha Standard',
    slug: 'sugandha-standard',
    totalRooms: 10,
    sizeSqft: 375,
    bedType: 'twin-queen',
    view: 'city',
    nightlyRate: 9500,
    floors: [2, 3],
    tagline: 'Steps from Sugandha Point beach.',
    summary: 'A quiet standard room looking over Sugandha Point. Only 10 rooms of this type.',
    highlights: ['Twin or queen bed', 'City view', 'Hair dryer', 'Weight scale & shaving mirror'],
  },
  {
    title: 'Sugandha Classic Room',
    slug: 'sugandha-classic-room',
    totalRooms: 50,
    sizeSqft: 460,
    bedType: 'queen-king',
    view: 'partial-sea',
    nightlyRate: 13000,
    floors: [4, 8],
    tagline: 'More space, a bigger bed.',
    summary:
      'A generous 460 sft with a queen or king bed — loved by families and couples on longer stays.',
    highlights: ['Queen or king bed', 'Partial sea view', 'Sitting corner', 'Simmons Beautyrest mattress'],
  },
  {
    title: 'Ocean View Deluxe',
    slug: 'ocean-view-deluxe',
    totalRooms: 11,
    sizeSqft: 465,
    bedType: 'king',
    view: 'sea',
    nightlyRate: 15000,
    floors: [7, 9],
    tagline: 'Deluxe room, open sea in front.',
    summary: 'A king room with a full view of the endless sea. Only 11 rooms in the building.',
    highlights: ['King bed', 'Full sea view', 'Goose-down bedding', '5 types of pillows'],
  },
  {
    title: 'Coral Executive Suite',
    slug: 'coral-executive-suite',
    totalRooms: 22,
    sizeSqft: 470,
    bedType: 'king',
    view: 'sea',
    nightlyRate: 16000,
    floors: [8, 10],
    tagline: 'A suite for business and leisure.',
    summary: 'King bed, a proper work space and a sea view — made for guests who stay longer.',
    highlights: ['King bed', 'Sea view', 'Work space', 'Terry bathrobes'],
  },
  {
    title: 'Ocean Horizon Premium',
    slug: 'ocean-horizon-premium',
    totalRooms: 90,
    sizeSqft: 485,
    bedType: 'king',
    view: 'sea',
    nightlyRate: 17000,
    floors: [6, 12],
    tagline: 'High floors, wide horizon.',
    summary:
      'Premium king rooms on the upper floors with the horizon in front of you. A strong choice for rental income.',
    highlights: ['King bed', 'Sea view, high floor', 'UHD 55" TV with OTT', 'Zero-twist towels'],
    featured: true,
  },
  {
    title: 'Bay View Deluxe',
    slug: 'bay-view-deluxe',
    totalRooms: 12,
    sizeSqft: 510,
    bedType: 'king',
    view: 'sea',
    nightlyRate: 18000,
    floors: [9, 11],
    tagline: 'Deluxe space with the bay in view.',
    summary: 'Over 500 sft with a king bed and the bay outside the window.',
    highlights: ['King bed', 'Sea view', 'Lounge chair', 'Anti-allergy bedding on request'],
  },
  {
    title: 'Sugandha Premium',
    slug: 'sugandha-premium',
    totalRooms: 33,
    sizeSqft: 535,
    bedType: 'king',
    view: 'partial-sea',
    nightlyRate: 18500,
    floors: [9, 12],
    tagline: 'Premium comfort at Sugandha Point.',
    summary: 'A large premium king room with space to relax, high above Sugandha Point.',
    highlights: ['King bed', 'Partial sea view', 'Sitting area', 'In-room safe'],
  },
  {
    title: 'Coral Executive',
    slug: 'coral-executive',
    totalRooms: 55,
    sizeSqft: 540,
    bedType: 'king',
    view: 'partial-sea',
    nightlyRate: 19000,
    floors: [8, 12],
    tagline: 'Executive size, executive comfort.',
    summary: 'One of the biggest rooms in the hotel: 540 sft with a king bed and a work area.',
    highlights: ['King bed', 'Partial sea view', 'Work area', 'Capsule coffee & tea'],
  },
  {
    title: 'Bay Icon Signature Suite',
    slug: 'bay-icon-signature-suite',
    totalRooms: 11,
    sizeSqft: 610,
    bedType: 'king',
    view: 'sea',
    nightlyRate: 25000,
    floors: [13, 13],
    tagline: 'The top floor. The best view in Cox’s Bazar.',
    summary:
      'Our signature suite: 610 sft on the 13th floor with a king bed and a full view of the Bay of Bengal. Only 11 suites.',
    highlights: ['King bed', 'Top-floor sea view', 'Living area', 'Signature amenities'],
    featured: true,
  },
]

/* ------------------------------------------------------------------ */
/* Membership levels (brochure pages 8–10)                              */
/* ------------------------------------------------------------------ */

export type DemoTier = {
  name: string
  minSqft: number
  color: string
  image: ImageKey
  tagline: string
  personalDiscount: number
  freeNights: number
  freeNightsNote?: string
  referralDiscount: number
  referralReward: number
  groupDiscount: string
  summary: string
  perks: string[]
}

const GROUP_LOW = '20%–30% at all Pushpodhara Group hotels & resorts'
const GROUP_HIGH = 'Up to 40% at all Pushpodhara Group hotels & resorts'

export const demoTiers: DemoTier[] = [
  {
    name: 'Silver',
    minSqft: 300,
    color: '#8d969b',
    image: 'cardSilver',
    tagline: 'Your Gateway to the Bay Icon Lifestyle',
    personalDiscount: 45,
    freeNights: 2,
    referralDiscount: 40,
    referralReward: 5,
    groupDiscount: GROUP_LOW,
    summary:
      'Enjoy exclusive room booking discounts, complimentary breakfast, swimming pool and gym access, rooftop lounge privileges, discounted tour packages, conference hall booking discounts, a welcome gift hamper, and invitations to selected member events.',
    perks: [
      'Complimentary breakfast',
      'Swimming pool & gym access',
      'Rooftop lounge privileges',
      'Discounted tour packages',
      'Conference hall booking discounts',
      'Welcome gift hamper',
      'Invitations to selected member events',
    ],
  },
  {
    name: 'Gold',
    minSqft: 600,
    color: '#b08a3a',
    image: 'cardGold',
    tagline: 'Enhanced Benefits & Premium Stays',
    personalDiscount: 50,
    freeNights: 2,
    referralDiscount: 40,
    referralReward: 7.5,
    groupDiscount: GROUP_LOW,
    summary:
      'Enjoy 20%–30% room discounts, complimentary upgrades, early/late check-out, daily breakfast, 10%–20% dining discounts, swimming pool and gym entry, rooftop lounge privileges, discounted tour packages, priority peak-season reservations, and exclusive birthday and anniversary celebration benefits.',
    perks: [
      'Complimentary room upgrades',
      'Early / late check-out',
      'Daily breakfast',
      '10%–20% dining discounts',
      'Swimming pool & gym entry',
      'Rooftop lounge privileges',
      'Priority peak-season reservations',
      'Birthday & anniversary benefits',
    ],
  },
  {
    name: 'Elite',
    minSqft: 1000,
    color: '#25475e',
    image: 'cardElite',
    tagline: 'Sophisticated Rewards for Frequent Guests',
    personalDiscount: 55,
    freeNights: 3,
    referralDiscount: 40,
    referralReward: 10,
    groupDiscount: GROUP_LOW,
    summary:
      'Enjoy exclusive privileges including complimentary room upgrades, early/late check-out, priority premium floor access, daily breakfast, 10%–20% dining discounts, VIP dining and lounge access, swimming pool and fitness center entry, rooftop lounge privileges, complimentary airport pick-up, discounted tour packages to Marine Drive and Saint Martin, conference hall discounts, member-only event invitations, and a luxurious welcome gift hamper.',
    perks: [
      'Complimentary room upgrades',
      'Early / late check-out',
      'Priority premium floor access',
      'Daily breakfast',
      '10%–20% dining discounts',
      'VIP dining & lounge access',
      'Complimentary airport pick-up',
      'Marine Drive & Saint Martin tour discounts',
      'Member-only event invitations',
    ],
  },
  {
    name: 'Signature',
    minSqft: 2000,
    color: '#5a3b5c',
    image: 'cardSignature',
    tagline: 'Curated Experiences & Special Access',
    personalDiscount: 60,
    freeNights: 3,
    freeNightsNote: '03 nights per year (02 times)',
    referralDiscount: 40,
    referralReward: 12.5,
    groupDiscount: GROUP_HIGH,
    summary:
      'Enjoy exclusive privileges including 20%–30% room discounts, complimentary upgrades, early/late check-out, priority premium floor access, daily breakfast, 10%–20% dining discounts, VIP dining and lounge access, special celebration offers, swimming pool and gym entry, rooftop lounge privileges, complimentary airport pick-up, VIP transport, discounted tours to Marine Drive and Saint Martin, event and conference booking discounts, priority peak-season reservations, member-only event invitations, a welcome gift hamper, and priority access to future investment opportunities.',
    perks: [
      'Complimentary room upgrades',
      'Priority premium floor access',
      'VIP dining & lounge access',
      'Special celebration offers',
      'Complimentary airport pick-up',
      'VIP transport',
      'Event & conference booking discounts',
      'Priority peak-season reservations',
      'Priority access to future investments',
    ],
  },
  {
    name: 'Royal',
    minSqft: 3000,
    color: '#1d2b45',
    image: 'cardRoyal',
    tagline: 'Regal Comfort & Dedicated Service',
    personalDiscount: 70,
    freeNights: 3,
    freeNightsNote: '03 nights per year (03 times)',
    referralDiscount: 40,
    referralReward: 15,
    groupDiscount: GROUP_HIGH,
    summary:
      'Enjoy exclusive privileges including complimentary room upgrades, early check-in/late check-out, priority premium floor access, complimentary breakfast, 10%–20% dining discounts, VIP dining and lounge access, special celebration offers, swimming pool and gym access, complimentary airport pick-up, VIP transport, tour discounts for Saint Martin, event and conference booking discounts, priority reservations, welcome gift hampers, and VIP recognition with priority investment opportunities.',
    perks: [
      'Complimentary room upgrades',
      'Early check-in / late check-out',
      'VIP dining & lounge access',
      'Complimentary airport pick-up',
      'VIP transport',
      'Saint Martin tour discounts',
      'Priority reservations',
      'VIP recognition',
      'Priority investment opportunities',
    ],
  },
  {
    name: 'Icon',
    minSqft: 5000,
    color: '#111316',
    image: 'cardIcon',
    tagline: 'The Ultimate Pinnacle of Luxury',
    personalDiscount: 80,
    freeNights: 3,
    freeNightsNote: '03 nights per year (04 times)',
    referralDiscount: 40,
    referralReward: 15,
    groupDiscount: GROUP_HIGH,
    summary:
      'Enjoy 20%–30% room discounts, complimentary upgrades, early/late check-out, priority floor access, daily breakfast, 10%–20% dining discounts, VIP dining and lounge access, celebration cakes, swimming pool and gym entry, rooftop lounge privileges, complimentary airport pick-up, VIP transport, discounted tours, event and conference booking discounts, priority reservations, member-only event invitations, a luxury welcome hamper, profit sharing, and VIP recognition with priority access to future investment projects.',
    perks: [
      'Complimentary upgrades',
      'Priority floor access',
      'VIP dining & lounge access',
      'Celebration cakes',
      'Complimentary airport pick-up',
      'VIP transport',
      'Luxury welcome hamper',
      'Profit sharing',
      'VIP recognition',
      'Priority access to future investment projects',
    ],
  },
]

/** Brochure page 11 — "Premium Member Privileges". */
export const privilegeGroups: { title: string; items: string[] }[] = [
  {
    title: 'Room privileges',
    items: [
      '2–7 complimentary stay nights per year',
      'Complimentary room upgrade (subject to availability)',
      'Early check-in & late check-out',
      'Priority access to premium floors',
    ],
  },
  {
    title: 'Dining privileges',
    items: [
      '10–20% discount at hotel restaurants',
      'Complimentary breakfast',
      'Access to VIP dining area',
      'Birthday & special occasion benefits',
      'Complimentary cake or dinner offer',
    ],
  },
  {
    title: 'Lifestyle privileges',
    items: ['Swimming pool access', 'Free gym & fitness center', 'Special access to rooftop lounge'],
  },
  {
    title: 'Travel & transportation',
    items: [
      'Complimentary airport pick-up (limited availability)',
      'Tour package discounts',
      'Marine Drive & Saint Martin tour arrangements',
      'VIP transport services',
    ],
  },
  {
    title: 'Event & celebration benefits',
    items: [
      'Special discounts on wedding & event bookings',
      'Conference hall booking discounts',
      'Priority reservation during peak seasons',
    ],
  },
  {
    title: 'Exclusive member experiences',
    items: [
      'Premium member lounge access',
      'Invitations to member-only events',
      'Welcome gift hamper',
      'Birthday & anniversary celebration packages',
    ],
  },
  {
    title: 'Investment & long-term opportunities',
    items: [
      'Yearly revenue 15%–25%',
      'Profit sharing opportunities',
      'Priority access to future investment projects',
      'VIP recognition within Bay Icon Hotel',
    ],
  },
]

/* ------------------------------------------------------------------ */
/* Hotel settings (brochure pages 4, 7, 12)                             */
/* ------------------------------------------------------------------ */

export const projectFacts: { label: string; value: string }[] = [
  { label: 'Name', value: 'Bay Icon' },
  { label: 'Type', value: 'Commercial Space & 5 Star Luxury Hotel' },
  { label: 'Address', value: 'Plot No # 03 & 04, Road # 01, Sugandha Point, Cox’s Bazar, Bangladesh' },
  { label: 'Land area', value: '150 decimal' },
  { label: 'Land orientation', value: 'West facing' },
  { label: 'Architectural consultant', value: 'Inter Space Limited' },
  { label: 'Structural consultant', value: 'Tarifur Rahman Siddique' },
  { label: 'EME consultant', value: 'Abdullah Al Hossain Chowdhury (Rizvi)' },
  { label: 'Front road', value: '80 feet wide — the starting point of Marine Drive' },
  { label: 'Number of floors', value: 'B+G+13' },
  { label: 'Total rooms', value: '522' },
]

export const amenities = [
  'High-speed wireless internet access',
  'UHD 55" TV',
  'OTT service',
  'Hair dryer',
  'In-room safe',
  'Weight scale, shaving mirror',
  'Bluetooth speaker',
  'Mobile phone charger',
  'Simmons Beautyrest mattress',
]

export const comforts = [
  'Polish goose down feather bedding with 100% cotton cover',
  '5 types of pillows to choose from',
  'Zero twist towels and terry bathrobes',
  'Anti-allergy bedding service (upon request)',
  'Complimentary capsule coffee, tea and water bottles',
]

export const bedSizes = [
  { label: 'King bed', size: '180 × 203 cm' },
  { label: 'Queen bed', size: '150 × 203 cm' },
  { label: 'Twin bed', size: '122 × 203 cm' },
]

export const offices = [
  {
    tab: 'Head office',
    name: 'Head office — Gulshan',
    address: 'L K Tower-2 (Level-11), 59 & 61 Gulshan South Avenue, Gulshan-1, Dhaka-1212',
  },
  {
    tab: 'Malibagh',
    name: 'Sales office — Malibagh',
    address: 'Hosaf Shopping Complex, Level-1, 3 & 4, Malibagh Mor, Dhaka-1217',
  },
  {
    tab: 'New Circular Road',
    name: 'Sales office — Gemcon Business Center',
    address: 'Gemcon Business Center, Level-7 & 8, 255 New Circular Road, Dhaka-1217',
  },
  {
    tab: 'Uday Tower',
    name: 'Sales office — Uday Tower',
    address: 'Uday Tower (Level-18), 57 & 57/A Gulshan Avenue, Gulshan-1, Dhaka-1212',
  },
]

export const PHONE = '+880 2-48815075'
export const EMAIL = 'info@thebayicon.com'
