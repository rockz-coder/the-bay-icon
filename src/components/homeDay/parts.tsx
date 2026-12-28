import Link from 'next/link'
import React from 'react'

import { Media } from '@/components/Media'
import type { Media as MediaType } from '@/payload-types'

import { type ButtonItem, linkProps } from '../pageBlocks/buttons'
import { HeadingText, Paragraphs } from '../pageBlocks/text'

/* Bay Icon: small pieces of the design "One day at the hotel", used by every page. */

export const HL = 'bd-hl'

export const Head: React.FC<{
  heading?: string | null
  text?: string | null
  as?: 'h1' | 'h2'
  children?: React.ReactNode
}> = ({ heading, text, as: Tag = 'h2', children }) => (
  <div className="bd-head rv">
    {heading && (
      <Tag>
        <HeadingText goldClass={HL} text={heading} />
      </Tag>
    )}
    {text && (
      <div>
        <Paragraphs text={text} />
      </div>
    )}
    {children}
  </div>
)

export const More: React.FC<{ label?: string | null; url?: string | null }> = ({ label, url }) =>
  label && url ? (
    <Link className="bd-link" href={url}>
      {label}
    </Link>
  ) : null

export const Go: React.FC<{ item: ButtonItem }> = ({ item }) =>
  item.label && item.url ? (
    <Link
      className={item.style === 'white' || item.style === 'outline' ? 'bd-link' : 'bd-btn'}
      href={item.url}
      {...linkProps(item.url)}
    >
      {item.label}
    </Link>
  ) : null

/** A section in the 3D world: shot = where the camera stands (world.js), hour = time of day. */
export const Shot: React.FC<{
  shot: string
  hour: number
  name?: string
  act?: 'grow'
  flight?: boolean
  children?: React.ReactNode
}> = ({ shot, hour, name, act, flight = true, children }) => (
  <section
    className={`bd-s ${name ? `bd-${name}` : ''} ${hour >= 17 || hour < 5.9 ? 'dark' : 'light'}`}
    data-act={act}
    data-hour={hour}
    data-shot={shot}
  >
    {/* free view while the camera flies to this section */}
    {flight && <div aria-hidden="true" className="bd-flight" />}
    {children}
  </section>
)

/** A solid part of the page that slides over the 3D world. */
export const Sheet: React.FC<{
  look?: 'ivory' | 'sand' | 'navy' | 'sea'
  name?: string
  id?: string
  wide?: boolean
  children?: React.ReactNode
}> = ({ look = 'ivory', name, id, wide, children }) => (
  <section className={`bd-s bd-sheet ${look} ${look === 'navy' ? 'dark' : 'light'} ${name || ''}`} id={id}>
    {wide ? children : <div className="bd-wrap">{children}</div>}
  </section>
)

/** The balcony door: a picture that opens from an arch to the whole screen while you scroll. */
export const Opening: React.FC<{ image: MediaType; children?: React.ReactNode }> = ({ image, children }) => (
  <div className="bd-open" data-p>
    <div className="bd-open-in">
      <div className="bd-open-p">
        <Media fill imgClassName="bd-cover" resource={image} size="100vw" />
      </div>
      {children && <div className="bd-open-t">{children}</div>}
    </div>
  </div>
)

/** A sentence that gets its colour word by word while you scroll. */
export const Words: React.FC<{ text: string; as?: 'p' | 'blockquote' }> = ({ text, as: Tag = 'p' }) => {
  const words = text.replace(/\*/g, '').split(/\s+/)
  return (
    <Tag className="bd-words" data-p>
      {words.map((w, i) => (
        <span key={i} style={{ '--w': (i / words.length).toFixed(3) } as React.CSSProperties}>
          {w}{' '}
        </span>
      ))}
    </Tag>
  )
}

export const QuestionList: React.FC<{
  items: { id?: string | null; title: string; text?: string | null }[]
  openFirst?: boolean | null
}> = ({ items, openFirst }) => (
  <div className="bd-faq">
    {items.map((q, i) => (
      <details key={q.id || i} open={Boolean(openFirst) && i === 0}>
        <summary>{q.title}</summary>
        <div>
          <Paragraphs text={q.text} />
        </div>
      </details>
    ))}
  </div>
)
