/**
 * Bay Icon: the design "Still water" (one golden dusk).
 *
 *   npm run home:dusk                makes the Home page and fills the new parts of the projects
 *   npm run home:dusk -- --refresh   writes the page and the new parts again
 *
 * Home pages of older designs (home-old, home-2 and an old "home") are deleted with their versions.
 * Run "npm run site:full" first. In the projects only new fields are filled (3D tour, short facts,
 * small round pictures) and one heading; texts you wrote yourself stay.
 * mood-*.webp are free stock photos (Unsplash licence): food, spa, linen, pearls. No other hotel.
 */
import config from '@payload-config'
import { head } from '@vercel/blob'
import fs from 'node:fs'
import path from 'node:path'
import { getPayload } from 'payload'

import type { Page, Project } from '../src/payload-types'

const SLUG = 'home'
const refresh = process.argv.includes('--refresh')
// Always pass a copy ({ ...context }): the storage plugin leaves a "skip upload" mark on the object it gets
const context = { disableRevalidate: true }
const IMAGES = path.resolve(process.cwd(), 'scripts/seed-images/site')
type Section = Page['layout'][number]
type Stop = NonNullable<Project['tour']>[number]

type Figure = NonNullable<Project['numbers']>[number]
const SHOW: Record<string, [Figure['show'], Record<string, string>?]> = {
  'rooms and suites': ['rooms', { all: 'Rooms and suites in 12 types' }],
  'decimals of land': ['land', { sugandha: '65,340 square feet of land', kolatoli: '89,298 square feet of land' }],
  floors: ['floors', { all: 'Basement, ground floor and 13 floors' }],
  'wide front road': ['road', { all: 'Front road' }],
  'to completion (target)': ['time', { all: 'Target for completion' }],
  acres: ['land', { all: 'Acres, with the sea in front' }],
  zones: ['zones'],
  'you can register now': ['plan', { all: 'The plan from above' }],
}
/** Only places that the 3D model really shows */
const RING: Record<string, NonNullable<Project['spaces']>[number]['ring']> = {
  'The lobby': 's-lobby',
  'The infinity pool': 's-pool',
  'Dinner at sunset': 's-dining',
  'The canopy deck': 's-deck',
  'The dance pavilion': 'k-dome',
  'The night lawn': 'k-lawn',
  'The rooftop': 'k-roof',
  'The reception lounge': 'k-lounge',
}

const MOOD: Record<string, string> = {
  'mood-pearls': 'A string of white pearls on light stone',
  'mood-spa': 'Rolled towels, candles and honey for a spa treatment',
  'mood-breakfast': 'Breakfast tray with tea and orange juice on a bed',
  'mood-signing': 'A hand signs a paper on a wooden table',
  'mood-marble': 'Light natural marble with warm veins',
  'mood-seafood': 'Salmon on a white plate with flowers',
  'mood-sea-dusk': 'Calm sea under a violet evening sky',
  'mood-frangipani': 'White frangipani flowers on dark water',
  'mood-candles': 'Dinner table with white flowers and tall candles',
  'mood-plate': 'A chef adds sauce to a plate of grilled fish',
  'mood-water-gold': 'Golden evening light on water',
  'mood-water-mauve': 'Soft waves in the last light',
}

const stop = (place: Stop['place'], title: string, text: string, notes: [string, string][]): Stop => ({
  place,
  title,
  text,
  notes: notes.map(([label, value]) => ({ label, value })),
})

