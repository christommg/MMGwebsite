'use client'

import React, { useEffect, useRef, useState } from 'react'

/** Slides its content in from the left when it scrolls into view (like Elementor's fadeInLeft). */
export const SlideIn: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.classList.contains('a11y-still') ||
      !('IntersectionObserver' in window)
    ) {
      setShown(true)
      return
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true)
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={ref} className={`slide-in ${shown ? 'slide-in-shown' : ''}`}>
      {children}
    </div>
  )
}
