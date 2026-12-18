import type { Metadata } from 'next'

import { PayloadRedirects } from '@/components/PayloadRedirects'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import Link from 'next/link'
import React, { cache } from 'react'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { RelatedPosts } from '@/blocks/RelatedPosts/Component'
import RichText from '@/components/RichText'
import { JsonLd } from '@/components/JsonLd'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PostHero } from '@/heros/PostHero'
import { RenderHero } from '@/heros/RenderHero'
import { generateMeta, pathFor } from '@/utilities/generateMeta'
import { getServerSideURL } from '@/utilities/getURL'
import PageClient from './page.client'

/**
 * Pages and blog posts share the root URL space (/web-development/, /some-post/),
 * exactly like the WordPress site, so no URL changes on migration.
 */
export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const [pages, posts] = await Promise.all(
    (['pages', 'posts'] as const).map((collection) =>
      payload.find({
        collection,
        draft: false,
        limit: 1000,
        overrideAccess: false,
        pagination: false,
        select: collection === 'pages' ? { slug: true, parentPath: true } : { slug: true },
      }),
    ),
  )
  return [...pages.docs, ...posts.docs]
    .filter((d) => d.slug && d.slug !== 'home' && !('parentPath' in d && d.parentPath))
    .map(({ slug }) => ({ slug }))
}

type Args = { params: Promise<{ slug?: string }> }

export default async function Page({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { slug = 'home' } = await paramsPromise
  const decodedSlug = decodeURIComponent(slug)
  const url = pathFor(decodedSlug)

  const page = await queryBySlug('pages', decodedSlug)
  if (page) {
    return (
      <article>
        <PageClient />
        <PayloadRedirects disableNotFound url={url} />
        {draft && <LivePreviewListener />}
        <RenderHero {...page.hero} />
        <RenderBlocks blocks={page.layout} />
      </article>
    )
  }

  const post = await queryBySlug('posts', decodedSlug)
  if (post) {
    const site = getServerSideURL()
    const image =
      post.heroImage && typeof post.heroImage === 'object' && post.heroImage.url
        ? site + post.heroImage.url
        : undefined
    return (
      <article className="pb-16">
        <PageClient />
        <PayloadRedirects disableNotFound url={url} />
        {draft && <LivePreviewListener />}
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: post.title,
            datePublished: post.publishedAt || post.createdAt,
            dateModified: post.updatedAt,
            mainEntityOfPage: site + url,
            ...(image ? { image } : {}),
            publisher: { '@type': 'Organization', name: 'Monster Media Group', url: site + '/' },
          }}
        />
        <PostHero post={post} />
        <div className="container pb-20 pt-10">
          <RichText className="mx-auto max-w-[48rem]" data={post.content} enableGutter={false} />
          <p className="mx-auto mt-12 max-w-[48rem]">
            <Link href="/beyond-the-desk/" className="btn-talk-sm inline-block rounded-full">
              ← More from Beyond the Desk
            </Link>
          </p>
          {post.relatedPosts && post.relatedPosts.length > 0 && (
            <RelatedPosts
              className="col-span-3 col-start-1 mt-12 max-w-[52rem] grid-rows-[2fr] lg:grid lg:grid-cols-subgrid"
              docs={post.relatedPosts.filter((p) => typeof p === 'object')}
            />
          )}
        </div>
      </article>
    )
  }

  return <PayloadRedirects url={url} />
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { slug = 'home' } = await paramsPromise
  const decodedSlug = decodeURIComponent(slug)
  const doc = (await queryBySlug('pages', decodedSlug)) || (await queryBySlug('posts', decodedSlug))
  return generateMeta({ doc })
}

const queryBySlug = cache(async <T extends 'pages' | 'posts'>(collection: T, slug: string) => {
  const { isEnabled: draft } = await draftMode()
  const payload = await getPayload({ config: configPromise })
  const result = await payload.find({
    collection,
    draft,
    limit: 1,
    pagination: false,
    overrideAccess: draft,
    where:
      collection === 'pages'
        ? {
            and: [
              { slug: { equals: slug } },
              { or: [{ parentPath: { exists: false } }, { parentPath: { equals: '' } }] },
            ],
          }
        : { slug: { equals: slug } },
  })
  return result.docs?.[0] || null
})
