import Link from 'next/link'
import React from 'react'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { Media } from '@/components/Media'
import { getProjects, getStories } from '@/lib/hotel/content'
import { getRoomCards, getShareSettings, getTierCards } from '@/lib/hotel/data'
import type { Page } from '@/payload-types'

import { Faq } from '../homeDay/JsonLd'
import { type Block, FormCard, StoryGrid } from '../homeDay/Sections'
import { Go, HL, Head, More, QuestionList, Words } from '../homeDay/parts'
import { BED_LABEL, VIEW_LABEL } from '../hotel/shared'
import { HeadingText, Paragraphs, asMedia } from '../pageBlocks/text'
import { OwnString, RoomWindow, YearRing } from './PearlClient'
import { PearlScene } from './PearlScene'

/*
 * Bay Icon: the home design "The pearl of the bay" (Pages → sidebar "Page design").
 * A pearl on still water opens into 14 slices; the slices become the floors of Sugandha, then
 * Kolatoli, then the gold frame of the planned city. One pearl on the string = 50 square feet.
 * Same page blocks and live numbers as the other designs. Styles: home-pearl.css, 3D: pearl.js.
 */

type LayoutBlock = Page['layout'][number]
type P<T extends LayoutBlock['blockType']> = React.FC<{ block: Block<T> }>

const STAGE: Record<string, number> = { sugandha: 2, kolatoli: 3, sabrang: 4 }

const Opening: P<'geHotelHero'> = ({ block }) => (
  <section className="pb-ch pb-first" data-p data-stage="0" data-tone="dark">
    <div className="pb-hold">
      <h1>
        <HeadingText goldClass={HL} text={block.heading} />
      </h1>
      <div className="pb-lead">
        <Paragraphs text={block.text} />
        <div className="bd-row">
          {(block.buttons || []).map((b, i) => (
            <Go item={b} key={b.id || i} />
          ))}
        </div>
      </div>
    </div>
  </section>
)

const Story: P<'geProjects'> = async ({ block }) => {
  const projects = (await getProjects()).filter((p) => STAGE[p.model])
  return (
    <>
      <section className="pb-ch" data-p data-stage="1" data-tone="dark">
        <div className="pb-hold">
          <h2>
            <HeadingText goldClass={HL} text={block.heading} />
          </h2>
          <div className="pb-lead">
            <Paragraphs text={block.text} />
          </div>
        </div>
      </section>
      {projects.map((p) => {
        const image = asMedia(p.cardImage)
        return (
          <section
            className="pb-ch pb-place"
            data-p
            data-stage={STAGE[p.model]}
            data-tone="dark"
            key={p.id}
          >
            {/* only without 3D */}
            {image && (
              <div className="pb-alt">
                <Media fill imgClassName="bd-cover" resource={image} size="100vw" />
              </div>
            )}
            <div className="pb-hold">
              <div>
                <h2>{p.title}</h2>
                {p.summary && (
                  <div className="pb-lead">
                    <Paragraphs text={p.summary} />
                  </div>
                )}
              </div>
              <div className="pb-facts">
                <dl>
                  {(p.numbers || []).slice(0, 3).map((n, i) => (
                    <div key={n.id || i}>
                      <dt>{n.label}</dt>
                      <dd>{n.value}</dd>
                    </div>
                  ))}
                </dl>
                <Link className="bd-btn" href={`/projects/${p.slug}`}>
                  {`Discover ${p.title}`}
                </Link>
              </div>
            </div>
          </section>
        )
      })}
    </>
  )
}

/** A light part of the page; its upper edge is a piece of a very large pearl */
export const Shell: React.FC<{
  name?: string
  dark?: boolean
  round?: boolean
  id?: string
  children: React.ReactNode
}> = ({ name = '', dark, round, id, children }) => (
  <section
    className={`pb-sheet ${dark ? 'dark' : 'light'} ${round ? 'round' : ''} ${name}`}
    data-tone={dark ? 'dark' : 'light'}
    id={id}
  >
    <div className="bd-wrap">{children}</div>
  </section>
)

