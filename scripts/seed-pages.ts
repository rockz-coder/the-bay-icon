/**
 * Bay Icon: demo pages, all made of the reusable page blocks (Admin → Pages).
 * Created once: a page whose slug already exists is never changed.
 * Texts are a starting point — the owner edits them in the admin.
 */
import { EMAIL, PHONE, offices, privilegeGroups } from './seed-data'
import type { ImageKey } from './seed-data'

export type Images = Record<ImageKey, number>
export type FormIds = {
  enquiry: number | null
  reserve: number | null
  sqft: number | null
  membership: number | null
  visit: number | null
  contact: number | null
}

/* ------------------------------------------------------------------ */
/* Rich text (Lexical) helpers for the policy pages                     */
/* ------------------------------------------------------------------ */

const base = { format: '', indent: 0, version: 1, direction: 'ltr' }
const text = (t: string) => ({
  type: 'text',
  text: t,
  format: 0,
  style: '',
  mode: 'normal',
  detail: 0,
  version: 1,
})
const P = (t: string) => ({ type: 'paragraph', textFormat: 0, ...base, children: [text(t)] })
const H = (t: string) => ({ type: 'heading', tag: 'h2', ...base, children: [text(t)] })
const UL = (items: string[]) => ({
  type: 'list',
  listType: 'bullet',
  tag: 'ul',
  start: 1,
  ...base,
  children: items.map((t, i) => ({ type: 'listitem', value: i + 1, ...base, children: [text(t)] })),
})
const lexical = (nodes: unknown[]) => ({ root: { type: 'root', ...base, children: nodes } })

const ctaVisit = (images: Images) => ({
  blockType: 'geCtaBand',
  style: 'banner',
  image: images.seasideDining,
  eyebrow: 'Come and see it',
  heading: 'Visit a sales office *this week*.',
  text: 'Sit with an advisor, see the room plans and the brochure, and ask every question. No pressure, no payment.',
  links: [
    { label: 'Book a visit', url: '/book-a-visit', style: 'gold' },
    { label: 'Call us', url: `tel:${PHONE.replace(/[^\d+]/g, '')}`, style: 'white' },
  ],
})

/* ------------------------------------------------------------------ */
/* Home                                                                 */
/* ------------------------------------------------------------------ */

/** Numbers strip under the home hero (logo-blue bar with gold numbers). */
export const homeStats = {
  blockType: 'geStats',
  style: 'dark',
  items: [
    { value: '522', label: 'Rooms & suites' },
    { value: 'B+G+13', label: 'Floors at Sugandha Point' },
    { value: '15–25', suffix: '%', label: 'Projected yearly revenue' },
    { value: '80 ft', label: 'Front road — start of Marine Drive' },
    { value: '5★', label: 'Luxury hotel & resort' },
  ],
}

