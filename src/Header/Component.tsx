import React from 'react'

import { DayHeader } from '@/components/homeDay/DayHeader'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { linkHref } from '@/utilities/linkHref'

/** Bay Icon: the header of the design "One day at the hotel" on every page (Globals → Header). */
export async function Header() {
  const header = await getCachedGlobal('header', 1)()
  const links = (header?.navItems || []).flatMap(({ link, subLinks }) => {
    const url = linkHref(link)
    return url && link.label
      ? [{ label: link.label, url, subs: (subLinks || []).map(({ label, url, note }) => ({ label, url, note })) }]
      : []
  })
  return <DayHeader cta={header?.cta} links={links} phone={header?.contact?.phone} />
}
