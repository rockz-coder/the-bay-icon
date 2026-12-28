/**
 * Bay Icon: fills the complete website with the content and pictures of the company's old website.
 *
 *   npm run site:full                 projects, rooms, events, journal, pages, menu, footer, levels
 *   npm run site:full -- --refresh    also write the pages again that this script made before
 *
 * Every page that exists is changed only once (while it still has the classic design); the version
 * before stays in the admin under Pages → the page → Versions. Things you edit later are left alone.
 * Prices, nightly rates, views and room numbers are samples. Texts: site-content.ts, site-legal.ts.
 */
import config from '@payload-config'
import { head } from '@vercel/blob'
import fs from 'node:fs'
import path from 'node:path'
import { getPayload, type Payload } from 'payload'

import type { Form, HotelSetting, Page, Post, Project } from '@/payload-types'

import { bedSizes } from './seed-data'
import * as C from './site-content'
import { type LegalPart, privacy, privacyNote, terms, termsNote } from './site-legal'

const refresh = process.argv.includes('--refresh')
const context = { disableRevalidate: true }
const IMAGES = path.resolve(process.cwd(), 'scripts/seed-images/site')
const log = (m: string) => console.log(`  ${m}`)

/* ---------------- Rich text ---------------- */
const base = { format: '' as const, indent: 0, version: 1, direction: 'ltr' as const }
const t = (text: string) => ({
  type: 'text',
  text,
  format: 0,
  style: '',
  mode: 'normal',
  detail: 0,
  version: 1,
})
const P = (s: string) => ({ type: 'paragraph', textFormat: 0, ...base, children: [t(s)] })
const H = (s: string) => ({ type: 'heading', tag: 'h2', ...base, children: [t(s)] })
const UL = (items: string[]) => ({
  type: 'list',
  listType: 'bullet',
  tag: 'ul',
  start: 1,
  ...base,
  children: items.map((s, i) => ({ type: 'listitem', value: i + 1, ...base, children: [t(s)] })),
})
const rich = (children: { type: string; version: number }[]): Post['content'] => ({
  root: { type: 'root', ...base, children },
})
const legal = (parts: LegalPart[]) => rich(parts.flatMap((p) => [H(p.title), ...p.text.map(P)]))

/* ---------------- Pictures ---------------- */
/** The live website reads pictures from Vercel Blob: wait until a new file is really there. */
const uploaded = async (names: (string | null | undefined)[]) => {
  const token = process.env.BLOB_READ_WRITE_TOKEN
  if (!token) return
  const missing = new Set(names.filter((n): n is string => Boolean(n)))
  for (let i = 0; i < 120 && missing.size; i++) {
    for (const name of missing) {
      const there = await head(name, { token }).then(
        () => true,
        () => false,
      )
      if (there) missing.delete(name)
    }
    if (missing.size) await new Promise((r) => setTimeout(r, 2000))
  }
  if (missing.size) throw new Error(`Not in Blob: ${[...missing].join(', ')}`)
}

const addPictures = async (payload: Payload) => {
  const ids: Record<string, number> = {}
  let made = 0
  for (const [key, alt] of Object.entries(C.pictures)) {
    const name = `bay-icon-${key}.webp`
    const old = await payload.find({
      collection: 'media',
      where: { filename: { equals: name } },
      limit: 1,
      depth: 0,
    })
    if (old.docs[0]) {
      ids[key] = old.docs[0].id
      continue
    }
    const data = fs.readFileSync(path.join(IMAGES, `${key}.webp`))
    const doc = await payload.create({
      collection: 'media',
      context,
      data: { alt },
      file: { data, mimetype: 'image/webp', name, size: data.length },
    })
    await uploaded([doc.filename, ...Object.values(doc.sizes || {}).map((s) => s?.filename)])
    ids[key] = doc.id
    made++
  }
  log(`pictures: ${made} new, ${Object.keys(ids).length} in all`)
  return (key: string) => {
    if (!ids[key]) throw new Error(`No picture "${key}"`)
    return ids[key]
  }
}

/* ---------------- Forms ---------------- */
const field = (name: string, label: string, required = false, blockType = 'text', width = 100) => ({
  blockType,
  name,
  label,
  required,
  width,
})
const select = (name: string, label: string, options: string[]) => ({
  ...field(name, label, true, 'select'),
  options: options.map((v) => ({ label: v, value: v })),
})
const FORMS = {
  project: {
    title: 'Project enquiry',
    confirmation: 'Thank you. Our team will call you within one working day.',
    fields: [
      field('project', 'Project'),
      field('name', 'Full name', true),
      field('phone', 'Phone / WhatsApp', true, 'text', 50),
      field('email', 'Email', false, 'email', 50),
      select('interest', 'I am interested in', [
        'A whole room',
        'A share of a room',
        'Some square feet',
        'Only information',
      ]),
      field('message', 'Your question', false, 'textarea'),
    ],
  },
  city: {
    title: 'Sabrang City early interest',
    confirmation: 'Thank you. You are on the first list.',
    fields: [
      field('project', 'Project'),
      field('name', 'Full name', true),
      field('phone', 'Phone / WhatsApp', true, 'text', 50),
      field('email', 'Email', false, 'email', 50),
      select('interest', 'I am interested in', [
        'Plot or villa',
        'Studio apartment',
        'Business space',
        'Launch news',
      ]),
      field('message', 'Your question', false, 'textarea'),
    ],
  },
  event: {
    title: 'Event registration',
    confirmation: 'Thank you. We will call you to confirm your seat.',
    fields: [
      field('event', 'Event'),
      field('name', 'Full name', true),
      field('phone', 'Phone / WhatsApp', true, 'text', 50),
      field('email', 'Email', false, 'email', 50),
      select('guests', 'How many people?', ['1', '2', '3', '4']),
    ],
  },
  visit: {
    title: 'Visit booking',
    confirmation: 'Thank you. We will call you to fix the day and the time.',
    fields: [
      field('name', 'Full name', true),
      field('phone', 'Phone / WhatsApp', true, 'text', 50),
      field('date', 'Preferred day', false, 'text', 50),
      select('place', 'Where?', ['Dhaka office', 'Kolatoli site', 'Sugandha site']),
      field('message', 'Anything we should know?', false, 'textarea'),
    ],
  },
  contact: {
    title: 'Contact and callback',
    confirmation: 'Thank you. We will reply within one working day.',
    fields: [
      select('topic', 'What is it about?', ['General', 'Investing', 'Site visit', 'Other']),
      field('name', 'Full name', true),
      field('phone', 'Phone / WhatsApp', true, 'text', 50),
      field('email', 'Email', false, 'email', 50),
      select('office', 'Where would you like to meet?', [
        'Dhaka office',
        'Cox’s Bazar site',
        'By phone',
      ]),
      field('message', 'Your message', true, 'textarea'),
    ],
  },
} as const

