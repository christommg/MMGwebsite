'use client'

import React, { useEffect, useState } from 'react'

import type { TestimonialsBlock } from '@/payload-types'

export const Testimonials: React.FC<TestimonialsBlock> = ({ heading, items }) => {
  const list = items || []
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (list.length < 2 || paused) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => {
      if (!document.documentElement.classList.contains('a11y-still')) setI((x) => (x + 1) % list.length)
    }, 9000)
    return () => clearInterval(t)
  }, [list.length, paused])

  if (!list.length) return null
  const t = list[i]

  return (
    <section
      className="relative bg-[#bfbfbf] px-6 py-20 text-center text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative mx-auto max-w-4xl">
        {heading ? <h2 className="section-title !text-brand">{heading}</h2> : null}
        <figure className="mt-8 min-h-[220px]" aria-live="polite">
          <blockquote className="text-[15px] leading-relaxed text-white">“{t.quote}”</blockquote>
          <figcaption className="mt-6 font-heading">
            <span className="block font-semibold text-brand">{t.name}</span>
            {t.role ? <span className="text-[15px] font-semibold italic text-white">{t.role}</span> : null}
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
