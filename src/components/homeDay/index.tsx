import Link from 'next/link'
import React from 'react'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { BayIconLogo } from '@/components/BayIconLogo'
import { Media } from '@/components/Media'
import {
  getHotelSettings,
  getRoomCards,
  getShareSettings,
  getTierCards,
} from '@/lib/hotel/data'
import type { Page } from '@/payload-types'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { linkHref, telHref } from '@/utilities/linkHref'

import { BED_LABEL, VIEW_LABEL } from '../hotel/shared'
import { type ButtonItem, linkProps } from '../pageBlocks/buttons'
import { HeadingText, Paragraphs, asMedia } from '../pageBlocks/text'
import { ClubCards, Lantern, NightsYear, OwnBar, RoomViews, ShareRoom } from './DayClient'
import { DayHeader } from './DayHeader'
import { SeaScene } from './SeaScene'

/*
 * Bay Icon: home design "One day at the hotel" (Pages → sidebar "Home page design").
 * The page is one day: sunrise at the top, night at the end. Behind it is a living 3D world of the
 * hotel and the beach (./world.js); every section has its own hour and its own place in it. It uses
 * the same sections and live numbers as the classic home page. Styles: home-day.css.
 */

type LayoutBlock = Page['layout'][number]
type Block<T extends LayoutBlock['blockType']> = Extract<LayoutBlock, { blockType: T }>
const HL = 'bd-hl'

/** hour = time of day, shot = where the camera stands (SHOTS in world.js), line = said on arrival */
const DAY: Partial<Record<LayoutBlock['blockType'], { hour: number; shot: number; line?: string }>> = {
  geHotelHero: { hour: 6.2, shot: 0 },
  geRoomTypes: { hour: 9, shot: 1, line: 'The curtains open. Tea is on the balcony.' },
  geSqftShare: { hour: 12, shot: 2, line: 'Every umbrella on the beach is up.' },
  geIncome: { hour: 16, shot: 3, line: 'The wind turns. Time for kites.' },
  geMembership: { hour: 17.7, shot: 4, line: 'Everybody stops to look.' },
  geGallery: { hour: 19, shot: 5, line: 'Window by window, the hotel wakes up again.' },
  geHighlights: { hour: 20, shot: 6, line: 'Dinner upstairs, palms downstairs.' },
  geLocation: { hour: 20.8, shot: 7, line: 'From up here you see the whole coast.' },
  geCtaBand: { hour: 22, shot: 8, line: 'One light for every wish.' },
}
const timeOf = (hour: number) => {
  const h = Math.floor(hour)
  return [`${h % 12 || 12}:${String(Math.round((hour - h) * 60)).padStart(2, '0')}`, h < 12 ? 'am' : 'pm']
}

const Head: React.FC<{ heading?: string | null; text?: string | null }> = ({ heading, text }) => (
  <div className="bd-head rv">
    {heading && (
      <h2>
        <HeadingText goldClass={HL} text={heading} />
      </h2>
    )}
    {text && (
      <div>
        <Paragraphs text={text} />
      </div>
    )}
  </div>
)

const More: React.FC<{ label?: string | null; url?: string | null }> = ({ label, url }) =>
  label && url ? (
    <Link className="bd-link" href={url}>
      {label}
    </Link>
  ) : null

const Go: React.FC<{ item: ButtonItem }> = ({ item }) =>
  item.label && item.url ? (
    <Link
      className={item.style === 'white' || item.style === 'outline' ? 'bd-link' : 'bd-btn'}
      href={item.url}
      {...linkProps(item.url)}
    >
      {item.label}
    </Link>
  ) : null

const Morning: React.FC<{ block: Block<'geHotelHero'> }> = async ({ block }) => {
  const [share, tiers] = await Promise.all([getShareSettings(), getTierCards()])
  const picks = [...new Set([share.minSqft, ...share.quickPicks, share.maxSqft])].sort((a, b) => a - b)
  return (
    <>
      <div className="bd-hero-t">
        <h1>
          <HeadingText goldClass={HL} text={block.heading} />
        </h1>
        <Paragraphs text={block.text} />
      </div>
      <OwnBar
        linkLabel={block.card?.linkLabel}
        linkUrl={block.card?.linkUrl}
        picks={picks}
        pricePerSqft={share.pricePerSqft}
        returnMax={share.returnMax}
        returnMin={share.returnMin}
        tiers={tiers.map((t) => ({ minSqft: t.minSqft, name: t.name, freeNights: t.freeNights }))}
      />
    </>
  )
}

