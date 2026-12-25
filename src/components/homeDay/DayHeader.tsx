'use client'

import Link from 'next/link'
import React, { useEffect, useRef, useState } from 'react'

import { BayIconLogo } from '@/components/BayIconLogo'
import { telHref } from '@/utilities/linkHref'

/** Bay Icon: the header of the home design "One day at the hotel", with the hour of the page. */
export const DayHeader: React.FC<{
  links: { label: string; url: string }[]
  phone?: string | null
  cta?: { label?: string | null; url?: string | null } | null
}> = ({ links, phone, cta }) => {
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className={`bd-hd ${open ? 'open' : ''}`}>
      <Link className="bd-logo" href="/">
        <BayIconLogo height={50} />
        <BayIconLogo height={50} variant="light" />
      </Link>
      <nav aria-label="Main" id="bd-nav">
        <ul>
          {links.map((l) => (
            <li key={l.url}>
              <Link href={l.url} onClick={() => setOpen(false)}>
                {l.label}
              </Link>
            </li>
          ))}
          {phone && (
            <li className="bd-only-s">
              <a href={telHref(phone)}>Call {phone}</a>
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
