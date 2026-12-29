import React from 'react'

import { getServerSideURL } from '@/utilities/getURL'

/** Bay Icon: facts about the page for Google (schema.org). */
export const JsonLd: React.FC<{ data: Record<string, unknown> }> = ({ data }) => (
  <script
    dangerouslySetInnerHTML={{
      __html: JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c'),
    }}
    type="application/ld+json"
  />
)

export const absolute = (url?: string | null) =>
  !url ? undefined : /^https?:/.test(url) ? url : `${getServerSideURL()}${url}`

/** Home › Projects › Sugandha */
export const Crumbs: React.FC<{ items: [name: string, url: string][] }> = ({ items }) => (
  <JsonLd
    data={{
      '@type': 'BreadcrumbList',
      itemListElement: [['Home', '/'], ...items].map(([name, url], i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name,
        item: absolute(url),
      })),
    }}
  />
)

export const Faq: React.FC<{ items: { title?: string | null; text?: string | null }[] }> = ({ items }) => {
  const list = items.filter((q) => q.title && q.text)
  return list.length ? (
    <JsonLd
      data={{
        '@type': 'FAQPage',
        mainEntity: list.map((q) => ({
          '@type': 'Question',
          name: q.title,
          acceptedAnswer: { '@type': 'Answer', text: (q.text || '').replace(/\*/g, '') },
        })),
      }}
    />
  ) : null
}
