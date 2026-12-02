/**
 * Bay Icon: remove the demo content made by `npm run seed`.
 *   npm run seed:remove                → demo room types and membership levels
 *   npm run seed:remove -- --all       → also demo pages (Home, Rooms, …) and demo images
 *   npm run seed:remove -- --dry-run   → only shows what would be removed
 *
 * Only documents with "Demo content" ticked (images: alt text starting "Demo ·") are removed.
 * Forms, Form Submissions (leads), Hotel settings, users and your own documents are never touched.
 */
import config from '@payload-config'
import { type CollectionSlug, getPayload } from 'payload'

const all = process.argv.includes('--all')
const dryRun = process.argv.includes('--dry-run')
const context = { disableRevalidate: true }

const run = async () => {
  const payload = await getPayload({ config })
  console.log(`Remove demo content${dryRun ? ' (dry run — nothing is deleted)' : ''}`)

  const remove = async (collection: CollectionSlug) => {
    const res = await payload.find({
      collection,
      where: { demo: { equals: true } },
      depth: 0,
      limit: 1000,
      pagination: false,
      draft: true,
    } as never)
    if (!dryRun)
      for (const doc of res.docs as { id: number }[])
        await payload.delete({ collection, id: doc.id, context })
    console.log(`  ${collection}: ${res.docs.length} ${dryRun ? 'would be removed' : 'removed'}`)
  }

  if (all) await remove('pages')
  await remove('room-types')
  await remove('membership-tiers')

  if (all) {
    const media = await payload.find({
      collection: 'media',
      where: { alt: { like: 'Demo ·' } },
      depth: 0,
      limit: 1000,
      pagination: false,
    })
    if (!dryRun)
      for (const m of media.docs) await payload.delete({ collection: 'media', id: m.id, context })
    console.log(`  media: ${media.docs.length} demo image(s) ${dryRun ? 'would be removed' : 'removed'}`)
  } else {
    console.log('  pages and images kept (add --all to remove them too)')
  }

  console.log('Done. Forms, leads, hotel settings, users and your own content were not touched.')
  process.exit(0)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
