'use client'

import Link from 'next/link'

import { BayIconLogo } from '@/components/BayIconLogo'
import React, { useEffect } from 'react'

import type { Header } from '@/payload-types'

import { linkHref } from '@/utilities/linkHref'

type Props = {
  navItems: Header['navItems']
  cta: Header['cta']
  phoneHref: string
  whatsappHref: string
  onClose: () => void
}

/** Goldeneye: full-screen menu for tablets and phones. */
export const MobileMenu: React.FC<Props> = ({
  navItems,
  cta,
  phoneHref,
  whatsappHref,
  onClose,
}) => {
  // Lock page scroll and allow closing with Escape while the menu is open
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return (
    <div
      aria-label="Menu"
      aria-modal="true"
      className="fixed inset-0 z-100 flex flex-col overflow-auto bg-ge-ink px-6 pb-8 pt-5 text-ge-paper"
      role="dialog"
    >
      <div className="flex items-center justify-between">
        <BayIconLogo height={48} variant="light" />
        <button
          aria-label="Close menu"
          className="h-11 w-11 cursor-pointer rounded-full border border-[rgba(251,248,242,.25)] bg-transparent text-[22px] text-ge-paper"
          onClick={onClose}
          type="button"
        >
          ×
        </button>
      </div>

      <nav aria-label="Mobile" className="mt-10 flex flex-col gap-1.5">
        {(navItems || []).map(({ link, id }, i) => {
          const href = linkHref(link)
          if (!href) return null
          return (
            <Link
              className="ge-disp text-[44px] font-semibold leading-tight no-underline"
              href={href}
              key={id || i}
              onClick={onClose}
            >
              {link.label}
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto grid grid-cols-2 gap-2.5 pt-8">
        {phoneHref && (
          <a
            className="grid h-[52px] place-items-center rounded-full border border-[rgba(251,248,242,.3)] font-semibold no-underline"
            href={phoneHref}
          >
            Call
          </a>
        )}
        {whatsappHref && (
          <a
            className="grid h-[52px] place-items-center rounded-full bg-ge-ok font-semibold no-underline"
            href={whatsappHref}
            rel="noopener noreferrer"
            target="_blank"
          >
            WhatsApp
          </a>
        )}
        {cta?.label && cta?.url && (
          <Link
            className="col-span-full grid h-[52px] place-items-center rounded-full bg-ge-gold font-bold text-ge-ink no-underline"
            href={cta.url}
            onClick={onClose}
          >
            {cta.label}
          </Link>
        )}
      </div>
    </div>
  )
}
