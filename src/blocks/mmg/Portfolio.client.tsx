'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'

import type { Media as MediaType, Portfolio } from '@/payload-types'
import { Media } from '@/components/Media'
import { getMediaUrl } from '@/utilities/getMediaUrl'

const urlOf = (m: number | MediaType | null | undefined) =>
  m && typeof m === 'object' && m.url ? getMediaUrl(m.sizes?.xlarge?.url || m.url, m.updatedAt) : ''

export const PortfolioClient: React.FC<{ items: Portfolio[]; categories: string[] }> = ({
  items,
  categories,
}) => {
  const [filter, setFilter] = useState<string>('All')
  const [open, setOpen] = useState<{ item: Portfolio; index: number } | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)

  const shown = filter === 'All' ? items : items.filter((it) => it.categories?.includes(filter as never))

  useEffect(() => {
    if (open) dialog.current?.showModal()
    else dialog.current?.close()
  }, [open])

  const images = open ? (open.item.images || []).map((x) => x.image) : []
  const step = useCallback(
    (d: number) =>
      setOpen((o) => (o ? { ...o, index: (o.index + d + images.length) % images.length } : o)),
    [images.length],
  )

  return (
    <>
      <div role="group" aria-label="Filter work" className="mb-8 flex flex-wrap justify-center gap-2 px-4">
        {['All', ...categories].map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={filter === c}
            onClick={() => setFilter(c)}
            className={`border px-1.5 py-0.5 font-heading text-[11px] font-bold uppercase ${filter === c ? 'border-brand text-brand' : 'border-ink text-ink hover:border-brand hover:text-brand'}`}
          >
            {c}
          </button>
        ))}
      </div>
      <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
        {shown.map((it) => (
          <li key={it.id}>
            <button
              type="button"
              onClick={() => it.images?.length && setOpen({ item: it, index: 0 })}
              className="group relative block aspect-square w-full overflow-hidden"
              aria-label={`View ${it.title}`}
            >
              <Media
                resource={it.thumbnail}
                fill
                size="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                imgClassName="object-cover transition duration-500 group-hover:scale-105"
                pictureClassName="absolute inset-0"
              />
              <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-brand/90 p-3 font-heading text-sm font-bold uppercase text-black opacity-0 transition duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                <svg aria-hidden viewBox="0 0 512 512" className="h-6 w-6 fill-current">
                  <path d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376c-34.4 25.2-76.8 40-122.7 40C93.1 416 0 322.9 0 208S93.1 0 208 0S416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z" />
                </svg>
                {it.title}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === dialog.current && setOpen(null)}
        className="m-auto max-h-[92vh] max-w-[92vw] bg-transparent p-0 backdrop:bg-black/85"
        aria-label={open?.item.title || 'Portfolio item'}
      >
        {open ? (
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={urlOf(images[open.index])}
              alt={open.item.title}
              className="max-h-[85vh] max-w-[92vw] object-contain"
            />
            <div className="mt-2 flex items-center justify-between text-white">
              <span className="font-heading text-sm">
                {open.item.title}
                {images.length > 1 ? ` (${open.index + 1}/${images.length})` : ''}
              </span>
              <span className="flex gap-2">
                {images.length > 1 ? (
                  <>
                    <button type="button" onClick={() => step(-1)} className="px-3 py-1 hover:text-brand">
                      ‹ Prev
                    </button>
                    <button type="button" onClick={() => step(1)} className="px-3 py-1 hover:text-brand">
                      Next ›
                    </button>
                  </>
                ) : null}
                <button type="button" onClick={() => setOpen(null)} className="px-3 py-1 hover:text-brand">
                  Close ✕
                </button>
              </span>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  )
}
