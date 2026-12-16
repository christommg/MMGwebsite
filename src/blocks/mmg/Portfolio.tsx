import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'

import type { Media, Portfolio, PortfolioGridBlock } from '@/payload-types'
import { portfolioCategories } from '@/collections/Portfolio'
import { SectionHeading } from './Sections'
import { PortfolioClient } from './Portfolio.client'

// Send only what the browser needs (keeps the page's data payload small).
const slimMedia = (m: number | Media | null | undefined) =>
  m && typeof m === 'object'
    ? ({
        id: m.id,
        url: m.url,
        alt: m.alt,
        width: m.width,
        height: m.height,
        updatedAt: m.updatedAt,
        sizes: { xlarge: { url: m.sizes?.xlarge?.url } },
      } as Media)
    : m
const slim = (p: Portfolio): Portfolio =>
  ({
    id: p.id,
    title: p.title,
    categories: p.categories,
    thumbnail: slimMedia(p.thumbnail),
    images: (p.images || []).map((x) => ({ id: x.id, image: slimMedia(x.image) })),
  }) as Portfolio

export const PortfolioGrid = async ({ anchor, heading, intro, limit }: PortfolioGridBlock) => {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'portfolio',
    depth: 2,
    limit: limit || 100,
    sort: 'sortOrder',
    pagination: false,
  })

  return (
    <section id={anchor || undefined} className="py-16">
      <div className="px-4">
        <SectionHeading heading={heading} intro={intro} />
      </div>
      <PortfolioClient items={docs.map(slim)} categories={[...portfolioCategories]} />
    </section>
  )
}
