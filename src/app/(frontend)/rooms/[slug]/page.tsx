import type { Metadata } from 'next'

import configPromise from '@payload-config'
import { draftMode } from 'next/headers'
import { getPayload } from 'payload'
import React from 'react'

import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import { Dusk } from '@/components/dusk'
import { Album } from '@/components/dusk/Album'
import {
  MobileReserveBar,
  ReserveCard,
  RoomSelectionProvider,
  type Unit,
  UnitGrid,
} from '@/components/dusk/RoomClient'
import { RoomWindow, YearRing } from '@/components/dusk/clients'
import { BED_LABEL, VIEW_LABEL } from '@/components/dusk/labels'
import { Top } from '@/components/dusk/parts'
import { Lists, SampleNote, Shell, toPearlRoom } from '@/components/dusk/sections'
import { Paragraphs } from '@/components/pageBlocks/text'
import { Crumbs } from '@/components/site/JsonLd'
import { Head, More } from '@/components/site/parts'
import { FORM_TITLES, type UnitStatus } from '@/lib/hotel/constants'
import {
  getFormIdByTitle,
  getHotelSettings,
  getRoomCards,
  getRoomTypeBySlug,
  getShareSettings,
  getTierCards,
} from '@/lib/hotel/data'
import type { Form, Media as MediaType } from '@/payload-types'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { getServerSideURL } from '@/utilities/getURL'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

/*
 * Bay Icon: one room type, e.g. /rooms/ocean-lite
 * Photo → about the room + reserve card → pick your room (floor list) → a year with it →
 * what is in every room → more pictures → other rooms of the same hotel.
 */

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const res = await payload.find({
    collection: 'room-types',
    draft: false,
    overrideAccess: false,
    pagination: false,
    limit: 500,
    select: { slug: true },
  })
  return res.docs.filter((d) => d.slug).map((d) => ({ slug: d.slug as string }))
}

type Args = { params: Promise<{ slug?: string }> }

