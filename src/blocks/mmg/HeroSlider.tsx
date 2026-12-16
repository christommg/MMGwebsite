'use client'

import Link from 'next/link'
import React, { useEffect, useState } from 'react'

import type { HeroSliderBlock } from '@/payload-types'
import { Media } from '@/components/Media'

/** Lightweight replacement for Slider Revolution: CSS fade, first slide preloaded for LCP. */
export const HeroSlider: React.FC<HeroSliderBlock> = ({ slides }) => {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const count = slides?.length || 0

  useEffect(() => {
    if (count < 2 || paused) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setActive((a) => (a + 1) % count), 7000)
    return () => clearInterval(t)
  }, [count, paused])

  if (!count) return null

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Highlights"
      className="relative h-[70vh] min-h-[420px] max-h-[760px] overflow-hidden bg-black"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {slides!.map((slide, i) => (
        <div
          key={slide.id || i}
          role="group"
          aria-roledescription="slide"
          aria-label={`${i + 1} of ${count}`}
          aria-hidden={i !== active}
          className={`absolute inset-0 transition-opacity duration-1000 ${i === active ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        >
          <Media
            resource={slide.image}
            fill
            priority={i === 0}
            size="100vw"
            imgClassName="object-cover"
            pictureClassName="absolute inset-0"
          />
          <div className="absolute inset-0 bg-black/25" />
          <div className="relative mx-auto flex h-full max-w-[1600px] flex-col justify-center px-6 lg:px-12">
            <p className="font-heading text-[clamp(2.2rem,7vw,6rem)] font-extrabold uppercase leading-none text-white">
              {slide.heading}
            </p>
            {slide.subheading ? (
              <p className="mt-6 text-[clamp(1.1rem,2vw,1.6rem)] text-white">{slide.subheading}</p>
            ) : null}
            {slide.buttonLabel && slide.buttonLink ? (
              <Link
                href={slide.buttonLink}
                tabIndex={i === active ? 0 : -1}
                className="mt-8 w-fit rounded-full bg-black px-8 py-3 font-heading text-sm text-brand transition hover:bg-brand hover:text-black"
              >
                {slide.buttonLabel}
              </Link>
            ) : null}
          </div>
        </div>
      ))}
      {count > 1 ? (
        <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-3">
          {slides!.map((s, i) => (
            <button
              key={s.id || i}
              type="button"
              aria-label={`Show slide ${i + 1}`}
              aria-current={i === active}
              onClick={() => setActive(i)}
              className={`h-3 w-3 rounded-full border border-white ${i === active ? 'bg-brand' : 'bg-white/40'}`}
            />
          ))}
        </div>
      ) : null}
    </section>
  )
}