const Rooms: React.FC<{ block: Block<'geRoomTypes'> }> = async ({ block }) => {
  const all = await getRoomCards()
  const rooms = (block.limit ? all.slice(0, block.limit) : all).map((r) => ({
    slug: r.slug,
    title: r.title,
    sizeSqft: r.sizeSqft,
    look: r.view,
    view: VIEW_LABEL[r.view],
    bed: BED_LABEL[r.bedType],
    price: r.price,
    available: r.available,
    image: r.image,
  }))
  return (
    <div className="bd-wrap">
      <RoomViews head={<Head heading={block.heading} text={block.text} />} rooms={rooms}>
        <More label={block.linkLabel} url={block.linkUrl} />
      </RoomViews>
    </div>
  )
}

const Share: React.FC<{ block: Block<'geSqftShare'> }> = async ({ block }) => {
  const [rooms, share] = await Promise.all([getRoomCards(), getShareSettings()])
  return (
    <div className="bd-wrap">
      <ShareRoom
        head={<Head heading={block.heading} text={block.text} />}
        buttonLabel={block.buttonLabel || 'Send me the details'}
        buttonUrl="/own-by-sqft"
        down={share.downPaymentPercent}
        minSqft={share.minSqft}
        months={share.installmentMonths}
        note={share.disclaimer}
        rooms={rooms.map((r) => ({
          title: r.title,
          sizeSqft: r.sizeSqft,
          price: r.price,
          splits: r.shareSplits,
        }))}
      />
    </div>
  )
}

const Year: React.FC<{ block: Block<'geIncome'> }> = async ({ block }) => {
  const [rooms, share] = await Promise.all([getRoomCards(), getShareSettings()])
  return (
    <div className="bd-wrap">
      <Head heading={block.heading} text={block.text} />
      <NightsYear
        note={share.disclaimer}
        ownerShare={share.ownerSharePercent}
        rooms={rooms.map((r) => ({
          title: r.title,
          sizeSqft: r.sizeSqft,
          price: r.price,
          rate: r.nightlyRate,
          splits: r.shareSplits.length ? r.shareSplits : [100],
        }))}
      />
    </div>
  )
}

const Club: React.FC<{ block: Block<'geMembership'> }> = async ({ block }) => {
  const tiers = await getTierCards()
  return (
    <div className="bd-wrap">
      <Head heading={block.heading} text={block.text} />
      <ClubCards
        tiers={tiers.map((t) => ({
          id: t.id,
          name: t.name,
          minSqft: t.minSqft,
          color: t.color,
          tagline: t.tagline,
          cardImage: t.cardImage,
          personalDiscount: t.personalDiscount,
          freeNights: t.freeNights,
          referralReward: t.referralReward,
          summary: t.summary,
        }))}
      >
        <More label={block.linkLabel} url={block.linkUrl} />
      </ClubCards>
    </div>
  )
}

const Evening: React.FC<{ block: Block<'geGallery'> }> = ({ block }) => (
  <>
    <div className="bd-wrap">
      <Head heading={block.heading} />
    </div>
    <ul className="bd-strip" tabIndex={0}>
      {(block.images || []).map((x, i) => {
        const image = asMedia(x.image)
        return image ? (
          <li className="rv" key={x.id || i}>
            <Media imgClassName="bd-strip-img" resource={image} size="(max-width: 700px) 84vw, 760px" />
            {x.caption && <p>{x.caption}</p>}
          </li>
        ) : null
      })}
    </ul>
  </>
)