const formId = async (payload: Payload, title: string) =>
  (
    await payload.find({
      collection: 'forms',
      where: { title: { equals: title } },
      limit: 1,
      depth: 0,
    })
  ).docs[0]?.id

const addForm = async (payload: Payload, key: keyof typeof FORMS) => {
  const f = FORMS[key]
  const old = await formId(payload, f.title)
  if (old) return old
  const doc = await payload.create({
    collection: 'forms',
    context,
    data: {
      title: f.title,
      fields: f.fields as unknown as Form['fields'],
      submitButtonLabel: 'Send',
      confirmationType: 'message',
      confirmationMessage: rich([P(f.confirmation)]),
    },
  })
  return doc.id
}

/* ---------------- Room numbers of Kolatoli (samples) ---------------- */
const STATUS = [
  'available',
  'available',
  'sold',
  'available',
  'reserved',
  'available',
  'available',
  'sold',
] as const
const slugOf = (title: string) =>
  `kolatoli-${title
    .toLowerCase()
    .replace(/kolatoli /, '')
    .replace(/[^a-z]+/g, '-')}`
const kolatoliUnits = () => {
  const perFloor = new Map<number, number>()
  let i = 0
  return C.kolatoliRooms.map(([, count, sqft]) => {
    const floors =
      sqft > 600
        ? [12, 13]
        : sqft > 470
          ? [6, 7, 8, 9, 10, 11, 12, 13]
          : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    return Array.from({ length: count }, (_, n) => {
      const floor = floors[n % floors.length]
      const next = (perFloor.get(floor) || 0) + 1
      perFloor.set(floor, next)
      return {
        code: `K${floor}${String(next).padStart(2, '0')}`,
        floor,
        status: STATUS[i++ % STATUS.length],
      }
    })
  })
}

/* ---------------- Pages ---------------- */
type Pic = Awaited<ReturnType<typeof addPictures>>
type NewPage = {
  slug: string
  title: string
  seo: [title: string, description: string, image: string]
  layout: Page['layout']
}

const visit = (heading: string, text: string): Page['layout'][number] => ({
  blockType: 'geCtaBand',
  style: 'banner',
  heading,
  text,
  links: [
    { label: 'Book a visit', url: '/book-a-visit', style: 'gold' },
    { label: 'Call us', url: C.TEL, style: 'white' },
  ],
})

