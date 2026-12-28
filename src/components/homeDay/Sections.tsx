import Link from 'next/link'
import React from 'react'

import { Media } from '@/components/Media'
import RichText from '@/components/RichText'
import { type Story, eventDate, getEvents, getProjects, getStories, isPast } from '@/lib/hotel/content'
import { getRoomCards, getRoomTypeTitles, getTierCards } from '@/lib/hotel/data'
import { hourOf } from '@/lib/hotel/scenes'
import { formatTaka } from '@/lib/format'
import type { Event, Form, Page } from '@/payload-types'

import { BED_LABEL, VIEW_LABEL } from '../hotel/shared'
import { LeadForm } from '../pageBlocks/LeadForm'
import { linkProps } from '../pageBlocks/buttons'
import { toFormFields } from '../pageBlocks/home/HomeBlocks'
import { HeadingText, Paragraphs, asMedia } from '../pageBlocks/text'
import { Doors } from './PageClient'
import { HL, Head, More, Opening, QuestionList, Sheet, Shot, Words } from './parts'

/*
 * Bay Icon: how the page blocks look in the design "One day at the hotel".
 * Shot = in the 3D world, Sheet = a solid part that slides over it. Styles: home-day.css.
 */

type LayoutBlock = Page['layout'][number]
export type Block<T extends LayoutBlock['blockType']> = Extract<LayoutBlock, { blockType: T }>
type P<T extends LayoutBlock['blockType']> = { block: Block<T> }

export const PageHero: React.FC<P<'geHero'>> = ({ block }) => {
  const image = asMedia(block.image)
  const scene = block.scene && block.scene !== 'none' ? block.scene : null
  const words = (
    <div className="bd-top bd-wrap">
      <h1>
        <HeadingText goldClass={HL} text={block.heading} />
      </h1>
      {block.text && (
        <div>
          <Paragraphs text={block.text} />
        </div>
      )}
    </div>
  )
  if (scene)
    return (
      <Shot flight={false} hour={hourOf(scene)} name="first" shot={scene}>
        {words}
        {image && <Opening image={image} />}
      </Shot>
    )
  return (
    <Sheet name="bd-first" wide>
      {words}
      {image && <Opening image={image} />}
    </Sheet>
  )
}

