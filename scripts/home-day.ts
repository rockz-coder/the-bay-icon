/**
 * Bay Icon: the page "Home 2" (/home-2) with the home design "One day at the hotel".
 * It copies the sections, texts and photos of the Home page, so nothing has to be typed again.
 *
 *   npm run home:day                 save the page as a DRAFT
 *   npm run home:day -- --publish    publish it
 *
 * The Home page and all other pages are not changed. Run again: a page that is there is left alone.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import type { Page } from '@/payload-types'

const publish = process.argv.includes('--publish')
const context = { disableRevalidate: true }

/** The day in the right order; the numbers strip is left out (the hero shows live numbers). */
const ORDER = [
  'geHotelHero',
  'geRoomTypes',
  'geSqftShare',
  'geIncome',
  'geMembership',
  'geGallery',
  'geHighlights',
  'geLocation',
  'geCtaBand',
]
const TEXTS: Record<string, { heading?: string; text?: string }> = {
  geHotelHero: {
    heading: 'Own a piece of the\n*sea front.*',
    text: 'A 5-star hotel at Sugandha Point, Cox’s Bazar. Buy from 50 square feet. The hotel runs it, you share the income.',
  },
  geRoomTypes: { heading: 'Good morning.\n*Which room is yours?*' },
  geSqftShare: {
    heading: 'One room.\n*Your part of it.*',
    text: 'Take the whole room, half of it, a quarter, or only 50 square feet. You see the price and the monthly payment at once.',
  },
  geGallery: { heading: 'Come in,\n*the lights are on.*' },
  geIncome: { heading: 'A year of nights,\n*working for you.*' },
}

/** Without the ids of the copied sections, so the new page gets its own. */
const copy = (v: unknown): unknown =>
  Array.isArray(v)
    ? v.map(copy)
    : v && typeof v === 'object'
      ? Object.fromEntries(
          Object.entries(v)
            .filter(([k]) => k !== 'id')
            .map(([k, x]) => [k, copy(x)]),
        )
      : v

const run = async () => {
  const payload = await getPayload({ config })
  const find = async (slug: string) =>
    (
      await payload.find({
        collection: 'pages',
        where: { slug: { equals: slug } },
        depth: 0,
        limit: 1,
        draft: true,
      })
    ).docs[0]

  // after `npm run home:switch` this page is the Home page itself
  if ((await find('home'))?.homeDesign === 'day') {
    console.log('This page is the Home page now, nothing to add.')
    process.exit(0)
  }
  const old = await find('home-2')
  if (old) {
    if (publish && old._status !== 'published') {
      await payload.update({ collection: 'pages', id: old.id, context, data: { _status: 'published' } })
      console.log('Home 2 was a draft, now it is published.')
    } else console.log('Home 2 is already there, nothing changed.')
    process.exit(0)
  }

  const home = await find('home')
  if (!home) throw new Error('The Home page was not found.')
  const layout = ORDER.flatMap((type) => {
    const block = home.layout.find((b) => b.blockType === type)
    return block ? [{ ...(copy(block) as object), ...TEXTS[type] }] : []
  }) as Page['layout']

  await payload.create({
    collection: 'pages',
    context,
    draft: !publish,
    data: {
      title: 'Home 2',
      slug: 'home-2',
      hero: { type: 'none' },
      homeDesign: 'day',
      layout,
      meta: {
        title: 'The Bay Icon: own a piece of the sea front',
        description:
          'Buy square feet, a share or a whole room in a 5-star hotel at Sugandha Point, Cox’s Bazar.',
      },
      _status: publish ? 'published' : 'draft',
    },
  })
  console.log(`Home 2 is saved as a ${publish ? 'published page' : 'draft'}: /home-2`)
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
