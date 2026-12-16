import type { MetadataRoute } from 'next'
import { getServerSideURL } from '@/utilities/getURL'

const aiBots = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'PerplexityBot',
  'Perplexity-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'Google-Extended',
  'Applebot-Extended',
  'Bingbot',
]

export default function robots(): MetadataRoute.Robots {
  const site = getServerSideURL()
  // Keep test/staging copies out of search: only the live domain is indexable.
  if (process.env.ALLOW_INDEXING !== 'true') {
    return { rules: [{ userAgent: '*', disallow: '/' }] }
  }
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/admin/', '/next/', '/api/'] },
      // AI search and answer engines are welcome
      { userAgent: aiBots, allow: '/', disallow: ['/admin/', '/next/', '/api/'] },
    ],
    sitemap: [`${site}/sitemap.xml`, 'https://blog.monstermediagroup.com/sitemap_index.xml'],
  }
}