const homePage = (images: Images) => ({
  title: 'Home',
  slug: 'home',
  meta: {
    title: 'The Bay Icon — own a 5-star hotel room in Cox’s Bazar',
    description:
      'Own a whole room, a share, or just the square feet you want in Bay Icon, a 5-star hotel at Sugandha Point, Cox’s Bazar. Earn yearly revenue and enjoy Club Membership benefits.',
  },
  layout: [
    {
      blockType: 'geHotelHero',
      eyebrow: 'Sugandha Point · Cox’s Bazar',
      heading: 'Where every moment feels *iconic*.',
      text: 'Own a room — or just the square feet you want — in a 5-star hotel on the Bay of Bengal. Earn a yearly revenue of 15%–25% and stay as a member.',
      buttons: [
        { label: 'See the rooms', url: '/rooms', style: 'gold' },
        { label: 'Own by square feet', url: '/own-by-sqft', style: 'white' },
      ],
      image: images.buildingHero,
      card: { show: true, title: 'Now selling', linkLabel: 'Reserve a room', linkUrl: '/rooms' },
    },
    homeStats,
    {
      blockType: 'geRoomTypes',
      eyebrow: 'Rooms & suites',
      heading: 'Twelve ways to *own* a room.',
      text: 'From the 352 sft Ocean Lite to the 610 sft Signature Suite on the top floor. Buy the whole room, a half share or a quarter share.',
      layout: 'slider',
      background: 'paper',
      linkLabel: 'See all room types',
      linkUrl: '/rooms',
    },
    {
      blockType: 'geSqftShare',
      eyebrow: 'Own by square feet',
      heading: 'Start with just *50 sft*.',
      text: 'You don’t have to buy a whole room. Choose how many square feet you want — 50, 100, 300 or more — and see the price, the yearly revenue and the membership level you reach.',
      startSqft: 300,
      buttonLabel: 'Send me the details',
      background: 'white',
    },
    {
      blockType: 'geMembership',
      eyebrow: 'Club Membership',
      heading: 'Own more, *enjoy* more.',
      text: 'Every owner becomes a club member. The more square feet you own, the higher your level — from Silver (300 sft) to Icon (5000 sft).',
      layout: 'cards',
      background: 'navy',
      linkLabel: 'Compare all levels',
      linkUrl: '/membership',
    },
    {
      blockType: 'geIncome',
      eyebrow: 'Income example',
      heading: 'What could your room *earn*?',
      text: 'Move the sliders to see a simple example. Real income depends on bookings and is shared as agreed in your deed.',
      background: 'paper',
    },
    {
      blockType: 'geHighlights',
      eyebrow: 'Project highlights',
      heading: 'A 5-star hotel at the start of *Marine Drive*.',
      text: '150 decimal of government-allotted land at Sugandha Point, west facing, on an 80-feet road.',
      image: images.buildingTall,
      background: 'white',
    },
    {
      blockType: 'geGallery',
      eyebrow: 'Inside Bay Icon',
      heading: 'Made for *slow* mornings.',
      images: [
        { image: images.reception, caption: 'Cozy & sophisticated reception' },
        { image: images.lobby, caption: 'Modern & minimalist lobby' },
        { image: images.goldenFoyer, caption: 'The Golden Foyer' },
        { image: images.seasideDining, caption: 'Seaside al fresco dining' },
        { image: images.roomBedroom, caption: 'Guest room' },
      ],
      background: 'paper',
    },
    {
      blockType: 'geLocation',
      eyebrow: 'Location',
      heading: 'Sugandha Point, *Cox’s Bazar*.',
      text: 'Plot No # 03 & 04, Road # 01, Sugandha Point — where Marine Drive begins.',
      image: images.locationMap,
      places: [
        { name: 'Sugandha beach', distance: 'Short walk' },
        { name: 'Marine Drive', distance: 'Starts at our road' },
        { name: 'Laboni beach', distance: '5 min' },
        { name: 'Cox’s Bazar Airport', distance: '15 min' },
        { name: 'Himchari', distance: '25 min' },
        { name: 'Inani beach', distance: '45 min' },
      ],
      background: 'white',
    },
    ctaVisit(images),
  ],
})

/* ------------------------------------------------------------------ */
/* Rooms                                                                */
/* ------------------------------------------------------------------ */

const roomsPage = (images: Images) => ({
  title: 'Rooms',
  slug: 'rooms',
  meta: {
    title: 'Rooms & suites',
    description:
      '522 rooms in 12 room types, from 352 sft to 610 sft. Pick a room, choose a whole room or a share, and reserve it online.',
  },
  layout: [
    {
      blockType: 'geHero',
      breadcrumb: 'Rooms',
      heading: '522 rooms.\nTwelve *room types*.',
      text: 'Every room has a 55" UHD TV, high-speed Wi-Fi, a Simmons Beautyrest mattress and a view of the hills or the sea. Filter by bed, view and size, then pick your room.',
      image: images.roomBedroom,
    },
    {
      blockType: 'geRoomTypes',
      layout: 'browse',
      background: 'paper',
    },
    {
      blockType: 'geSteps',
      heading: 'How to *reserve* a room',
      text: 'It takes two minutes. No payment online.',
      style: 'line',
      background: 'white',
      steps: [
        { title: 'Pick a room type', text: 'Compare size, bed and view.' },
        { title: 'Pick your room', text: 'Choose a free room on the floor list — or let us suggest one.' },
        { title: 'Choose your share', text: 'Whole room, half share or quarter share.' },
        { title: 'We call you', text: 'We hold the room for 48 hours and an advisor calls you.' },
      ],
    },
    ctaVisit(images),
  ],
})

/* ------------------------------------------------------------------ */
/* Own by square feet                                                   */
/* ------------------------------------------------------------------ */

