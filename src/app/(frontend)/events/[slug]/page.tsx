import type { Metadata } from 'next'

import configPromise from '@payload-config'
import { draftMode } from 'next/headers'
import { getPayload } from 'payload'
import React from 'react'

import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import { Crumbs, JsonLd, absolute } from '@/components/homeDay/JsonLd'
import { Video } from '@/components/homeDay/PageClient'
import { FormCard, Tickets } from '@/components/homeDay/Sections'
import { Head, Opening, Sheet, Shot } from '@/components/homeDay/parts'
import { Paragraphs, asMedia } from '@/components/pageBlocks/text'
import { eventDate, getEvent, getEvents, isPast } from '@/lib/hotel/content'
import { generateMeta } from '@/utilities/generateMeta'

/* Bay Icon: one investor event (Admin → Hotel → Investor events). */

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const res = await payload.find({
    collection: 'events',
    draft: false,
    overrideAccess: false,
    pagination: false,
    limit: 200,
    select: { slug: true },
  })
  return res.docs.filter((d) => d.slug).map((d) => ({ slug: d.slug as string }))
}

type Args = { params: Promise<{ slug?: string }> }

export default async function EventPage({ params }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { slug = '' } = await params
  const decoded = decodeURIComponent(slug)
  const url = `/events/${decoded}`
  const e = await getEvent(decoded)
  if (!e) return <PayloadRedirects url={url} />
  const cover = asMedia(e.cover)
  const others = (await getEvents()).filter((x) => x.id !== e.id && !isPast(x)).slice(0, 2)
  const over = isPast(e)

  return (
    <article>
      <PayloadRedirects disableNotFound url={url} />
      {draft && <LivePreviewListener />}
      <Crumbs items={[['Investor events', '/events'], [e.title, url]]} />
      {e.date && (
        <JsonLd
          data={{
            '@type': 'Event',
            name: e.title,
            description: e.excerpt,
            startDate: e.date.slice(0, 10),
            eventStatus: 'https://schema.org/EventScheduled',
            eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
            location: { '@type': 'Place', name: e.venue, address: e.venue },
            image: absolute(cover?.url),
            organizer: { '@type': 'Organization', name: 'The Bay Icon', url: absolute('/') },
          }}
        />
      )}

      <Shot flight={false} hour={20} name="first" shot="k-lawn">
        <div className="bd-top bd-wrap">
          <h1>{e.title}</h1>
          <div>
            <Paragraphs text={e.excerpt} />
          </div>
          <dl className="bd-when">
            <div>
              <dt>Date</dt>
              <dd>{over ? `${eventDate(e)} (over)` : eventDate(e)}</dd>
            </div>
            {e.time && (
              <div>
                <dt>Time</dt>
                <dd>{e.time}</dd>
              </div>
            )}
            {e.venue && (
              <div>
                <dt>Venue</dt>
                <dd>{e.venue}</dd>
              </div>
            )}
          </dl>
        </div>
        {cover && <Opening image={cover} />}
      </Shot>

      <Sheet>
        <div className="bd-two">
          <div className="bd-text bd-stick">
            <Paragraphs text={e.text} />
            {e.videoUrl && <Video title={e.title} url={e.videoUrl} />}
          </div>
          {(e.programme || []).length > 0 && (
            <ol className="bd-day">
              {(e.programme || []).map((s, i) => (
                <li className="rv" key={s.id || i}>
                  <b>{s.time}</b>
                  <div>
                    <h3>{s.title}</h3>
                    <Paragraphs text={s.text} />
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      </Sheet>

      {!over && e.form && (
        <Shot hour={21.5} name="wish" shot="lanterns">
          <div className="bd-wrap bd-two form">
            <div className="bd-ask">
              <Head
                heading={'Keep a chair\n*for me.*'}
                text="Write your name and number. We call you with the date, the place and your invitation. It is free."
              />
            </div>
            <FormCard
              fixed={{ event: e.title }}
              form={e.form}
              submitLabel="Keep my seat"
              successText="We call you to confirm your seat."
              successTitle="Your seat is noted, {name}."
            />
          </div>
        </Shot>
      )}

      {others.length > 0 && (
        <Sheet look="navy" name="bd-lights">
          <Head heading="Other events" />
          <Tickets events={others} />
        </Sheet>
      )}
    </article>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug = '' } = await params
  const e = await getEvent(decodeURIComponent(slug))
  if (!e) return {}
  return generateMeta({
    doc: {
      ...e,
      meta: {
        ...e.meta,
        title: e.meta?.title || e.title,
        description: e.meta?.description || e.excerpt,
        image: e.meta?.image || e.cover,
      },
    } as never,
    path: `/events/${e.slug}`,
  })
}
