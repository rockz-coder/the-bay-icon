/**
 * Bay Icon: puts the new hero design on the Home page.
 *
 *   npm run hero:new                 save as a DRAFT (the live page does not change)
 *   npm run hero:new -- --publish    publish it
 *
 * The page as it was stays in Admin → Pages → Home → Versions: open the older version and
 * click "Restore this version" to get the classic hero with its own text and photo back.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import type { Page } from '@/payload-types'

const publish = process.argv.includes('--publish')
const context = { disableRevalidate: true }

type Hero = Extract<Page['layout'][number], { blockType: 'geHotelHero' }>

const run = async () => {
  const payload = await getPayload({ config })
  const tall = await payload.find({
    collection: 'media',
    where: { filename: { equals: 'demo-building-tall.jpg' } },
    depth: 0,
    limit: 1,
  })

  const save = async (locale: 'en' | 'bn', change: (hero: Hero) => Hero) => {
    const found = await payload.find({
      collection: 'pages',
      where: { slug: { equals: 'home' } },
      depth: 0,
      limit: 1,
      locale,
      draft: false,
    })
    const page = found.docs[0]
    if (!page) throw new Error('No Home page')
    await payload.update({
      collection: 'pages',
      id: page.id,
      locale,
      draft: !publish,
      context,
      data: {
        _status: publish ? 'published' : 'draft',
        layout: page.layout.map((b) => (b.blockType === 'geHotelHero' ? change(b) : b)),
      },
    })
  }

  await save('en', (hero) => ({
    ...hero,
    newDesign: true,
    heading: 'Own the square feet. *Earn* every year.',
    text: 'A share of a 5-star hotel on the Bay of Bengal — from just 50 sft. The hotel runs it; you get the yearly revenue, and free nights as a Club Member.',
    image: tall.docs[0]?.id ?? hero.image,
    buttons: [],
    card: { ...hero.card, show: true, linkLabel: 'Reserve my square feet', linkUrl: '/own-by-sqft' },
  }))

  console.log(publish ? 'Published.' : 'Saved as a draft. Add "-- --publish" to publish.')
  process.exit(0)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
