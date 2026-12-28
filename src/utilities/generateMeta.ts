import type { Metadata } from 'next'

import type { Media, Page, Post, Config } from '../payload-types'

import { mergeOpenGraph } from './mergeOpenGraph'
import { getServerSideURL } from './getURL'

const getImageURL = (image?: Media | Config['db']['defaultIDType'] | null) => {
  const serverUrl = getServerSideURL()

  let url = serverUrl + '/bay-icon-og.jpg' // Bay Icon: share image

  if (image && typeof image === 'object' && 'url' in image) {
    const ogUrl = image.sizes?.og?.url

    url = ogUrl ? serverUrl + ogUrl : serverUrl + image.url
  }

  return url
}

export const generateMeta = async (args: {
  doc: Partial<Page> | Partial<Post> | null
  /** Bay Icon: the address of this page, for Google and for sharing */
  path?: string
}): Promise<Metadata> => {
  const { doc } = args
  const path = args.path || (doc?.slug && doc.slug !== 'home' ? `/${doc.slug}` : '/')

  const ogImage = getImageURL(doc?.meta?.image)

  // Goldeneye: site name instead of the template's name
  const title = doc?.meta?.title
    ? /bay icon/i.test(doc.meta.title)
      ? doc.meta.title
      : doc.meta.title + ' | The Bay Icon'
    : 'The Bay Icon'

  return {
    description: doc?.meta?.description,
    alternates: { canonical: path },
    openGraph: mergeOpenGraph({
      description: doc?.meta?.description || '',
      images: ogImage
        ? [
            {
              url: ogImage,
            },
          ]
        : undefined,
      title,
      url: path,
    }),
    title,
  }
}