export default async function RoomPage({ params }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { slug = '' } = await params
  const decoded = decodeURIComponent(slug)
  const url = `/rooms/${decoded}`

  const data = await getRoomTypeBySlug(decoded)
  if (!data) return <PayloadRedirects url={url} />
  const { doc, card } = data

  const [allRooms, tiers, share, settings, header] = await Promise.all([
    getRoomCards(),
    getTierCards(),
    getShareSettings(),
    getHotelSettings(),
    getCachedGlobal('header', 0)(),
  ])
  const reserveForm =
    settings.reserveForm && typeof settings.reserveForm === 'object'
      ? (settings.reserveForm as Form).id
      : await getFormIdByTitle(FORM_TITLES.reserve)

  const photos = (doc.gallery || []).flatMap((g, i) => {
    const image = g.image && typeof g.image === 'object' ? (g.image as MediaType) : null
    return image && image.id !== card.image?.id
      ? [{ id: g.id || String(i), image, caption: g.caption || null }]
      : []
  })
  const units: Unit[] = (doc.units || []).map((u, i) => ({
    id: u.id || String(i),
    code: u.code,
    floor: u.floor,
    status: u.status as UnitStatus,
  }))
  const others = allRooms.filter((r) => r.id !== card.id && r.project === card.project)
  const highlights = (doc.highlights || []).map((h) => h.text).filter(Boolean)
  // The bed comes from its own field, unless a highlight already names it
  const points = highlights.some((h) => /\bbed\b/i.test(h || ''))
    ? highlights
    : [BED_LABEL[card.bedType], ...highlights]
  const lines = (list: { text: string }[] | null | undefined) => (list || []).map((a) => a.text).join('\n')
  const inside = [
    { title: 'Always there', text: lines(settings.amenities) },
    { title: 'Bed and bath', text: lines(settings.comforts) },
    { title: 'Bed sizes', text: (settings.bedSizes || []).map((b) => `${b.label}, ${b.size}`).join('\n') },
  ].filter((x) => x.text)

  return (
    <Dusk>
      <PayloadRedirects disableNotFound url={url} />
      {draft && <LivePreviewListener />}
      <Crumbs items={[['Rooms', '/rooms'], [card.title, url]]} />

      <RoomSelectionProvider splits={card.shareSplits}>
        <Top
          facts={[
            ['Size', `${card.sizeSqft} sft`],
            ['View', VIEW_LABEL[card.view].replace(/ view$/i, '')],
            ['Still free', `${card.available} of ${card.totalRooms}`],
          ]}
          heading={card.title}
          image={card.image}
          text={card.tagline}
        />

        <Shell round>
          <div className="dk-room">
            <div>
              <Head heading={card.project ? `Your room at\n*Bay Icon ${card.project}*` : 'Your room at\n*The Bay Icon*'} />
              <div className="dk-more-text rv">
                <Paragraphs text={card.summary} />
              </div>
              <ul className="pb-ticks">
                {points.map((h) => (
                  <li className="rv" key={h}>
                    {h}
                  </li>
                ))}
              </ul>
              {units.length > 0 && (
                <section id="pick">
                  <h2>Pick your room</h2>
                  <p>Every room of this type, floor by floor. Tap a free one and it is on your reservation.</p>
                  <UnitGrid units={units} />
                </section>
              )}
            </div>
            <ReserveCard
              available={card.available}
              formId={reserveForm}
              holdHours={settings.reserveHours || 48}
              levels={tiers.map((t) => ({ name: t.name, minSqft: t.minSqft }))}
              phone={header?.contact?.phone}
              price={card.price}
              roomTitle={card.title}
              sizeSqft={card.sizeSqft}
              splits={card.shareSplits}
            >
              <SampleNote />
            </ReserveCard>
          </div>
        </Shell>

        <Shell dark name="pb-year-s">
          <YearRing
            head={
              <Head
                heading={'A year\n*with this room*'}
                text="Each dot is one night. Move the lines and see what your part could bring."
              />
            }
            note={share.disclaimer}
            ownerShare={share.ownerSharePercent}
            rooms={[
              {
                title: card.title,
                sizeSqft: card.sizeSqft,
                rate: card.nightlyRate,
                splits: card.shareSplits.length ? card.shareSplits : [100],
              },
            ]}
          />
        </Shell>

        {inside.length > 0 && <Lists heading={'In every\n*room*'} items={inside} />}

        {photos.length > 1 && (
          <Shell>
            <Album images={photos} />
          </Shell>
        )}

        {others.length > 0 && (
          <Shell round>
            <RoomWindow
              head={<Head heading={`More rooms\n*at ${card.project || 'The Bay Icon'}*`} />}
              rooms={others.map(toPearlRoom)}
            >
              <More label="See all room types" url="/rooms" />
            </RoomWindow>
          </Shell>
        )}
        <MobileReserveBar price={card.price} />
      </RoomSelectionProvider>
    </Dusk>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug = '' } = await params
  const data = await getRoomTypeBySlug(decodeURIComponent(slug))
  if (!data) return {}
  const { card } = data
  const title = `${card.title}${card.project ? ` at ${card.project}` : ''}: ${card.sizeSqft} sft hotel room | The Bay Icon`
  const description =
    card.summary?.slice(0, 160) ||
    `${card.title}: ${card.sizeSqft} sft, ${BED_LABEL[card.bedType]}, ${VIEW_LABEL[card.view]}. Own a whole room or a share at Bay Icon, Cox’s Bazar.`
  const image = card.image?.url ? `${getServerSideURL()}${card.image.url}` : undefined
  return {
    title,
    description,
    alternates: { canonical: `/rooms/${card.slug}` },
    openGraph: mergeOpenGraph({
      title,
      description,
      url: `/rooms/${card.slug}`,
      ...(image ? { images: [{ url: image }] } : {}),
    }),
  }
}
