import Link from 'next/link'
import React from 'react'

import { BayIconLogo } from '@/components/BayIconLogo'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { linkHref, telHref } from '@/utilities/linkHref'
import type { Footer as FooterType } from '@/payload-types'

type Platform = NonNullable<FooterType['social']>[number]['platform']

/** Simple one-colour signs (24 × 24) */
const SOCIAL: Record<Platform, { name: string; d: string }> = {
  facebook: { name: 'Facebook', d: 'M14 8.5V6.6c0-.9.3-1.4 1.6-1.4H17V2.2A19 19 0 0 0 14.6 2C12 2 10.3 3.5 10.3 6.2v2.3H7.5V12h2.8v10H14V12h2.7l.5-3.5z' },
  instagram: { name: 'Instagram', d: 'M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5.3-3.5a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z' },
  youtube: { name: 'YouTube', d: 'M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.6 2.6 0 0 0-1.8 1.8A27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8zM10 15V9l5.2 3z' },
  linkedin: { name: 'LinkedIn', d: 'M4.9 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM3.2 8.7h3.4V21H3.2zm5.6 0H12v1.7c.5-.9 1.7-2 3.5-2 3.7 0 4.4 2.3 4.4 5.5V21h-3.4v-6.3c0-1.5 0-3.3-2-3.3s-2.4 1.5-2.4 3.2V21H8.8z' },
  x: { name: 'X', d: 'M17.7 3h3.1l-6.8 7.7L22 21h-6.3l-4.9-6.4L5.2 21H2.1l7.2-8.3L1.8 3h6.4l4.4 5.9zm-1.1 16.2h1.7L7.3 4.7H5.5z' },
  tiktok: { name: 'TikTok', d: 'M16.5 2c.3 2.5 1.7 4 4.1 4.2v3.2a8 8 0 0 1-4.1-1.3v6.6c0 8.3-9.1 8.3-11.4 4.9-2-3 0-8.3 5.6-8.5v3.4c-2.5.3-3.2 1.8-2.8 3.2.6 2 4.9 2.3 4.9-2V2z' },
  pinterest: { name: 'Pinterest', d: 'M12 2a10 10 0 0 0-3.7 19.3c0-.8 0-1.8.2-2.7l1.3-5.5s-.3-.7-.3-1.6c0-1.5.9-2.6 2-2.6.9 0 1.4.7 1.4 1.5 0 .9-.6 2.3-.9 3.6-.3 1.1.5 2 1.6 2 1.9 0 3.2-2.5 3.2-5.4 0-2.2-1.5-3.9-4.2-3.9a4.8 4.8 0 0 0-5 4.9c0 .9.3 1.5.7 2 .2.2.2.3.1.6l-.2.9c-.1.3-.3.4-.6.3-1.4-.6-2.1-2.1-2.1-3.9 0-2.9 2.4-6.3 7.2-6.3 3.9 0 6.4 2.8 6.4 5.8 0 4-2.2 6.9-5.5 6.9-1.1 0-2.1-.6-2.5-1.3l-.7 2.8c-.2.9-.7 1.7-1.1 2.4A10 10 0 1 0 12 2z' },
  threads: { name: 'Threads', d: 'M16.7 11.2c-.2-3-1.8-4.7-4.6-4.7-1.7 0-3 .7-3.9 2l1.5 1.1c.6-.9 1.5-1.2 2.4-1.2 1.5 0 2.4.8 2.6 2.3a11 11 0 0 0-2.5-.2c-2.6.1-4.3 1.6-4.2 3.7.1 2 1.9 3.2 4 3.1 2.1-.1 3.4-1.3 3.9-3.4.8.5 1.3 1.2 1.3 2.2 0 2.2-2.2 3.9-5.1 3.9-4 0-6.1-2.7-6.1-8s2.1-8 6.1-8c3 0 5 1.5 5.8 4.4l1.9-.5C18.8 4.1 16.1 2 12.1 2 6.9 2 4 5.6 4 12s2.9 10 8.1 10c4.2 0 7.1-2.5 7.1-5.9 0-2.2-1-3.9-2.5-4.9zm-4.8 4.1c-1.1.1-1.9-.4-2-1.3 0-.8.7-1.6 2.4-1.7.8 0 1.6 0 2.3.2-.2 1.9-1.2 2.7-2.7 2.8z' },
}

/** Bay Icon: the footer of every page. Content: Admin → Globals → Footer. */
export async function Footer() {
  const footer = await getCachedGlobal('footer', 1)()
  const office = footer?.headOffice
  return (
    <footer className="bd-ft">
      <div className="bd-wrap bd-ft-in">
        <div>
          <BayIconLogo height={64} variant="light" />
          {footer?.about && <p>{footer.about}</p>}
          <ul className="bd-social">
            {(footer?.social || []).map((s, i) =>
              SOCIAL[s.platform] ? (
                <li key={s.id || i}>
                  <a aria-label={SOCIAL[s.platform].name} href={s.url} rel="noopener noreferrer" target="_blank">
                    <svg aria-hidden="true" fill="currentColor" fillRule="evenodd" height="19" viewBox="0 0 24 24" width="19">
                      <path d={SOCIAL[s.platform].d} />
                    </svg>
                  </a>
                </li>
              ) : null,
            )}
          </ul>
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
        {office && (
          <address>
            <p>{office.title}</p>
            {office.address && <span>{office.address}</span>}
            {office.phone && <a href={telHref(office.phone)}>{office.phone}</a>}
            {office.email && <a href={`mailto:${office.email}`}>{office.email}</a>}
            {office.hours && <span>{office.hours}</span>}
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
  )
}
