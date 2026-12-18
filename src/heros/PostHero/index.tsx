import Link from 'next/link'
import React from 'react'

import type { Post } from '@/payload-types'

import { Media } from '@/components/Media'

const ukDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Port_of_Spain' })

/**
 * Post header in the same style as the Beyond the Desk page: yellow band with the
 * category, title and date, then the photo in full (not cropped, no text over it).
 */
export const PostHero: React.FC<{ post: Post }> = ({ post }) => {
  const { categories, heroImage, publishedAt, title } = post
  const category = categories?.find((c) => typeof c === 'object' && c !== null)
  const categoryTitle = typeof category === 'object' && category ? category.title : 'Beyond the Desk'

  return (
    <header>
      <section className="relative overflow-hidden bg-[linear-gradient(120deg,#c19b00_0%,#e6c800_35%,#ffe300_60%)] px-6 pb-24 pt-14 text-center text-[#222]">
        <Link
          href="/beyond-the-desk/"
          className="inline-block rounded-full bg-black px-4 py-1 text-xs font-semibold uppercase tracking-wide text-white hover:text-brand focus-visible:text-brand"
        >
          {categoryTitle}
        </Link>
        <h1 className="mx-auto mt-6 max-w-4xl font-heading text-[clamp(1.9rem,4vw,3.25rem)] font-medium leading-tight !text-[#222]">
          {title}
        </h1>
        {publishedAt && (
          <p className="mt-4 font-heading text-sm">
            <time dateTime={publishedAt}>{ukDate(publishedAt)}</time>
          </p>
        )}
        <svg
          aria-hidden
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 h-[80px] w-full fill-white"
        >
          <path d="M0,120 L0,90 C300,60 520,10 1440,0 L1440,120 Z" />
        </svg>
      </section>
      {heroImage && typeof heroImage === 'object' && (
        <div className="mx-auto max-w-[900px] px-6 pt-4">
          <Media
            priority
            resource={heroImage}
            imgClassName="h-auto w-full rounded-sm shadow-[0_2px_10px_rgba(0,0,0,0.12)]"
            size="(max-width: 900px) 100vw, 900px"
          />
        </div>
      )}
    </header>
  )
}
