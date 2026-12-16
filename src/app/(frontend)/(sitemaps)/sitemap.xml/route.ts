import { getServerSideURL } from '@/utilities/getURL'

/** Sitemap index pointing at the pages and posts sitemaps. */
export function GET() {
  const site = getServerSideURL()
  const now = new Date().toISOString()
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>${site}/pages-sitemap.xml</loc><lastmod>${now}</lastmod></sitemap>
  <sitemap><loc>${site}/posts-sitemap.xml</loc><lastmod>${now}</lastmod></sitemap>
</sitemapindex>`
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } })
}
