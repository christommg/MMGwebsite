# Monster Media Group website

Next.js 16 + Payload CMS 3 rebuild of [monstermediagroup.com](https://monstermediagroup.com),
replacing WordPress/Elementor/Slider Revolution. Editors manage everything at `/admin`.

## What's in it

- **Pages** built from MMG blocks: hero slider, page intro (H1), service icon menu, expertise
  grid, quote banner, team gallery, process steps, portfolio grid, client logos, testimonials,
  service sections, FAQ (with FAQPage schema) and the contact form.
- **Posts** (Beyond the Desk) served at the root, like WordPress: `/<post-slug>/`.
- **Portfolio** collection with category filter and lightbox.
- **Enquiries**: contact form submissions (Turnstile-protected, emailed to `CONTACT_TO`).
- **SEO**: meta title/description/image and noindex per page, canonical URLs with trailing
  slashes, LocalBusiness JSON-LD (Site settings), sitemaps (`/sitemap.xml`), `robots.txt` with
  AI crawlers allowed, `/llms.txt`, and 301s for the old short URLs (`redirects.ts`, plus the
  Redirects collection in the admin).
- **Analytics**: GTM with Google Consent Mode v2 and a cookie banner.

## Local development

```bash
cp .env.example .env   # fill in DATABASE_URL and PAYLOAD_SECRET at least
npm install
npm run dev               # http://localhost:3000, admin at /admin
npm run seed:mmg          # import the content captured from the WordPress site (empty DB only)
```

## Deploying on Hostinger (Node.js web app)

1. hPanel → Websites → Add website → **Node.js app** → connect this GitHub repo, branch `main`.
2. Node 22, package manager **npm**, install `npm install`, build `npm run build`, start `npm run start`.
3. Add the environment variables from `.env.example`.
4. Deploy. The database schema is created automatically from `src/migrations` on first start.
5. Open `/admin`, create the first admin user, then open `/next/import/?start=1` to import the
   content (it runs in the background; reload `/next/import/` to watch progress).

After changing collections or blocks, run `npx payload migrate:create <name>` and commit the
migration.

## Migrations

Production uses the Garage S3 storage plugin, which adds a `_objectkey` column to `media`.
Always create migrations with the S3 variables set (dummy values are fine), for example:

    S3_BUCKET=x S3_ENDPOINT=http://localhost:9 S3_ACCESS_KEY_ID=x S3_SECRET_ACCESS_KEY=x npx payload migrate:create <name>

Otherwise the generated migration would drop that column.
