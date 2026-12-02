import type { Metadata } from 'next'
import { getServerSideURL } from './getURL'

// Bay Icon: site name, text and share image
const defaultOpenGraph: Metadata['openGraph'] = {
  type: 'website',
  description:
    'Own a room or square feet in Bay Icon, a 5-star hotel at Sugandha Point, Cox’s Bazar — with yearly revenue and Club Membership benefits.',
  images: [
    {
      url: `${getServerSideURL()}/bay-icon-og.jpg`,
    },
  ],
  siteName: 'The Bay Icon',
  title: 'The Bay Icon — Hotel & Resort',
}

export const mergeOpenGraph = (og?: Metadata['openGraph']): Metadata['openGraph'] => {
  return {
    ...defaultOpenGraph,
    ...og,
    images: og?.images ? og.images : defaultOpenGraph.images,
  }
}