export const Promise_: P<'geImageText'> = ({ block }) => {
  const [a, b] = [asMedia(block.image), asMedia(block.image2)]
  return (
    <Shell name="pb-promise" round>
      <Head heading={block.heading} />
      {block.text && <Words text={block.text} />}
      <div className="pb-duo">
        {a && (
          <div className="pb-round big rv">
            <Media
              fill
              imgClassName="bd-cover"
              resource={a}
              size="(max-width: 900px) 92vw, 760px"
            />
          </div>
        )}
        <div>
          <ul className="pb-ticks">
            {(block.checklist || []).map((c, i) => (
              <li className="rv" key={c.id || i}>
                {c.text}
              </li>
            ))}
          </ul>
          <More label={block.link?.label} url={block.link?.url} />
          {b && (
            <div className="pb-round small rv">
              <Media fill imgClassName="bd-cover" resource={b} size="420px" />
            </div>
          )}
        </div>
      </div>
    </Shell>
  )
}

export const Own: P<'geSqftShare'> = async ({ block }) => {
  const [share, tiers] = await Promise.all([getShareSettings(), getTierCards()])
  const picks = [
    ...new Set([share.minSqft, ...share.quickPicks, ...tiers.map((t) => t.minSqft), share.maxSqft]),
  ].sort((a, b) => a - b)
  return (
    <section className="pb-own dark" data-stage="5" data-tone="dark" id="own">
      <div className="pb-own-in">
        <Head heading={block.heading} text={block.text} />
        <OwnString
          buttonLabel={block.buttonLabel || 'Plan my share'}
          buttonUrl="/own-by-sqft"
          picks={picks}
          pricePerSqft={share.pricePerSqft}
          returnMax={share.returnMax}
          returnMin={share.returnMin}
          tiers={tiers.map((t) => ({
            minSqft: t.minSqft,
            name: t.name,
            freeNights: t.freeNights,
            personalDiscount: t.personalDiscount,
          }))}
        />
      </div>
      <p className="bd-small">
        Sample prices. The company plans {share.returnMin}–{share.returnMax}% a year; it is not a
        guarantee.
      </p>
    </section>
  )
}

export const Rooms: P<'geRoomTypes'> = async ({ block }) => {
  const rooms = await getRoomCards()
  return (
    <Shell round>
      <RoomWindow
        head={<Head heading={block.heading} text={block.text} />}
        rooms={rooms.map((r) => ({
          slug: r.slug,
          title: r.title,
          sizeSqft: r.sizeSqft,
          view: VIEW_LABEL[r.view],
          bed: BED_LABEL[r.bedType].toLowerCase(),
          price: r.price,
          available: r.available,
          image: r.image,
          project: r.project,
        }))}
      >
        <More label={block.linkLabel} url={block.linkUrl} />
      </RoomWindow>
    </Shell>
  )
}

/** Pictures that open one inside the other, each from a small round window */
const Inside: P<'geGallery'> = ({ block }) => {
  const list = (block.images || []).filter((x) => asMedia(x.image))
  return list.length ? (
    <section
      className="pb-inside dark"
      data-p
      data-tone="dark"
      style={{ '--n': list.length } as React.CSSProperties}
    >
      <div className="pb-inside-in">
        <ul>
          {list.map((x, i) => (
            <li key={x.id || i} style={{ '--i': i } as React.CSSProperties}>
              <Media fill imgClassName="bd-cover" resource={asMedia(x.image)!} size="100vw" />
              <p>{x.caption}</p>
            </li>
          ))}
        </ul>
        <div className="pb-inside-t">
          <h2>
            <HeadingText goldClass={HL} text={block.heading} />
          </h2>
        </div>
      </div>
    </section>
  ) : null
}

export const Year: P<'geIncome'> = async ({ block }) => {
  const [rooms, share] = await Promise.all([getRoomCards(), getShareSettings()])
  return (
    <Shell dark name="pb-year-s">
      <YearRing
        head={<Head heading={block.heading} text={block.text} />}
        note={share.disclaimer}
        ownerShare={share.ownerSharePercent}
        rooms={rooms.map((r) => ({
          title: r.project ? `${r.project}: ${r.title}` : r.title,
          sizeSqft: r.sizeSqft,
          rate: r.nightlyRate,
          splits: r.shareSplits.length ? r.shareSplits : [100],
        }))}
      />
    </Shell>
  )
}

