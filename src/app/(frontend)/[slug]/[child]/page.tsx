import type { Metadata } from 'next'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import React, { cache } from 'react'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { RenderHero } from '@/heros/RenderHero'
import { generateMeta } from '@/utilities/generateMeta'

/** Pages with a parent folder, e.g. /join_our_team/senior-web-developer/ */
export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'pages',
    draft: false,
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    select: { slug: true, parentPath: true },
    where: { parentPath: { exists: true } },
  })
  return docs
    .filter((d) => d.parentPath && d.slug)
    .map((d) => ({ slug: d.parentPath!, child: d.slug! }))
}

type Args = { params: Promise<{ slug: string; child: string }> }

export default async function ChildPage({ params }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { slug, child } = await params
  const page = await query(decodeURIComponent(slug), decodeURIComponent(child))
  if (!page) notFound()
  return (
    <article>
      {draft && <LivePreviewListener />}
      <RenderHero {...page.hero} />
      <RenderBlocks blocks={page.layout} />
    </article>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug, child } = await params
  return generateMeta({ doc: await query(decodeURIComponent(slug), decodeURIComponent(child)) })
}

const query = cache(async (parentPath: string, slug: string) => {
  const { isEnabled: draft } = await draftMode()
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'pages',
    draft,
    limit: 1,
    pagination: false,
    overrideAccess: draft,
    where: { and: [{ slug: { equals: slug } }, { parentPath: { equals: parentPath } }] },
  })
  return docs[0] || null
})
