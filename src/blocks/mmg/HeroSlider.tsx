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
    const t = setInterval(() => {
      if (!document.documentElement.classList.contains('a11y-still')) setActive((a) => (a + 1) % count)
    }, 7000)
    return () => clearInterval(t)
  }, [count, paused])

  if (!count) return null

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Highlights"
      className="relative h-[100svh] min-h-[480px] overflow-hidden bg-black"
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
          <div className="absolute inset-0 bg-black/20" />
          <div className="relative mx-auto flex h-full max-w-[1440px] flex-col justify-center px-6 pb-[8vh] lg:px-10">
            <p className="font-heading text-[clamp(2.4rem,5.6vw,6.5rem)] font-bold uppercase leading-[1.05] text-white">
              {slide.heading}
            </p>
            {slide.subheading ? (
              <p className="mt-[clamp(1.5rem,8vh,7rem)] text-[clamp(1.1rem,1.9vw,1.75rem)] text-white">{slide.subheading}</p>
            ) : null}
            {slide.buttonLabel && slide.buttonLink ? (
              <Link
                href={slide.buttonLink}
                tabIndex={i === active ? 0 : -1}
                className="mt-6 w-fit rounded-full bg-black px-10 py-3.5 font-heading text-[15px] text-brand transition hover:bg-brand hover:text-black"
              >
                {slide.buttonLabel}
              </Link>
            ) : null}
          </div>
        </div>
      ))}
      {count > 1 ? (
        <div className="absolute bottom-[8vh] left-0 right-0 flex justify-center gap-3">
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
