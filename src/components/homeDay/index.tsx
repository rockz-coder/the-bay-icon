import React from 'react'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { Media } from '@/components/Media'
import { getHotelSettings, getRoomCards, getShareSettings, getTierCards } from '@/lib/hotel/data'
import type { Page } from '@/payload-types'

import { BED_LABEL, VIEW_LABEL } from '../hotel/shared'
import { HeadingText, Paragraphs, asMedia } from '../pageBlocks/text'
import { ClubCards, Lantern, NightsYear, OwnBar, RoomViews, ShareRoom } from './DayClient'
import { Faq } from './JsonLd'
import { Go, HL, Head, More, Shot } from './parts'
import {
  type Block,
  ContactForm,
  EventsList,
  ImageText,
  KeyBoard,
  Levels,
  Lines,
  LongText,
  News,
  Numbers,
  PageHero,
  Privileges,
  Projects,
  Questions,
  Statements,
  Steps,
  Team,
  Tunnel,
  VisitForm,
} from './Sections'

/*
 * Bay Icon: the design "One day at the hotel" (Pages → sidebar "Page design").
 * A page is one day: morning at the top, night at the end. Behind it is a living 3D world of the
 * coast (src/components/world); every section has its own hour and its own place in it. It uses the
 * same page blocks and live numbers as the classic design. Styles: home-day.css.
 */

type LayoutBlock = Page['layout'][number]

const Morning: React.FC<{ block: Block<'geHotelHero'> }> = async ({ block }) => {
  const [share, tiers] = await Promise.all([getShareSettings(), getTierCards()])
  const picks = [...new Set([share.minSqft, ...share.quickPicks, share.maxSqft])].sort(
    (a, b) => a - b,
  )
  return (
    <div className="bd-hold">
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
    </div>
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
    project: r.project,
  }))
  return (
    <div className="bd-wrap">
      <RoomViews head={<Head heading={block.heading} text={block.text} />} rooms={rooms}>
        <More label={block.linkLabel} url={block.linkUrl} />
      </RoomViews>
    </div>
  )
}

/** Both hotels have e.g. an "Ocean Lite": the hotel is part of the name */
const roomName = (r: { title: string; project: string | null }) =>
  r.project ? `${r.project}: ${r.title}` : r.title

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
          title: roomName(r),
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
          title: roomName(r),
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
            <Media
              imgClassName="bd-strip-img"
              resource={image}
              size="(max-width: 700px) 84vw, 760px"
            />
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
            <Media
              fill
              imgClassName="bd-cover"
              resource={image}
              size="(max-width: 900px) 100vw, 620px"
            />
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

/** hour = time of day, shot = where the camera stands (SHOTS in src/components/world/world.js) */
const DAY: Partial<Record<LayoutBlock['blockType'], { hour: number; shot: string }>> = {
  geHotelHero: { hour: 6.2, shot: 'sunrise' },
  geRoomTypes: { hour: 9, shot: 'balcony' },
  geSqftShare: { hour: 12, shot: 'sand' },
  geIncome: { hour: 16, shot: 'kites' },
  geMembership: { hour: 17.7, shot: 'sunset' },
  geGallery: { hour: 19, shot: 'blue' },
  geHighlights: { hour: 20, shot: 'close' },
  geLocation: { hour: 20.8, shot: 'coast' },
  geCtaBand: { hour: 22, shot: 'lanterns' },
}

/** The night at the end of a page: words, buttons and a lantern to send up. */
export const Night: React.FC<{ block: Block<'geCtaBand'> }> = ({ block }) => (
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

const inWorld = (block: LayoutBlock) => {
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
      return <Night block={block} />
    default:
      return null
  }
}

const onSheet = (block: LayoutBlock) => {
  switch (block.blockType) {
    case 'geHero':
      return <PageHero block={block} />
    case 'geImageText':
      return <ImageText block={block} />
    case 'geStats':
      return <Numbers block={block} />
    case 'geSteps':
      return <Steps block={block} />
    case 'geCards':
      return <Statements block={block} />
    case 'geTeam':
      return <Team block={block} />
    case 'geFeaturePanel':
      return <Privileges block={block} />
    case 'geAccordion':
      return <Questions block={block} />
    case 'geContactCards':
      return <Lines block={block} />
    case 'geContactForm':
      return <ContactForm block={block} />
    case 'geVisitForm':
      return <VisitForm block={block} />
    case 'geText':
      return <LongText block={block} />
    case 'geProjects':
      return <Projects block={block} />
    case 'geEvents':
      return <EventsList block={block} />
    case 'geNews':
      return <News block={block} />
    case 'geGallery':
      return (block.images || []).length > 8 ? <Tunnel block={block} /> : null
    default:
      return null
  }
}

export const DayPage: React.FC<{ blocks: LayoutBlock[] }> = ({ blocks }) => (
  <>
    <Faq
      items={blocks.flatMap((b) =>
        b.blockType === 'geAccordion' && !b.numbered ? b.items || [] : [],
      )}
    />
    {blocks.map((block, i) => {
      const key = block.id || i
      const sheet = onSheet(block)
      if (sheet) return <React.Fragment key={key}>{sheet}</React.Fragment>
      const at = DAY[block.blockType]
      const inside = inWorld(block)
      if (at && inside)
        return (
          <React.Fragment key={key}>
            <Shot flight={i > 0} hour={at.hour} name={block.blockType} shot={at.shot}>
              {inside}
            </Shot>
            {block.blockType === 'geRoomTypes' && block.layout === 'browse' && <KeyBoard />}
            {block.blockType === 'geMembership' && block.layout !== 'cards' && <Levels />}
          </React.Fragment>
        )
      // Any other section keeps its normal look
      return (
        <div className="bd-plain" key={key}>
          <RenderBlocks blocks={[block]} />
        </div>
      )
    })}
  </>
)