const sqftPage = (images: Images) => ({
  title: 'Own by square feet',
  slug: 'own-by-sqft',
  meta: {
    title: 'Own by square feet',
    description:
      'Own 50, 100, 300 sft or more of a 5-star hotel in Cox’s Bazar. See the price, yearly revenue and the membership level you reach.',
  },
  layout: [
    {
      blockType: 'geHero',
      breadcrumb: 'Own by square feet',
      heading: 'Own the square feet\nyou *want*.',
      text: 'Not ready for a whole room? Buy a share of the hotel by the square foot — from 50 sft — and earn from every booking.',
      image: images.goldenFoyer,
    },
    {
      blockType: 'geSqftShare',
      eyebrow: 'Calculator',
      heading: 'How many *square feet*?',
      text: 'Move the slider or pick a size. You see the price, the down payment, the monthly instalment and the membership level you reach.',
      startSqft: 300,
      buttonLabel: 'Send me the details',
      background: 'paper',
    },
    {
      blockType: 'geSteps',
      heading: 'How square-feet *sharing* works',
      style: 'journey',
      background: 'white',
      steps: [
        { title: 'Choose your square feet', text: 'Start from 50 sft. Add more any time.' },
        { title: 'Pay in instalments', text: 'A down payment, then easy monthly instalments.' },
        { title: 'Get your deed', text: 'Your square feet are registered in your name.' },
        { title: 'Earn every year', text: 'A yearly revenue of 15%–25% from hotel income.' },
        { title: 'Stay as a member', text: 'Club Membership from 300 sft: free nights and big discounts.' },
      ],
    },
    {
      blockType: 'geMembership',
      eyebrow: 'Membership',
      heading: 'Your square feet = your *level*.',
      text: 'The number in each level is the square feet you own.',
      layout: 'table',
      background: 'paper',
      linkLabel: 'See all benefits',
      linkUrl: '/membership',
    },
    {
      blockType: 'geAccordion',
      heading: 'Questions owners ask',
      numbered: false,
      openFirst: true,
      background: 'white',
      items: [
        {
          title: 'What is the smallest share I can buy?',
          text: '50 sft. You can add more square feet later and move up a membership level.',
        },
        {
          title: 'How is the yearly revenue paid?',
          text: 'The hotel shares its income with owners every year, as written in your deed. The brochure shows a yearly revenue of 15%–25%. Real income depends on bookings.',
        },
        {
          title: 'Do I own a specific room?',
          text: 'No. With square-feet sharing you own a share of the hotel, not one room. To own a specific room, choose a room on the Rooms page.',
        },
        {
          title: 'When do I get the membership card?',
          text: 'When you own 300 sft or more (Silver). Your level goes up as you own more: Gold 600, Elite 1000, Signature 2000, Royal 3000, Icon 5000.',
        },
        {
          title: 'When is the hotel ready?',
          text: 'The expected project completion (EPC) in the brochure is March 2026. Ask an advisor for the latest update.',
        },
      ],
    },
    ctaVisit(images),
  ],
})

/* ------------------------------------------------------------------ */
/* Membership                                                           */
/* ------------------------------------------------------------------ */

const membershipPage = (images: Images, forms: FormIds) => ({
  title: 'Club Membership',
  slug: 'membership',
  meta: {
    title: 'Club Membership',
    description:
      'Six membership levels from Silver (300 sft) to Icon (5000 sft): personal discounts up to 80%, free nights every year, referral rewards and more.',
  },
  layout: [
    {
      blockType: 'geHero',
      breadcrumb: 'Club Membership',
      heading: 'Club *Membership*.',
      text: 'Own 300 sft or more and you become a member. Six levels — Silver, Gold, Elite, Signature, Royal and Icon — each with more benefits.',
      sideImage: images.cardIcon,
    },
    {
      blockType: 'geMembership',
      eyebrow: 'The six levels',
      heading: 'Pick your *level*.',
      text: 'The number after each level is the square feet you need to own.',
      layout: 'both',
      background: 'paper',
    },
    {
      blockType: 'geSteps',
      heading: 'Premium member *privileges*',
      text: 'What members enjoy at Bay Icon. Benefits depend on your level. Terms and conditions apply.',
      style: 'cards',
      background: 'white',
      steps: privilegeGroups.map((g) => ({
        title: g.title,
        text: g.items.map((i) => `· ${i}`).join('\n'),
      })),
    },
    {
      blockType: 'geVisitForm',
      ...(forms.membership ? { form: forms.membership } : {}),
      anchor: 'join',
      eyebrow: 'Become a member',
      heading: 'Ask about *membership*.',
      points: [
        { title: 'Own 300 sft or more', text: 'Membership starts at Silver (300 sft).' },
        { title: 'Free nights every year', text: '2 or 3 complimentary nights, depending on your level.' },
        { title: 'Bring friends', text: '40% referral discount for them, a referral reward for you.' },
      ],
      phoneLabel: 'Prefer to call?',
      phone: PHONE,
      phoneNote: 'Saturday to Thursday, 10am – 7pm',
      submitLabel: 'Send request',
      successTitle: 'Thank you!',
      successText: 'An advisor will call you within one working day.',
    },
  ],
})

