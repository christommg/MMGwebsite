import type { Metadata } from 'next'

import type { Media, Page, Post, Config } from '../payload-types'

import { mergeOpenGraph } from './mergeOpenGraph'
import { getServerSideURL } from './getURL'

const getImageURL = (image?: Media | Config['db']['defaultIDType'] | null) => {
  const serverUrl = getServerSideURL()
  if (image && typeof image === 'object' && 'url' in image && image.url) {
    const ogUrl = image.sizes?.og?.url
    return ogUrl ? serverUrl + ogUrl : serverUrl + image.url
  }
  return serverUrl + '/brand/og-default.jpg'
}

/** Public path for a page or post. Posts and pages both live at the root, as on WordPress. */
export const pathFor = (slug?: string | null, parentPath?: string | null) =>
  !slug || slug === 'home'
    ? '/'
    : `/${parentPath ? `${parentPath.replace(/^\/|\/$/g, '')}/` : ''}${slug}/`

/**
 * Builds <head> metadata from the SEO tab. The meta title is used exactly as written
 * (no suffix is added), matching the titles carried over from Yoast.
 */
export const generateMeta = async (args: {
  doc: Partial<Page> | Partial<Post> | null
}): Promise<Metadata> => {
  const { doc } = args
  const title =
    doc?.meta?.title || (doc?.title ? `${doc.title} | Monster Media Group` : 'Monster Media Group')
  const description = doc?.meta?.description || undefined
  const path = pathFor(doc?.slug, (doc as Partial<Page> | null)?.parentPath)
  const isPost = Boolean(doc && 'content' in doc)

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    // Test copies (ALLOW_INDEXING not "true") are noindex as well as blocked in robots.txt.
    robots:
      process.env.ALLOW_INDEXING !== 'true' ||
      (doc?.meta as { noindex?: boolean } | undefined)?.noindex
        ? { index: false, follow: true }
        : { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
    openGraph: mergeOpenGraph({
      type: isPost ? 'article' : 'website',
      description: description || '',
      images: [{ url: getImageURL(doc?.meta?.image) }],
      title,
      url: path,
    }),
  }
}
