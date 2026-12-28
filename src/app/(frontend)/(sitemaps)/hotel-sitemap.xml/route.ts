import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import config from '@payload-config'

/** Bay Icon: projects, room types and investor events for Google. */
export const revalidate = 3600

export async function GET() {
  const payload = await getPayload({ config })
  const SITE_URL =
    process.env.NEXT_PUBLIC_SERVER_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    'https://example.com'
  const lists = await Promise.all(
    (
      [
        ['projects', '/projects'],
        ['room-types', '/rooms'],
        ['events', '/events'],
      ] as const
    ).map(async ([collection, folder]) => {
      const res = await payload.find({
        collection,
        overrideAccess: false,
        depth: 0,
        limit: 1000,
        pagination: false,
        select: { slug: true, updatedAt: true },
      })
      return res.docs
        .filter((d) => d.slug)
        .map((d) => ({ loc: `${SITE_URL}${folder}/${d.slug}`, lastmod: d.updatedAt }))
    }),
  )
  return getServerSideSitemap(lists.flat())
}
