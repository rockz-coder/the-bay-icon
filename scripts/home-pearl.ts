/**
 * Bay Icon: a second home page with the design "The pearl of the bay".
 *
 *   npm run home:pearl                makes the page /home-2 (only if there is none)
 *   npm run home:pearl -- --refresh   writes its texts again
 *
 * The Home page "/" is not changed. Steps, chairman and visit form are copied from the inner pages.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import type { Page } from '../src/payload-types'

const SLUG = 'home-2'
const refresh = process.argv.includes('--refresh')
type Section = Page['layout'][number]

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

const run = async () => {
  const payload = await getPayload({ config })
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
  const pic = async (key: string) => {
    const { docs } = await payload.find({
      collection: 'media',
      where: { filename: { equals: `bay-icon-${key}.webp` } },
      limit: 1,
      depth: 0,
    })
    if (!docs[0]) throw new Error(`No picture "${key}". Run "npm run site:full" first.`)
    return docs[0].id
  }

  const old = await page(SLUG)
  if (old && (!refresh || old.homeDesign !== 'pearl')) {
    console.log(`The page /${SLUG} is there already (${old.title}). Nothing changed.`)
    process.exit(0)
  }

  const inside: [string, string][] = [
    ['sugandha-lobby-atrium', 'The lobby'],
    ['sugandha-infinity-pool', 'The infinity pool'],
    ['kolatoli-corner-suite', 'A corner suite'],
    ['kolatoli-restaurant', 'The restaurant'],
    ['sugandha-ballroom', 'The ballroom'],
    ['kolatoli-rooftop-night', 'The rooftop at night'],
  ]
  const steps = await block('projects', 'geSteps')
  const team = await block('leadership', 'geTeam')
  const visit = await block('book-a-visit', 'geVisitForm')
  const faq = await block('faq', 'geAccordion')

  const layout: Section[] = [
    {
      blockType: 'geHotelHero',
      heading: 'The pearl of\n*Cox’s Bazar*',
      text: 'Two five-star hotels on the longest beach in the world. Own a room, a share, or a few square feet of them.',
      buttons: [
        { label: 'Choose your share', url: '#own', style: 'gold' },
        { label: 'Book a visit', url: '/book-a-visit', style: 'white' },
      ],
      image: await pic('sugandha-dusk-from-sea'),
    },
    {
      blockType: 'geProjects',
      heading: 'It opens,\n*floor by floor*',
      text: 'Every floor is one long, soft line, like the rim of a shell. Scroll on and see what the pearl becomes.',
    },
    {
      blockType: 'geImageText',
      image: await pic('kolatoli-reception-lounge'),
      image2: await pic('sugandha-sunset-dining'),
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
      heading: 'Come inside',
      images: await Promise.all(
        inside.map(async ([key, caption]) => ({ image: await pic(key), caption })),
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
    title: 'Home 2 (the pearl)',
    slug: SLUG,
    generateSlug: false,
    homeDesign: 'pearl' as const,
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
  const context = { disableRevalidate: true }
  if (old) await payload.update({ collection: 'pages', id: old.id, context, data })
  else await payload.create({ collection: 'pages', context, data })
  console.log(`Page /${SLUG} is ${old ? 'written again' : 'ready'}.`)
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
