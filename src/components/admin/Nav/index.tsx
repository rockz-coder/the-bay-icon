import type { ServerProps } from 'payload'
import { BayIconMark } from '@/components/BayIconLogo'

import { NavHamburger, NavWrapper } from '@payloadcms/next/client'
import { Logout } from '@payloadcms/ui'
import React from 'react'

import { type NavGroupDef, NavLinks } from './NavLinks'
import './index.scss'

/**
 * Goldeneye: admin sidebar (design: project-sources A2 AdminSidebar).
 * Grouped: Overview, Hotel, Leads, Content, Blog, Website, Settings.
 * Keeps Payload's own wrapper + hamburger, so mobile open/close still works.
 */
export const GoldeneyeNav = async (props: ServerProps) => {
  const { payload, permissions, user } = props
  if (!payload) return null

  const admin = payload.config.routes.admin || '/admin'
  const can = (slug: string, type: 'collections' | 'globals' = 'collections') =>
    Boolean(
      (permissions as { [k: string]: Record<string, { read?: boolean }> } | undefined)?.[type]?.[
        slug
      ]?.read,
    )
  const col = (slug: string) => `${admin}/collections/${slug}`
  const glob = (slug: string) => `${admin}/globals/${slug}`

  // Small counts on the right of some items
  const count = async (collection: 'room-types' | 'form-submissions') => {
    try {
      return (await payload.count({ collection, overrideAccess: false, user })).totalDocs
    } catch {
      return undefined
    }
  }
  const [rooms, leads] = await Promise.all([count('room-types'), count('form-submissions')])

  const groups: NavGroupDef[] = [
    { label: 'Overview', items: [{ label: 'Dashboard', href: admin, exact: true }] },
    {
      label: 'Hotel',
      items: [
        can('projects') && { label: 'Projects', href: col('projects') },
        can('room-types') && {
          label: 'Room types',
          href: col('room-types'),
          badge: rooms,
          exact: true,
        },
        can('room-types') && {
          label: 'Add room type',
          href: `${col('room-types')}/create`,
          exact: true,
        },
        can('membership-tiers') && { label: 'Membership levels', href: col('membership-tiers') },
        can('events') && { label: 'Investor events', href: col('events') },
        can('hotel-settings', 'globals') && {
          label: 'Hotel settings',
          href: glob('hotel-settings'),
        },
      ],
    },
    {
      label: 'Leads',
      items: [
        can('form-submissions') && {
          label: 'Form submissions',
          href: col('form-submissions'),
          badge: leads,
          gold: true,
        },
        can('forms') && { label: 'Forms', href: col('forms') },
      ],
    },
    {
      label: 'Content',
      items: [
        can('pages') && { label: 'Pages', href: col('pages') },
        can('media') && { label: 'Media', href: col('media') },
        payload.config.folders !== false &&
          can('media') && { label: 'Browse by folder', href: `${admin}/browse-by-folder` },
      ],
    },
    {
      label: 'Blog',
      items: [
        can('posts') && { label: 'Posts', href: col('posts') },
        can('categories') && { label: 'Post categories', href: col('categories') },
      ],
    },
    {
      label: 'Website',
      items: [
        can('header', 'globals') && { label: 'Header', href: glob('header') },
        can('footer', 'globals') && { label: 'Footer', href: glob('footer') },
        can('redirects') && { label: 'Redirects', href: col('redirects') },
        can('search') && { label: 'Search results', href: col('search') },
      ],
    },
    { label: 'Settings', items: [can('users') && { label: 'Users', href: col('users') }] },
  ]
    .map((g) => ({ ...g, items: g.items.filter(Boolean) as NavGroupDef['items'] }))
    .filter((g) => g.items.length > 0)

  const name = (user as { name?: string } | null)?.name || user?.email || ''
  const initials =
    name
      .split(/[\s@.]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('') || 'B'

  return (
    <NavWrapper baseClass="nav">
      <nav className="nav__wrap ge-nav">
        <a aria-label="Dashboard" className="ge-nav__brand" href={admin}>
          <BayIconMark size={40} />
          <span>
            <span className="ge-nav__brand-name">The Bay Icon</span>
            <span className="ge-nav__brand-sub">Admin</span>
          </span>
        </a>

        <NavLinks groups={groups} />

        <div className="ge-nav__user">
          <span aria-hidden="true" className="ge-nav__avatar">
            {initials}
          </span>
          <span className="ge-nav__user-text">
            <span className="ge-nav__user-name">{name}</span>
            <span className="ge-nav__user-role">Administrator</span>
          </span>
          <Logout />
        </div>
      </nav>
      <div className="nav__header">
        <div className="nav__header-content">
          <NavHamburger baseClass="nav" />
        </div>
      </div>
    </NavWrapper>
  )
}
