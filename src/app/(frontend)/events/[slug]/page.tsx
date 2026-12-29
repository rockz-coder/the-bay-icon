import type { Metadata } from 'next'

import configPromise from '@payload-config'
import { draftMode } from 'next/headers'
import { getPayload } from 'payload'
import React from 'react'

import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import { Dusk } from '@/components/dusk'
import { Top } from '@/components/dusk/parts'
import { EventRows, Shell } from '@/components/dusk/sections'
import { Media } from '@/components/Media'
import { Paragraphs, asMedia } from '@/components/pageBlocks/text'
import { Crumbs, JsonLd, absolute } from '@/components/site/JsonLd'
import { Video } from '@/components/site/Video'
import { FormCard } from '@/components/site/cards'
import { Head } from '@/components/site/parts'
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
    <Dusk>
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

      <Top
        cam="k-dome"
        facts={[
          ['Date', over ? `${eventDate(e)} (over)` : eventDate(e)],
          ...(e.time ? ([['Time', e.time]] as [string, string][]) : []),
          ...(e.venue ? ([['Venue', e.venue]] as [string, string][]) : []),
        ]}
        heading={e.title}
        image={cover}
        text={e.excerpt}
      />

      <Shell round>
        <div className="dk-event">
          <div>
            {cover && (
              <div className="dk-story-p rv">
                <Media fill imgClassName="bd-cover" resource={cover} size="(max-width: 900px) 92vw, 700px" />
              </div>
            )}
            <div className="dk-more-text rv">
              <Paragraphs text={e.text} />
            </div>
            {e.videoUrl && <Video title={e.title} url={e.videoUrl} />}
          </div>
          {(e.programme || []).length > 0 && (
            <div>
              <h2>The programme</h2>
              <ol className="dk-programme">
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
            </div>
          )}
        </div>
      </Shell>

      {!over && e.form && (
        <section className="dk-ask dark" data-cam="k-end" data-tone="dark" id="seat">
          <div className="bd-wrap">
            <Head
              heading={'Keep a seat\n*for me*'}
              text="Write your name and number. We call you with the date, the place and your invitation. It is free."
            />
            <FormCard
              fixed={{ event: e.title }}
              form={e.form}
              submitLabel="Keep my seat"
              successText="We call you to confirm your seat."
              successTitle="Your seat is noted, {name}."
            />
          </div>
        </section>
      )}

      {others.length > 0 && (
        <Shell round>
          <Head heading="Other events" />
          <EventRows events={others} />
        </Shell>
      )}
    </Dusk>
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
