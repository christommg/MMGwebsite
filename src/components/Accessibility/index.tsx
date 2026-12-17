'use client'

import React, { useEffect, useRef, useState } from 'react'

const KEY = 'mmg-a11y'

type Settings = {
  zoom: 0 | 1 | 2 | 3
  contrast: boolean
  grayscale: boolean
  links: boolean
  font: boolean
  spacing: boolean
  still: boolean
  cursor: boolean
}
const DEFAULTS: Settings = {
  zoom: 0,
  contrast: false,
  grayscale: false,
  links: false,
  font: false,
  spacing: false,
  still: false,
  cursor: false,
}
const TOGGLES: { key: Exclude<keyof Settings, 'zoom'>; label: string; hint: string }[] = [
  { key: 'contrast', label: 'High contrast', hint: 'Stronger colours' },
  { key: 'grayscale', label: 'Monochrome', hint: 'Remove colour' },
  { key: 'links', label: 'Highlight links', hint: 'Underline and outline links' },
  { key: 'font', label: 'Readable font', hint: 'Plain, easy-to-read letters' },
  { key: 'spacing', label: 'Text spacing', hint: 'More space between lines and words' },
  { key: 'still', label: 'Stop animations', hint: 'Pause sliders and motion' },
  { key: 'cursor', label: 'Big cursor', hint: 'Larger mouse pointer' },
]

/** Applies the saved settings as classes on <html>. Runs before paint via the inline script below. */
const apply = (s: Settings) => {
  const c = document.documentElement.classList
  c.remove('a11y-zoom-1', 'a11y-zoom-2', 'a11y-zoom-3')
  if (s.zoom) c.add(`a11y-zoom-${s.zoom}`)
  for (const t of TOGGLES) c.toggle(`a11y-${t.key}`, s[t.key])
}

export const a11yBootScript = `document.documentElement.classList.add('js');try{var s=JSON.parse(localStorage.getItem('${KEY}')||'null');if(s){var c=document.documentElement.classList;if(s.zoom)c.add('a11y-zoom-'+s.zoom);['contrast','grayscale','links','font','spacing','still','cursor'].forEach(function(k){if(s[k])c.add('a11y-'+k)})}}catch(e){}`

/** Accessibility toolbar: text size, contrast, monochrome, link highlight, readable font, spacing, motion, cursor. */
export const AccessibilityWidget: React.FC = () => {
  const [open, setOpen] = useState(false)
  const [s, setS] = useState<Settings>(DEFAULTS)
  const panel = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null')
      if (saved) setS({ ...DEFAULTS, ...saved })
    } catch {}
  }, [])

  const update = (next: Settings) => {
    setS(next)
    apply(next)
    localStorage.setItem(KEY, JSON.stringify(next))
  }

  useEffect(() => {
    if (!open) return
    panel.current?.querySelector<HTMLElement>('button')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        button.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const tile = (on: boolean) =>
    `flex flex-col items-start rounded-xl border p-3 text-left text-sm transition ${on ? 'border-black bg-brand text-black' : 'border-black/10 bg-white text-ink hover:border-black/40'}`

  return (
    <div className="a11y-widget fixed bottom-4 left-4 z-[60]">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="a11y-panel"
        onClick={() => setOpen((o) => !o)}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-brand text-black shadow-lg ring-black/80 transition hover:scale-105 focus-visible:ring-4"
      >
        <span className="sr-only">Accessibility options</span>
        <svg aria-hidden viewBox="0 0 448 512" className="h-7 w-7 fill-current">
          <path d="M224 48a48 48 0 1 0 0 96 48 48 0 1 0 0-96zM30.6 158.4c-12.7-3.4-25.8 4.1-29.3 16.8s4.1 25.8 16.8 29.3L128 234.7 128 480c0 17.7 14.3 32 32 32s32-14.3 32-32l0-128 64 0 0 128c0 17.7 14.3 32 32 32s32-14.3 32-32l0-245.3 109.9-30.2c12.7-3.5 20.2-16.6 16.8-29.3s-16.6-20.2-29.3-16.8L271.4 189.8C256 194 240 196 224 196s-32-2-47.4-6.2L30.6 158.4z" />
        </svg>
      </button>
      {open ? (
        <div
          ref={panel}
          id="a11y-panel"
          role="dialog"
          aria-label="Accessibility options"
          className="absolute bottom-16 left-0 max-h-[75vh] w-[min(340px,calc(100vw-2rem))] overflow-auto rounded-2xl bg-white p-4 shadow-2xl ring-1 ring-black/10"
        >
          <div className="mb-3 flex items-center justify-between">
            <p className="font-heading text-base font-semibold text-ink">Accessibility</p>
            <button type="button" onClick={() => setOpen(false)} className="rounded-full px-2 text-xl leading-none text-ink hover:bg-panel" aria-label="Close accessibility options">
              ×
            </button>
          </div>
          <div className="mb-3 rounded-xl border border-black/10 p-3">
            <p className="mb-2 text-sm text-ink">Text size</p>
            <div className="flex items-center gap-2" role="group" aria-label="Text size">
              <button
                type="button"
                disabled={s.zoom === 0}
                onClick={() => update({ ...s, zoom: (s.zoom - 1) as Settings['zoom'] })}
                className="h-9 w-9 rounded-full border border-black/20 text-lg disabled:opacity-40"
                aria-label="Smaller text"
              >
                −
              </button>
              <span className="flex-1 text-center text-sm" aria-live="polite">
                {[100, 115, 130, 150][s.zoom]}%
              </span>
              <button
                type="button"
                disabled={s.zoom === 3}
                onClick={() => update({ ...s, zoom: (s.zoom + 1) as Settings['zoom'] })}
                className="h-9 w-9 rounded-full border border-black/20 text-lg disabled:opacity-40"
                aria-label="Bigger text"
              >
                +
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {TOGGLES.map((t) => (
              <button key={t.key} type="button" aria-pressed={s[t.key]} onClick={() => update({ ...s, [t.key]: !s[t.key] })} className={tile(s[t.key])}>
                <span className="font-semibold">{t.label}</span>
                <span className="text-xs opacity-75">{t.hint}</span>
              </button>
            ))}
          </div>
          <button type="button" onClick={() => update(DEFAULTS)} className="mt-3 w-full rounded-full bg-black py-2 text-sm text-white hover:bg-ink">
            Reset all
          </button>
        </div>
      ) : null}
    </div>
  )
}