/* ------------------------------------------------------------------ */
/* About (The hotel)                                                    */
/* ------------------------------------------------------------------ */

const aboutPage = (images: Images) => ({
  title: 'The hotel',
  slug: 'about',
  meta: {
    title: 'The hotel',
    description:
      'Bay Icon is a 5-star luxury hotel and commercial space at Sugandha Point, Cox’s Bazar: 522 rooms on B+G+13 floors, at the start of Marine Drive.',
  },
  layout: [
    {
      blockType: 'geHero',
      breadcrumb: 'The hotel',
      heading: 'A 5-star hotel on the\n*Bay of Bengal*.',
      text: 'Bay Icon International Hotel & Resort Ltd. is building Bay Icon at Sugandha Point, Cox’s Bazar — 522 rooms, B+G+13 floors, at the starting point of Marine Drive.',
      image: images.buildingHero,
    },
    {
      blockType: 'geImageText',
      image: images.lobby,
      imagePosition: 'left',
      eyebrow: 'Our story',
      heading: 'Where every moment feels *iconic*.',
      text: 'Experience the pinnacle of comfort at Bay Icon. Every room opens to a view of the majestic hills or the endless turquoise waters of the Bay of Bengal.\n\nBay Icon is a hotel you can own: a whole room, a share of a room, or just the square feet you want. Owners earn from the hotel’s income and stay as club members.',
      stats: [
        { value: '522', label: 'Rooms' },
        { value: 'B+G+13', label: 'Floors' },
        { value: '150', label: 'Decimal land' },
      ],
      image2: images.reception,
    },
    {
      blockType: 'geHighlights',
      eyebrow: 'Project highlights',
      heading: 'The *facts*.',
      image: images.buildingTall,
      background: 'paper',
    },
    {
      blockType: 'geGallery',
      eyebrow: 'Gallery',
      heading: 'A first *look* inside.',
      images: [
        { image: images.reception, caption: 'Cozy & sophisticated reception' },
        { image: images.lobby, caption: 'Modern & minimalist lobby' },
        { image: images.goldenFoyer, caption: 'The Golden Foyer' },
        { image: images.seasideDining, caption: 'Seaside al fresco dining' },
        { image: images.roomBedroom, caption: 'Guest room' },
      ],
      background: 'white',
    },
    {
      blockType: 'geLocation',
      eyebrow: 'Location',
      heading: 'Sugandha Point, *Cox’s Bazar*.',
      text: 'An 80-feet wide road runs in front of the hotel — the starting point of Marine Drive.',
      image: images.locationMap,
      places: [
        { name: 'Sugandha beach', distance: 'Short walk' },
        { name: 'Marine Drive', distance: 'Starts at our road' },
        { name: 'Cox’s Bazar Airport', distance: '15 min' },
        { name: 'Inani beach', distance: '45 min' },
      ],
      background: 'paper',
    },
    ctaVisit(images),
  ],
})

/* ------------------------------------------------------------------ */
/* Contact                                                              */
/* ------------------------------------------------------------------ */

const contactPage = (forms: FormIds) => ({
  title: 'Contact',
  slug: 'contact',
  meta: {
    title: 'Contact us',
    description: `Call ${PHONE}, email ${EMAIL} or visit our head office in Gulshan and sales offices in Dhaka.`,
  },
  layout: [
    {
      blockType: 'geHero',
      breadcrumb: 'Contact',
      heading: 'Talk to an\n*advisor*.',
      text: 'Saturday to Thursday, 10am to 7pm. Call, email or visit one of our offices in Dhaka.',
    },
    {
      blockType: 'geContactCards',
      mobileBar: true,
      cards: [
        {
          style: 'navy',
          icon: 'phone',
          label: 'Call us',
          value: PHONE,
          url: `tel:${PHONE.replace(/[^\d+]/g, '')}`,
          barLabel: 'Call',
        },
        { style: 'sand', icon: 'email', label: 'Email', value: EMAIL, url: `mailto:${EMAIL}`, barLabel: 'Email' },
        {
          style: 'white',
          icon: 'calendar',
          label: 'Visit an office',
          value: 'Book a visit',
          url: '/book-a-visit',
          barLabel: 'Visit',
        },
      ],
    },
    ...(forms.contact
      ? [
          {
            blockType: 'geContactForm',
            form: forms.contact,
            heading: 'Send us a *message*.',
            submitLabel: 'Send message',
            note: 'We reply within one working day.',
            successTitle: 'Thank you!',
            successText: 'Your message is with our team. We will call or email you soon.',
            offices: offices.map((o) => ({
              ...o,
              hours: 'Sat–Thu, 10am – 7pm',
              phone: PHONE,
            })),
          },
        ]
      : []),
  ],
})

