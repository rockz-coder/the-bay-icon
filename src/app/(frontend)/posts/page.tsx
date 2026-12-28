import type { Metadata } from 'next/types'

import React from 'react'

import { StoryGrid } from '@/components/homeDay/Sections'
import { Sheet, Shot } from '@/components/homeDay/parts'
import { getStories } from '@/lib/hotel/content'

export const dynamic = 'force-static'
export const revalidate = 600

/** Bay Icon: the journal, all stories (Admin → Posts). */
export default async function Page() {
  const stories = await getStories(200)
  return (
    <article>
      <Shot flight={false} hour={16} name="first" shot="kites">
        <div className="bd-top bd-wrap">
          <h1>
            The Bay Icon
            <br />
            <em className="bd-hl">Journal</em>
          </h1>
          <div>
            <p>Stories about the coast, the hotels we build and how owning a part of a hotel works.</p>
          </div>
        </div>
      </Shot>
      <Sheet>
        <StoryGrid stories={stories} />
      </Sheet>
    </article>
  )
}

export function generateMetadata(): Metadata {
  return {
    title: 'The Bay Icon Journal: hotel shares, Cox’s Bazar and the coast',
    description:
      'Stories about Cox’s Bazar, the Bay Icon hotels at Sugandha and Kolatoli, and how owning a share of a hotel works.',
    alternates: { canonical: '/posts' },
  }
}