export const Steps: P<'geSteps'> = ({ block }) => (
  <Shell name="pb-steps-s" round>
    <Head heading={block.heading} text={block.text} />
    <ol
      className="pb-steps"
      data-p
      style={{ '--n': (block.steps || []).length } as React.CSSProperties}
    >
      {(block.steps || []).map((s, i) => (
        <li key={s.id || i} style={{ '--i': i } as React.CSSProperties}>
          <i />
          <h3>{s.title}</h3>
          {s.text && <p>{s.text}</p>}
        </li>
      ))}
    </ol>
  </Shell>
)

export const Voice: P<'geTeam'> = ({ block }) => {
  const photo = asMedia(block.leader?.photo)
  if (!block.leader?.quote) return null
  return (
    <Shell name="pb-voice">
      {photo && (
        <div className="pb-round rv">
          <Media fill imgClassName="bd-cover" resource={photo} size="420px" />
        </div>
      )}
      <div>
        <Words as="blockquote" text={block.leader.quote} />
        <p className="pb-who">
          <b>{block.leader.name}</b>
          {block.leader.role}
        </p>
        <More label="Meet the people behind it" url="/leadership" />
      </div>
    </Shell>
  )
}

export const News: P<'geNews'> = async ({ block }) => {
  const stories = await getStories(block.count || 3)
  return stories.length ? (
    <Shell>
      <Head heading={block.heading}>
        <More label={block.link?.label} url={block.link?.url} />
      </Head>
      <StoryGrid stories={stories} />
    </Shell>
  ) : null
}

export const Questions: P<'geAccordion'> = ({ block }) => (
  <Shell>
    <div className="pb-two">
      <Head heading={block.heading}>
        <More label="All questions" url="/faq" />
      </Head>
      <QuestionList items={block.items || []} openFirst={block.openFirst} />
    </div>
  </Shell>
)

export const Visit: P<'geVisitForm'> = ({ block }) => (
  <section className="pb-visit dark" data-stage="6" data-tone="dark" id={block.anchor || 'visit'}>
    <div className="bd-wrap">
      <div>
        <Head heading={block.heading} />
        {block.phone && (
          <p className="pb-call">
            {block.phoneLabel}
            <a href={`tel:${block.phone.replace(/[^\d+]/g, '')}`}>{block.phone}</a>
            {block.phoneNote}
          </p>
        )}
      </div>
      <FormCard
        form={block.form}
        submitLabel={block.submitLabel}
        successText={block.successText}
        successTitle={block.successTitle}
      />
    </div>
  </section>
)

const draw = (block: LayoutBlock) => {
  switch (block.blockType) {
    case 'geHotelHero':
      return <Opening block={block} />
    case 'geProjects':
      return <Story block={block} />
    case 'geImageText':
      return <Promise_ block={block} />
    case 'geSqftShare':
      return <Own block={block} />
    case 'geRoomTypes':
      return <Rooms block={block} />
    case 'geGallery':
      return <Inside block={block} />
    case 'geIncome':
      return <Year block={block} />
    case 'geSteps':
      return <Steps block={block} />
    case 'geTeam':
      return <Voice block={block} />
    case 'geNews':
      return <News block={block} />
    case 'geAccordion':
      return <Questions block={block} />
    case 'geVisitForm':
      return <Visit block={block} />
    default:
      // Any other section keeps its normal look
      return (
        <div className="bd-plain" data-tone="light">
          <RenderBlocks blocks={[block]} />
        </div>
      )
  }
}

export const PearlPage: React.FC<{ blocks: LayoutBlock[] }> = ({ blocks }) => (
  <div className="pb">
    <PearlScene />
    <Faq
      items={blocks.flatMap((b) =>
        b.blockType === 'geAccordion' && !b.numbered ? b.items || [] : [],
      )}
    />
    {blocks.map((block, i) => (
      <React.Fragment key={block.id || i}>{draw(block)}</React.Fragment>
    ))}
  </div>
)
