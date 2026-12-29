import Link from 'next/link'
import React from 'react'

import { Media } from '@/components/Media'
import RichText from '@/components/RichText'
import { eventDate, getEvents, getProjects, getStories, isPast } from '@/lib/hotel/content'
import {
  type RoomCard,
  getHotelSettings,
  getRoomCards,
  getShareSettings,
  getTierCards,
} from '@/lib/hotel/data'
import type { Event, Page } from '@/payload-types'

import { linkProps } from '../pageBlocks/buttons'
import { HeadingText, Paragraphs, asMedia } from '../pageBlocks/text'
import { FormCard, StoryGrid } from '../site/cards'
import { Go, HL, Head, More, QuestionList, Words } from '../site/parts'
import { Album } from './Album'
import { ClubLevels, OwnString, PayPlan, type PearlRoom, RoomFinder, RoomWindow, YearRing } from './clients'
import { BED_LABEL, VIEW_LABEL } from './labels'
import { Chapter } from './parts'

/*
 * Bay Icon: how every page block looks in the design "Still water".
 * Light and dark parts lie over the evening sea; round = the upper edge is a piece of a large pearl.
 * data-stage 5 = the string of pearls, 6 = one pearl on the water (PearlScene.tsx).
 * Styles: site.css, dusk.css, pages.css.
 */

export type LayoutBlock = Page['layout'][number]
export type Block<T extends LayoutBlock['blockType']> = Extract<LayoutBlock, { blockType: T }>
type P<T extends LayoutBlock['blockType']> = React.FC<{ block: Block<T> }>

/** 3D place from the admin; "none" = no 3D */
export const camOf = (cam?: string | null) => (cam && cam !== 'none' ? cam : null)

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

/** Until the real prices are in (Hotel settings → "The prices are examples") */
export const SampleNote: React.FC<{ children?: React.ReactNode }> = async ({ children }) => {
  const { samplePrices } = await getShareSettings()
  return samplePrices || children ? (
    <p className="bd-small">
      {samplePrices && 'Sample prices. The company confirms the real price in your offer. '}
      {children}
    </p>
  ) : null
}

/* ---------------- picture and promise ---------------- */

