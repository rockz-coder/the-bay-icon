import type { Metadata } from 'next'

import { PayloadRedirects } from '@/components/PayloadRedirects'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'
import RichText from '@/components/RichText'

import type { Post } from '@/payload-types'

import { Crumbs, JsonLd, absolute } from '@/components/homeDay/JsonLd'
import { StoryGrid } from '@/components/homeDay/Sections'
import { Head, Opening, Sheet } from '@/components/homeDay/parts'
import { asMedia } from '@/components/pageBlocks/text'
import { getStories } from '@/lib/hotel/content'
import { generateMeta } from '@/utilities/generateMeta'
import PageClient from './page.client'
import { LivePreviewListener } from '@/components/LivePreviewListener'

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const posts = await payload.find({
    collection: 'posts',
    draft: false,
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    select: {
      slug: true,
    },
  })

  const params = posts.docs.map(({ slug }) => {
    return { slug }
  })

  return params
}

type Args = {
  params: Promise<{
    slug?: string
  }>
}

export default async function Post({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { slug = '' } = await paramsPromise
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const url = '/posts/' + decodedSlug
  const post = await queryPostBySlug({ slug: decodedSlug })

  if (!post) return <PayloadRedirects url={url} />

  // Bay Icon: the article in the design of the website
  const image = asMedia(post.heroImage) || asMedia(post.meta?.image)
  const more = (await getStories(4)).filter((x) => x.id !== post.id).slice(0, 3)

  return (
    <article>
      <PageClient />

      {/* Allows redirects for valid pages too */}
      <PayloadRedirects disableNotFound url={url} />

      {draft && <LivePreviewListener />}
      <Crumbs items={[['Journal', '/posts'], [post.title, url]]} />
      <JsonLd
        data={{
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.meta?.description,
          image: absolute(image?.url),
          datePublished: post.publishedAt,
          dateModified: post.updatedAt,
          author: { '@type': 'Organization', name: 'The Bay Icon', url: absolute('/') },
          mainEntityOfPage: absolute(url),
        }}
      />

      <Sheet name="bd-first" wide>
        <div className="bd-top bd-wrap">
          <h1>{post.title}</h1>
          <div>
            {post.meta?.description && <p>{post.meta.description}</p>}
          </div>
        </div>
        {image && <Opening image={image} />}
        <div className="bd-prose bd-wrap">
          <RichText data={post.content} enableGutter={false} enableProse={false} />
        </div>
      </Sheet>
      {more.length > 0 && (
        <Sheet look="sand">
          <Head heading="More from the journal" />
          <StoryGrid stories={more} />
        </Sheet>
      )}
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { slug = '' } = await paramsPromise
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const post = await queryPostBySlug({ slug: decodedSlug })

  return generateMeta({ doc: post, path: `/posts/${decodedSlug}` })
}

const queryPostBySlug = cache(async ({ slug }: { slug: string }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'posts',
    draft,
    limit: 1,
    overrideAccess: draft,
    pagination: false,
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  return result.docs?.[0] || null
})