/** Words of the 3D tour: only facts of the brochure */
const TOUR: Record<string, Stop[]> = {
  sugandha: [
    stop('s-front', 'Facing west', 'The hotel looks straight at the Bay of Bengal, so every evening ends with a sunset over the water.', [
      ['Building', 'Basement, ground floor and 13 floors'],
      ['Rooms', '525 rooms and suites in 12 types'],
      ['Waterfall', 'Above the entrance'],
    ]),
    stop('s-fall', 'The waterfall', 'Water falls from the pool in the middle of the building. You hear it before you see the lobby.', [
      ['Waterfall', 'Between the green terraces'],
      ['Pool', 'On the roof of the lobby'],
      ['Balconies', 'With plants on the edge'],
    ]),
    stop('s-terrace', 'Green terraces', 'The floors bend like the shore. Each one carries a garden along its edge, and the sea wind comes in.', [
      ['Terraces', 'Plants on every floor'],
      ['Room sizes', '352 to 610 sft'],
      ['Sun deck', 'Above the beach road'],
    ]),
    stop('s-roof', 'From above', 'One soft line runs from the round tower to the last balcony. The pool lies in the bend, out of the wind.', [
      ['Roof garden', 'Open to the sea'],
      ['Round tower', 'The highest point'],
    ]),
    stop('s-door', 'You arrive', 'The front road is 80 feet wide. Behind the glass wait marble, wood and a desk where somebody knows your name.', [
      ['Sun deck', 'On top of the entrance'],
      ['Entrance', 'From the 80 ft road'],
    ]),
  ],
  kolatoli: [
    stop('k-front', 'One long wave', 'The front moves in and out like water. Hills stand behind it, and the open sea lies in front.', [
      ['Building', 'Basement, ground floor and 13 floors'],
      ['Pool terrace', 'On the sea side'],
      ['Rooms', '495 rooms and suites in 12 types'],
    ]),
    stop('k-wave', 'Green balconies', 'Planted balconies and big windows take in the sea wind and the evening light.', [
      ['Balconies', 'Plants on the edge'],
      ['Room sizes', '350 to 620 sft'],
      ['Lawn', 'Next to the sea'],
    ]),
    stop('k-pool', 'The pool terrace', 'The pool lies one floor above the lawn, between the building and the beach.', [
      ['Pool', 'With a view of the bay'],
      ['Deck', 'Sun beds and shade'],
      ['Sea rooms', 'Right above the water'],
    ]),
    stop('k-dome', 'The glass dome', 'On the road side a dome of glass covers the dance pavilion. Up to 250 guests can celebrate under the stars.', [
      ['Dance pavilion', 'Up to 250 guests'],
      ['Terrace', 'Around the dome'],
    ]),
    stop('k-roof', 'The rooftop', 'Dinner on the highest floor, with the whole coast in front of you.', [
      ['Roof', 'Follows the wave'],
      ['Restaurant', 'On the highest floor'],
    ]),
  ],
}

/** Short facts and a small picture for "Places in the hotel": by title */
const SPACES: Record<string, [details: string[], image2: string]> = {
  'The lobby': [['Marble and warm wood', 'Ceiling as high as two floors', 'Water and daylight at the entrance'], 'mood-marble'],
  'The infinity pool': [['On the sea side of the hotel', 'Open to the west and the sunset', 'Next to the garden deck'], 'mood-water-gold'],
  'Dinner at sunset': [['Fresh fish from the bay', 'Tables under the open sky', '10% to 20% off for owners and members'], 'mood-seafood'],
  'The canopy deck': [['Shade all day', 'Beds for two', 'A few steps from the pool'], 'mood-frangipani'],
  'The ballroom': [['Weddings', 'Company meetings', 'Family celebrations'], 'mood-candles'],
  'The dance pavilion': [['Up to 250 guests', 'A dome of glass', 'On the road side of the hotel'], 'mood-candles'],
  'The night lawn': [['Next to the sea', 'For weddings and dinners', 'Warm, low lights'], 'mood-water-mauve'],
  'The rooftop': [['On the highest floor', 'View along the whole coast', '10% to 20% off for owners and members'], 'mood-plate'],
  'The restaurant': [['Breakfast with a sea view', 'Seafood in the evening', 'Dishes from around the world'], 'mood-seafood'],
  'The reception lounge': [['Marble floors', 'A high ceiling', 'A seat for everybody who arrives'], 'mood-marble'],
}

/** Copies need new ids */
const clean = <T>(v: T): T => {
  if (Array.isArray(v)) return v.map(clean) as T
  if (v && typeof v === 'object')
    return Object.fromEntries(
      Object.entries(v)
        .filter(([k]) => k !== 'id')
        .map(([k, x]) => [k, clean(x)]),
    ) as T
  return v
}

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

