'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'

import { BayIconLogo } from '@/components/BayIconLogo'
import { telHref } from '@/utilities/linkHref'

export type MenuLink = { label: string; url: string; subs: { label: string; url: string; note?: string | null }[] }

/** Bay Icon: the header of every page, with the hour of the day the page shows. */
export const DayHeader: React.FC<{
  links: MenuLink[]
  phone?: string | null
  cta?: { label?: string | null; url?: string | null } | null
}> = ({ links, phone, cta }) => {
  const [open, setOpen] = useState(false)
  const [sub, setSub] = useState<string | null>(null)
  const button = useRef<HTMLButtonElement>(null)
  const path = usePathname()
  const close = () => {
    setOpen(false)
    setSub(null)
  }
  useEffect(() => {
    if (!open && !sub) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (open) button.current?.focus()
      setOpen(false)
      setSub(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, sub])
  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : ''
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [open])

  return (
    <header className={`bd-hd ${open ? 'open' : ''}`}>
      <Link className="bd-logo" href="/" onClick={close}>
        <BayIconLogo height={50} />
        <BayIconLogo height={50} variant="light" />
      </Link>
      <nav aria-label="Main" id="bd-nav">
        <ul>
          {links.map((l) => (
            <li
              className={sub === l.url ? 'on' : undefined}
              key={l.url}
              onBlur={(e) => {
                if (!open && !e.currentTarget.contains(e.relatedTarget)) setSub(null)
              }}
              onMouseEnter={() => !open && l.subs.length && setSub(l.url)}
              onMouseLeave={() => !open && setSub(null)}
            >
              <Link aria-current={path === l.url ? 'page' : undefined} href={l.url} onClick={close}>
                {l.label}
              </Link>
              {l.subs.length > 0 && (
                <>
                  <button
                    aria-expanded={sub === l.url}
                    aria-label={`${l.label}: more pages`}
                    onClick={() => setSub((s) => (s === l.url ? null : l.url))}
                    type="button"
                  >
                    <svg aria-hidden="true" fill="none" height="12" stroke="currentColor" strokeWidth="2.6" viewBox="0 0 24 24" width="12">
                      <path d="m5 9 7 7 7-7" />
                    </svg>
                  </button>
                  <ul>
                    {l.subs.map((s) => (
                      <li key={s.url}>
                        <Link aria-current={path === s.url ? 'page' : undefined} href={s.url} onClick={close}>
                          {s.label}
                          {s.note && <small>{s.note}</small>}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </li>
          ))}
          {phone && (
            <li className="bd-only-s">
              <a href={telHref(phone)}>Call {phone}</a>
            </li>
          )}
          {cta?.label && cta.url && (
            <li className="bd-only-s">
              <Link className="bd-btn" href={cta.url} onClick={close}>
                {cta.label}
              </Link>
            </li>
          )}
        </ul>
      </nav>
      <p aria-hidden="true" className="bd-clock">
        <i />
        <span data-clock>6:12 am</span>
      </p>
      {cta?.label && cta.url && (
        <Link className="bd-btn bd-hd-cta" href={cta.url}>
          {cta.label}
        </Link>
      )}
      <button
        aria-controls="bd-nav"
        aria-expanded={open}
        className="bd-burger"
        onClick={() => setOpen((v) => !v)}
        ref={button}
        type="button"
      >
        {open ? 'Close' : 'Menu'}
      </button>
    </header>
  )
}
