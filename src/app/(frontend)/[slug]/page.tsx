import type { Metadata } from 'next'

import { PayloadRedirects } from '@/components/PayloadRedirects'
import configPromise from '@payload-config'
import { getPayload, type RequiredDataFromCollectionSlug } from 'payload'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'
import { homeStatic } from '@/endpoints/seed/home-static'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { DayPage } from '@/components/homeDay' // Bay Icon: page design
import { DuskPage } from '@/components/dusk' // Bay Icon: third home design
import { PearlPage } from '@/components/homePearl' // Bay Icon: second home design
import { RenderHero } from '@/heros/RenderHero'
import { generateMeta } from '@/utilities/generateMeta'
import PageClient from './page.client'
import { LivePreviewListener } from '@/components/LivePreviewListener'

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const pages = await payload.find({
    collection: 'pages',
    draft: false,
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    select: {
      slug: true,
    },
  })

  const params = pages.docs
    ?.filter((doc) => {
      return doc.slug !== 'home'
    })
    .map(({ slug }) => {
      return { slug }
    })

  return params
}

type Args = {
  params: Promise<{
    slug?: string
  }>
}

export default async function Page({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { slug = 'home' } = await paramsPromise
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const url = '/' + decodedSlug
  let page: RequiredDataFromCollectionSlug<'pages'> | null

  page = await queryPageBySlug({
    slug: decodedSlug,
  })

  // Remove this code once your website is seeded
  if (!page && slug === 'home') {
    page = homeStatic
  }

  if (!page) {
    return <PayloadRedirects url={url} />
  }

  const { hero, layout } = page
  // Goldeneye: a page made only of our blocks gets the site look (cream background, no extra padding)
  const goldeneyeOnly =
    hero?.type === 'none' &&
    layout.length > 0 &&
    layout.every((b) => typeof b.blockType === 'string' && b.blockType.startsWith('ge'))

  // Bay Icon: the design "One day at the hotel" (with the 3D coast)
  const day = goldeneyeOnly && page.homeDesign !== 'standard'

  return (
    <article
      className={
        day
          ? undefined
          : goldeneyeOnly
            ? 'bd-plain bg-ge-paper font-body text-ge-ink'
            : 'bd-plain pt-28 pb-24'
      }
    >
      <PageClient />
      {/* Allows redirects for valid pages too */}
      <PayloadRedirects disableNotFound url={url} />

      {draft && <LivePreviewListener />}

      <RenderHero {...hero} />
      {day && page.homeDesign === 'dusk' ? (
        <DuskPage blocks={layout} />
      ) : day && page.homeDesign === 'pearl' ? (
        <PearlPage blocks={layout} />
      ) : day ? (
        <DayPage blocks={layout} />
      ) : (
        <RenderBlocks blocks={layout} />
      )}
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { slug = 'home' } = await paramsPromise
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const page = await queryPageBySlug({
    slug: decodedSlug,
  })

  const meta = await generateMeta({ doc: page })
  // Bay Icon: a second home page to compare designs is not for Google
  return (page?.homeDesign === 'pearl' || page?.homeDesign === 'dusk') && decodedSlug !== 'home'
    ? { ...meta, robots: { index: false } }
    : meta
}

const queryPageBySlug = cache(async ({ slug }: { slug: string }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'pages',
    draft,
    limit: 1,
    pagination: false,
    overrideAccess: draft,
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  return result.docs?.[0] || null
})
