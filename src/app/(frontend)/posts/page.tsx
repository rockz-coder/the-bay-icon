import type { Metadata } from 'next/types'

import React from 'react'

import { Dusk } from '@/components/dusk'
import { Top } from '@/components/dusk/parts'
import { Shell } from '@/components/dusk/sections'
import { StoryGrid } from '@/components/site/cards'
import { getStories } from '@/lib/hotel/content'

export const dynamic = 'force-static'
export const revalidate = 600

/** Bay Icon: the journal, all stories (Admin → Posts). */
export default async function Page() {
  const stories = await getStories(200)
  return (
    <Dusk>
      <Top
        heading={'The Bay Icon\n*Journal*'}
        text="Stories about the coast, the hotels we build and how owning a part of a hotel works."
      />
      <Shell round>
        <StoryGrid stories={stories} />
      </Shell>
    </Dusk>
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