const makePages = (
  pic: Pic,
  forms: Record<'contact' | 'visit' | 'membership', number>,
): NewPage[] => {
  const shots = (list: [string, string][]) =>
    list.map(([image, caption]) => ({ image: pic(image), caption }))
  return [
    {
      slug: 'home',
      title: 'Home',
      seo: [
        'The Bay Icon: own a share of a five-star hotel in Cox’s Bazar',
        'Own a room, a share or some square feet of a five-star hotel at Sugandha Point or Kolatoli, Cox’s Bazar. Yearly profit share, free nights and club membership.',
        'sugandha-hotel-front',
      ],
      layout: [
        {
          blockType: 'geHotelHero',
          heading: 'Own a piece of the\n*sea front.*',
          text: 'Two five-star hotels on the longest beach in the world. Buy from 50 square feet. The hotel runs it, you share the income.',
          buttons: [
            { label: 'See the rooms', url: '/rooms', style: 'gold' },
            { label: 'Own by square feet', url: '/own-by-sqft', style: 'white' },
          ],
          image: pic('sugandha-hotel-front'),
          card: { show: true, title: 'Shares open', linkLabel: 'See the rooms', linkUrl: '/rooms' },
        },
        {
          blockType: 'geProjects',
          heading: 'One coast.\n*Three places to own.*',
          text: 'A hotel in the middle of the beach life, a hotel where Marine Drive begins, and a new city at its end.',
        },
        {
          blockType: 'geRoomTypes',
          heading: 'Good morning.\n*Which room is yours?*',
          text: 'Choose a hotel, then open the balcony doors.',
          layout: 'slider',
          linkLabel: 'See all room types',
          linkUrl: '/rooms',
        },
        {
          blockType: 'geSqftShare',
          heading: 'One room.\n*Your part of it.*',
          text: 'Take the whole room, half of it, a quarter, or only 50 square feet. You see the price and the monthly payment at once.',
          startSqft: 300,
          buttonLabel: 'Send me the details',
        },
        {
          blockType: 'geImageText',
          image: pic('kolatoli-reception-lounge'),
          image2: pic('sugandha-sunset-dining'),
          imagePosition: 'left',
          heading: 'What we promise\n*every guest and owner*',
          text: 'Thoughtful design, a warm welcome and clear words. That is how we want to build a place people come back to.',
          checklist: [
            { text: 'Quality in every detail, from the mattress to the marble' },
            { text: 'Guests first: somebody always has time for you' },
            { text: 'Made for the coast, with wind, light and green on every floor' },
            { text: 'Clear papers and open answers before you decide' },
          ],
          link: { label: 'About The Bay Icon', url: '/about' },
        },
        {
          blockType: 'geIncome',
          heading: 'A year of nights,\n*working for you.*',
          text: 'Move the sliders and see a simple example. The real income depends on the bookings and on your agreement.',
        },
        {
          blockType: 'geMembership',
          heading: 'Own more,\n*stay more.*',
          text: 'From 300 square feet you are a club member: free nights every year, up to 80% off your room, and 40% off for your guests.',
          layout: 'cards',
          linkLabel: 'Compare all levels',
          linkUrl: '/membership',
        },
        {
          blockType: 'geGallery',
          heading: 'Come in,\n*the lights are on.*',
          images: shots([
            ['sugandha-lobby-reception', 'The lobby at Sugandha'],
            ['kolatoli-restaurant', 'The restaurant at Kolatoli'],
            ['sugandha-infinity-pool', 'The infinity pool'],
            ['kolatoli-corner-suite', 'A corner suite'],
            ['kolatoli-rooftop-night', 'The rooftop'],
            ['sugandha-ballroom', 'The ballroom'],
          ]),
        },
        {
          blockType: 'geNews',
          heading: 'Stories from\n*the coast*',
          count: 3,
          link: { label: 'Read the journal', url: '/posts' },
        },
        {
          blockType: 'geLocation',
          heading: 'All along\n*Marine Drive*',
          text: 'Our places follow the most beautiful road of Bangladesh, from the first beach to the last.',
          places: [
            { name: 'Our hotel in the centre', distance: 'Sugandha Point' },
            { name: 'Our hotel at kilometre zero', distance: 'Kolatoli' },
            { name: 'Green hills and a waterfall', distance: 'Himchari' },
            { name: 'The quiet coral beach', distance: 'Inani' },
            { name: 'Our new city', distance: 'Sabrang' },
          ],
        },
        visit(
          'Send your wish\n*up into the sky.*',
          'Then come and see us. We show you the plans, the rooms and the papers.',
        ),
      ],
    },
    {
      slug: 'projects',
      title: 'Projects',
      seo: [
        'Hotel and city projects in Cox’s Bazar',
        'Compare The Bay Icon projects: two five-star hotels at Sugandha Point and Kolatoli, and the planned 200-acre Sabrang City. Walk around each one in 3D.',
        'kolatoli-hotel-day',
      ],
      layout: [
        {
          blockType: 'geHero',
          scene: 'sunrise',
          heading: 'Follow the coast.\n*We are already there.*',
          text: 'Two hotels where you can own a room or a part of one, and a new city in the making. Open a door and look around in 3D.',
        },
        {
          blockType: 'geProjects',
          heading: 'Which place\n*is yours?*',
          compare: true,
        },
        {
          blockType: 'geSteps',
          heading: 'Four steps\n*down to the beach*',
          text: 'This is how you become an owner.',
          steps: [
            {
              title: 'Tell us your plan',
              text: 'Choose a project and a size. We send you the investor brief.',
            },
            {
              title: 'Read the papers',
              text: 'Prospectus, company profile, land and approval papers, and the terms for shareholders.',
            },
            { title: 'Meet us', text: 'In our Dhaka office or on the site in Cox’s Bazar.' },
            {
              title: 'Sign and own',
              text: 'You sign the Shareholder Agreement and receive your share.',
            },
          ],
        },
        visit(
          'See the land\n*with your own eyes.*',
          'We take you to the site and show you on the plan where everything will stand.',
        ),
      ],
    },
    {
      slug: 'rooms',
      title: 'Rooms',
      seo: [
        'Hotel rooms and suites to own in Cox’s Bazar',
        '24 room types in two five-star hotels, from 350 to 620 sft. Compare the size, bed, view and price, choose your room and reserve it online.',
        'kolatoli-corner-suite',
      ],
      layout: [
        {
          blockType: 'geHero',
          scene: 's-front',
          heading: 'Every window\n*looks for an owner.*',
          text: '24 room types in two hotels, from 350 to 620 square feet. Take a whole room, a half or a quarter.',
          image: pic('kolatoli-corner-suite'),
        },
        {
          blockType: 'geRoomTypes',
          heading: 'Try the view\n*before you choose.*',
          text: 'Every room type has its own balcony. Pick one and look out.',
          layout: 'browse',
        },
        {
          blockType: 'geFeaturePanel',
          heading: 'In every room',
          features: [
            {
              title: 'The bed',
              text: 'Simmons Beautyrest mattress\nPolish goose down with a 100% cotton cover\nFive kinds of pillows\nAnti-allergy bedding when you ask',
            },
            {
              title: 'The bath',
              text: 'Zero-twist towels\nTerry bathrobe\nHair dryer and shaving mirror\nWeight scale',
            },
            {
              title: 'The evening',
              text: '55-inch UHD television with streaming\nFast wireless internet\nBluetooth speaker\nPhone charger and safe',
            },
            {
              title: 'The small things',
              text: 'Capsule coffee and tea\nBottled water\nAll of it free',
            },
          ],
          rows: bedSizes.map((b) => ({ label: b.label, value: b.size })),
        },
        {
          blockType: 'geSteps',
          heading: 'Four steps\n*to your own key*',
          text: 'No payment online.',
          steps: [
            { title: 'Pick a room type', text: 'Compare the size, the bed and the view.' },
            { title: 'Pick your room', text: 'Choose a free room number, or let us suggest one.' },
            { title: 'Choose your share', text: 'The whole room, a half or a quarter.' },
            { title: 'We call you', text: 'We hold the room for 48 hours and explain everything.' },
          ],
        },
        visit('Good night.\n*Sleep on it.*', 'And when you wake up, come and see the room plans.'),
      ],
    },
    {
      slug: 'own-by-sqft',
      title: 'Own by square feet',
      seo: [
        'Own hotel square feet in Cox’s Bazar from 50 sft',
        'Buy 50, 100, 300 sft or more of a five-star hotel in Cox’s Bazar. See the price, the monthly payment, the projected yearly profit and your club level.',
        'sugandha-green-terraces',
      ],
      layout: [
        {
          blockType: 'geHero',
          scene: 'balcony',
          heading: 'Start small.\n*Own the sea anyway.*',
          text: 'You do not need a whole room. Take the square feet you want and earn with the hotel.',
        },
        {
          blockType: 'geSqftShare',
          heading: 'How much of it\n*do you want?*',
          text: 'You see the price, the down payment and the monthly payment at once.',
          startSqft: 300,
          buttonLabel: 'Send me the details',
        },
        {
          blockType: 'geSteps',
          heading: 'How it works',
          steps: [
            { title: 'Choose your square feet', text: 'Start with 50 sft. Add more at any time.' },
            { title: 'Pay in parts', text: 'A down payment, then a monthly payment.' },
            { title: 'Get your papers', text: 'Your square feet are written in your name.' },
            {
              title: 'Share the profit',
              text: 'Every year you receive your part of what the hotel earns.',
            },
            {
              title: 'Stay as a member',
              text: 'From 300 sft you get free nights and big discounts.',
            },
          ],
        },
        {
          blockType: 'geMembership',
          heading: 'Your square feet\n*are your level.*',
          layout: 'table',
          linkLabel: 'All about the club',
          linkUrl: '/membership',
        },
        {
          blockType: 'geAccordion',
          heading: 'Owners\n*ask us this*',
          numbered: false,
          openFirst: true,
          items: [
            {
              title: 'What is the smallest share?',
              text: '50 sft. You can add more later and reach a higher club level.',
            },
            {
              title: 'How is the yearly profit paid?',
              text: 'The hotel shares its profit with the owners as written in your agreement. The company projects BDT 4,000 to 5,000 per sft in a year. This is not a guarantee.',
            },
            {
              title: 'Do I own one special room?',
              text: 'No. With square feet you own a part of the hotel. If you want your own room number, choose a room on the Rooms page.',
            },
            {
              title: 'When am I a club member?',
              text: 'From 300 sft (Silver). Then Gold 600, Elite 1,000, Signature 2,000, Royal 3,000 and Icon 5,000.',
            },
          ],
        },
        visit(
          'Still counting?\n*Let us help.*',
          'An advisor makes the calculation with you, in the office or on the phone.',
        ),
      ],
    },
    {
      slug: 'membership',
      title: 'Club membership',
      seo: [
        'Bay Icon club membership: free nights and up to 80% off',
        'Six club levels from Silver (300 sft) to Icon (5,000 sft): 7 to 30 free nights a year, 45% to 80% personal discount, and rewards when you refer friends.',
        'kolatoli-rooftop-night',
      ],
      layout: [
        {
          blockType: 'geHero',
          scene: 'k-roof',
          heading: 'The hotel knows\n*its owners.*',
          text: 'From 300 square feet you belong to the club. Your room is cheaper, your nights are free, and your friends save too.',
          image: pic('kolatoli-rooftop-night'),
        },
        {
          blockType: 'geMembership',
          heading: 'Six levels.\n*Which card is yours?*',
          text: 'The square feet you own decide your level.',
          layout: 'both',
        },
        {
          blockType: 'geFeaturePanel',
          heading: 'What members\n*enjoy*',
          features: [
            {
              title: 'In the room',
              text: 'Free nights every year\nBetter room when one is free\nEarly check-in, late check-out\nThe high floors first',
            },
            {
              title: 'At the table',
              text: '10% to 20% off in the restaurants\nFree breakfast\nVIP dining area\nA cake or a dinner on your special day',
            },
            {
              title: 'On the road',
              text: 'Airport pick-up (limited)\nCheaper tour packages\nTrips to Marine Drive and Saint Martin’s\nVIP cars',
            },
            {
              title: 'For celebrations',
              text: 'Special prices for weddings and events\nDiscount on the conference hall\nPriority in the busy season',
            },
            {
              title: 'Only for members',
              text: 'The member lounge\nInvitations to member events\nA welcome gift\nBirthday and anniversary packages',
            },
            {
              title: 'For the long run',
              text: 'A share of the yearly profit\nNew projects before others see them\nYour name is known in the hotel',
            },
          ],
        },
        {
          blockType: 'geVisitForm',
          form: forms.membership,
          anchor: 'join',
          heading: 'Your card\n*is waiting*',
          points: [
            { title: 'From 300 square feet', text: 'That is the Silver level.' },
            { title: '7 to 30 free nights a year', text: 'It depends on your level.' },
            {
              title: 'Friends save 40%',
              text: 'And you get a reward of 5% to 15% when you refer an owner.',
            },
          ],
          phoneLabel: 'Or call us',
          phone: C.PHONE,
          phoneNote: 'Saturday to Thursday, 10 am to 6:30 pm',
          submitLabel: 'Ask about membership',
          successTitle: 'Thank you!',
          successText: 'We will call you within one working day.',
        },
      ],
    },
    {
      slug: 'events',
      title: 'Investor events',
      seo: [
        'Investor events in Dhaka and Cox’s Bazar',
        'Meet The Bay Icon team: investor briefing, tour of the hotel sites in Cox’s Bazar and the co-ownership summit. See the programme and keep your seat for free.',
        'kolatoli-banquet-hall',
      ],
      layout: [
        {
          blockType: 'geHero',
          scene: 'k-lawn',
          heading: 'Come for the numbers.\n*Stay for the lunch.*',
          text: 'We meet future owners in Dhaka and in Cox’s Bazar. It is free, and you may ask everything.',
        },
        {
          blockType: 'geEvents',
          heading: 'Your next\n*invitation*',
          text: 'Choose an event and keep your seat. We call you when the date is fixed.',
          count: 12,
        },
        visit(
          'No date fits?\n*Come alone.*',
          'Book your own visit and have the whole team for yourself.',
        ),
      ],
    },
    {
      slug: 'about',
      title: 'About us',
      seo: [
        'About The Bay Icon Hotel & Resort, Cox’s Bazar',
        'Who we are: The Bay Icon – Hotel & Resort Ltd. builds five-star hotels at Sugandha Point and Kolatoli. Our story, our promise and our leaders.',
        'brand-promise',
      ],
      layout: [
        {
          blockType: 'geHero',
          scene: 'k-front',
          heading: 'We build hotels\n*you can belong to.*',
          text: 'The Bay Icon – Hotel & Resort Ltd. builds on the coast of Cox’s Bazar, and shares it with the people who believe in it.',
          image: pic('kolatoli-hotel-day'),
        },
        {
          blockType: 'geImageText',
          image: pic('about-hotel'),
          image2: pic('kolatoli-guest-lounge'),
          imagePosition: 'left',
          heading: 'A landmark,\n*and a home for many*',
          text: 'It began with a simple question: why should a great hotel belong to one person only?\n\nThe Bay Icon joins a calm place at the sea with an investment that many people can share. Inter Space Limited draws the buildings. The experience of more than 12 years stands behind them, and the good name of Pushpodhara.',
          stats: [
            { label: 'years of experience', value: '12+' },
            { label: 'of green space planned', value: '55%' },
          ],
          link: { label: 'Meet the board', url: '/leadership' },
        },
        {
          blockType: 'geStats',
          style: 'dark',
          items: [
            { value: '522', label: 'rooms planned at Sugandha' },
            { value: '495', label: 'rooms planned at Kolatoli' },
            { value: '200', label: 'acres planned at Sabrang' },
          ],
        },
        {
          blockType: 'geCards',
          cards: [
            {
              label: 'Our mission',
              style: 'navy',
              text: 'To give travellers from everywhere a place of real rest, and to give our partners an investment that is safe, green and strong.',
            },
            {
              label: 'Our vision',
              style: 'navy',
              text: 'A hotel that changes the skyline of Cox’s Bazar, and shows South Asia how beautiful hospitality can be.',
            },
          ],
        },
        {
          blockType: 'geTeam',
          leader: {
            name: 'Md. Hasebul Haque',
            role: 'Managing Director, The Bay Icon – Hotel & Resort Ltd.',
            photo: pic('leader-2'),
            quote:
              'Bay Icon is born from a bold ambition: to elevate Bangladesh’s hospitality industry to international standards.',
            text: 'It stands as a sanctuary for guests seeking relaxation and excellence, while creating sustainable value and long-term growth for our stakeholders.',
          },
        },
        {
          blockType: 'geFeaturePanel',
          heading: 'What we\n*stand for*',
          features: [
            { title: 'Integrity', text: 'We keep our word to partners, owners and authorities.' },
            {
              title: 'Excellence',
              text: 'Five-star quality in the building, the rooms and the service.',
            },
            { title: 'Openness', text: 'Regular reports and accounts that can be checked.' },
            {
              title: 'New ideas',
              text: 'Energy saving, smart rooms and shapes made for the sea wind.',
            },
            { title: 'Happy guests', text: 'The warmth of Bangladesh, on an international level.' },
            {
              title: 'Care for the coast',
              text: 'We protect the sea and give good work to the people who live here.',
            },
          ],
        },
        visit(
          'Come and\n*meet us.*',
          'The tea is ready in Gulshan, the sea is ready in Cox’s Bazar.',
        ),
      ],
    },
    {
      slug: 'leadership',
      title: 'Leadership',
      seo: [
        'Leadership of The Bay Icon Hotel & Resort',
        'The board of The Bay Icon – Hotel & Resort Ltd.: Chairman Syed Alinur Islam, Managing Director Md. Hasebul Haque and the directors, in their own words.',
        'leader-1',
      ],
      layout: [
        {
          blockType: 'geHero',
          scene: 'k-night',
          heading: 'The people\n*behind the lights*',
          text: 'Eight people lead The Bay Icon. Here is what they say about it.',
        },
        {
          blockType: 'geTeam',
          leader: {
            name: 'Syed Alinur Islam',
            role: 'Chairman',
            photo: pic('leader-1'),
            quote:
              'Our vision for Bay Icon is to set a new benchmark for luxury hospitality in Bangladesh.',
            text: 'We are committed to creating a landmark that will stand the test of time — a symbol of excellence, elegance, and enduring prosperity.',
          },
          members: [
            {
              name: 'Md. Moyenuddin Khan',
              role: 'Vice Chairman',
              photo: pic('leader-4'),
              bio: '“We chose Kolatoli Marine Drive for its unparalleled natural beauty and strategic value.”',
            },
            {
              name: 'Md. Hasebul Haque',
              role: 'Managing Director',
              photo: pic('leader-2'),
              bio: '“Bay Icon is born from a bold ambition: to elevate Bangladesh’s hospitality to international shores.”',
            },
            {
              name: 'Mohammad Julfiker Ali',
              role: 'Deputy Managing Director',
              photo: pic('leader-3'),
              bio: '“This is not just a hotel — it is a promise to Bangladesh.”',
            },
            {
              name: 'Mohammad Reduan',
              role: 'Director, Procurement',
              photo: pic('leader-6'),
              bio: '“Our procurement philosophy is simple: quality is non-negotiable when building a legacy.”',
            },
            {
              name: 'Mohammad Mominul Islam',
              role: 'Director, Finance',
              photo: pic('leader-5'),
              bio: '“Our investment model is designed for long-term resilience and sustainable returns.”',
            },
            {
              name: 'Mohammad Atikur Rahman',
              role: 'Director',
              photo: pic('leader-7'),
              bio: '“Bay Icon represents the collective ambition of a dedicated team.”',
            },
            {
              name: 'Jahid Amir Dovash (Rana)',
              role: 'Director',
              photo: pic('leader-8'),
              bio: '“We did not build just another resort, we envisioned an architectural masterpiece.”',
            },
          ],
        },
        visit(
          'Ask them\n*yourself.*',
          'You meet the board at our investor events, or in the Dhaka office by appointment.',
        ),
      ],
    },
    {
      slug: 'gallery',
      title: 'Gallery',
      seo: [
        'Gallery: pictures of The Bay Icon hotels in Cox’s Bazar',
        'Pictures of The Bay Icon: the hotels at Sugandha and Kolatoli, rooms, pools, restaurants, the night lawn and the plan of Sabrang City.',
        'sugandha-infinity-pool',
      ],
      layout: [
        {
          blockType: 'geHero',
          scene: 'sunset',
          heading: 'Walk in.\n*Look around.*',
          text: 'Scroll, and you fly through the hotels, from the beach to the rooftop.',
        },
        {
          blockType: 'geGallery',
          heading: 'From the beach\n*to the rooftop*',
          images: shots([
            ['kolatoli-hotel-day', 'Kolatoli from the beach'],
            ['sugandha-lobby-atrium', 'The lobby, Sugandha'],
            ['kolatoli-coffee-corner', 'The coffee corner'],
            ['sugandha-garden-pool', 'Pool and garden deck, Sugandha'],
            ['kolatoli-pool', 'The pool, Kolatoli'],
            ['sugandha-canopy-deck', 'The canopy deck'],
            ['kolatoli-spa', 'The spa'],
            ['kolatoli-gym', 'The gym'],
            ['sugandha-bedroom', 'A standard room'],
            ['kolatoli-family-room', 'A room for a family'],
            ['sugandha-suite-living-room', 'Living room of a suite'],
            ['kolatoli-open-deck', 'The open deck'],
            ['sugandha-sunset-dining', 'Dinner at sunset'],
            ['kolatoli-rooftop-restaurant', 'The rooftop restaurant'],
            ['kolatoli-dance-pavilion', 'The dance pavilion'],
            ['kolatoli-banquet-hall', 'The banquet hall'],
            ['kolatoli-lawn-evening', 'The night lawn'],
            ['kolatoli-mosque-night', 'The mosque in the evening'],
            ['sugandha-dusk-from-sea', 'Sugandha from the sea'],
            ['kolatoli-night-beach', 'A fire on the beach'],
          ]),
        },
        visit('Now see it\n*for real.*', 'The land, the sea and the wind are already there.'),
      ],
    },
    {
      slug: 'faq',
      title: 'Questions and answers',
      seo: [
        'Questions about owning a hotel share in Cox’s Bazar',
        'Clear answers about The Bay Icon: how a hotel share works, land and approval papers, building time, yearly profit, selling your share and who runs the hotel.',
        'kolatoli-sunset-balconies',
      ],
      layout: [
        {
          blockType: 'geHero',
          scene: 'coast3',
          heading: 'Ask everything\n*before you sign.*',
          text: 'These are the questions we hear most. If yours is missing, call us.',
        },
        ...C.questions.map((g, i): Page['layout'][number] => ({
          blockType: 'geAccordion',
          heading: g.heading,
          numbered: false,
          openFirst: i === 0,
          items: g.items.map(([title, text]) => ({ title, text })),
        })),
        visit('One question\n*left?*', 'Our team answers it on the phone or over a cup of tea.'),
      ],
    },
    {
      slug: 'contact',
      title: 'Contact',
      seo: [
        'Contact The Bay Icon: Dhaka office and Cox’s Bazar sites',
        `Call ${C.PHONE} or write to ${C.EMAIL}. Visit our office in Gulshan-1, Dhaka, or the hotel sites at Kolatoli and Sugandha Point in Cox’s Bazar.`,
        'kolatoli-entrance-night',
      ],
      layout: [
        {
          blockType: 'geHero',
          scene: 's-door',
          heading: 'We are here.\n*Say hello.*',
          text: `${C.HOURS}.`,
        },
        {
          blockType: 'geContactCards',
          cards: [
            { label: 'Call', value: C.PHONE, url: C.TEL, icon: 'phone' },
            { label: 'Write', value: C.EMAIL, url: `mailto:${C.EMAIL}`, icon: 'email' },
          ],
        },
        {
          blockType: 'geContactForm',
          form: forms.contact,
          heading: 'Tell us\n*what you need*',
          submitLabel: 'Send my message',
          note: 'Please do not send passwords or bank details.',
          successTitle: 'Thank you!',
          successText: 'We will reply within one working day.',
          offices: [
            {
              tab: 'Dhaka',
              name: 'Dhaka corporate office',
              address: C.OFFICE,
              hours: C.HOURS,
              phone: C.PHONE,
              directionsUrl: C.MAP_DHAKA,
            },
            {
              tab: 'Kolatoli',
              name: 'Kolatoli site',
              address: 'Kolatoli, Marine Drive Road, Cox’s Bazar',
              directionsUrl: 'https://maps.app.goo.gl/NNatAaxfvEhAGE3y9',
            },
            {
              tab: 'Sugandha',
              name: 'Sugandha site',
              address: 'Plot 03 & 04, Road 01, Sugandha Point, Cox’s Bazar',
              directionsUrl:
                'https://www.google.com/maps/search/?api=1&query=Sugandha+Point+Cox%27s+Bazar',
            },
          ],
        },
      ],
    },
    {
      slug: 'book-a-visit',
      title: 'Book a visit',
      seo: [
        'Book a visit in Dhaka or Cox’s Bazar',
        'Choose a day and a place. We show you the hotel plans, the rooms, the prices and the papers. Free, without any payment.',
        'kolatoli-aerial-dome',
      ],
      layout: [
        {
          blockType: 'geHero',
          scene: 'k-front',
          heading: 'Take off your shoes.\n*See the land.*',
          text: 'Meet us in Dhaka, or walk with us over the sites in Cox’s Bazar.',
        },
        {
          blockType: 'geVisitForm',
          form: forms.visit,
          anchor: 'visit',
          heading: 'When can\n*you come?*',
          points: [
            { title: 'In Dhaka', text: 'Lotus Kamal Tower-2, Level 19, Gulshan-1.' },
            { title: 'In Cox’s Bazar', text: 'Kolatoli and Sugandha Point.' },
            { title: 'What you see', text: 'The plans, the rooms, the prices and the papers.' },
            { title: 'What you pay', text: 'Nothing. You decide later, at home.' },
          ],
          phoneLabel: 'Or call us',
          phone: C.PHONE,
          phoneNote: 'Saturday to Thursday, 10 am to 6:30 pm',
          submitLabel: 'Book my visit',
          successTitle: 'See you soon!',
          successText: 'We will call you to fix the day and the time.',
        },
      ],
    },
    {
      slug: 'privacy-policy',
      title: 'Privacy policy',
      seo: [
        'Privacy policy',
        'How The Bay Icon collects, uses and protects the details you send us on this website.',
        'kolatoli-sunset-balconies',
      ],
      layout: [
        { blockType: 'geHero', heading: 'Privacy policy', text: 'Last updated: 9 December 2026' },
        { blockType: 'geText', note: privacyNote, content: legal(privacy) },
      ],
    },
    {
      slug: 'terms',
      title: 'Terms & conditions',
      seo: [
        'Terms and conditions',
        'The rules for using The Bay Icon website and the information about projects, shares and membership.',
        'kolatoli-sunset-balconies',
      ],
      layout: [
        {
          blockType: 'geHero',
          heading: 'Terms and conditions',
          text: 'Last updated: 8 December 2026',
        },
        { blockType: 'geText', note: termsNote, content: legal(terms) },
      ],
    },
  ]
}