const run = async () => {
  const payload = await getPayload({ config })
  const find = async (key: string) =>
    (
      await payload.find({
        collection: 'media',
        where: { filename: { equals: `bay-icon-${key}.webp` } },
        limit: 1,
        depth: 0,
      })
    ).docs[0]
  const pic = async (key: string) => {
    const doc = await find(key)
    if (!doc) throw new Error(`No picture "${key}". Run "npm run site:full" first.`)
    return doc.id
  }
  const page = async (slug: string) =>
    (
      await payload.find({
        collection: 'pages',
        where: { slug: { equals: slug } },
        limit: 1,
        depth: 0,
      })
    ).docs[0]
  const block = async <T extends Section['blockType']>(slug: string, type: T) => {
    const found = (await page(slug))?.layout.find((b) => b.blockType === type)
    if (!found) throw new Error(`Page "${slug}" has no ${type}. Run "npm run site:full" first.`)
    return clean(found) as Extract<Section, { blockType: T }>
  }

  /* ---- pictures ---- */
  let made = 0
  for (const [key, alt] of Object.entries(MOOD)) {
    if (await find(key)) continue
    const data = fs.readFileSync(path.join(IMAGES, `${key}.webp`))
    const doc = await payload.create({
      collection: 'media',
      context: { ...context },
      data: { alt },
      file: { data, mimetype: 'image/webp', name: `bay-icon-${key}.webp`, size: data.length },
    })
    await uploaded([doc.filename, ...Object.values(doc.sizes || {}).map((s) => s?.filename)])
    made++
  }
  console.log(`Pictures: ${made} new`)

  /* ---- projects ---- */
  const { docs: projects } = await payload.find({ collection: 'projects', limit: 50, depth: 0 })
  for (const p of projects) {
    const tour = TOUR[p.slug || '']
    const data: Partial<Project> = {}
    if (tour && (refresh || !p.tour?.length)) data.tour = tour
    const old = p.spaces || []
    if (old.some((s) => SPACES[s.title] && (refresh || (!s.details && !s.image2))))
      data.spaces = await Promise.all(
        old.map(async (s) => {
          const more = SPACES[s.title]
          return more && (refresh || (!s.details && !s.image2))
            ? { ...s, details: more[0].join('\n'), image2: await pic(more[1]) }
            : s
        }),
      )
    // first screen: what every number shows on the building, and the gold rings
    if ((p.numbers || []).some((n) => SHOW[n.label] && (refresh || !n.show)))
      data.numbers = (p.numbers || []).map((n) => {
        const [show, note] = SHOW[n.label] || []
        return show && (refresh || !n.show) ? { ...n, show, note: note?.[p.slug || ''] || note?.all } : n
      })
    if (old.some((s) => RING[s.title] && (refresh || !s.ring)))
      data.spaces = (data.spaces || old).map((s) => ({ ...s, ring: s.ring || RING[s.title] }))
    // the building does not grow any more
    if (p.storyHeading === 'It grows\n*while you read.*') data.storyHeading = 'Drawn like\n*the shore*'
    if (p.story?.includes('Scroll on: the city shows you one zone after the other.'))
      data.story = p.story.replace('Scroll on: the city shows you one zone after the other.', 'Scroll on, and one zone after the other lights up.')
    if (!Object.keys(data).length) continue
    await payload.update({ collection: 'projects', id: p.id, context: { ...context }, data })
    console.log(`Project ${p.title}: ${Object.keys(data).join(', ')}`)
  }

  /* ---- the home page ---- */
  // the owner decided (29 Dec 2026): the home pages of the older designs are not kept
  const { docs: homes } = await payload.find({
    collection: 'pages',
    where: { slug: { in: ['home', 'home-old', 'home-2', 'home-3'] } },
    limit: 10,
    depth: 0,
    draft: true,
  })
  const there = homes.find((x) => x.homeDesign === 'dusk' && (x.slug === SLUG || x.slug === 'home-3'))
  const removeOld = async () => {
    for (const x of homes.filter((h) => h.id !== there?.id)) {
      await payload.delete({ collection: 'pages', id: x.id, context })
      console.log(`Deleted the old page "${x.title}" (/${x.slug})`)
    }
  }
  if (there?.slug === SLUG && !refresh) {
    await removeOld()
    console.log('The Home page is there already. Not changed.')
    process.exit(0)
  }
  const inside: [key: string, caption: string, text: string, details: string[], small: string][] = [
    [
      'sugandha-infinity-pool',
      'Water without an edge',
      'The pool ends where the Bay of Bengal begins. Stay in for the last hour of the day.',
      ['Infinity pool at Sugandha', 'Open to the west and the sunset', 'Garden deck next to it'],
      'mood-water-gold',
    ],
    [
      'kolatoli-corner-suite',
      'Mornings in white linen',
      'Windows on two sides, a wide bed and breakfast where you want it. The sea is the first thing you see.',
      ['Rooms from 350 sft', 'Suites up to 620 sft', 'Free nights for owners every year'],
      'mood-breakfast',
    ],
    [
      'kolatoli-restaurant',
      'The catch of the day',
      'The boats come back in the morning; by noon their fish is in the kitchen. Dishes from the rest of the world stand next to it.',
      ['Big windows to the sea', 'Seafood from the bay', '10% to 20% off for owners and members'],
      'mood-seafood',
    ],
    [
      'kolatoli-spa',
      'An hour for nobody else',
      'Warm stone, oil and candlelight, with the sound of the waves behind the glass.',
      ['Spa with a sea view', 'Next to the gym and the pool'],
      'mood-spa',
    ],
    [
      'sugandha-ballroom',
      'Evenings to remember',
      'Weddings, company dinners and big family days, in a hall full of light or under the glass dome of Kolatoli.',
      ['Ballroom at Sugandha', 'Dance pavilion for up to 250 guests at Kolatoli'],
      'mood-candles',
    ],
  ]
  const [steps, team, visit, faq] = [
    await block('projects', 'geSteps'),
    await block('leadership', 'geTeam'),
    await block('book-a-visit', 'geVisitForm'),
    await block('faq', 'geAccordion'),
  ]
  const layout: Section[] = [
    {
      blockType: 'geHotelHero',
      heading: 'Evenings by the sea,\n*owned by you*',
      text: 'Two five-star hotels and a new city on the longest beach in the world. Own a room, a share, or a few square feet.',
      buttons: [
        { label: 'Choose your share', url: '#own', style: 'gold' },
        { label: 'Book a visit', url: '/book-a-visit', style: 'white' },
      ],
      image: await pic('sugandha-dusk-from-sea'),
    },
    {
      blockType: 'geProjects',
      heading: 'Along\n*one coast*',
      text: 'From Sugandha Point down Marine Drive to Sabrang.',
    },
    {
      blockType: 'geImageText',
      image: await pic('kolatoli-reception-lounge'),
      image2: await pic('mood-pearls'),
      imagePosition: 'left',
      heading: 'A hotel you can visit,\nsleep in *and own*',
      text: 'You own a registered part of the hotel. Guests come and go all year, a professional team looks after them, and the income is shared with the owners.',
      checklist: [
        { text: 'Quality in every detail, from the mattress to the marble' },
        { text: 'Made for the coast, with wind, light and green on every floor' },
        { text: 'Clear papers and open answers before you decide' },
      ],
      link: { label: 'About The Bay Icon', url: '/about' },
    },
    {
      blockType: 'geSqftShare',
      heading: 'One pearl is\n*50 square feet*',
      text: 'Move the line and put your string together.',
      startSqft: 600,
      buttonLabel: 'Plan my share',
    },
    {
      blockType: 'geRoomTypes',
      heading: 'Choose the window\n*you wake up to*',
      layout: 'slider',
      linkLabel: 'See all room types',
      linkUrl: '/rooms',
    },
    {
      blockType: 'geGallery',
      heading: 'A day here,\n*from water to candlelight*',
      images: await Promise.all(
        inside.map(async ([key, caption, text, details, small]) => ({
          image: await pic(key),
          caption,
          text,
          details: details.join('\n'),
          image2: await pic(small),
        })),
      ),
    },
    {
      blockType: 'geIncome',
      heading: 'What a year\n*can bring back*',
      text: 'Every small pearl is one night. Move the lines and see a simple example; the real income depends on the bookings and on your agreement.',
    },
    { ...steps, heading: 'Four steps\n*to your first pearl*', text: null },
    { ...team, members: [] },
    {
      blockType: 'geNews',
      heading: 'Stories from\n*the coast*',
      count: 3,
      link: { label: 'Read the journal', url: '/posts' },
    },
    { ...faq, heading: 'Good to know\n*before you sign*', items: (faq.items || []).slice(0, 5) },
    { ...visit, heading: 'Come and hold it\n*in your hand*' },
  ]
  const data = {
    title: 'Home',
    slug: SLUG,
    generateSlug: false,
    homeDesign: 'dusk' as const,
    _status: 'published' as const,
    hero: { type: 'none' as const },
    layout,
    meta: {
      title: 'The Bay Icon: own a share of a five-star hotel in Cox’s Bazar',
      description:
        'Own a room, a share or a few square feet of a five-star hotel at Sugandha Point or Kolatoli, Cox’s Bazar. Yearly income, free nights and club membership.',
      image: await pic('sugandha-dusk-from-sea'),
    },
  }
  await removeOld()
  if (there) await payload.update({ collection: 'pages', id: there.id, context: { ...context }, data })
  else await payload.create({ collection: 'pages', context: { ...context }, data })
  console.log(`The Home page is ${there ? 'written again' : 'ready'}.`)
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
