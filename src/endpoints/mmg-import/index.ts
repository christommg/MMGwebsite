/**
 * Imports the Monster Media Group content (pages, posts, portfolio, menus, settings)
 * into an EMPTY Payload database, downloading images from the live WordPress site.
 *
 * Run it either from the command line (pnpm seed:mmg [--force]) or, on hosting without
 * a shell, by visiting /next/import/ while logged in to /admin as an admin.
 * It refuses to run if pages already exist, unless forced.
 *
 * Content was captured from https://monstermediagroup.com on 16 Dec 2026 (./data/*.json).
 */
import { convertHTMLToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import { JSDOM } from 'jsdom'
import type { Payload } from 'payload'

import content from './data/content.json'
import posts from './data/posts.json'

const ctx = { disableRevalidate: true }

// ---------- Lexical helpers ----------
type Node = Record<string, unknown>
const text = (t: string, format = 0): Node => ({ type: 'text', text: t, format, detail: 0, mode: 'normal', style: '', version: 1 })
const el = (type: string, children: Node[], extra: Node = {}): Node => ({ type, children, direction: 'ltr', format: '', indent: 0, version: 1, ...extra })
const para = (t: string) => el('paragraph', [text(t)], { textFormat: 0, textStyle: '' })
const heading = (tag: string, t: string) => el('heading', [text(t)], { tag })
const link = (label: string, url: string) =>
  el('paragraph', [el('link', [text(label)], { fields: { linkType: 'custom', url, newTab: false }, id: Math.random().toString(36).slice(2) })], { textFormat: 0, textStyle: '' })
const list = (items: string[]) =>
  el('list', items.map((t, i) => el('listitem', [text(t)], { value: i + 1 })), { listType: 'bullet', start: 1, tag: 'ul' })
const root = (children: Node[]) => ({ root: el('root', children) })

/** Paragraph strings → lexical, grouping "• " lines into bullet lists. */
function paragraphsToLexical(ps: string[]) {
  const out: Node[] = []
  let bullets: string[] = []
  const flush = () => {
    if (bullets.length) out.push(list(bullets))
    bullets = []
  }
  for (const p of ps) {
    if (p.startsWith('• ')) bullets.push(p.slice(2))
    else {
      flush()
      out.push(para(p))
    }
  }
  flush()
  return root(out)
}

function blocksToLexical(blocks: Array<{ t: string; text: string; href?: string }>) {
  const out: Node[] = []
  let bullets: string[] = []
  const flush = () => {
    if (bullets.length) out.push(list(bullets))
    bullets = []
  }
  for (const b of blocks) {
    if (b.t === 'li') {
      bullets.push(b.text)
      continue
    }
    flush()
    if (b.href) out.push(link(b.text, b.href))
    else if (/^h[1-4]$/.test(b.t)) out.push(heading(b.t === 'h1' ? 'h2' : b.t, b.text))
    else out.push(para(b.text))
  }
  flush()
  return root(out)
}

// ---------- Media ----------
const mediaCache = new Map<string, number>()
async function media(payload: Payload, url: string | undefined, alt = ''): Promise<number | undefined> {
  if (!url) return undefined
  if (mediaCache.has(url)) return mediaCache.get(url)
  // WordPress reuses file names across months (thumbnail-1.jpg in 2024/04 and 2025/05),
  // so keep the upload month in the name to stop different images being merged.
  const base = decodeURIComponent(url.split('/').pop()!.split('?')[0])
  const month = url.match(/\/uploads\/(\d{4})\/(\d{2})\//)
  const name = month ? `${month[1]}-${month[2]}-${base}` : base
  const existing = await payload.find({ collection: 'media', where: { filename: { equals: name } }, limit: 1, depth: 0 })
  if (existing.docs[0]) {
    mediaCache.set(url, existing.docs[0].id)
    return existing.docs[0].id
  }
  const res = await fetch(url)
  if (!res.ok) {
    payload.logger.warn(`Could not download ${url} (${res.status})`)
    return undefined
  }
  const data = Buffer.from(await res.arrayBuffer())
  const doc = await payload.create({
    collection: 'media',
    data: { alt },
    file: { data, mimetype: res.headers.get('content-type') || 'image/jpeg', name, size: data.length },
    context: { ...ctx },
  })
  mediaCache.set(url, doc.id)
  return doc.id
}

// ---------- Blocks ----------
async function buildBlock(payload: Payload, b: Record<string, any>, page: Record<string, any>) {
  switch (b.type) {
    case 'heroSlider':
      return {
        blockType: 'heroSlider',
        slides: await Promise.all(
          b.slides.map(async (s: any) => ({ ...s, image: await media(payload, s.image, s.imageAlt) })),
        ),
      }
    case 'serviceIconNav':
      return {
        blockType: 'serviceIconNav',
        items: await Promise.all(b.items.map(async (it: any) => ({ label: it.label, link: it.link, icon: await media(payload, it.icon, it.iconAlt) }))),
      }
    case 'pageIntro':
      return { blockType: 'pageIntro', heading: b.heading, subheading: b.subheading || '', style: b.style, anchor: b.anchor }
    case 'expertiseGrid':
      return {
        blockType: 'expertiseGrid',
        anchor: b.anchor,
        heading: b.heading,
        intro: b.intro,
        items: await Promise.all(b.items.map(async (it: any) => ({ ...it, icon: await media(payload, it.icon, it.iconAlt) }))),
      }
    case 'quoteBanner':
      return { blockType: 'quoteBanner', quote: b.quote, author: b.author, role: b.role, background: await media(payload, b.background) }
    case 'teamGallery':
      return {
        blockType: 'teamGallery',
        anchor: b.anchor,
        heading: b.heading,
        intro: b.intro,
        members: await Promise.all(b.members.map(async (m: any) => ({ name: m.name, photo: await media(payload, m.photo, `${m.name}, Monster Media Group team`) }))),
      }
    case 'processSteps':
      return { blockType: 'processSteps', anchor: b.anchor, heading: b.heading, intro: b.intro, steps: b.steps }
    case 'portfolioGrid':
      return { blockType: 'portfolioGrid', anchor: b.anchor, heading: b.heading, intro: b.intro }
    case 'clientLogos':
      return {
        blockType: 'clientLogos',
        heading: b.heading,
        logos: (await Promise.all(b.logos.map(async (l: any) => ({ name: l.name, logo: await media(payload, l.logo, `${l.name} logo`) })))).filter((l) => l.logo),
      }
    case 'testimonials':
      return { blockType: 'testimonials', heading: b.heading, background: await media(payload, b.background), items: b.items }
    case 'serviceSection':
      return {
        blockType: 'serviceSection',
        heading: b.heading,
        body: paragraphsToLexical(b.paragraphs),
        image: await media(payload, b.image, b.heading),
        imagePosition: b.imagePosition,
        buttonLabel: "LET'S TALK",
        buttonLink: '/#contact',
      }
    case 'faq':
      return { blockType: 'faq', anchor: 'faq', heading: b.heading, intro: b.intro, items: b.items }
    case 'contactForm':
      return {
        blockType: 'contactForm',
        anchor: 'contact',
        heading: b.heading || "LET'S TALK",
        intro: b.intro || 'Tell us about your project. Your first consultation is free.',
        interests: (b.interests || ['Advertising', 'Social Media', 'Data Science', 'Web Development', 'App Development', 'Digital Advertising']).map((label: string) => ({ label })),
        submitLabel: 'Let the magic begin',
      }
    case 'richContent': {
      const blocks = [...b.content]
      // Job listing page: turn job titles into links to their pages
      if (page.slug === 'join_our_team') {
        const jobs: Record<string, string> = {
          'SENIOR WEB DEVELOPER': 'senior-web-developer',
          'JUNIOR WEB DEVELOPER': 'junior-web-developer',
          'SOCIAL MEDIA MANAGERS / CONTENT CREATORS': 'social-media-managers-and-or-content-creators',
          'ADMINISTRATIVE ASSISTANT': 'administrative-assistant',
        }
        for (const x of blocks) if (jobs[x.text]) x.href = `/join_our_team/${jobs[x.text]}/`
      }
      const image = await media(payload, b.image, page.title)
      return [
        ...(image ? [{ blockType: 'mediaBlock', media: image }] : []),
        { blockType: 'content', columns: [{ size: 'full', richText: blocksToLexical(blocks) }] },
      ]
    }
  }
  throw new Error(`Unknown block ${b.type}`)
}

const exists = async (payload: Payload, collection: 'pages' | 'posts' | 'portfolio', field: string, value: string) =>
  (await payload.count({ collection, where: { [field]: { equals: value } } as never })).totalDocs > 0

async function importPortfolioItem(payload: Payload, p: (typeof content.portfolio)[number]) {
  if (await exists(payload, 'portfolio', 'title', p.title)) return
  const thumbnail = await media(payload, p.thumbnail, p.title)
  if (!thumbnail) return
  const images = []
  for (const u of p.images) {
    const id = await media(payload, u, p.title)
    if (id) images.push({ image: id })
  }
  await payload.create({ collection: 'portfolio', data: { title: p.title, categories: p.categories as never, thumbnail, images, sortOrder: p.sortOrder }, context: { ...ctx } })
}

async function importPage(payload: Payload, page: (typeof content.pages)[number]) {
  if (await exists(payload, 'pages', 'slug', page.slug)) return
  const layout = []
  for (const b of page.layout) {
    const built = await buildBlock(payload, b as never, page as never)
    layout.push(...(Array.isArray(built) ? built : [built]))
  }
  await payload.create({
    collection: 'pages',
    data: {
      title: page.title,
      slug: page.slug,
      parentPath: (page as { parent?: string }).parent || undefined,
      hero: { type: 'none' },
      layout,
      meta: { title: page.meta.title, description: page.meta.description, noindex: (page.meta as { noindex?: boolean }).noindex },
      _status: 'published',
    } as never,
    context: { ...ctx },
  })
}

async function importPost(payload: Payload, p: (typeof posts)[number]) {
  // by title: some WordPress slugs are reformatted when saved
  if (await exists(payload, 'posts', 'title', p.title)) return
  const editorConfig = await editorConfigFactory.default({ config: payload.config })
  const heroImage = await media(payload, p.image ?? undefined, p.imageAlt)
  await payload.create({
    collection: 'posts',
    data: {
      title: p.title,
      slug: p.slug,
      content: convertHTMLToLexical({ editorConfig, html: p.html.replace(/<(\/?)h[56]\b/g, '<$1h4'), JSDOM }),
      heroImage,
      publishedAt: new Date(p.date).toISOString(),
      meta: { title: p.metaTitle, description: p.metaDescription, image: heroImage },
      _status: 'published',
    } as never,
    context: { ...ctx },
  })
}

async function importGlobals(payload: Payload) {
  const custom = (label: string, url: string) => ({ link: { type: 'custom', label, url } })
  await payload.updateGlobal({
    slug: 'header',
    data: {
      navItems: [
        custom('Our Expertise', '/#about'),
        custom('Get to Know Us', '/#team'),
        custom('Our Winning Formula', '/#services'),
        custom("What We've Created", '/#portfolio'),
        custom("Let's Talk", '/#contact'),
        custom('Join Our Team', '/join_our_team/'),
        custom('Beyond the Desk', '/beyond-the-desk/'),
        custom('Our Thoughts', 'https://blog.monstermediagroup.com/'),
      ],
    } as never,
    context: { ...ctx },
  })
  await payload.updateGlobal({
    slug: 'footer',
    data: { navItems: [custom('Privacy Policy', '/privacy-policy/')] } as never,
    context: { ...ctx },
  })
  await payload.updateGlobal({
    slug: 'siteSettings',
    data: {
      businessName: 'Monster Media Group',
      address: '#18 Francis Road, Maraval, 120101, Trinidad and Tobago, West Indies',
      phone: '+1-868-227-6418',
      socials: [
        { label: 'Facebook', url: 'https://www.facebook.com/monstermediagroupltd/' },
        { label: 'LinkedIn', url: 'https://www.linkedin.com/company/monster-media-group-limited' },
      ],
      wazeUrl: 'https://www.waze.com/ul?ll=10.68231657%2C-61.52900577&navigate=yes&zoom=17',
      googleMapsUrl: 'https://www.google.com/maps/place/Monster+Media+Group/@10.682075,-61.5290659,21z',
      organisationSchema: content.organisationSchema,
    },
    context: { ...ctx },
  })
}

/**
 * The import as a list of small steps. Each step is short (one page, a few posts or
 * portfolio items) and safe to repeat: anything already imported is skipped.
 * This lets hosting with short request limits run it one step per request.
 */
type Step = { label: string; run: (payload: Payload) => Promise<void> }
const chunk = <T,>(arr: T[], n: number) => Array.from({ length: Math.ceil(arr.length / n) }, (_, i) => arr.slice(i * n, i * n + n))

export const importSteps: Step[] = [
  ...chunk(content.portfolio, 3).map((items, i) => ({
    label: `Portfolio ${i * 3 + 1}-${i * 3 + items.length} of ${content.portfolio.length}`,
    run: async (payload: Payload) => {
      for (const p of items) await importPortfolioItem(payload, p)
    },
  })),
  ...content.pages.map((page) => ({ label: `Page: ${page.slug}`, run: (payload: Payload) => importPage(payload, page) })),
  ...chunk(posts, 4).map((items, i) => ({
    label: `Posts ${i * 4 + 1}-${i * 4 + items.length} of ${posts.length}`,
    run: async (payload: Payload) => {
      for (const p of items) await importPost(payload, p)
    },
  })),
  { label: 'Menus and site settings', run: importGlobals },
]

export async function clearImported(payload: Payload) {
  for (const collection of ['pages', 'posts', 'portfolio'] as const) {
    await payload.delete({ collection, where: { id: { exists: true } }, context: { ...ctx } })
  }
}

/**
 * Deletes up to `limit` imported documents (pages, posts, portfolio, then media) and
 * reports how many are left, so a browser can call it repeatedly within request limits.
 */
export async function resetBatch(payload: Payload, limit = 25) {
  let left = limit
  for (const collection of ['pages', 'posts', 'portfolio', 'media'] as const) {
    if (left <= 0) break
    const found = await payload.find({ collection, limit: left, depth: 0, pagination: false })
    for (const doc of found.docs) {
      await payload.delete({ collection, id: doc.id, context: { ...ctx } })
      left--
    }
  }
  mediaCache.clear()
  let remaining = 0
  for (const collection of ['pages', 'posts', 'portfolio', 'media'] as const)
    remaining += (await payload.count({ collection })).totalDocs
  return { deleted: limit - left, remaining }
}

/** Runs every step in one go (command line). */
export async function importMMG(payload: Payload, { force = false } = {}) {
  if (force) await clearImported(payload)
  for (const step of importSteps) {
    await step.run(payload)
    payload.logger.info(step.label)
  }
  payload.logger.info('MMG content imported.')
  return { pages: content.pages.length, posts: posts.length, portfolio: content.portfolio.length }
}