/* ---------------- Run ---------------- */
const run = async () => {
  const payload = await getPayload({ config })
  console.log('The Bay Icon: complete website')
  const pic = await addPictures(payload)
  const membership = await formId(payload, 'Membership request')
  if (!membership) throw new Error('Run  npm run seed  first (forms, rooms and club levels).')
  const forms = {} as Record<keyof typeof FORMS, number>
  for (const key of Object.keys(FORMS) as (keyof typeof FORMS)[])
    forms[key] = await addForm(payload, key)

  // Projects
  const projectIds: Record<string, number> = {}
  for (const p of C.projects) {
    const old = (
      await payload.find({
        collection: 'projects',
        where: { slug: { equals: p.slug } },
        limit: 1,
        depth: 0,
        draft: true,
      })
    ).docs[0]
    if (old && !refresh) {
      projectIds[p.slug] = old.id
      continue
    }
    const { spaces, gallery, facts, places, cardImage, cardImage2, meta, ...rest } = p
    const data = {
      ...rest,
      zones: 'zones' in p && p.zones ? p.zones.map((z) => ({ ...z, image: pic(z.image) })) : [],
      stage: p.stage as Project['stage'],
      model: p.model as Project['model'],
      cardImage: pic(cardImage),
      ...(cardImage2 ? { cardImage2: pic(cardImage2) } : {}),
      spaces: spaces.map((s) => ({ ...s, image: pic(s.image) })),
      gallery: gallery.map(([image, caption]) => ({ image: pic(image), caption })),
      facts: facts.map(([label, value]) => ({ label, value })),
      places: places.map(([name, distance]) => ({ name, distance })),
      form: p.slug === 'sabrang' ? forms.city : forms.project,
      meta: { ...meta, image: pic(cardImage) },
      generateSlug: false,
      _status: 'published' as const,
    }
    const doc = old
      ? await payload.update({ collection: 'projects', id: old.id, context, depth: 0, data })
      : await payload.create({ collection: 'projects', context, depth: 0, data })
    projectIds[p.slug] = doc.id
    log(`project: ${p.title}`)
  }

  // Rooms: Sugandha gets its hotel, Kolatoli gets its 12 room types
  const rooms = (
    await payload.find({
      collection: 'room-types',
      pagination: false,
      limit: 200,
      depth: 0,
      draft: true,
    })
  ).docs
  const demoPhoto = (
    await payload.find({
      collection: 'media',
      where: { filename: { equals: 'demo-room-bedroom.jpg' } },
      limit: 1,
      depth: 0,
    })
  ).docs[0]
  const sugandhaPhotos = [
    'sugandha-bedroom',
    'sugandha-suite-living-room',
    'sugandha-lobby-atrium',
    'sugandha-infinity-pool',
    'sugandha-sunset-dining',
  ]
  for (const r of rooms.filter((x) => !x.project)) {
    const suite = r.sizeSqft >= 600
    const sample = r.demo && demoPhoto && r.featuredImage === demoPhoto.id
    await payload.update({
      collection: 'room-types',
      id: r.id,
      context,
      depth: 0,
      data: {
        project: projectIds.sugandha,
        ...(sample
          ? {
              featuredImage: pic(suite ? 'sugandha-suite-living-room' : 'sugandha-bedroom'),
              gallery: sugandhaPhotos.map((k) => ({ image: pic(k) })),
            }
          : {}),
      },
    })
  }
  const units = kolatoliUnits()
  let made = 0
  for (const [
    i,
    [title, totalRooms, sizeSqft, bedType, view, nightlyRate, tagline],
  ] of C.kolatoliRooms.entries()) {
    const slug = slugOf(title)
    if (rooms.some((r) => r.slug === slug)) continue
    const photo = sizeSqft > 540 ? 'kolatoli-corner-suite' : 'kolatoli-family-room'
    await payload.create({
      collection: 'room-types',
      context,
      depth: 0,
      data: {
        title,
        slug,
        generateSlug: false,
        project: projectIds.kolatoli,
        tagline,
        totalRooms,
        sizeSqft,
        bedType,
        view,
        nightlyRate,
        summary: `${tagline} ${title} at The Bay Icon Kolatoli has ${sizeSqft} square feet. The hotel stands at the start of Marine Drive in Cox’s Bazar. Own the whole room, a half or a quarter.`,
        shareSplits: ['100', '50', '25'],
        highlights: [
          'Simmons Beautyrest mattress',
          '55-inch UHD television',
          'Private balcony',
          'Free coffee, tea and water',
        ].map((text) => ({ text })),
        featuredImage: pic(photo),
        gallery: [
          photo,
          'kolatoli-reception-lounge',
          'kolatoli-restaurant',
          'kolatoli-pool',
          'kolatoli-spa',
        ].map((k) => ({ image: pic(k) })),
        units: units[i],
        sortOrder: 100 + i,
        demo: true,
        _status: 'published',
      },
    })
    made++
  }
  log(`room types: ${made} new at Kolatoli`)

  // Events
  for (const e of C.events) {
    const old = (
      await payload.find({
        collection: 'events',
        where: { slug: { equals: e.slug } },
        limit: 1,
        depth: 0,
        draft: true,
      })
    ).docs[0]
    if (old) continue
    await payload.create({
      collection: 'events',
      context,
      depth: 0,
      data: {
        ...e,
        cover: pic(e.cover),
        form: forms.event,
        meta: { title: `${e.title}, The Bay Icon`, description: e.excerpt, image: pic(e.cover) },
        generateSlug: false,
        _status: 'published',
      },
    })
    log(`event: ${e.title}`)
  }

  // The journal
  for (const s of C.stories) {
    const old = (
      await payload.find({
        collection: 'posts',
        where: { slug: { equals: s.slug } },
        limit: 1,
        depth: 0,
        draft: true,
      })
    ).docs[0]
    if (old) continue
    await payload.create({
      collection: 'posts',
      context,
      depth: 0,
      data: {
        title: s.title,
        slug: s.slug,
        generateSlug: false,
        heroImage: pic(s.image),
        content: rich(
          s.body.map((b) => (typeof b === 'string' ? P(b) : 'h' in b ? H(b.h) : UL(b.list))),
        ),
        meta: { title: s.title, description: s.description, image: pic(s.image) },
        publishedAt: new Date(`${s.date}T09:00:00+06:00`).toISOString(),
        _status: 'published',
      },
    })
    log(`story: ${s.title}`)
  }

  // Club levels: the numbers of the website (only while the first sample numbers are still there)
  const levels: Record<string, [nights: number, discount: number, reward: number]> = {
    Silver: [7, 45, 5],
    Gold: [15, 50, 7.5],
    Elite: [20, 55, 10],
    Signature: [25, 60, 12.5],
    Royal: [30, 70, 15],
    Icon: [30, 80, 15],
  }
  for (const tier of (await payload.find({ collection: 'membership-tiers', limit: 50, depth: 0 }))
    .docs) {
    const l = levels[tier.name]
    if (!l || !tier.demo || (tier.freeNights ?? 0) > 3) continue
    await payload.update({
      collection: 'membership-tiers',
      id: tier.id,
      context,
      depth: 0,
      data: {
        freeNights: l[0],
        personalDiscount: l[1],
        referralReward: l[2],
        referralDiscount: 40,
        freeNightsNote: '',
      },
    })
    log(`level: ${tier.name}, ${l[0]} free nights`)
  }

  // Hotel settings: only while the first sample price is still there
  const settings = await payload.findGlobal({ slug: 'hotel-settings', depth: 0 })
  if (!settings.pricePerSqft || settings.pricePerSqft === 15000) {
    await payload.updateGlobal({
      slug: 'hotel-settings',
      context,
      depth: 0,
      data: {
        pricePerSqft: C.SAMPLE_PRICE,
        returnMin: 20,
        returnMax: 25,
        disclaimer: C.SMALL_PRINT,
        handover: '5 years (Sugandha), 4 years (Kolatoli)',
        address: 'Sugandha Point and Kolatoli, Cox’s Bazar',
      } as Partial<HotelSetting>,
    })
    log('hotel settings: sample price and yearly profit fit the company’s numbers')
  }

  // Pages
  for (const p of makePages(pic, { ...forms, membership })) {
    const old = (
      await payload.find({
        collection: 'pages',
        where: { slug: { equals: p.slug } },
        limit: 1,
        depth: 0,
        draft: true,
      })
    ).docs[0]
    const done =
      old?.homeDesign === 'day' &&
      (p.slug !== 'home' || old.layout.some((b) => b.blockType === 'geProjects'))
    if (done && !refresh) {
      log(`page /${p.slug}: already there, not changed`)
      continue
    }
    const data = {
      title: p.title,
      homeDesign: 'day' as const,
      layout: p.layout,
      meta: { title: p.seo[0], description: p.seo[1], image: pic(p.seo[2]) },
      _status: 'published' as const,
    }
    if (old) await payload.update({ collection: 'pages', id: old.id, context, depth: 0, data })
    else
      await payload.create({
        collection: 'pages',
        context,
        depth: 0,
        data: {
          ...data,
          slug: p.slug,
          generateSlug: false,
          hero: { type: 'none' },
          publishedAt: new Date().toISOString(),
        },
      })
    log(`page /${p.slug}: ${old ? 'new design and texts' : 'made'}`)
  }

  // Menu and footer
  const item = (
    label: string,
    url: string,
    subLinks: { label: string; url: string; note?: string }[] = [],
  ) => ({
    link: { type: 'custom' as const, label, url },
    subLinks,
  })
  const header = await payload.findGlobal({ slug: 'header', depth: 0 })
  if (refresh || !(header.navItems || []).some((n) => n.subLinks?.length)) {
    await payload.updateGlobal({
      slug: 'header',
      context,
      depth: 0,
      data: {
        contact: { phone: C.PHONE, email: C.EMAIL, whatsapp: '' },
        navItems: [
          item('Projects', '/projects', [
            { label: 'Sugandha', url: '/projects/sugandha', note: 'Hotel, 522 rooms' },
            { label: 'Kolatoli', url: '/projects/kolatoli', note: 'Hotel, 495 rooms' },
            { label: 'Sabrang City', url: '/projects/sabrang', note: 'New town, pre-launch' },
          ]),
          item('Rooms', '/rooms', [
            { label: 'All rooms', url: '/rooms', note: '24 room types' },
            { label: 'Own by square feet', url: '/own-by-sqft', note: 'From 50 sft' },
          ]),
          item('Membership', '/membership'),
          item('Events', '/events'),
          item('About', '/about', [
            { label: 'About us', url: '/about' },
            { label: 'Leadership', url: '/leadership' },
            { label: 'Gallery', url: '/gallery' },
            { label: 'Journal', url: '/posts' },
            { label: 'Questions', url: '/faq' },
          ]),
          item('Contact', '/contact'),
        ],
        cta: { label: 'Book a visit', url: '/book-a-visit' },
      },
    })
    log('menu')
  }
  const footer = await payload.findGlobal({ slug: 'footer', depth: 0 })
  if (
    refresh ||
    !(footer.columns || []).some((c) => c.links?.some((l) => l.link.url === '/leadership'))
  ) {
    const links = (list: [string, string][]) =>
      list.map(([label, url]) => ({ link: { type: 'custom' as const, label, url } }))
    await payload.updateGlobal({
      slug: 'footer',
      context,
      depth: 0,
      data: {
        about:
          'The Bay Icon – Hotel & Resort Ltd. builds five-star hotels on the coast of Cox’s Bazar. Beyond hospitality. Beyond horizons.',
        social: [
          { platform: 'facebook', url: 'https://www.facebook.com/thebayicon' },
          { platform: 'instagram', url: 'https://www.instagram.com/thebayicon' },
          { platform: 'youtube', url: 'https://www.youtube.com/@bayiconltd' },
          { platform: 'linkedin', url: 'https://www.linkedin.com/company/thebayicon' },
          { platform: 'x', url: 'https://x.com/thebayicon' },
          { platform: 'tiktok', url: 'https://www.tiktok.com/@thebayicon' },
          { platform: 'pinterest', url: 'https://www.pinterest.com/thebayicon' },
          { platform: 'threads', url: 'https://www.threads.net/@thebayicon' },
        ],
        columns: [
          {
            title: 'Projects',
            links: links([
              ['Sugandha', '/projects/sugandha'],
              ['Kolatoli', '/projects/kolatoli'],
              ['Sabrang City', '/projects/sabrang'],
            ]),
          },
          {
            title: 'Own',
            links: links([
              ['Rooms', '/rooms'],
              ['Own by square feet', '/own-by-sqft'],
              ['Membership', '/membership'],
              ['Investor events', '/events'],
              ['Questions', '/faq'],
            ]),
          },
          {
            title: 'The company',
            links: links([
              ['About us', '/about'],
              ['Leadership', '/leadership'],
              ['Gallery', '/gallery'],
              ['Journal', '/posts'],
              ['Contact', '/contact'],
            ]),
          },
        ],
        headOffice: {
          title: 'Dhaka office',
          address: C.OFFICE,
          phone: C.PHONE,
          email: C.EMAIL,
          hours: C.HOURS,
        },
        copyright:
          '© 2026 The Bay Icon – Hotel & Resort Ltd. Pictures show the plan. Prices are samples and can change.',
        navItems: links([
          ['Privacy policy', '/privacy-policy'],
          ['Terms & conditions', '/terms'],
        ]),
      },
    })
    log('footer')
  }

  console.log('Done.')
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
