import Link from 'next/link'
import React from 'react'

import type { FAQBlock } from '@/payload-types'
import { JsonLd } from '@/components/JsonLd'
import { SectionHeading } from './Sections'

/** Accordion built on <details>, so it works without JavaScript. Outputs FAQPage schema. */
export const FAQ: React.FC<FAQBlock> = ({ anchor, heading, intro, items }) => {
  const list = items || []
  if (!list.length) return null

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: list.map((q) => ({
      '@type': 'Question',
      name: q.question,
      acceptedAnswer: { '@type': 'Answer', text: q.answer },
    })),
  }

  return (
    <section id={anchor || undefined} className="px-4 py-16">
      <JsonLd data={schema} />
      <SectionHeading heading={heading} intro={intro} />
      <div className="mx-auto max-w-4xl border-t border-[#e6e6e6]">
        {list.map((q) => (
          <details key={q.id} className="group border-b border-[#e6e6e6]">
            <summary className="flex cursor-pointer list-none items-center gap-4 py-5 font-heading text-lg font-medium text-ink [&::-webkit-details-marker]:hidden">
              <span aria-hidden className="w-6 shrink-0 text-center text-3xl font-bold leading-none text-brand group-open:hidden">
                +
              </span>
              <span aria-hidden className="hidden w-6 shrink-0 text-center text-3xl font-bold leading-none text-brand group-open:inline">
                −
              </span>
              <h3 className="font-medium">{q.question}</h3>
            </summary>
            <div className="pb-6 pl-10 text-base leading-relaxed">
              {q.answer.split(/\n{2,}/).map((p, i) => (
                <p key={i} className="mb-3">
                  {p}
                </p>
              ))}
              {q.buttonLabel && q.buttonLink ? (
                <Link href={q.buttonLink} className="btn-talk mt-2">
                  {q.buttonLabel}
                </Link>
              ) : null}
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}
