import { postgresAdapter } from '@payloadcms/db-postgres'
import { migrations } from './migrations'
import sharp from 'sharp'
import path from 'path'
import { buildConfig, PayloadRequest } from 'payload'
import { fileURLToPath } from 'url'

import { Categories } from './collections/Categories'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Posts } from './collections/Posts'
import { Users } from './collections/Users'
import { Portfolio } from './collections/Portfolio'
import { Enquiries } from './collections/Enquiries'
import { SiteSettings } from './SiteSettings/config'
import { sendgridAdapter } from './email/sendgridAdapter'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { Footer } from './Footer/config'
import { Header } from './Header/config'
import { plugins } from './plugins'
import { defaultLexical } from '@/fields/defaultLexical'
import { getServerSideURL } from './utilities/getURL'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// The site's own addresses: the configured server URL, the live domain and the test URLs.
// Extra ones can be added with TRUSTED_ORIGINS (comma-separated).
const trustedOrigins = [
  ...new Set(
    [
      getServerSideURL(),
      'https://monstermediagroup.com',
      'https://www.monstermediagroup.com',
      'https://new.monstermediagroup.com',
      'https://silky-cornflowerblue-vulture-89.hostingersite.com',
      ...(process.env.TRUSTED_ORIGINS || '').split(','),
    ]
      .map((o) => o.trim().replace(/\/+$/, ''))
      .filter(Boolean),
  ),
]

export default buildConfig({
  admin: {
    components: {},
    importMap: {
      baseDir: path.resolve(dirname),
    },
    user: Users.slug,
    meta: { titleSuffix: ' | MMG website' },
    livePreview: {
      breakpoints: [
        {
          label: 'Mobile',
          name: 'mobile',
          width: 375,
          height: 667,
        },
        {
          label: 'Tablet',
          name: 'tablet',
          width: 768,
          height: 1024,
        },
        {
          label: 'Desktop',
          name: 'desktop',
          width: 1440,
          height: 900,
        },
      ],
    },
  },
  // This config helps us configure global or default features that the other editors can inherit
  editor: defaultLexical,
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
    // In production the schema is created/updated from src/migrations on start-up.
    // After changing collections, run `pnpm payload migrate:create <name>` and commit it.
    prodMigrations: migrations,
    // Always use migrations (no automatic schema push in dev), so dev and live stay in step.
    push: false,
  }),
  collections: [Pages, Posts, Portfolio, Media, Categories, Enquiries, Users],
  cors: trustedOrigins,
  // Logged-in (cookie) requests are only accepted from these sites, which blocks
  // cross-site request forgery against /admin and the API.
  csrf: trustedOrigins,
  // The site and admin use the REST API only, so GraphQL (and its playground) is off.
  graphQL: { disable: true },
  globals: [Header, Footer, SiteSettings],
  // Email goes through SendGrid when SENDGRID_API_KEY is set, otherwise SMTP when SMTP_HOST is set.
  email: process.env.SENDGRID_API_KEY
    ? sendgridAdapter({
        apiKey: process.env.SENDGRID_API_KEY,
        defaultFromAddress: process.env.EMAIL_FROM || 'noreply@www.monstermediagroup.com',
        defaultFromName: 'Monster Media Group',
      })
    : process.env.SMTP_HOST
      ? nodemailerAdapter({
          defaultFromAddress:
            process.env.EMAIL_FROM || process.env.SMTP_FROM || process.env.SMTP_USER || '',
          defaultFromName: 'Monster Media Group',
          transportOptions: {
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT || 465),
            secure: Number(process.env.SMTP_PORT || 465) === 465,
            auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
          },
        })
      : undefined,
  plugins,
  secret: process.env.PAYLOAD_SECRET,
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  jobs: {
    access: {
      run: ({ req }: { req: PayloadRequest }): boolean => {
        // Allow logged in users to execute this endpoint (default)
        if (req.user) return true

        const secret = process.env.CRON_SECRET
        if (!secret) return false

        // If there is no logged in user, then check
        // for the Vercel Cron secret to be present as an
        // Authorization header:
        const authHeader = req.headers.get('authorization')
        return authHeader === `Bearer ${secret}`
      },
    },
    tasks: [],
  },
})
