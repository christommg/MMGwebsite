import type { Metadata } from 'next'
import { getServerSideURL } from './getURL'

const defaultOpenGraph: Metadata['openGraph'] = {
  type: 'website',
  locale: 'en_GB',
  description:
    'Data-driven advertising, web design, social media and digital marketing for Caribbean brands.',
  images: [{ url: `${getServerSideURL()}/brand/og-default.jpg`, width: 1200, height: 630 }],
  siteName: 'Monster Media Group',
  title: 'Monster Media Group',
}

export const mergeOpenGraph = (og?: Metadata['openGraph']): Metadata['openGraph'] => {
  return {
    ...defaultOpenGraph,
    ...og,
    images: og?.images ? og.images : defaultOpenGraph.images,
  }
}
