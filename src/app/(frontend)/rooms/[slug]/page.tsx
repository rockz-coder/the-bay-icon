import type { Metadata } from 'next'

import configPromise from '@payload-config'
import Link from 'next/link'
import { draftMode } from 'next/headers'
import { getPayload } from 'payload'
import React from 'react'

import { LivePreviewListener } from '@/components/LivePreviewListener'
import { Media } from '@/components/Media'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import { IncomeCalculator } from '@/components/hotel/HotelClient'
import { tierFor } from '@/lib/hotel/tiers'
import {
  MobileReserveBar,
  ReserveCard,
  RoomSelectionProvider,
  type Unit,
  UnitGrid,
} from '@/components/hotel/RoomClient'
import {
  ACCENT,
  BED_LABEL,
  RoomCardView,
  SHARE_LABEL,
  TierCardArt,
  VIEW_LABEL,
  availabilityText,
  h2,
} from '@/components/hotel/shared'
import { Paragraphs } from '@/components/pageBlocks/text'
import { formatTaka } from '@/lib/format'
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
 * Photos → facts → overview → pick your room (floor list) + reserve card → income example →
 * membership you get → amenities → other room types.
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

const Section: React.FC<{ id: string; title: string; children: React.ReactNode; note?: string }> = ({
  id,
  title,
  note,
  children,
}) => (
  <section className="scroll-mt-28 border-t border-ge-line pt-12" id={id}>
    <h2 className="ge-disp m-0 text-[34px] leading-tight md:text-[42px]">{title}</h2>
    {note && <p className="m-0 mt-2 max-w-[560px] text-[15.5px] text-ge-muted">{note}</p>}
    <div className="mt-8">{children}</div>
  </section>
)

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

  const gallery = (doc.gallery || [])
    .map((g) => ({ media: g.image && typeof g.image === 'object' ? (g.image as MediaType) : null, caption: g.caption }))
    .filter((g) => g.media)
  // Main photo first, then the gallery — each picture only once
  const photos = [card.image, ...gallery.map((g) => g.media)]
    .filter(Boolean)
    .filter((m, i, list) => list.findIndex((x) => x?.id === m?.id) === i) as MediaType[]
  const units: Unit[] = (doc.units || []).map((u, i) => ({
    id: u.id || String(i),
    code: u.code,
    floor: u.floor,
    status: u.status as UnitStatus,
  }))
  const others = allRooms.filter((r) => r.id !== card.id).slice(0, 3)
  const highlights = (doc.highlights || []).map((h) => h.text).filter(Boolean)
  const amenities = (settings.amenities || []).map((a) => a.text)
  const comforts = (settings.comforts || []).map((a) => a.text)

  // Membership that comes with this room (whole room and the smallest share)
  const memberRows = card.shareSplits.map((s) => {
    const sqft = Math.round((card.sizeSqft * s) / 100)
    return { split: s, sqft, tier: tierFor(tiers, sqft).current }
  })
  const bestTier = memberRows[0]?.tier

  return (
    <article className="bg-ge-paper pb-24 font-body text-ge-ink lg:pb-0">
      <PayloadRedirects disableNotFound url={url} />
      {draft && <LivePreviewListener />}

      <RoomSelectionProvider splits={card.shareSplits}>
        {/* ---------- Title ---------- */}
        <div className="ge-wrap pt-8 md:pt-12">
          <nav aria-label="Breadcrumb" className="text-[13.5px] text-ge-muted">
            <Link className="text-ge-muted no-underline hover:underline" href="/">
              Home
            </Link>{' '}
            /{' '}
            <Link className="text-ge-muted no-underline hover:underline" href="/rooms">
              Rooms
            </Link>{' '}
            / <span className="font-semibold text-ge-ink">{card.title}</span>
          </nav>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-[760px]">
              <h1 className="ge-disp m-0 text-[52px] leading-[.95] md:text-[80px]">{card.title}</h1>
              {card.tagline && <p className="m-0 mt-4 text-[18px] text-ge-muted">{card.tagline}</p>}
            </div>
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0 text-[14px] font-semibold">
              {[
                `${card.sizeSqft} sft`,
                BED_LABEL[card.bedType],
                VIEW_LABEL[card.view],
                availabilityText(card),
              ].map((t) => (
                <li className="rounded-full border border-ge-line bg-white px-4 py-2" key={t}>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ---------- Photos ---------- */}
        <div className="ge-wrap mt-8">
          <div className="grid h-[360px] grid-cols-4 grid-rows-2 gap-3 md:h-[560px]">
            {photos.slice(0, 3).map((m, i) => (
              <div
                className={
                  i === 0
                    ? 'ge-zoom relative col-span-4 row-span-2 overflow-hidden rounded-[32px] bg-ge-sea md:col-span-3'
                    : 'ge-zoom relative hidden overflow-hidden rounded-[24px] bg-ge-sea md:block'
                }
                key={m.id || i}
              >
                <Media
                  fill
                  imgClassName="object-cover"
                  priority={i === 0}
                  resource={m}
                  size={i === 0 ? '(max-width: 860px) 100vw, 75vw' : '25vw'}
                />
              </div>
            ))}
          </div>
        </div>

        {/* ---------- Content + reserve card ---------- */}
        <div className="ge-wrap mt-14 grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="order-2 flex flex-col gap-14 lg:order-1">
            <section id="overview">
              <h2 className={h2}>
                Your room at <em className={ACCENT}>Bay Icon.</em>
              </h2>
              {card.summary && (
                <div className="mt-6 max-w-[680px] text-[17.5px] leading-[1.7] text-ge-muted">
                  <Paragraphs text={card.summary} />
                </div>
              )}
              <dl className="m-0 mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[
                  ['Size', `${card.sizeSqft} sft`],
                  ['Rooms of this type', String(card.totalRooms)],
                  ['Still available', String(card.available)],
                  ['Whole room', card.price ? formatTaka(card.price) : 'On request'],
                ].map(([label, value]) => (
                  <div className="rounded-[22px] bg-white p-5 ring-1 ring-ge-line" key={label}>
                    <dt className="text-[12.5px] font-semibold text-ge-muted">{label}</dt>
                    <dd className="ge-disp m-0 mt-1 text-[24px] leading-tight">{value}</dd>
                  </div>
                ))}
              </dl>
              {highlights.length > 0 && (
                <ul className="m-0 mt-8 grid list-none gap-3 p-0 sm:grid-cols-2">
                  {highlights.map((h) => (
                    <li className="flex items-start gap-3 text-[15.5px]" key={h}>
                      <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-ge-gold" />
                      {h}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {units.length > 0 && (
              <Section
                id="pick"
                note="Every room of this type, floor by floor. Tap a free room to put it on your reservation."
                title="Pick your room"
              >
                <UnitGrid units={units} />
              </Section>
            )}

            <Section
              id="income"
              note="Change how often the room is booked and the nightly rate."
              title="What this room can earn"
            >
              <IncomeCalculator
                disclaimer={share.disclaimer}
                fixedRoomId={card.id}
                ownerSharePercent={share.ownerSharePercent}
                rooms={[
                  {
                    id: card.id,
                    title: card.title,
                    sizeSqft: card.sizeSqft,
                    price: card.price,
                    nightlyRate: card.nightlyRate,
                    shareSplits: card.shareSplits,
                  },
                ]}
              />
            </Section>

            {bestTier && (
              <Section
                id="membership"
                note="Owners become Club Members. Your level follows the square feet you own."
                title="Membership that comes with it"
              >
                <div className="grid items-center gap-8 rounded-[30px] bg-ge-ink p-6 text-white md:grid-cols-[300px_1fr] md:p-9">
                  <TierCardArt color={bestTier.color} image={bestTier.cardImage} name={bestTier.name} />
                  <div>
                    <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                      {memberRows.map((r) => (
                        <li className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-2.5" key={r.split}>
                          <span className="text-white/75">
                            {SHARE_LABEL[r.split] || `${r.split}%`} · {r.sqft} sft
                          </span>
                          <strong className="ge-disp text-[22px] font-normal">
                            {r.tier ? `${r.tier.name} member` : 'Below membership'}
                          </strong>
                        </li>
                      ))}
                    </ul>
                    {bestTier.summary && (
                      <p className="m-0 mt-5 text-[14.5px] leading-[1.6] text-white/70">{bestTier.summary}</p>
                    )}
                    <Link className="mt-5 inline-block font-bold text-ge-gold underline underline-offset-4" href="/membership">
                      Compare all levels →
                    </Link>
                  </div>
                </div>
              </Section>
            )}

            {(amenities.length > 0 || comforts.length > 0) && (
              <Section id="amenities" title="In every room">
                <div className="grid gap-8 sm:grid-cols-2">
                  {[
                    ['Services & amenities', amenities],
                    ['Bed & bath comforts', comforts],
                  ].map(([title, list]) =>
                    (list as string[]).length ? (
                      <div key={title as string}>
                        <h3 className="m-0 mb-4 text-[13px] font-bold uppercase tracking-[.12em] text-ge-muted">
                          {title as string}
                        </h3>
                        <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                          {(list as string[]).map((a) => (
                            <li className="flex items-start gap-3 text-[15.5px]" key={a}>
                              <svg aria-hidden="true" className="mt-1 shrink-0 text-ge-ok" fill="none" height="16" stroke="currentColor" strokeWidth="2.4" viewBox="0 0 24 24" width="16">
                                <path d="m5 12 5 5L20 7" />
                              </svg>
                              {a}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null,
                  )}
                </div>
                {(settings.bedSizes || []).length > 0 && (
                  <p className="m-0 mt-8 text-[14.5px] text-ge-muted">
                    Bed sizes:{' '}
                    {(settings.bedSizes || []).map((b) => `${b.label} ${b.size}`).join(' · ')}
                  </p>
                )}
              </Section>
            )}
          </div>

          <aside className="order-1 lg:sticky lg:top-6 lg:order-2">
            <ReserveCard
              available={card.available}
              formId={reserveForm}
              holdHours={settings.reserveHours || 48}
              phone={header?.contact?.phone}
              price={card.price}
              roomTitle={card.title}
              sizeSqft={card.sizeSqft}
              splits={card.shareSplits}
            />
          </aside>
        </div>

        {/* ---------- Other rooms ---------- */}
        {others.length > 0 && (
          <section className="mt-24 bg-ge-paper-2 py-20">
            <div className="ge-wrap">
              <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
                <h2 className={h2}>
                  Other <em className={ACCENT}>room types</em>
                </h2>
                <Link className="font-bold text-ge-ink underline underline-offset-4" href="/rooms">
                  All {allRooms.length} room types →
                </Link>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {others.map((r) => (
                  <RoomCardView key={r.id} room={r} />
                ))}
              </div>
            </div>
          </section>
        )}

        <MobileReserveBar price={card.price} />
      </RoomSelectionProvider>
    </article>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug = '' } = await params
  const data = await getRoomTypeBySlug(decodeURIComponent(slug))
  if (!data) return {}
  const { card } = data
  const title = `${card.title} — ${card.sizeSqft} sft room | The Bay Icon`
  const description =
    card.summary?.slice(0, 160) ||
    `${card.title}: ${card.sizeSqft} sft, ${BED_LABEL[card.bedType]}, ${VIEW_LABEL[card.view]}. Own a whole room or a share at Bay Icon, Cox’s Bazar.`
  const image = card.image?.url ? `${getServerSideURL()}${card.image.url}` : undefined
  return {
    title,
    description,
    openGraph: mergeOpenGraph({
      title,
      description,
      url: `/rooms/${card.slug}`,
      ...(image ? { images: [{ url: image }] } : {}),
    }),
  }
}
