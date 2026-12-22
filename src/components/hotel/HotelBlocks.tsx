import Link from 'next/link'
import React from 'react'

import { Media } from '@/components/Media'
import { formatTaka } from '@/lib/format'
import { FORM_TITLES } from '@/lib/hotel/constants'
import {
  getFormIdByTitle,
  getHotelSettings,
  getRoomCards,
  getShareSettings,
  getTierCards,
} from '@/lib/hotel/data'
import type {
  Form,
  GeGalleryBlock,
  GeHighlightsBlock,
  GeHotelHeroBlock,
  GeIncomeBlock,
  GeLocationBlock,
  GeMembershipBlock,
  GeRoomTypesBlock,
  GeSqftShareBlock,
} from '@/payload-types'
import { cn } from '@/utilities/ui'

import { Arrow, ButtonRow } from '../pageBlocks/buttons'
import { BG, Eyebrow, HeadingText, Paragraphs, asMedia } from '../pageBlocks/text'
import { IncomeCalculator, RoomBrowser, SqftCalculator } from './HotelClient'
import { HotelHeroNew } from './HotelHeroNew'
import { ACCENT, ACCENT_DARK, SectionHead, TierCardArt, h2 } from './shared'

/* Bay Icon: hotel page blocks (server side: live data + static parts). */

const section = (bg?: string | null) => cn('py-20 md:py-28', BG[bg || 'paper'] || BG.paper)

const MoreLink: React.FC<{ label?: string | null; url?: string | null; dark?: boolean }> = ({
  label,
  url,
  dark,
}) =>
  label && url ? (
    <Link
      className={cn(
        'ge-btn inline-flex h-[50px] items-center gap-2.5 self-start rounded-full border-[1.5px] px-6 font-semibold no-underline',
        dark ? 'border-white/40 text-white' : 'border-ge-ink text-ge-ink',
      )}
      href={url}
    >
      {label} <Arrow />
    </Link>
  ) : null

/* ------------------------------ Hero ------------------------------ */

/** Bay Icon: "Use the new hero design" in the admin decides which hero is shown. */
export const HotelHeroBlock: React.FC<GeHotelHeroBlock> = (block) =>
  block.newDesign ? <HotelHeroNew {...block} /> : <HotelHeroClassic {...block} />

