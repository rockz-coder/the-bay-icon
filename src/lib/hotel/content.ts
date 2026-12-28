import configPromise from '@payload-config'
import { draftMode } from 'next/headers'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Event, Post, Project } from '@/payload-types'

/* Bay Icon: reads projects, investor events and journal stories for the website. */

const isDraft = async () => {
  try {
    return (await draftMode()).isEnabled
  } catch {
    return false
  }
}

export const getProjects = cache(async (): Promise<Project[]> => {
  const payload = await getPayload({ config: configPromise })
  const res = await payload.find({
    collection: 'projects',
    overrideAccess: false,
    pagination: false,
    limit: 50,
    depth: 1,
    sort: 'order',
  })
  return res.docs
})

export const getProject = cache(async (slug: string): Promise<Project | null> => {
  const draft = await isDraft()
  const payload = await getPayload({ config: configPromise })
  const res = await payload.find({
    collection: 'projects',
    draft,
    overrideAccess: draft,
    limit: 1,
    depth: 1,
    pagination: false,
    where: { slug: { equals: slug } },
  })
  return res.docs[0] ?? null
})

/** Coming events first (without a date = to be announced), then the past ones. */
export const getEvents = cache(async (): Promise<Event[]> => {
  const payload = await getPayload({ config: configPromise })
  const res = await payload.find({
    collection: 'events',
    overrideAccess: false,
    pagination: false,
    limit: 100,
    depth: 1,
    sort: 'order',
  })
  return res.docs.sort((a, b) => Number(isPast(a)) - Number(isPast(b)))
})

export const isPast = (e: Pick<Event, 'date'>) =>
  Boolean(e.date) && new Date(e.date as string).getTime() < Date.now() - 86400000

export const eventDate = (e: Pick<Event, 'date'>) =>
  e.date
    ? new Date(e.date).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Dhaka',
      })
    : 'Date to be announced'

export const getEvent = cache(async (slug: string): Promise<Event | null> => {
  const draft = await isDraft()
  const payload = await getPayload({ config: configPromise })
  const res = await payload.find({
    collection: 'events',
    draft,
    overrideAccess: draft,
    limit: 1,
    depth: 1,
    pagination: false,
    where: { slug: { equals: slug } },
  })
  return res.docs[0] ?? null
})

export type Story = Pick<Post, 'id' | 'title' | 'slug' | 'heroImage' | 'meta' | 'publishedAt'>

export const getStories = cache(async (limit = 50): Promise<Story[]> => {
  const payload = await getPayload({ config: configPromise })
  const res = await payload.find({
    collection: 'posts',
    overrideAccess: false,
    pagination: false,
    limit,
    depth: 1,
    sort: '-publishedAt',
    select: { title: true, slug: true, heroImage: true, meta: true, publishedAt: true },
  })
  return res.docs as Story[]
})
