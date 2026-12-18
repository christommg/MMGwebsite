import configPromise from '@payload-config'
import { getPayload } from 'payload'

/**
 * Contact form endpoint. Verifies Cloudflare Turnstile, stores the enquiry in the
 * Enquiries collection and emails it to CONTACT_TO (when SendGrid or SMTP is configured).
 */

const str = (v: unknown, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  )

async function verifyTurnstile(token: string, ip: string | null) {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return process.env.NODE_ENV !== 'production' // allow local testing without keys
  const body = new URLSearchParams({ secret, response: token })
  if (ip) body.set('remoteip', ip)
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body,
  })
  const json = (await res.json()) as { success?: boolean }
  return Boolean(json.success)
}

// Simple per-IP limit (in memory, per server process): 5 enquiries per 10 minutes.
const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 5
const hits = new Map<string, number[]>()
const rateLimited = (key: string) => {
  const now = Date.now()
  const recent = (hits.get(key) || []).filter((t) => now - t < WINDOW_MS)
  recent.push(now)
  hits.set(key, recent)
  if (hits.size > 5000)
    for (const [k, v] of hits) if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k)
  return recent.length > MAX_PER_WINDOW
}

export async function POST(req: Request) {
  const ip =
    req.headers.get('cf-connecting-ip') ||
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    null
  if (rateLimited(ip || 'unknown')) {
    return Response.json(
      { error: 'Too many messages from this connection. Please try again later.' },
      { status: 429 },
    )
  }
  if (Number(req.headers.get('content-length') || 0) > 20_000) {
    return Response.json({ error: 'Message too long.' }, { status: 413 })
  }
  let data: Record<string, unknown>
  try {
    data = await req.json()
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  // Honeypot: bots fill the hidden "company" field. Pretend success.
  if (str(data.company)) return Response.json({ ok: true })

  const enquiry = {
    fullName: str(data.fullName, 200),
    organisation: str(data.organisation, 200),
    email: str(data.email, 200),
    phone: str(data.phone, 50),
    website: str(data.website, 300),
    websiteOfInterest: str(data.websiteOfInterest, 300),
    interests: Array.isArray(data.interests)
      ? data.interests
          .map((i) => str(i, 80))
          .filter(Boolean)
          .slice(0, 20)
      : [],
    brief: str(data.brief, 5000),
    pageUrl: str(data.pageUrl, 500),
  }

  if (!enquiry.fullName || !enquiry.organisation || !enquiry.phone || !enquiry.brief) {
    return Response.json({ error: 'Please fill in all required fields.' }, { status: 400 })
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enquiry.email)) {
    return Response.json({ error: 'Please enter a valid email address.' }, { status: 400 })
  }

  if (!(await verifyTurnstile(str(data.token, 2048), ip))) {
    return Response.json(
      { error: 'Please complete the security check and try again.' },
      { status: 400 },
    )
  }

  const payload = await getPayload({ config: configPromise })
  await payload.create({ collection: 'enquiries', data: enquiry, overrideAccess: true })

  const to = process.env.CONTACT_TO
  if (to && (process.env.SENDGRID_API_KEY || process.env.SMTP_HOST)) {
    const rows = Object.entries(enquiry)
      .map(
        ([k, v]) =>
          `<tr><th align="left" style="padding:4px 12px 4px 0">${esc(k)}</th><td>${esc(Array.isArray(v) ? v.join(', ') : v).replace(/\n/g, '<br>')}</td></tr>`,
      )
      .join('')
    try {
      await payload.sendEmail({
        to,
        replyTo: enquiry.email,
        subject: `New enquiry: ${enquiry.fullName} (${enquiry.organisation})`,
        html: `<p>A new enquiry came in from the website.</p><table>${rows}</table>`,
      })
    } catch (err) {
      payload.logger.error({ err }, 'Contact email failed (enquiry was saved)')
    }
  }

  return Response.json({ ok: true })
}
