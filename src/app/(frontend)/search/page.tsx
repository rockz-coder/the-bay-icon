import type { Metadata } from 'next/types'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'
import { Search } from '@/search/Component'
import PageClient from './page.client'
// Bay Icon: the look of the website
import { Dusk } from '@/components/dusk'
import { Top } from '@/components/dusk/parts'
import { Shell } from '@/components/dusk/sections'
import { StoryGrid } from '@/components/site/cards'
import type { Story } from '@/lib/hotel/content'

type Args = {
  searchParams: Promise<{
    q: string
  }>
}
export default async function Page({ searchParams: searchParamsPromise }: Args) {
  const { q: query } = await searchParamsPromise
  const payload = await getPayload({ config: configPromise })

  const posts = await payload.find({
    collection: 'search',
    depth: 1,
    limit: 12,
    select: {
      title: true,
      slug: true,
      categories: true,
      meta: true,
    },
    // pagination: false reduces overhead if you don't need totalDocs
    pagination: false,
    ...(query
      ? {
          where: {
            or: [
              {
                title: {
                  like: query,
                },
              },
              {
                'meta.description': {
                  like: query,
                },
              },
              {
                'meta.title': {
                  like: query,
                },
              },
              {
                slug: {
                  like: query,
                },
              },
            ],
          },
        }
      : {}),
  })

  return (
    <Dusk>
      <PageClient />
      <Top heading="Search the journal">
        <Search initial={query} />
      </Top>
      <Shell round>
        {posts.totalDocs > 0 ? (
          <StoryGrid stories={posts.docs as unknown as Story[]} />
        ) : (
          <p>No story found. Try another word.</p>
        )}
      </Shell>
    </Dusk>
  )
}

export function generateMetadata(): Metadata {
  return {
    title: `Search | The Bay Icon`, // Goldeneye: site name
  }
}
