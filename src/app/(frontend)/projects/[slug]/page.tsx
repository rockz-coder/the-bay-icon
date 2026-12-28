import type { Metadata } from 'next'

import configPromise from '@payload-config'
import { draftMode } from 'next/headers'
import { getPayload } from 'payload'
import React from 'react'

import { LivePreviewListener } from '@/components/LivePreviewListener'
import { Media } from '@/components/Media'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import { Lantern } from '@/components/homeDay/DayClient'
import { Crumbs, Faq, JsonLd, absolute } from '@/components/homeDay/JsonLd'
import { LitRooms, Zones } from '@/components/homeDay/PageClient'
import { FormCard } from '@/components/homeDay/Sections'
import { HL, Head, Opening, QuestionList, Sheet, Shot } from '@/components/homeDay/parts'
import { BED_LABEL, VIEW_LABEL } from '@/components/hotel/shared'
import { HeadingText, Paragraphs, asMedia } from '@/components/pageBlocks/text'
import { getProject } from '@/lib/hotel/content'
import { getRoomCards } from '@/lib/hotel/data'
import type { Project } from '@/payload-types'
import { generateMeta } from '@/utilities/generateMeta'

/*
 * Bay Icon: one project, e.g. /projects/sugandha (Admin → Hotel → Projects).
 * Its own 3D model stands behind the page: it builds itself while the story is read, and the
 * windows of a room type light up. An empty part in the admin is not shown.
 */

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const res = await payload.find({
    collection: 'projects',
    draft: false,
    overrideAccess: false,
    pagination: false,
    limit: 100,
    select: { slug: true },
  })
  return res.docs.filter((d) => d.slug).map((d) => ({ slug: d.slug as string }))
}

type At = [shot: string, hour: number]
/** Where the camera stands in each part (SHOTS in src/components/world/world.js) */
const CAMERA: Record<Project['model'], { first: At; story: At; rooms: At; place: At; ask: At }> = {
  sugandha: {
    first: ['s-front', 8.6],
    story: ['s-build', 14.5],
    rooms: ['s-front', 17.4],
    place: ['s-door', 19.2],
    ask: ['s-night', 21],
  },
  kolatoli: {
    first: ['k-front', 8.6],
    story: ['k-build', 14.5],
    rooms: ['k-front', 17.4],
    place: ['k-roof', 19.2],
    ask: ['k-night', 21],
  },
  sabrang: {
    first: ['b-air', 9.6],
    story: ['b-map', 12.5],
    rooms: ['b-gate', 16.4],
    place: ['b-wheel', 18],
    ask: ['b-night', 20.6],
  },
  none: {
    first: ['coast3', 8],
    story: ['kites', 14.5],
    rooms: ['sunset', 17.4],
    place: ['coast', 20.5],
    ask: ['lanterns', 22],
  },
}

type Args = { params: Promise<{ slug?: string }> }

