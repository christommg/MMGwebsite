import { pathFor } from '@/utilities/generateMeta'
import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import config from '@payload-config'
import { unstable_cache } from 'next/cache'

const getPagesSitemap = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const SITE_URL =
      process.env.NEXT_PUBLIC_SERVER_URL ||
      process.env.VERCEL_PROJECT_PRODUCTION_URL ||
      'https://example.com'

    const results = await payload.find({
      collection: 'pages',
      overrideAccess: false,
      draft: false,
      depth: 0,
      limit: 1000,
      pagination: false,
      where: {
        and: [{ _status: { equals: 'published' } }, { 'meta.noindex': { not_equals: true } }],
      },
      select: {
        slug: true,
        parentPath: true,
        updatedAt: true,
      },
    })

    const dateFallback = new Date().toISOString()

    const sitemap = results.docs
      ? results.docs
          .filter((page) => Boolean(page?.slug))
          .map((page) => {
            return {
              loc: `${SITE_URL}${pathFor(page?.slug, page?.parentPath)}`,
              lastmod: page.updatedAt || dateFallback,
            }
          })
      : []

    // Code-only pages that have no document in the Pages collection
    sitemap.push({ loc: `${SITE_URL}/beyond-the-desk/`, lastmod: dateFallback })

    return sitemap
  },
  ['pages-sitemap'],
  {
    tags: ['pages-sitemap'],
  },
)

export async function GET() {
  const sitemap = await getPagesSitemap()

  return getServerSideSitemap(sitemap)
}
