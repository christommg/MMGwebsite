import type { NextConfig } from 'next'

/**
 * Permanent redirects carried over from the WordPress site (Yoast Premium redirects),
 * so old links and short URLs used in print keep working.
 * Editors can add more redirects in the admin panel (Redirects collection).
 */
const legacy: Array<[string, string]> = [
  ['/web', '/web-development/'],
  ['/social', '/social-media-management/'],
  ['/advertising', '/advertising-services/'],
  ['/advertising-services-trinidad', '/advertising-services/'],
  ['/data', '/data-science/'],
  ['/brand', '/brand-strategy-and-positioning/'],
  ['/pr', '/public-relations-and-event-management/'],
  ['/our-work', '/#portfolio'],
  ['/our-work/:path*', '/#portfolio'],
  // WordPress system URLs that no longer exist
  ['/home', '/'],
  ['/feed', 'https://blog.monstermediagroup.com/feed/'],
  ['/category/:path*', '/beyond-the-desk/'],
  ['/author/:path*', '/'],
  ['/wp-login.php', '/admin/'],
  ['/sitemap_index.xml', '/sitemap.xml'],
  ['/page-sitemap.xml', '/pages-sitemap.xml'],
  ['/post-sitemap.xml', '/posts-sitemap.xml'],
]

export const redirects: NextConfig['redirects'] = async () =>
  legacy.flatMap(([source, destination]) => [
    { source, destination, permanent: true },
    // match the same path with a trailing slash too
    ...(source.endsWith('*') || source.includes('.')
      ? []
      : [{ source: `${source}/`, destination, permanent: true }]),
  ])
