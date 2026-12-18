import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)
import { redirects } from './redirects'

const NEXT_PUBLIC_SERVER_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.__NEXT_PRIVATE_ORIGIN || 'http://localhost:3000'

// Security headers for every response. The CSP limits framing, plugins, <base> and form
// targets only; scripts are not restricted because GTM loads Analytics, Ads, Hotjar and
// the Facebook pixel from many hosts (a script allowlist can be added once tags settle).
const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
  },
  {
    key: 'Content-Security-Policy',
    value:
      "frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'" +
      (NEXT_PUBLIC_SERVER_URL.startsWith('https') ||
      process.env.NEXT_PUBLIC_SERVER_URL?.startsWith('https')
        ? '; upgrade-insecure-requests'
        : ''),
  },
]

const nextConfig: NextConfig = {
  // Temporarily required on Windows until Next.js fixes Turbopack Sass resolution.
  // See: https://github.com/vercel/next.js/issues/86431
  sassOptions: {
    loadPaths: ['./node_modules/@payloadcms/ui/dist/scss/'],
  },
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
    ],
    qualities: [80],
    deviceSizes: [640, 828, 1080, 1440, 1920],
    imageSizes: [64, 128, 256, 384],
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      ...[NEXT_PUBLIC_SERVER_URL /* 'https://example.com' */].map((item) => {
        const url = new URL(item)

        return {
          hostname: url.hostname,
          protocol: url.protocol.replace(':', '') as 'http' | 'https',
        }
      }),
    ],
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  reactStrictMode: true,
  // Trailing slashes (WordPress-style URLs) are added by src/middleware.ts for pages only,
  // so API, media and image-optimiser URLs are left alone.
  skipTrailingSlashRedirect: true,
  poweredByHeader: false,
  // Shared hosting has few CPU processes: build with a single worker, and skip the
  // type check during the deploy build (run `npx tsc --noEmit` locally instead).
  experimental: { cpus: 1, workerThreads: false, webpackMemoryOptimizations: true },
  typescript: { ignoreBuildErrors: true },
  productionBrowserSourceMaps: false,
  redirects,
  headers: async () => [
    {
      source: '/:path*',
      headers: securityHeaders,
    },
  ],
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