/* ------------------------------------------------------------------ */
/* Book a visit                                                         */
/* ------------------------------------------------------------------ */

const visitPage = (images: Images, forms: FormIds) => ({
  title: 'Book a visit',
  slug: 'book-a-visit',
  meta: {
    title: 'Book a visit',
    description: 'Visit a Bay Icon sales office in Dhaka. See the room plans and talk to an advisor.',
  },
  layout: [
    {
      blockType: 'geHero',
      breadcrumb: 'Book a visit',
      heading: 'Come and *see* it.',
      text: 'Pick a day and an office. An advisor shows you the room plans, the brochure and the prices — no pressure.',
      sideImage: images.reception,
    },
    {
      blockType: 'geVisitForm',
      ...(forms.visit ? { form: forms.visit } : {}),
      anchor: 'visit',
      eyebrow: 'Book a visit',
      heading: 'When can you *come*?',
      points: [
        { title: 'Four offices in Dhaka', text: 'Gulshan, Malibagh, New Circular Road and Uday Tower.' },
        { title: 'See the plans', text: 'Room plans, floor plans and the full brochure.' },
        { title: 'No payment', text: 'A visit is free and you decide later.' },
      ],
      phoneLabel: 'Prefer to call?',
      phone: PHONE,
      phoneNote: 'Saturday to Thursday, 10am – 7pm',
      submitLabel: 'Book my visit',
      successTitle: 'See you soon!',
      successText: 'We will call you to confirm the day and the time.',
    },
  ],
})

/* ------------------------------------------------------------------ */
/* Privacy + terms                                                      */
/* ------------------------------------------------------------------ */

const privacyPage = () => ({
  title: 'Privacy policy',
  slug: 'privacy-policy',
  meta: { title: 'Privacy policy', description: 'How The Bay Icon uses the details you send us.' },
  layout: [
    { blockType: 'geHero', breadcrumb: 'Privacy policy', heading: 'Privacy *policy*.' },
    {
      blockType: 'geText',
      note: 'Sample text — please ask your lawyer to check it.',
      content: lexical([
        P('This page explains what we do with the details you send us on this website.'),
        H('What we collect'),
        UL([
          'Your name, phone number and email when you fill in a form.',
          'The room, share or square feet you asked about.',
          'Basic visit data (pages seen, device type) to improve the website.',
        ]),
        H('How we use it'),
        UL([
          'To call or email you about your request.',
          'To hold a room you reserved.',
          'We never sell your details.',
        ]),
        H('Contact'),
        P(`Questions? Email ${EMAIL} or call ${PHONE}.`),
      ]),
    },
  ],
})

const termsPage = () => ({
  title: 'Terms & conditions',
  slug: 'terms',
  meta: { title: 'Terms & conditions', description: 'Terms for using The Bay Icon website.' },
  layout: [
    { blockType: 'geHero', breadcrumb: 'Terms & conditions', heading: 'Terms & *conditions*.' },
    {
      blockType: 'geText',
      note: 'Sample text — please ask your lawyer to check it.',
      content: lexical([
        H('Prices and availability'),
        P(
          'Prices, room availability and revenue figures on this website are for information only. The final price and terms are in your sale agreement.',
        ),
        H('Yearly revenue'),
        P(
          'The yearly revenue (15%–25%) is a projection. It depends on hotel income and is not a guarantee.',
        ),
        H('Membership'),
        P('Membership benefits depend on your level and on availability. Terms and conditions apply.'),
        H('Reservations'),
        P('A reservation on this website is a request. We hold a room for a limited time while an advisor calls you.'),
      ]),
    },
  ],
})

export const demoPages = (images: Images, forms: FormIds) => [
  homePage(images),
  roomsPage(images),
  sqftPage(images),
  membershipPage(images, forms),
  aboutPage(images),
  contactPage(forms),
  visitPage(images, forms),
  privacyPage(),
  termsPage(),
]
