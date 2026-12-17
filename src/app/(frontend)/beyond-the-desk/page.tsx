import configPromise from '@payload-config'
import type { Metadata } from 'next'
import Link from 'next/link'
import { getPayload } from 'payload'
import React from 'react'

import { Media } from '@/components/Media'
import { getServerSideURL } from '@/utilities/getURL'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

export const revalidate = 600

const title = 'Beyond the Desk: Community Work | Monster Media Group'
const description =
  'How the Monster Media Group team gives back in Trinidad and Tobago: meals, school supplies, clothing and medical aid for people in our community.'

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: `${getServerSideURL()}/beyond-the-desk/` },
  openGraph: mergeOpenGraph({ title, description, url: '/beyond-the-desk/' }),
}

// Plain text from a Lexical document, for the card excerpts.
const plain = (node: unknown): string => {
  if (!node || typeof node !== 'object') return ''
  const n = node as { text?: string; children?: unknown[]; root?: unknown }
  if (n.root) return plain(n.root)
  if (typeof n.text === 'string') return n.text
  return (n.children || []).map(plain).join(' ')
}
const excerpt = (s: string, max = 200) => {
  const t = s.replace(/\s+/g, ' ').trim()
  return t.length > max ? `${t.slice(0, t.lastIndexOf(' ', max))}…` : t
}

export default async function BeyondTheDesk() {
  const payload = await getPayload({ config: configPromise })
  const posts = await payload.find({
    collection: 'posts',
    depth: 1,
    limit: 100,
    sort: '-publishedAt',
    where: { _status: { equals: 'published' } },
    select: { title: true, slug: true, heroImage: true, publishedAt: true, content: true },
  })

  return (
    <article>
      <section className="relative overflow-hidden bg-[linear-gradient(120deg,#c19b00_0%,#e6c800_35%,#ffe300_60%)] px-6 pb-28 pt-14 text-center text-[#222]">
        <h1 className="font-heading text-[clamp(2rem,4vw,3.25rem)] font-medium !text-[#222]">Beyond the Desk</h1>
        <div className="mx-auto mt-6 max-w-5xl space-y-6 font-heading text-[clamp(0.95rem,1.2vw,1.1rem)] capitalize leading-snug">
          <p>
            At Monster Media, our commitment roars louder than office chatter and reaches beyond our screens. We’re not just
            coworkers—we’re a pride of Community Monsters, turning workday passion into real-world compassion.
          </p>
          <p>
            Every donated meal nourishes. Every backpack filled with books and stationery unlocks potential. Every piece of
            clothing delivers dignity. Every medical aid package brings relief. Together, we’re creating a ripple
            effect—proving that teams who excel at work can also transform lives off the clock.
          </p>
          <p>This is where corporate culture meets community care</p>
        </div>
        <svg
          aria-hidden
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 h-[80px] w-full fill-white"
        >
          <path d="M0,120 L0,90 C300,60 520,10 1440,0 L1440,120 Z" />
        </svg>
      </section>

      <ul className="mx-auto grid max-w-[1320px] gap-6 px-6 py-16 sm:grid-cols-2 lg:grid-cols-3">
        {posts.docs.map((p) => (
          <li key={p.id} className="flex flex-col overflow-hidden rounded-sm bg-white shadow-[0_2px_10px_rgba(0,0,0,0.12)]">
            <Link href={`/${p.slug}/`} className="group flex flex-1 flex-col">
              <div className="relative aspect-[5/3] overflow-hidden bg-panel">
                {p.heroImage ? (
                  <Media
                    resource={p.heroImage}
                    fill
                    size="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    imgClassName="object-cover transition duration-500 group-hover:scale-105"
                    pictureClassName="absolute inset-0"
                  />
                ) : null}
                <span className="absolute left-4 top-4 rounded-sm bg-black px-2 py-1 text-[11px] text-white">
                  Beyond The Desk
                </span>
              </div>
              <div className="flex flex-1 flex-col px-7 pb-5 pt-6 text-center">
                <h2 className="font-heading text-xl font-medium leading-snug">{p.title}</h2>
                <p className="mt-3 flex-1 text-sm leading-relaxed">{excerpt(plain(p.content))}</p>
              </div>
              {p.publishedAt ? (
                <p className="border-t border-black/5 py-3 text-center text-xs text-[#aaa]">
                  {new Date(p.publishedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </article>
  )
}