export const Promise_: P<'geImageText'> = ({ block }) => {
  const [a, b] = [asMedia(block.image), asMedia(block.image2)]
  return (
    <Shell name="pb-promise" round>
      <Head heading={block.heading} />
      {block.text && <Words text={block.text.split(/\n\s*\n/)[0]} />}
      <div className="pb-duo">
        {a && (
          <div className="pb-round big rv">
            <Media fill imgClassName="bd-cover" resource={a} size="(max-width: 900px) 92vw, 760px" />
          </div>
        )}
        <div>
          <div className="dk-more-text rv">
            <Paragraphs text={block.text?.split(/\n\s*\n/).slice(1).join('\n\n')} />
          </div>
          <ul className="pb-ticks">
            {(block.checklist || []).map((c, i) => (
              <li className="rv" key={c.id || i}>
                {c.text}
              </li>
            ))}
          </ul>
          {(block.stats || []).length > 0 && (
            <dl className="dk-figures rv">
              {(block.stats || []).map((s, i) => (
                <div key={s.id || i}>
                  <dt>{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </dl>
          )}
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

/* ---------------- square feet ---------------- */

export const Own: React.FC<{ block: Block<'geSqftShare'>; plan?: boolean }> = async ({ block, plan }) => {
  const [share, tiers] = await Promise.all([getShareSettings(), getTierCards()])
  const picks = [
    ...new Set([share.minSqft, ...share.quickPicks, ...tiers.map((t) => t.minSqft), share.maxSqft]),
  ].sort((a, b) => a - b)
  return (
    <>
      <section className="pb-own dark" data-stage="5" data-tone="dark" id="own">
        <div className="pb-own-in">
          <Head heading={block.heading} text={block.text} />
          <OwnString
            buttonLabel={block.buttonLabel || 'Plan my share'}
            buttonUrl={plan ? '#plan' : '/own-by-sqft'}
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
        <SampleNote>
          The company plans {share.returnMin}–{share.returnMax}% a year; it is not a guarantee.
        </SampleNote>
      </section>
      {plan && share.pricePerSqft && (
        <Shell id="plan" name="dk-plan-s" round>
          <Head
            heading={'Paid in parts,\n*pearl by pearl*'}
            text="One larger payment at the start, then the same small amount every month."
          />
          <PayPlan
            down={share.downPaymentPercent}
            months={share.installmentMonths}
            picks={picks}
            pricePerSqft={share.pricePerSqft}
          />
          <SampleNote>{share.disclaimer}</SampleNote>
        </Shell>
      )}
    </>
  )
}

/* ---------------- rooms ---------------- */

export const toPearlRoom = (r: RoomCard): PearlRoom => ({
  slug: r.slug,
  title: r.title,
  sizeSqft: r.sizeSqft,
  view: VIEW_LABEL[r.view],
  bed: BED_LABEL[r.bedType].toLowerCase(),
  price: r.price,
  available: r.available,
  image: r.image,
  project: r.project,
})

export const Rooms: P<'geRoomTypes'> = async ({ block }) => {
  const rooms = (await getRoomCards()).map(toPearlRoom)
  const head = <Head heading={block.heading} text={block.text} />
  return (
    <Shell round>
      {block.layout === 'browse' ? (
        <RoomFinder head={head} rooms={rooms}>
          <SampleNote />
        </RoomFinder>
      ) : (
        <RoomWindow head={head} rooms={rooms}>
          <SampleNote />
          <More label={block.linkLabel} url={block.linkUrl} />
        </RoomWindow>
      )}
    </Shell>
  )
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

/* ---------------- the club ---------------- */

export const Club: P<'geMembership'> = async ({ block }) => {
  const tiers = await getTierCards()
  if (!tiers.length) return null
  const rows: [string, (t: (typeof tiers)[number]) => string][] = [
    ['You own', (t) => `${t.minSqft.toLocaleString('en-IN')} sft`],
    ['Your discount', (t) => (t.personalDiscount == null ? '–' : `${t.personalDiscount}%`)],
    ['Discount for your guests', (t) => (t.referralDiscount == null ? '–' : `${t.referralDiscount}%`)],
    ['Free nights a year', (t) => `${t.freeNights ?? '–'}`],
    ['Reward when you refer', (t) => (t.referralReward == null ? '–' : `${t.referralReward}%`)],
  ]
  const cards = block.layout !== 'table'
  return (
    <>
      {cards && (
        <Shell dark name="dk-club-s">
          <ClubLevels
            head={<Head heading={block.heading} text={block.text} />}
            levels={tiers.map((t) => ({
              name: t.name,
              minSqft: t.minSqft,
              color: t.color,
              tagline: t.tagline,
              image: t.cardImage,
              discount: t.personalDiscount,
              nights: t.freeNights,
              reward: t.referralReward,
              summary: t.summary,
            }))}
          >
            <More label={block.linkLabel} url={block.linkUrl} />
          </ClubLevels>
        </Shell>
      )}
      {block.layout !== 'cards' && (
        <Shell round>
          <Head
            heading={cards ? 'All levels\n*side by side*' : block.heading}
            text={cards ? null : block.text}
          >
            {!cards && <More label={block.linkLabel} url={block.linkUrl} />}
          </Head>
          <div aria-label="Club levels" className="dk-scroll" role="region" tabIndex={0}>
            <table className="dk-table">
              <thead>
                <tr>
                  <td />
                  {tiers.map((t) => (
                    <th key={t.id} scope="col">
                      {t.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, value]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    {tiers.map((t) => (
                      <td key={t.id}>{value(t)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Shell>
      )}
    </>
  )
}

/* ---------------- steps, lists, numbers, statements ---------------- */

export const Steps: P<'geSteps'> = ({ block }) => (
  <Shell name="pb-steps-s" round>
    <Head heading={block.heading} text={block.text}>
      <More label={block.link?.label} url={block.link?.url} />
    </Head>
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

export type ListItem = { id?: string | null; title: string; text?: string | null }

/** Groups of short lines (a text with several lines), or a title with one sentence each */
export const Lists: React.FC<{
  heading?: string | null
  text?: string | null
  items: ListItem[]
  rows?: { id?: string | null; label: string; value?: string | null }[]
  dark?: boolean
}> = ({ heading, text, items, rows = [], dark }) => (
  <Shell dark={dark} name={dark ? 'dk-lists-s' : ''} round={!dark}>
    <Head heading={heading} text={text} />
    {items.some((f) => f.text?.trim().includes('\n')) ? (
      <ul className="dk-lists">
        {items.map((f, i) => (
          <li className="rv" key={f.id || i}>
            <h3>{f.title}</h3>
            <ul>
              {(f.text || '')
                .split('\n')
                .filter((t) => t.trim())
                .map((t) => (
                  <li key={t}>{t}</li>
                ))}
            </ul>
          </li>
        ))}
      </ul>
    ) : (
      <ul className="dk-pillars three">
        {items.map((f, i) => (
          <li className="rv" key={f.id || i}>
            <h3>{f.title}</h3>
            <Paragraphs text={f.text} />
          </li>
        ))}
      </ul>
    )}
    {rows.length > 0 && (
      <dl className="dk-figures dk-rows rv">
        {rows.map((r, i) => (
          <div key={r.id || i}>
            <dt>{r.label}</dt>
            <dd>{r.value}</dd>
          </div>
        ))}
      </dl>
    )}
  </Shell>
)

export const Numbers: P<'geStats'> = ({ block }) => (
  <Shell dark name="dk-count-s">
    <dl className="dk-count">
      {(block.items || []).map((s, i) => (
        <div className="rv" key={s.id || i}>
          <dt>{s.label}</dt>
          <dd>
            {s.value}
            {s.suffix}
          </dd>
        </div>
      ))}
    </dl>
  </Shell>
)

export const Statements: P<'geCards'> = ({ block }) => (
  <Shell dark name="dk-says-s">
    <div className="dk-says">
      {(block.cards || []).map((c, i) => (
        <div key={c.id || i}>
          <h2>{c.label}</h2>
          <Words text={c.text} />
        </div>
      ))}
    </div>
  </Shell>
)

/* ---------------- people ---------------- */

export const Voice: React.FC<{ block: Block<'geTeam'>; link?: boolean }> = ({ block, link = true }) => {
  const photo = asMedia(block.leader?.photo)
  if (!block.leader?.quote) return null
  return (
    <Shell name="pb-voice" round={!link}>
      {photo && (
        <div className="pb-round rv">
          <Media fill imgClassName="bd-cover" resource={photo} size="420px" />
        </div>
      )}
      <div>
        <Words as="blockquote" text={block.leader.quote} />
        {!link && (
          <div className="dk-more-text rv">
            <Paragraphs text={block.leader.text} />
          </div>
        )}
        <p className="pb-who">
          <b>{block.leader.name}</b>
          {block.leader.role}
        </p>
        {link && <More label="Meet the people behind it" url="/leadership" />}
      </div>
    </Shell>
  )
}

export const Team: P<'geTeam'> = ({ block }) => {
  const members = block.members || []
  return (
    <>
      <Voice block={block} link={!members.length} />
      {members.length > 0 && (
        <Shell name="dk-team-s">
          <ul className="dk-team">
            {members.map((m, i) => {
              const face = asMedia(m.photo)
              return (
                <li className="rv" key={m.id || i}>
                  <div>
                    {face && (
                      <Media
                        fill
                        imgClassName="bd-cover"
                        resource={face}
                        size="(max-width: 700px) 46vw, 380px"
                      />
                    )}
                  </div>
                  <h3>{m.name}</h3>
                  <p className="dk-role">{m.role}</p>
                  {m.bio && <p>{m.bio}</p>}
                </li>
              )
            })}
          </ul>
        </Shell>
      )}
    </>
  )
}

/* ---------------- stories, questions, long texts ---------------- */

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

export const Questions: React.FC<{ block: Block<'geAccordion'>; round?: boolean }> = ({
  block,
  round,
}) => (
  <Shell round={round}>
    <div className="pb-two">
      <Head heading={block.heading} text={block.intro}>
        <More label="All questions" url="/faq" />
      </Head>
      <QuestionList items={block.items || []} openFirst={block.openFirst} />
    </div>
  </Shell>
)

/** Several groups of questions: their names stay at the side */
export const QuestionGroups: React.FC<{ blocks: Block<'geAccordion'>[] }> = ({ blocks }) => {
  const plain = (s?: string | null) => (s || '').replace(/\*/g, '').replace(/\n/g, ' ')
  return (
    <Shell round>
      <div className="dk-groups">
        <nav aria-label="Groups of questions">
          <ul>
            {blocks.map((b, i) => (
              <li key={b.id || i}>
                <a href={`#questions-${i + 1}`}>{plain(b.heading)}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          {blocks.map((b, i) => (
            <section id={`questions-${i + 1}`} key={b.id || i}>
              <h2>
                <HeadingText goldClass={HL} text={b.heading} />
              </h2>
              <QuestionList items={b.items || []} openFirst={i === 0} />
            </section>
          ))}
        </div>
      </div>
    </Shell>
  )
}

export const LongText: P<'geText'> = ({ block }) => (
  <Shell round>
    <div className="bd-prose">
      {block.content && <RichText data={block.content} enableGutter={false} enableProse={false} />}
    </div>
  </Shell>
)

/* ---------------- pictures ---------------- */

export const Gallery: P<'geGallery'> = ({ block }) => {
  const images = (block.images || []).flatMap((x, i) => {
    const image = asMedia(x.image)
    return image ? [{ id: x.id || String(i), image, caption: x.caption || null }] : []
  })
  return images.length ? (
    <Shell round>
      <Head heading={block.heading} />
      <Album images={images} />
    </Shell>
  ) : null
}

/* ---------------- contact and visit ---------------- */

export const Lines: P<'geContactCards'> = ({ block }) => (
  <Shell name="dk-lines-s" round>
    <ul className="dk-lines">
      {(block.cards || []).map((c, i) => (
        <li className="rv" key={c.id || i}>
          <a href={c.url} {...linkProps(c.url)}>
            <span>{c.label}</span>
            {c.value}
          </a>
        </li>
      ))}
    </ul>
  </Shell>
)

export const ContactForm: P<'geContactForm'> = ({ block }) => (
  <Shell name="dk-contact">
    <div className="pb-two">
      <ul className="dk-offices">
        {(block.offices || []).map((o, i) => (
          <li className="rv" key={o.id || i}>
            <h3>{o.name || o.tab}</h3>
            {o.address && <p>{o.address}</p>}
            {o.hours && <p>{o.hours}</p>}
            {o.phone && (
              <p>
                <a href={`tel:${o.phone.replace(/[^\d+]/g, '')}`}>{o.phone}</a>
              </p>
            )}
            {o.directionsUrl && (
              <a className="bd-link" href={o.directionsUrl} rel="noopener noreferrer" target="_blank">
                Open in Google Maps
              </a>
            )}
          </li>
        ))}
      </ul>
      <FormCard
        form={block.form}
        heading={block.heading}
        note={block.note}
        submitLabel={block.submitLabel}
        successText={block.successText}
        successTitle={block.successTitle}
      />
    </div>
  </Shell>
)

const Points: React.FC<{ block: Block<'geVisitForm'> }> = ({ block }) => (
  <>
    {(block.points || []).length > 0 && (
      <ul className="dk-points">
        {(block.points || []).map((p, i) => (
          <li key={p.id || i}>
            <b>{p.title}</b>
            {p.text}
          </li>
        ))}
      </ul>
    )}
    {block.phone && (
      <p className="pb-call">
        {block.phoneLabel}
        <a href={`tel:${block.phone.replace(/[^\d+]/g, '')}`}>{block.phone}</a>
        {block.phoneNote}
      </p>
    )}
  </>
)

const VisitCard: React.FC<{ block: Block<'geVisitForm'>; heading?: string | null }> = ({ block, heading }) => (
  <FormCard
    form={block.form}
    heading={heading}
    submitLabel={block.submitLabel}
    successText={block.successText}
    successTitle={block.successTitle}
  />
)

/** Home page: the closed pearl behind the form. With a list of points: the hotel, so the words stay clear */
export const Visit: React.FC<{ block: Block<'geVisitForm'>; points?: boolean }> = ({ block, points }) => (
  <section
    className={points ? 'dk-ask dark' : 'pb-visit dark'}
    data-tone="dark"
    id={block.anchor || 'visit'}
    {...(points ? { 'data-cam': 's-end' } : { 'data-stage': '6' })}
  >
    <div className="bd-wrap">
      <div>
        <Head heading={block.heading} />
        <Points block={points ? block : { ...block, points: [] }} />
      </div>
      <VisitCard block={block} />
    </div>
  </section>
)

/** The first screen of a page that is only there for its form: words and form side by side */
export const VisitTop: React.FC<{ hero: Block<'geHero'>; block: Block<'geVisitForm'> }> = ({ hero, block }) => (
  <section
    className="dk-ask dk-ask-top dark"
    data-cam={camOf(hero.cam) || undefined}
    data-tone="dark"
    id={block.anchor || 'visit'}
  >
    <div className="bd-wrap">
      <div>
        <h1>
          <HeadingText goldClass={HL} text={hero.heading} />
        </h1>
        <div className="dk-more-text">
          <Paragraphs text={hero.text} />
        </div>
        <Points block={block} />
      </div>
      <VisitCard block={block} heading={block.heading} />
    </div>
  </section>
)

/* ---------------- projects side by side ---------------- */

const STAGE: Record<string, string> = { open: 'Shares open', launch: 'Pre-launch', done: 'Finished' }

export const Compare: React.FC = async () => {
  const projects = await getProjects()
  return (
    <Shell round>
      <Head heading={'The projects\n*side by side*'} />
      <ul className="dk-compare">
        {projects.map((p) => (
          <li className="rv" key={p.id}>
            <h3>
              <Link href={`/projects/${p.slug}`}>{p.title}</Link>
            </h3>
            <p>{p.place}</p>
            <dl>
              {(p.numbers || []).filter((n) => n.value !== STAGE[p.stage]).slice(0, 5).map((n, i) => (
                <div key={n.id || i}>
                  <dt>{n.label}</dt>
                  <dd>{n.value}</dd>
                </div>
              ))}
            </dl>
            <p className="dk-role">{STAGE[p.stage] || null}</p>
          </li>
        ))}
      </ul>
    </Shell>
  )
}

/* ---------------- investor events ---------------- */

export const EventRows: React.FC<{ events: Event[] }> = ({ events }) => (
  <div className="dk-events">
    {events.map((e) => {
      const image = asMedia(e.cover)
      return (
        <article className="dk-scene" key={e.id}>
          <div className="dk-shell rv">
            <div data-p>
              {image && (
                <Media fill imgClassName="bd-cover" resource={image} size="(max-width: 900px) 100vw, 1000px" />
              )}
            </div>
          </div>
          <div className="dk-words rv">
            <p className="dk-role">{isPast(e) ? 'This event is over' : eventDate(e)}</p>
            <h3>
              <Link href={`/events/${e.slug}`}>{e.title}</Link>
            </h3>
            <Paragraphs text={e.excerpt} />
            <ul>
              {[e.time, e.venue].filter(Boolean).map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <Link className="bd-link" href={`/events/${e.slug}`}>
              See the programme
            </Link>
          </div>
        </article>
      )
    })}
  </div>
)

export const EventsList: P<'geEvents'> = async ({ block }) => {
  const events = (await getEvents()).slice(0, block.count || 6)
  return events.length ? (
    <Shell round>
      <Head heading={block.heading} text={block.text} />
      <EventRows events={events} />
    </Shell>
  ) : null
}

/* ---------------- facts, places, the end of a page ---------------- */

export const Highlights: P<'geHighlights'> = async ({ block }) => {
  const settings = await getHotelSettings()
  const image = asMedia(block.image)
  return (
    <Shell round>
      <div className="dk-facts">
        <div className="bd-stick">
          <Head heading={block.heading} text={block.text} />
          {image && (
            <div className="pb-round rv">
              <Media fill imgClassName="bd-cover" resource={image} size="400px" />
            </div>
          )}
        </div>
        <dl className="bd-facts rv">
          {(settings.facts || []).map((f, i) => (
            <div key={f.id || i}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Shell>
  )
}

export const Places: React.FC<{
  heading?: string | null
  text?: string | null
  places: { id?: string | null; name: string; distance?: string | null }[]
  mapUrl?: string | null
}> = ({ heading, text, places, mapUrl }) => (
  <Shell dark name="dk-place">
    <Head heading={heading} text={text}>
      {mapUrl && (
        <a className="bd-link" href={mapUrl} rel="noopener noreferrer" target="_blank">
          Open in Google Maps
        </a>
      )}
    </Head>
    <ul className="rv">
      {places.map((x, i) => (
        <li key={x.id || i}>
          <b>{x.name}</b>
          <span>{x.distance}</span>
        </li>
      ))}
    </ul>
  </Shell>
)

export const Closing: P<'geCtaBand'> = ({ block }) => (
  <Chapter cam={camOf(block.cam)} image={asMedia(block.image)} name="dk-arrive dk-close">
    <div className="dk-card">
      <h2>
        <HeadingText goldClass={HL} text={block.heading} />
      </h2>
      <Paragraphs text={block.text} />
      <div className="bd-row">
        {(block.links || []).map((l, i) => (
          <Go item={l} key={l.id || i} />
        ))}
      </div>
    </div>
  </Chapter>
)