export const ImageText: React.FC<P<'geImageText'>> = ({ block }) => {
  const [image, second] = [asMedia(block.image), asMedia(block.image2)]
  return (
    <Sheet>
      <div className={`bd-story ${block.imagePosition === 'right' ? 'right' : ''}`}>
        <div className="bd-story-p">
          {image && (
            <div className="bd-arch" data-p>
              <Media fill imgClassName="bd-cover" resource={image} size="(max-width: 900px) 92vw, 640px" />
            </div>
          )}
          {second && (
            <div className="bd-arch small rv">
              <Media fill imgClassName="bd-cover" resource={second} size="280px" />
            </div>
          )}
        </div>
        <div>
          <Head heading={block.heading} />
          <div className="bd-text rv">
            <Paragraphs text={block.text} />
          </div>
          {(block.checklist || []).length > 0 && (
            <ul className="bd-ticks rv">
              {(block.checklist || []).map((c, i) => (
                <li key={c.id || i}>{c.text}</li>
              ))}
            </ul>
          )}
          {(block.stats || []).length > 0 && (
            <dl className="bd-few rv">
              {(block.stats || []).map((s, i) => (
                <div key={s.id || i}>
                  <dt>{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </dl>
          )}
          <More label={block.link?.label} url={block.link?.url} />
        </div>
      </div>
    </Sheet>
  )
}

/** Big numbers; the tide comes up inside them */
export const Tide: React.FC<{
  items: { id?: string | null; value: string; suffix?: string | null; label: string }[]
}> = ({ items }) => (
  <dl className="bd-tide" data-p style={{ '--n': items.length } as React.CSSProperties}>
    {items.map((s, i) => (
      <div key={s.id || i}>
        <dt>{s.label}</dt>
        <dd>
          {s.value}
          {s.suffix}
        </dd>
      </div>
    ))}
  </dl>
)

export const Numbers: React.FC<P<'geStats'>> = ({ block }) => (
  <Sheet look="navy" name="bd-low">
    <Tide items={block.items || []} />
  </Sheet>
)

/** The stairs down to the beach: one step after the other */
export const Stairs: React.FC<{ steps: { id?: string | null; title: string; text?: string | null }[] }> = ({ steps }) => (
  <ol className="bd-stairs" data-p style={{ '--n': steps.length } as React.CSSProperties}>
    {steps.map((s, i) => (
      <li key={s.id || i} style={{ '--i': i } as React.CSSProperties}>
        <b>{i + 1}</b>
        <h3>{s.title}</h3>
        {s.text && <p>{s.text}</p>}
      </li>
    ))}
  </ol>
)

export const Steps: React.FC<P<'geSteps'>> = ({ block }) => (
  <Sheet look="sand" name="bd-stairs-s">
    <Head heading={block.heading} text={block.text}>
      <More label={block.link?.label} url={block.link?.url} />
    </Head>
    <Stairs steps={block.steps || []} />
  </Sheet>
)

export const Statements: React.FC<P<'geCards'>> = ({ block }) => (
  <Sheet look="navy">
    <div className="bd-says">
      {(block.cards || []).map((c, i) => (
        <div key={c.id || i}>
          <h2>{c.label}</h2>
          <Words text={c.text} />
        </div>
      ))}
    </div>
  </Sheet>
)

export const Team: React.FC<P<'geTeam'>> = ({ block }) => {
  const leader = block.leader
  const photo = asMedia(leader?.photo)
  return (
    <>
      {leader?.name && (
        <Sheet>
          <figure className="bd-leader">
            <div className="bd-arch" data-p>
              {photo && <Media fill imgClassName="bd-cover top" resource={photo} size="(max-width: 900px) 92vw, 560px" />}
            </div>
            <div>
              {leader.quote && <Words as="blockquote" text={leader.quote} />}
              {leader.text && (
                <div className="bd-text">
                  <Paragraphs text={leader.text} />
                </div>
              )}
              <figcaption>
                <h3>{leader.name}</h3>
                <p>{leader.role}</p>
              </figcaption>
            </div>
          </figure>
        </Sheet>
      )}
      {(block.members || []).length > 0 && (
        <Sheet look="navy">
          <ul className="bd-team">
            {(block.members || []).map((m, i) => {
              const face = asMedia(m.photo)
              return (
                <li className="rv" key={m.id || i}>
                  <div className="bd-arch">
                    {face && <Media fill imgClassName="bd-cover top" resource={face} size="(max-width: 700px) 92vw, 380px" />}
                  </div>
                  <h3>{m.name}</h3>
                  <p className="bd-role">{m.role}</p>
                  {m.bio && <p>{m.bio}</p>}
                </li>
              )
            })}
          </ul>
        </Sheet>
      )}
    </>
  )
}

/** Many photos: a flight through the pictures (up to 8 = the row of windows of the home page) */
export const Tunnel: React.FC<P<'geGallery'>> = ({ block }) => {
  const images = (block.images || []).flatMap((x) => {
    const image = asMedia(x.image)
    return image ? [{ image, caption: x.caption, id: x.id }] : []
  })
  return (
    <Sheet look="navy" name="bd-tunnel-s" wide>
      {block.heading && (
        <div className="bd-wrap">
          <Head heading={block.heading} />
        </div>
      )}
      <div className="bd-tunnel" data-p style={{ '--n': images.length } as React.CSSProperties}>
        <ul>
          {images.map((x, i) => (
            <li key={x.id || i} style={{ '--i': i, '--s': i % 2 ? 1 : -1, '--t': [-1, 0.7, 0.2, -0.5][i % 4] } as React.CSSProperties}>
              <figure>
                <Media imgClassName="bd-tunnel-img" resource={x.image} size="(max-width: 700px) 92vw, 1100px" />
                {x.caption && <figcaption>{x.caption}</figcaption>}
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </Sheet>
  )
}

export const Privileges: React.FC<P<'geFeaturePanel'>> = ({ block }) => (
  <Sheet look="navy">
    <div className="bd-two">
      <div className="bd-stick">
        <Head heading={block.heading} />
      </div>
      <ul className="bd-priv">
        {(block.features || []).map((f, i) => (
          <li className="rv" key={f.id || i}>
            <h3>{f.title}</h3>
            {(f.text || '').includes('\n') ? (
              <ul>
                {(f.text || '')
                  .split('\n')
                  .filter((t) => t.trim())
                  .map((t) => (
                    <li key={t}>{t}</li>
                  ))}
              </ul>
            ) : (
              f.text && <p>{f.text}</p>
            )}
          </li>
        ))}
        {(block.rows || []).map((r, i) => (
          <li className="rv" key={r.id || i}>
            <h3>{r.label}</h3>
            <p>{r.value}</p>
          </li>
        ))}
      </ul>
    </div>
  </Sheet>
)

export const Questions: React.FC<P<'geAccordion'>> = ({ block }) => (
  <Sheet>
    <div className="bd-two">
      <div className="bd-stick">
        <Head heading={block.heading} text={block.intro} />
      </div>
      <QuestionList items={block.items || []} openFirst={block.openFirst} />
    </div>
  </Sheet>
)

export const Lines: React.FC<P<'geContactCards'>> = ({ block }) => (
  <Sheet look="navy" name="bd-low">
    <ul className="bd-lines">
      {(block.cards || []).map((c, i) => (
        <li key={c.id || i}>
          <a href={c.url} {...linkProps(c.url)}>
            <span>{c.label}</span>
            {c.value}
          </a>
        </li>
      ))}
    </ul>
  </Sheet>
)

/** A Form Builder form on a white card. `fixed` is sent with every message (project, event). */
export const FormCard: React.FC<{
  form: unknown
  fixed?: Record<string, string>
  heading?: string | null
  submitLabel?: string | null
  note?: string | null
  successTitle?: string | null
  successText?: string | null
}> = async ({ form: value, ...rest }) => {
  const form = value && typeof value === 'object' ? (value as Form) : null
  if (!form) return null
  const fields = toFormFields(form).filter((f) => !rest.fixed?.[f.name])
  const rooms = fields.some((f) => f.name === 'property' || f.name === 'room') ? await getRoomTypeTitles() : []
  return (
    <div className="bd-card bd-form">
      <LeadForm fields={fields} formId={form.id} properties={rooms} {...rest} />
    </div>
  )
}

export const ContactForm: React.FC<P<'geContactForm'>> = ({ block }) => (
  <Sheet look="sand">
    <div className="bd-two form">
      <div>
        <ul className="bd-offices">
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
      </div>
      <FormCard
        form={block.form}
        heading={block.heading}
        note={block.note}
        submitLabel={block.submitLabel}
        successText={block.successText}
        successTitle={block.successTitle}
      />
    </div>
  </Sheet>
)

export const VisitForm: React.FC<P<'geVisitForm'>> = ({ block }) => (
  <Shot hour={21.5} name="wish" shot="lanterns">
    <div className="bd-wrap bd-two form" id={block.anchor || 'visit'}>
      <div className="bd-card">
        <Head heading={block.heading} />
        <ul className="bd-ticks">
          {(block.points || []).map((p, i) => (
            <li key={p.id || i}>
              <b>{p.title}</b>
              {p.text && <span>{p.text}</span>}
            </li>
          ))}
        </ul>
        {block.phone && (
          <p className="bd-call">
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
  </Shot>
)

export const LongText: React.FC<P<'geText'>> = ({ block }) => (
  <Sheet>
    <div className="bd-prose">
      {block.content && <RichText data={block.content} enableGutter={false} enableProse={false} />}
    </div>
  </Sheet>
)

/* ---------------- Projects ---------------- */

export const Projects: React.FC<P<'geProjects'>> = async ({ block }) => {
  const projects = await getProjects()
  if (!projects.length) return null
  return (
    <>
      <Shot hour={8} name="projects" shot="coast3">
        <div className="bd-wrap">
          <Head heading={block.heading} text={block.text} />
          <Doors
            items={projects.map((p) => ({
              slug: p.slug,
              title: p.title,
              place: p.place ?? null,
              text: p.summary ?? null,
              stage: p.stage,
              image: asMedia(p.cardImage),
            }))}
          />
        </div>
      </Shot>
      {block.compare && (
        <Sheet look="navy">
          <ul className="bd-compare">
            {projects.map((p) => (
              <li key={p.id}>
                <h2>
                  <Link href={`/projects/${p.slug}`}>{p.title}</Link>
                </h2>
                <Tide items={(p.numbers || []).slice(0, 4)} />
              </li>
            ))}
          </ul>
        </Sheet>
      )}
    </>
  )
}

/** Every room type as a key on the key board of the reception */
export const KeyBoard: React.FC = async () => {
  const rooms = await getRoomCards()
  const hotels = [...new Set(rooms.map((r) => r.project))]
  return (
    <Sheet look="navy" name="bd-keys-s">
      {hotels.map((h) => (
        <div className="bd-keys-h" key={h || 'all'}>
          <h2>{h ? `Every key at ${h}` : 'Every key'}</h2>
          <ul className="bd-keys">
            {rooms
              .filter((r) => r.project === h)
              .map((r, i) => (
                <li key={r.id} style={{ '--i': i } as React.CSSProperties}>
                  <Link href={`/rooms/${r.slug}`}>
                    <b>{r.title}</b>
                    <span>
                      {r.sizeSqft} sft, {VIEW_LABEL[r.view].toLowerCase()}
                    </span>
                    <span>{BED_LABEL[r.bedType]}</span>
                    <em>{r.price ? formatTaka(r.price) : 'On request'}</em>
                    <span>
                      {r.available > 0 ? `${r.available} of ${r.totalRooms} free` : 'Sold out'}
                    </span>
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </Sheet>
  )
}

export const Levels: React.FC = async () => {
  const tiers = await getTierCards()
  const rows: [string, (t: (typeof tiers)[number]) => string][] = [
    ['You own', (t) => `${t.minSqft.toLocaleString('en-IN')} sft`],
    ['Your discount', (t) => `${t.personalDiscount ?? '—'}%`],
    ['Discount for your guests', (t) => `${t.referralDiscount ?? '—'}%`],
    ['Free nights a year', (t) => `${t.freeNights ?? '—'}`],
    ['Reward when you refer', (t) => `${t.referralReward ?? '—'}%`],
  ]
  return (
    <Sheet>
      <div className="bd-scroll" tabIndex={0}>
        <table className="bd-table">
          <thead>
            <tr>
              <td />
              {tiers.map((t) => (
                <th key={t.id} scope="col" style={{ '--c': t.color || '#c9a24f' } as React.CSSProperties}>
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
    </Sheet>
  )
}

/* ---------------- Investor events ---------------- */

export const Tickets: React.FC<{ events: Event[] }> = ({ events }) => (
  <ul className="bd-tickets">
    {events.map((e) => {
      const image = asMedia(e.cover)
      return (
        <li className="rv" key={e.id}>
          <Link href={`/events/${e.slug}`}>
            <div className="bd-ticket-p">
              {image && <Media fill imgClassName="bd-cover" resource={image} size="(max-width: 900px) 92vw, 420px" />}
            </div>
            <div>
              <h3>{e.title}</h3>
              <p>{e.excerpt}</p>
            </div>
            <div className="bd-stub">
              <b>{isPast(e) ? 'This event is over' : eventDate(e)}</b>
              <span>{e.time}</span>
              <span>{e.venue}</span>
            </div>
          </Link>
        </li>
      )
    })}
  </ul>
)

export const EventsList: React.FC<P<'geEvents'>> = async ({ block }) => {
  const events = (await getEvents()).slice(0, block.count || 6)
  return events.length ? (
    <Sheet look="navy" name="bd-lights">
      <Head heading={block.heading} text={block.text} />
      <Tickets events={events} />
    </Sheet>
  ) : null
}

/* ---------------- The journal ---------------- */

export const StoryGrid: React.FC<{ stories: Story[] }> = ({ stories }) => (
  <ul className="bd-stories">
    {stories.map((s) => {
      const image = asMedia(s.heroImage) || asMedia(s.meta?.image)
      return (
        <li className="rv" key={s.id}>
          <Link href={`/posts/${s.slug}`}>
            <div>{image && <Media fill imgClassName="bd-cover" resource={image} size="(max-width: 700px) 92vw, 760px" />}</div>
            <h3>{s.title}</h3>
            {s.meta?.description && <p>{s.meta.description}</p>}
          </Link>
        </li>
      )
    })}
  </ul>
)

export const News: React.FC<P<'geNews'>> = async ({ block }) => {
  const stories = await getStories(block.count || 3)
  return stories.length ? (
    <Sheet>
      <Head heading={block.heading}>
        <More label={block.link?.label} url={block.link?.url} />
      </Head>
      <StoryGrid stories={stories} />
    </Sheet>
  ) : null
}
