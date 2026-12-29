import React from 'react'

import { Media } from '@/components/Media'
import type { Media as MediaType, Project } from '@/payload-types'

import { HeadingText, Paragraphs, asMedia } from '../pageBlocks/text'
import { HL, Head } from '../site/parts'
import type { HeroPlace } from './HeroStage'
import { Shell } from './sections'

/* Bay Icon: pieces of the design "Still water" (all pages). Styles: dusk.css. */

/** One stop of the camera. The words stand still on the screen and fade, the 3D goes on behind. */
export const Chapter: React.FC<{
  cam?: string | null
  id?: string
  name?: string
  zone?: number
  zones?: number
  notes?: { id?: string | null; label: string; value?: string | null }[] | null
  image?: MediaType | null
  children?: React.ReactNode
}> = ({ cam, id, name = '', zone, zones, notes, image, children }) => (
  <section
    className={`dk-ch ${name}`}
    data-cam={cam || undefined}
    data-p
    data-tone="dark"
    data-zone={zone}
    data-zones={zones}
    id={id}
  >
    {/* only without 3D */}
    {image && (
      <div className="dk-alt">
        <Media fill imgClassName="bd-cover" resource={image} size="100vw" />
      </div>
    )}
    <div className="dk-hold">
      {children}
      {(notes || []).length > 0 && (
        <ul className="dk-notes" data-notes>
          {(notes || []).map((n, i) => (
            <li key={n.id || i} style={{ '--i': i } as React.CSSProperties}>
              <span>
                <b>{n.label}</b>
                {n.value}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  </section>
)

/** The first screen of an inner page: a quiet 3D view, one large picture, or only the evening sea */
export const Top: React.FC<{
  cam?: string | null
  image?: MediaType | null
  heading?: string | null
  text?: string | null
  /** facts under the heading */
  facts?: [label: string, value: string][]
  children?: React.ReactNode
}> = ({ cam, image, heading, text, facts = [], children }) => (
  <section
    className={`dk-ch dk-first dk-top ${cam ? '' : image ? 'dk-photo' : 'dk-quiet'}`}
    data-cam={cam || undefined}
    data-p
    data-tone="dark"
  >
    {image && (
      <div className="dk-alt">
        <Media fill imgClassName="bd-cover" priority={!cam} resource={image} size="100vw" />
      </div>
    )}
    <div className="dk-hold">
      <div className="dk-open">
        <h1>
          <HeadingText goldClass={HL} text={heading} />
        </h1>
        {(text || facts.length > 0 || children) && (
          <div className="dk-low">
            {text && (
              <div>
                <Paragraphs text={text} />
              </div>
            )}
            {facts.length > 0 && (
              <dl className="dk-figures">
                {facts.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {children}
          </div>
        )}
      </div>
    </div>
  </section>
)

/** The gold rings on the building of the first screen: places of the hotel, or the zones of the city */
export const ringsOf = (p: Project, count = 6): HeroPlace[] => {
  const picture = (m: MediaType | null) =>
    m && <Media fill imgClassName="bd-cover" resource={m} size="(max-width: 899px) 92vw, 430px" />
  if (p.model === 'sabrang')
    return (p.zones || []).map((z, i) => ({
      ring: `b-${i + 1}`,
      title: z.title,
      text: z.text,
      picture: picture(asMedia(z.image)),
    }))
  const seen = new Set<string>()
  return (p.spaces || [])
    .filter((x) => x.ring?.[0] === p.model[0] && !seen.has(x.ring) && seen.add(x.ring))
    .slice(0, count)
    .map((x) => ({
      ring: x.ring as string,
      title: x.title,
      text: x.text,
      // a fact that the sentence says already is left out
      facts: (x.details || '').split('\n').map((s) => s.trim()).filter((s) => (s.match(/[\p{L}\p{N}]{4,}/gu) || []).some((w) => !x.text?.toLowerCase().includes(w.toLowerCase()))),
      picture: picture(asMedia(x.image)),
    }))
}

/** Names of the stops at the lower edge; the thin line shows where you are */
export const Rail: React.FC<{ label: string; items: { id: string; label: string }[] }> = ({
  label,
  items,
}) => (
  <nav aria-label={label} className="dk-rail">
    <ol>
      {items.map((x) => (
        <li data-rail={x.id} key={x.id}>
          <a href={`#${x.id}`}>{x.label}</a>
        </li>
      ))}
    </ol>
  </nav>
)

export const Figures: React.FC<{ items: Project['numbers']; count?: number }> = ({
  items,
  count = 3,
}) =>
  (items || []).length > 0 ? (
    <dl className="dk-figures">
      {(items || []).slice(0, count).map((n, i) => (
        <div key={n.id || i}>
          <dt>{n.label}</dt>
          <dd>{n.value}</dd>
        </div>
      ))}
    </dl>
  ) : null

export type LifeItem = {
  id?: string | null
  title?: string | null
  text?: string | null
  details?: string | null
  image?: MediaType | null
  image2?: MediaType | null
}

/** A picture and its words belong together: big picture, a round detail, title, text, facts */
export const Life: React.FC<{ heading?: string | null; text?: string | null; items: LifeItem[]; name?: string }> = ({
  heading,
  text,
  items,
  name = '',
}) =>
  items.length ? (
    <Shell name={`dk-life ${name}`} round>
      <Head heading={heading} text={text} />
      {items.map((x, i) => (
        <article className="dk-scene" key={x.id || i}>
          <div className="dk-shell rv">
            <div data-p>
              {x.image && (
                <Media fill imgClassName="bd-cover" resource={x.image} size="(max-width: 900px) 100vw, 1000px" />
              )}
            </div>
            {x.image2 && (
              <div className="dk-detail">
                <Media fill imgClassName="bd-cover" resource={x.image2} size="280px" />
              </div>
            )}
          </div>
          <div className="dk-words rv">
            <h3>{x.title}</h3>
            <Paragraphs text={x.text} />
            {x.details && (
              <ul>
                {x.details
                  .split('\n')
                  .filter((d) => d.trim())
                  .map((d) => (
                    <li key={d}>{d}</li>
                  ))}
              </ul>
            )}
          </div>
        </article>
      ))}
    </Shell>
  ) : null

/** Pictures of different sizes, each with its name on it */
export const Mosaic: React.FC<{ heading: string; items: { id?: string | null; image: MediaType; caption?: string | null }[] }> = ({
  heading,
  items,
}) =>
  items.length ? (
    <Shell name="dk-mosaic-s">
      <Head heading={heading} />
      <ul className="dk-mosaic">
        {items.map((x, i) => (
          <li className="rv" key={x.id || i}>
            <figure>
              <Media fill imgClassName="bd-cover" resource={x.image} size="(max-width: 900px) 92vw, 800px" />
              {x.caption && <figcaption>{x.caption}</figcaption>}
            </figure>
          </li>
        ))}
      </ul>
    </Shell>
  ) : null
