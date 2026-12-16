'use client'

import React, { useEffect, useState } from 'react'

import type { TestimonialsBlock } from '@/payload-types'
import { getMediaUrl } from '@/utilities/getMediaUrl'

export const Testimonials: React.FC<TestimonialsBlock> = ({ heading, background, items }) => {
  const list = items || []
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (list.length < 2 || paused) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setI((x) => (x + 1) % list.length), 9000)
    return () => clearInterval(t)
  }, [list.length, paused])

  if (!list.length) return null
  const bg =
    background && typeof background === 'object' && background.url
      ? getMediaUrl(background.sizes?.xlarge?.url || background.url, background.updatedAt)
      : undefined
  const t = list[i]

  return (
    <section
      className="relative bg-black bg-cover bg-fixed bg-center px-6 py-20 text-center text-white"
      style={bg ? { backgroundImage: `url(${bg})` } : undefined}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="absolute inset-0 bg-black/60" />
      <div className="relative mx-auto max-w-4xl">
        {heading ? <h2 className="section-title !text-white">{heading}</h2> : null}
        <figure className="mt-8 min-h-[220px]" aria-live="polite">
          <blockquote className="text-lg leading-relaxed text-white/95">“{t.quote}”</blockquote>
          <figcaption className="mt-6 font-heading">
            <span className="block font-semibold text-brand">{t.name}</span>
            {t.role ? <span className="text-sm text-white/85">{t.role}</span> : null}
          </figcaption>
        </figure>
        {list.length > 1 ? (
          <div className="mt-6 flex justify-center gap-3">
            {list.map((x, n) => (
              <button
                key={x.id || n}
                type="button"
                aria-label={`Show testimonial from ${x.name}`}
                aria-current={n === i}
                onClick={() => setI(n)}
                className={`h-3 w-3 rounded-full border border-white ${n === i ? 'bg-brand' : 'bg-white/40'}`}
              />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  )
}