export default async function ProjectPage({ params }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { slug = '' } = await params
  const decoded = decodeURIComponent(slug)
  const url = `/projects/${decoded}`
  const p = await getProject(decoded)
  if (!p) return <PayloadRedirects url={url} />

  const at = CAMERA[p.model] || CAMERA.none
  const rooms = (await getRoomCards()).filter((r) => r.projectSlug === p.slug)
  const [cover, second] = [asMedia(p.cardImage), asMedia(p.cardImage2)]
  const zones = p.zones || []
  const spaces = p.spaces || []
  const facts = p.facts || []
  const places = p.places || []
  const gallery = (p.gallery || []).flatMap((g) => {
    const image = asMedia(g.image)
    return image ? [{ image, caption: g.caption, id: g.id }] : []
  })
  const hotel = p.model === 'sugandha' || p.model === 'kolatoli'

  return (
    <article>
      <PayloadRedirects disableNotFound url={url} />
      {draft && <LivePreviewListener />}
      <Crumbs items={[['Projects', '/projects'], [p.title, url]]} />
      <Faq items={p.faq || []} />
      <JsonLd
        data={{
          '@type': 'Place',
          name: p.title,
          description: p.meta?.description || p.intro,
          url: absolute(url),
          image: absolute(cover?.url),
          address: { '@type': 'PostalAddress', streetAddress: p.place, addressLocality: 'Cox’s Bazar', addressCountry: 'BD' },
          ...(p.mapUrl ? { hasMap: p.mapUrl } : {}),
        }}
      />

      <Shot flight={false} hour={at.first[1]} name="pro" shot={at.first[0]}>
        <div className="bd-top bd-wrap">
          <h1>
            <HeadingText goldClass={HL} text={p.heading} />
          </h1>
          <div>
            <Paragraphs text={p.intro} />
          </div>
        </div>
        {(p.numbers || []).length > 0 && (
          <dl className="bd-bar bd-wrap">
            {(p.numbers || []).map((n, i) => (
              <div key={n.id || i}>
                <dt>{n.label}</dt>
                <dd>{n.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </Shot>

      {(p.story || (p.pillars || []).length > 0) && (
        <Shot act={hotel ? 'grow' : undefined} hour={at.story[1]} name="build" shot={at.story[0]}>
          <div className="bd-wrap bd-climb">
            <div className="bd-card">
              <Head heading={p.storyHeading} />
              <Paragraphs text={p.story} />
            </div>
            {(p.pillars || []).map((x, i) => (
              <div className="bd-card" key={x.id || i}>
                <h3>{x.title}</h3>
                <Paragraphs text={x.text} />
              </div>
            ))}
          </div>
          {zones.length > 0 && (
            <div className="bd-wrap">
              <Zones
                items={zones.map((z) => ({ title: z.title, text: z.text ?? null, image: asMedia(z.image) }))}
              />
            </div>
          )}
        </Shot>
      )}

      {second && (
        <Sheet name="bd-door" wide>
          <Opening image={second} />
        </Sheet>
      )}

      {spaces.length > 0 && (
        <Sheet name="bd-deck-s" wide>
          <ol className="bd-deck">
            {spaces.map((s, i) => {
              const image = asMedia(s.image)
              return (
                <li key={s.id || i} style={{ '--i': i } as React.CSSProperties}>
                  {image && <Media fill imgClassName="bd-cover" resource={image} size="100vw" />}
                  <div className="bd-deck-t">
                    <h2>{s.title}</h2>
                    <Paragraphs text={s.text} />
                  </div>
                </li>
              )
            })}
          </ol>
        </Sheet>
      )}

      {rooms.length > 0 && (
        <Shot hour={at.rooms[1]} name="rooms3d" shot={at.rooms[0]}>
          <div className="bd-wrap">
            <LitRooms
              head={<Head heading={'Choose a room.\n*Watch it light up.*'} />}
              rooms={rooms.map((r) => ({
                slug: r.slug,
                title: r.title,
                sizeSqft: r.sizeSqft,
                rooms: r.totalRooms,
                bed: BED_LABEL[r.bedType],
                view: VIEW_LABEL[r.view],
                price: r.price,
              }))}
            />
          </div>
        </Shot>
      )}

      {facts.length > 0 && (
        <Sheet look="sand">
          <div className="bd-two">
            <div className="bd-stick">
              <Head heading={`${p.title}\n*in facts*`} />
            </div>
            <dl className="bd-facts rv">
              {facts.map((f, i) => (
                <div key={f.id || i}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Sheet>
      )}

      {places.length > 0 && (
        <Shot hour={at.place[1]} name="geLocation" shot={at.place[0]}>
          <div className="bd-wrap bd-place">
            <Head heading={p.placeHeading} text={p.placeText}>
              {p.mapUrl && (
                <a className="bd-link" href={p.mapUrl} rel="noopener noreferrer" target="_blank">
                  Open in Google Maps
                </a>
              )}
            </Head>
            <ol className="bd-road rv" style={{ '--n': places.length } as React.CSSProperties}>
              {places.map((x, i) => (
                <li key={x.id || i}>
                  <b>{x.distance}</b>
                  <span>{x.name}</span>
                </li>
              ))}
            </ol>
          </div>
        </Shot>
      )}

      {gallery.length > 0 && (
        <Sheet look="navy" name="bd-low" wide>
          <ul className="bd-strip" tabIndex={0}>
            {gallery.map((x, i) => (
              <li className="rv" key={x.id || i}>
                <Media imgClassName="bd-strip-img" resource={x.image} size="(max-width: 700px) 84vw, 1000px" />
                {x.caption && <p>{x.caption}</p>}
              </li>
            ))}
          </ul>
        </Sheet>
      )}

      {(p.faq || []).length > 0 && (
        <Sheet>
          <div className="bd-two">
            <div className="bd-stick">
              <Head heading={'Good questions,\n*short answers*'} />
            </div>
            <QuestionList items={p.faq || []} openFirst />
          </div>
        </Sheet>
      )}

      <Shot hour={at.ask[1]} name="wish" shot={at.ask[0]}>
        <div className="bd-wrap bd-two form">
          <div className="bd-ask">
            <Head heading={p.formHeading || `Ask about\n*${p.title}*`} text={p.formText} />
            <Lantern />
          </div>
          <FormCard
            fixed={{ project: p.title }}
            form={p.form}
            submitLabel="Send"
            successText="Our team will call you within one working day."
            successTitle="Thank you, {name}."
          />
        </div>
      </Shot>
    </article>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug = '' } = await params
  const p = await getProject(decodeURIComponent(slug))
  if (!p) return {}
  return generateMeta({
    doc: { ...p, meta: { ...p.meta, title: p.meta?.title || p.title, image: p.meta?.image || p.cardImage } } as never,
    path: `/projects/${p.slug}`,
  })
}