const Hotel: React.FC<{ block: Block<'geHighlights'> }> = async ({ block }) => {
  const settings = await getHotelSettings()
  const image = asMedia(block.image)
  return (
    <div className="bd-wrap bd-hotel">
      <div className="bd-card rv">
        {image && (
          <div className="bd-hotel-p">
            <Media fill imgClassName="bd-cover" resource={image} size="(max-width: 900px) 100vw, 620px" />
          </div>
        )}
        <Head heading={block.heading} text={block.text} />
        <dl className="bd-facts">
          {(settings.facts || []).map((f, i) => (
            <div key={f.id || i}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}

const Place: React.FC<{ block: Block<'geLocation'> }> = ({ block }) => {
  const places = block.places || []
  return (
    <div className="bd-wrap bd-place">
      <Head heading={block.heading} text={block.text} />
      <ol className="bd-road rv" style={{ '--n': places.length } as React.CSSProperties}>
        {places.map((p, i) => (
          <li key={p.id || i}>
            <b>{p.distance}</b>
            <span>{p.name}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

export const HomeDay: React.FC<{ blocks: LayoutBlock[] }> = async ({ blocks }) => {
  const [header, footer] = await Promise.all([
    getCachedGlobal('header', 1)(),
    getCachedGlobal('footer', 1)(),
  ])
  const links = (header?.navItems || []).flatMap(({ link }) => {
    const url = linkHref(link)
    return url && link.label ? [{ label: link.label, url }] : []
  })
  const phone = header?.contact?.phone

  return (
    <div className="bd">
      <SeaScene />
      <DayHeader cta={header?.cta} links={links} phone={phone} />
      {blocks.map((block, i) => {
        const key = block.id || i
        const at = DAY[block.blockType]
        const inside = (() => {
          switch (block.blockType) {
            case 'geHotelHero':
              return <Morning block={block} />
            case 'geRoomTypes':
              return <Rooms block={block} />
            case 'geSqftShare':
              return <Share block={block} />
            case 'geIncome':
              return <Year block={block} />
            case 'geMembership':
              return <Club block={block} />
            case 'geGallery':
              return <Evening block={block} />
            case 'geHighlights':
              return <Hotel block={block} />
            case 'geLocation':
              return <Place block={block} />
            case 'geCtaBand':
              return (
                <div className="bd-wrap bd-night-t">
                  <h2>
                    <HeadingText goldClass={HL} text={block.heading} />
                  </h2>
                  <Paragraphs text={block.text} />
                  <div className="bd-row">
                    {(block.links || []).map((l, j) => (
                      <Go item={l} key={l.id || j} />
                    ))}
                  </div>
                  <Lantern />
                </div>
              )
            default:
              return null
          }
        })()
        // Any other section keeps its normal look
        if (!inside || !at)
          return (
            <div className="bd-plain" key={key}>
              <RenderBlocks blocks={[block]} />
            </div>
          )
        const [time, half] = timeOf(at.hour)
        return (
          <section
            className={`bd-s bd-${block.blockType} ${at.hour >= 17 ? 'dark' : 'light'}`}
            data-hour={at.hour}
            data-shot={at.shot}
            key={key}
          >
            {at.line && (
              <div className="bd-hour">
                <p>
                  <b>
                    {time} <small>{half}</small>
                  </b>
                  {at.line}
                </p>
              </div>
            )}
            {inside}
          </section>
        )
      })}

      <footer className="bd-ft">
        <div className="bd-wrap bd-ft-in">
          <div>
            <BayIconLogo height={64} variant="light" />
            {footer?.about && <p>{footer.about}</p>}
          </div>
          {(footer?.columns || []).map((c, i) => (
            <nav aria-label={c.title} key={c.id || i}>
              <p>{c.title}</p>
              <ul>
                {(c.links || []).map(({ link }, j) => {
                  const url = linkHref(link)
                  return url ? (
                    <li key={j}>
                      <Link href={url}>{link.label}</Link>
                    </li>
                  ) : null
                })}
              </ul>
            </nav>
          ))}
          {footer?.headOffice && (
            <address>
              <p>{footer.headOffice.title}</p>
              {footer.headOffice.address && <span>{footer.headOffice.address}</span>}
              {footer.headOffice.phone && (
                <a href={telHref(footer.headOffice.phone)}>{footer.headOffice.phone}</a>
              )}
              {footer.headOffice.email && (
                <a href={`mailto:${footer.headOffice.email}`}>{footer.headOffice.email}</a>
              )}
              {footer.headOffice.hours && <span>{footer.headOffice.hours}</span>}
            </address>
          )}
        </div>
        <div className="bd-wrap bd-ft-bar">
          <p>{footer?.copyright}</p>
          <ul>
            {(footer?.navItems || []).map(({ link }, i) => {
              const url = linkHref(link)
              return url ? (
                <li key={i}>
                  <Link href={url}>{link.label}</Link>
                </li>
              ) : null
            })}
          </ul>
        </div>
      </footer>
    </div>
  )
}
