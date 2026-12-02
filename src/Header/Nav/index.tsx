'use client'

import React from 'react'

import type { Header as HeaderType } from '@/payload-types'

import Link from 'next/link'
import { linkHref } from '@/utilities/linkHref'

type Props = {
  data: HeaderType
  pathname: string
}

const isActive = (pathname: string, href: string) =>
  href === '/' ? pathname === '/' : !!href && pathname.startsWith(href)

/** Goldeneye: desktop menu. Items come from Header → Navigation in the admin. */
export const HeaderNav: React.FC<Props> = ({ data, pathname }) => {
  const navItems = data?.navItems || []

  return (
    <nav
      aria-label="Primary"
      className="hidden items-center gap-[34px] text-[15px] font-medium min-[1101px]:flex"
    >
      {navItems.map(({ link, id }, i) => {
        const href = linkHref(link)
        const active = isActive(pathname, href)

        if (!href) return null

        return (
          <Link
            className="ge-navlink"
            data-active={active}
            href={href}
            key={id || i}
            {...(link.newTab ? { rel: 'noopener noreferrer', target: '_blank' } : {})}
          >
            {link.label}
          </Link>
        )
      })}
    </nav>
  )
}