const HotelHeroClassic: React.FC<GeHotelHeroBlock> = async (block) => {
  const image = asMedia(block.image)
  const [rooms, share] = await Promise.all([getRoomCards(), getShareSettings()])
  const total = rooms.reduce((s, r) => s + r.totalRooms, 0)
  const available = rooms.reduce((s, r) => s + r.available, 0)
  const prices = rooms.map((r) => r.price).filter((p): p is number => !!p)
  const showCard = block.card?.show !== false

  return (
    // Bay Icon: full-width photo hero (navy + gold design), thin gold line under it
    <section className="border-b-4 border-ge-brass">
      <div className="relative isolate flex min-h-[640px] flex-col justify-end overflow-hidden bg-ge-navy text-white md:min-h-[760px]">
        {image && (
          <Media
            className="absolute inset-0 -z-10"
            fill
            imgClassName="ge-kb object-cover object-[center_30%]"
            priority
            resource={image}
            size="100vw"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,rgba(22,25,64,.92)_0%,rgba(22,25,64,.7)_38%,rgba(22,25,64,.1)_70%),linear-gradient(0deg,rgba(22,25,64,.65),transparent_45%)]"
        />
        <div className="ge-wrap flex flex-wrap items-end justify-between gap-8 pb-12 pt-24 md:pb-[88px]">
          <div className="ge-rise max-w-[720px]">
            <Eyebrow className="text-ge-gold-light" text={block.eyebrow} />
            <h1 className="ge-disp m-0 text-[48px] leading-[.98] sm:text-[64px] lg:text-[96px]">
              <HeadingText goldClass={ACCENT_DARK} text={block.heading} />
            </h1>
            {block.text && (
              <div className="mt-6 max-w-[560px] text-[17px] leading-[1.65] text-white/80 md:text-[18.5px]">
                <Paragraphs text={block.text} />
              </div>
            )}
            <ButtonRow arrow className="mt-8" dark items={block.buttons} />
          </div>

          {showCard && rooms.length > 0 && (
            <div className="w-full rounded-[26px] border-t-4 border-ge-brass bg-white p-7 text-ge-ink sm:w-[390px] sm:shrink-0 shadow-[0_40px_80px_-30px_rgba(0,0,0,.6)]">
              <p className="m-0 flex items-center gap-2.5 text-[12px] font-extrabold uppercase tracking-[.16em] text-ge-gold-ink">
                <span className="h-2.5 w-2.5 rounded-full bg-ge-ok shadow-[0_0_0_5px_rgba(31,107,74,.15)]" />
                {block.card?.title || 'Now selling'}
              </p>
              <p className="ge-disp m-0 mt-3 text-[32px] leading-tight text-ge-navy-2">
                {total.toLocaleString('en-IN')} rooms · {rooms.length} types
              </p>
              <dl className="m-0 mt-5 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-ge-line pt-5">
                <div>
                  <dt className="text-[12.5px] font-semibold text-ge-muted">Rooms available</dt>
                  <dd className="ge-disp m-0 mt-0.5 text-[24px] tabular-nums">{available.toLocaleString('en-IN')}</dd>
                </div>
                <div>
                  <dt className="text-[12.5px] font-semibold text-ge-muted">Whole room from</dt>
                  <dd className="ge-disp m-0 mt-0.5 text-[24px]">
                    {prices.length ? formatTaka(Math.min(...prices)) : 'On request'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[12.5px] font-semibold text-ge-muted">Or own from</dt>
                  <dd className="ge-disp m-0 mt-0.5 text-[24px]">{share.minSqft} sft</dd>
                </div>
                <div>
                  <dt className="text-[12.5px] font-semibold text-ge-muted">Completion</dt>
                  <dd className="ge-disp m-0 mt-0.5 text-[24px]">{share.handover || '—'}</dd>
                </div>
              </dl>
              {block.card?.linkLabel && block.card?.linkUrl && (
                <Link
                  className="ge-btn mt-6 inline-flex h-[52px] w-full items-center justify-center gap-2.5 rounded-full bg-ge-navy-2 font-semibold text-white no-underline"
                  href={block.card.linkUrl}
                >
                  {block.card.linkLabel} <Arrow />
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------ Room types ------------------------------ */

export const RoomTypesBlock: React.FC<GeRoomTypesBlock> = async (block) => {
  const all = await getRoomCards()
  const rooms = block.limit ? all.slice(0, block.limit) : all
  const layout = (block.layout || 'slider') as 'slider' | 'grid' | 'browse'
  return (
    <section className={cn(section(block.background), 'overflow-hidden')} id="rooms">
      <div className="ge-wrap">
        <SectionHead className="mb-12" eyebrow={block.eyebrow} heading={block.heading} text={block.text}>
          <MoreLink label={block.linkLabel} url={block.linkUrl} />
        </SectionHead>
        <RoomBrowser layout={layout} rooms={rooms} />
      </div>
    </section>
  )
}

/* ------------------------------ Square-feet share ------------------------------ */

export const SqftShareBlock: React.FC<GeSqftShareBlock> = async (block) => {
  const [settings, tiers, rooms, hotel] = await Promise.all([
    getShareSettings(),
    getTierCards(),
    getRoomCards(),
    getHotelSettings(),
  ])
  const chosen = block.form && typeof block.form === 'object' ? (block.form as Form).id : null
  const fromSettings =
    hotel.enquiryForm && typeof hotel.enquiryForm === 'object' ? (hotel.enquiryForm as Form).id : null
  const formId = chosen ?? (await getFormIdByTitle(FORM_TITLES.sqft)) ?? fromSettings
  const dark = block.background === 'navy'

  return (
    <section className={section(block.background)} id="sqft">
      <div className="ge-wrap">
        <SectionHead className="mb-12" dark={dark} eyebrow={block.eyebrow} heading={block.heading} text={block.text} />
        <SqftCalculator
          buttonLabel={block.buttonLabel || 'Request this share'}
          dark={dark}
          formId={formId}
          rooms={rooms.map((r) => ({ title: r.title, sizeSqft: r.sizeSqft }))}
          settings={settings}
          startSqft={block.startSqft || 300}
          tiers={tiers.map((t) => ({
            id: t.id,
            name: t.name,
            minSqft: t.minSqft,
            color: t.color,
            cardImage: t.cardImage,
            personalDiscount: t.personalDiscount,
            freeNights: t.freeNights,
            referralReward: t.referralReward,
          }))}
        />
      </div>
    </section>
  )
}

/* ------------------------------ Membership ------------------------------ */

const pct = (n: number | null) => (n === null || n === undefined ? '—' : `${n}%`)

export const MembershipBlock: React.FC<GeMembershipBlock> = async (block) => {
  const tiers = await getTierCards()
  const dark = (block.background || 'navy') === 'navy'
  const layout = block.layout || 'cards'
  if (!tiers.length) return null

  const rows: { label: string; value: (t: (typeof tiers)[number]) => React.ReactNode }[] = [
    { label: 'You own at least', value: (t) => `${t.minSqft.toLocaleString('en-IN')} sft` },
    { label: 'Personal discount', value: (t) => pct(t.personalDiscount) },
    { label: 'At group hotels & resorts', value: (t) => t.groupDiscount || '—' },
    {
      label: 'Free nights per year',
      value: (t) => (t.freeNights ? `${t.freeNights}${t.freeNightsNote ? ` ${t.freeNightsNote}` : ''}` : '—'),
    },
    { label: 'Discount for people you refer', value: (t) => pct(t.referralDiscount) },
    { label: 'Your referral reward', value: (t) => pct(t.referralReward) },
  ]

  return (
    <section className={cn(section(block.background || 'navy'), 'overflow-hidden')} id="membership">
      <div className="ge-wrap">
        <SectionHead className="mb-14" dark={dark} eyebrow={block.eyebrow} heading={block.heading} text={block.text}>
          <MoreLink dark={dark} label={block.linkLabel} url={block.linkUrl} />
        </SectionHead>

        {(layout === 'cards' || layout === 'both') && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {tiers.map((t) => (
              <article
                className={cn(
                  'flex flex-col gap-5 rounded-[30px] p-6',
                  dark ? 'bg-white/[.06] ring-1 ring-white/10' : 'border border-ge-line bg-white',
                )}
                key={t.id}
              >
                <TierCardArt color={t.color} image={t.cardImage} name={t.name} />
                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="ge-disp m-0 text-[30px]">{t.name}</h3>
                    <span
                      className={cn(
                        'rounded-full px-3 py-1 text-[12.5px] font-bold',
                        dark ? 'bg-ge-gold text-ge-ink' : 'bg-ge-gold-soft text-ge-gold-ink',
                      )}
                    >
                      {t.minSqft.toLocaleString('en-IN')} sft
                    </span>
                  </div>
                  {t.tagline && (
                    <p className={cn('m-0 mt-1 text-[15px]', dark ? 'text-white/70' : 'text-ge-muted')}>
                      {t.tagline}
                    </p>
                  )}
                </div>
                <dl
                  className={cn(
                    'm-0 grid grid-cols-3 gap-2 border-y py-4 text-center',
                    dark ? 'border-white/10' : 'border-ge-line',
                  )}
                >
                  {[
                    ['Discount', pct(t.personalDiscount)],
                    ['Free nights', t.freeNights ? `${t.freeNights}/yr` : '—'],
                    ['Referral', pct(t.referralReward)],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dd className="ge-disp m-0 text-[24px]">{value}</dd>
                      <dt className={cn('text-[12px] font-semibold', dark ? 'text-white/60' : 'text-ge-muted')}>
                        {label}
                      </dt>
                    </div>
                  ))}
                </dl>
                {t.summary && (
                  <details className="group">
                    <summary
                      className={cn(
                        'cursor-pointer list-none text-[14.5px] font-bold underline underline-offset-4',
                        dark ? 'text-ge-gold' : 'text-ge-gold-ink',
                      )}
                    >
                      <span className="group-open:hidden">What members enjoy +</span>
                      <span className="hidden group-open:inline">Hide −</span>
                    </summary>
                    <p className={cn('m-0 mt-3 text-[14.5px] leading-[1.6]', dark ? 'text-white/75' : 'text-ge-muted')}>
                      {t.summary}
                    </p>
                  </details>
                )}
              </article>
            ))}
          </div>
        )}

        {(layout === 'table' || layout === 'both') && (
          <div
            className={cn(
              'ge-noscroll overflow-x-auto rounded-[28px]',
              layout === 'both' && 'mt-12',
              dark ? 'bg-white/[.06] ring-1 ring-white/10' : 'border border-ge-line bg-white',
            )}
          >
            <table className="w-full min-w-[860px] border-collapse text-left text-[15px]">
              <thead>
                <tr>
                  <th className="sticky left-0 z-10 bg-inherit p-5 text-[12px] font-bold uppercase tracking-[.12em] opacity-70">
                    Level
                  </th>
                  {tiers.map((t) => (
                    <th className="p-5" key={t.id} scope="col">
                      <span className="ge-disp block text-[24px] font-normal">{t.name}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr className={cn('border-t', dark ? 'border-white/10' : 'border-ge-line')} key={row.label}>
                    <th
                      className={cn(
                        'sticky left-0 z-10 p-5 text-[14px] font-semibold',
                        dark ? 'bg-ge-ink text-white/75' : 'bg-white text-ge-muted',
                      )}
                      scope="row"
                    >
                      {row.label}
                    </th>
                    {tiers.map((t) => (
                      <td className="p-5 font-semibold" key={t.id}>
                        {row.value(t)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}

/* ------------------------------ Income example ------------------------------ */

export const IncomeBlock: React.FC<GeIncomeBlock> = async (block) => {
  const [rooms, settings] = await Promise.all([getRoomCards(), getShareSettings()])
  if (!rooms.length) return null
  return (
    <section className={section(block.background)} id="income">
      <div className="ge-wrap">
        <SectionHead className="mb-12" eyebrow={block.eyebrow} heading={block.heading} text={block.text} />
        <IncomeCalculator
          disclaimer={settings.disclaimer}
          ownerSharePercent={settings.ownerSharePercent}
          rooms={rooms.map((r) => ({
            id: r.id,
            title: r.title,
            sizeSqft: r.sizeSqft,
            price: r.price,
            nightlyRate: r.nightlyRate,
            shareSplits: r.shareSplits,
          }))}
        />
      </div>
    </section>
  )
}

/* ------------------------------ Gallery ------------------------------ */

export const GalleryBlock: React.FC<GeGalleryBlock> = ({ eyebrow, heading, images, background }) => {
  const list = (images || []).map((i) => ({ ...i, media: asMedia(i.image) })).filter((i) => i.media)
  if (!list.length) return null
  return (
    <section className={section(background)}>
      <div className="ge-wrap">
        <SectionHead className="mb-12" eyebrow={eyebrow} heading={heading} />
        <div className="grid auto-rows-[220px] grid-cols-2 gap-4 md:auto-rows-[260px] md:grid-cols-4">
          {list.map((item, i) => (
            <figure
              className={cn(
                'ge-zoom relative m-0 overflow-hidden rounded-[26px] bg-ge-sea',
                i === 0 && 'col-span-2 row-span-2',
                i === 3 && list.length === 4 && 'md:col-span-2', // Bay Icon: 4 photos → last one wide; 5 photos fill two rows
              )}
              key={item.id || i}
            >
              <Media
                fill
                imgClassName="object-cover"
                resource={item.media}
                size={i === 0 ? '(max-width: 860px) 100vw, 50vw' : '(max-width: 860px) 50vw, 25vw'}
              />
              {item.caption && (
                <figcaption className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3.5 py-1.5 text-[13px] font-semibold text-ge-ink backdrop-blur">
                  {item.caption}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------ Highlights (facts) ------------------------------ */

export const HighlightsBlock: React.FC<GeHighlightsBlock> = async (block) => {
  const settings = await getHotelSettings()
  const facts = settings.facts || []
  const image = asMedia(block.image)
  return (
    <section className={section(block.background)}>
      <div className="ge-wrap grid items-start gap-12 lg:grid-cols-[1fr_1fr]">
        <div>
          <Eyebrow text={block.eyebrow} />
          {block.heading && (
            <h2 className={h2}>
              <HeadingText goldClass={ACCENT} text={block.heading} />
            </h2>
          )}
          {block.text && (
            <div className="mt-6 max-w-[560px] text-[17px] leading-[1.65] text-ge-muted">
              <Paragraphs text={block.text} />
            </div>
          )}
          {facts.length > 0 && (
            <dl className="m-0 mt-10 divide-y divide-ge-line border-y border-ge-line">
              {facts.map((f, i) => (
                <div className="grid gap-1 py-4 sm:grid-cols-[200px_1fr] sm:gap-6" key={f.id || i}>
                  <dt className="text-[13px] font-bold uppercase tracking-[.1em] text-ge-muted">{f.label}</dt>
                  <dd className="m-0 text-[16.5px] font-semibold">{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        {image && (
          <div className="relative lg:sticky lg:top-8">
            <div className="ge-zoom relative aspect-[4/5] overflow-hidden rounded-[36px] bg-ge-sea">
              <Media fill imgClassName="object-cover" resource={image} size="(max-width: 1024px) 100vw, 50vw" />
            </div>
            {(settings.floors || settings.handover) && (
              <div className="absolute -bottom-6 left-6 flex gap-6 rounded-[24px] bg-ge-ink px-6 py-5 text-white shadow-xl">
                {settings.floors && (
                  <div>
                    <p className="ge-disp m-0 text-[30px] leading-none">{settings.floors}</p>
                    <p className="m-0 mt-1 text-[12.5px] text-white/65">Floors</p>
                  </div>
                )}
                {settings.handover && (
                  <div>
                    <p className="ge-disp m-0 text-[30px] leading-none">{settings.handover}</p>
                    <p className="m-0 mt-1 text-[12.5px] text-white/65">Expected completion</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

/* ------------------------------ Location ------------------------------ */

export const LocationBlock: React.FC<GeLocationBlock> = async (block) => {
  const settings = await getHotelSettings()
  const image = asMedia(block.image)
  const places = block.places || []
  return (
    <section className={section(block.background)} id="location">
      <div className="ge-wrap grid items-stretch gap-10 lg:grid-cols-[1fr_1.15fr]">
        <div className="flex flex-col">
          <Eyebrow text={block.eyebrow} />
          {block.heading && (
            <h2 className={h2}>
              <HeadingText goldClass={ACCENT} text={block.heading} />
            </h2>
          )}
          {block.text && (
            <div className="mt-6 text-[17px] leading-[1.65] text-ge-muted">
              <Paragraphs text={block.text} />
            </div>
          )}
          {places.length > 0 && (
            <ul className="m-0 mt-8 list-none divide-y divide-ge-line border-y border-ge-line p-0">
              {places.map((p, i) => (
                <li className="flex items-center justify-between gap-4 py-3.5" key={p.id || i}>
                  <span className="font-semibold">{p.name}</span>
                  {p.distance && <span className="text-[14.5px] text-ge-muted">{p.distance}</span>}
                </li>
              ))}
            </ul>
          )}
          {settings.address && (
            <p className="m-0 mt-8 whitespace-pre-line rounded-[22px] bg-ge-paper-2 p-5 text-[15px] font-semibold leading-[1.6]">
              {settings.address}
            </p>
          )}
        </div>
        <div className="relative min-h-[420px] overflow-hidden rounded-[36px] bg-ge-sea">
          {settings.mapEmbedUrl ? (
            <iframe
              allowFullScreen
              className="absolute inset-0 h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              src={settings.mapEmbedUrl}
              title="Map of Bay Icon"
            />
          ) : image ? (
            <Media fill imgClassName="object-cover" resource={image} size="(max-width: 1024px) 100vw, 55vw" />
          ) : null}
        </div>
      </div>
    </section>
  )
}
