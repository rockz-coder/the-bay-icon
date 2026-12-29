import Link from 'next/link'
import React from 'react'

import { type ButtonItem, linkProps } from '../pageBlocks/buttons'
import { HeadingText, Paragraphs } from '../pageBlocks/text'

/* Bay Icon: small pieces that every page uses. */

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
