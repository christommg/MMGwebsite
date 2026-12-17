import Link from 'next/link'
import React from 'react'

import type {
  ClientLogosBlock,
  ExpertiseGridBlock,
  Media as MediaType,
  PageIntroBlock,
  ProcessStepsBlock,
  QuoteBannerBlock,
  ServiceIconNavBlock,
  ServiceSectionBlock,
  TeamGalleryBlock,
} from '@/payload-types'
import { Media } from '@/components/Media'
import RichText from '@/components/RichText'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import { SlideIn } from './SlideIn'

const bgUrl = (m?: number | MediaType | null) =>
  m && typeof m === 'object' && m.url ? getMediaUrl(m.sizes?.xlarge?.url || m.url, m.updatedAt) : undefined

export const SectionHeading: React.FC<{ heading?: string | null; intro?: string | null }> = ({
  heading,
  intro,
}) =>
  heading || intro ? (
    <div className="mb-10">
      {heading ? <h2 className="section-title">{heading}</h2> : null}
      {intro ? <p className="section-intro">{intro}</p> : null}
    </div>
  ) : null

export const PageIntro: React.FC<PageIntroBlock> = ({ anchor, heading, subheading, style }) =>
  style === 'small' ? (
    <section id={anchor || undefined} className="px-4 pt-14 text-center">
      <h1 className="font-heading text-[13px] font-medium uppercase tracking-[2px] sm:text-base">{heading}</h1>
    </section>
  ) : (
    <section id={anchor || undefined} className="px-4 pb-6 pt-10 text-center">
      <h1 className="font-heading text-[clamp(1.75rem,3vw,2.25rem)] font-normal uppercase leading-tight">
        {heading}
      </h1>
      {subheading ? <p className="section-intro">{subheading}</p> : null}
    </section>
  )

// Same order as the Our Expertise grid on the homepage
const SERVICE_ORDER = [
  '/brand-strategy-and-positioning/',
  '/social-media-management/',
  '/digital/',
  '/advertising-services/',
  '/web-development/',
  '/apps/',
  '/data-science/',
  '/public-relations-and-event-management/',
  '/digital-transformation/',
]
const rank = (link?: string | null) => {
  const i = SERVICE_ORDER.indexOf(link || '')
  return i === -1 ? SERVICE_ORDER.length : i
}

export const ServiceIconNav: React.FC<ServiceIconNavBlock> = ({ items }) => (
  <nav aria-label="Our services" className="border-b border-black/5 bg-white">
    <ul className="mx-auto flex max-w-6xl flex-wrap justify-center gap-2 px-4 py-6 sm:gap-5">
      {[...(items || [])].sort((a, b) => rank(a.link) - rank(b.link)).map((it) => (
        <li key={it.id}>
          <Link
            href={it.link || '#'}
            className="group flex w-20 flex-col items-center gap-1 text-center text-[11px] leading-tight"
          >
            <Media
              resource={it.icon}
              alt=""
              size="64px"
              imgClassName="h-14 w-14 transition group-hover:scale-110"
            />
            <span className="font-heading">{it.label}</span>
          </Link>
        </li>
      ))}
    </ul>
  </nav>
)

export const ExpertiseGrid: React.FC<ExpertiseGridBlock> = ({ anchor, heading, intro, items }) => (
  <section id={anchor || undefined} className="py-16">
    <div className="px-4">
      <SectionHeading heading={heading} intro={intro} />
    </div>
    <div className="bg-panel">
      <ul className="mx-auto grid max-w-[1320px] gap-x-10 gap-y-16 px-6 py-16 sm:grid-cols-2 lg:grid-cols-3">
        {(items || []).map((it) => {
          const inner = (
            <>
              {it.icon ? (
                <Media
                  resource={it.icon}
                  alt=""
                  size="200px"
                  imgClassName="mx-auto h-[150px] w-[150px] transition group-hover:scale-105 lg:h-[200px] lg:w-[200px]"
                />
              ) : null}
              <h3 className="mt-6 font-heading text-xl font-normal leading-[1.5] !text-[#666]">{it.title}</h3>
              {it.tagline ? <p className="mt-3 text-base font-light italic">{it.tagline}</p> : null}
              {it.text ? <p className="mx-auto mt-6 max-w-[400px] text-sm font-light leading-[1.5]">{it.text}</p> : null}
            </>
          )
          return (
            <li key={it.id} className="text-center">
              {it.link ? (
                <Link href={it.link} className="group block" aria-label={`${it.title} services`}>
                  {inner}
                </Link>
              ) : (
                inner
              )}
            </li>
          )
        })}
      </ul>
    </div>
  </section>
)

export const QuoteBanner: React.FC<QuoteBannerBlock> = ({ quote, author, role }) => (
  <section className="bg-[#bfbfbf] px-6 py-[clamp(5rem,10vw,9rem)] text-center">
    <figure className="mx-auto max-w-[1000px]">
      <blockquote className="font-heading text-[clamp(1.35rem,1.8vw,1.75rem)] font-normal leading-snug text-white">
        <span aria-hidden className="mr-2 align-[-0.1em] font-serif text-[1.6em] font-bold leading-none text-brand">
          “
        </span>
        {quote}
        <span aria-hidden className="ml-2 align-[-0.1em] font-serif text-[1.6em] font-bold leading-none text-brand">
          ”
        </span>
      </blockquote>
      {author ? (
        <figcaption className="mt-8 text-[17px] font-semibold italic leading-normal text-white">
          — {author}
          {role ? (
            <>
              <br />
              {role}
            </>
          ) : null}{' '}
          —
        </figcaption>
      ) : null}
    </figure>
  </section>
)

export const TeamGallery: React.FC<TeamGalleryBlock> = ({ anchor, heading, intro, members }) => (
  <section id={anchor || undefined} className="py-16">
    <div className="px-4">
      <SectionHeading heading={heading} intro={intro} />
    </div>
    <ul className="grid grid-cols-2 lg:grid-cols-3">
      {(members || []).map((m) => (
        <li key={m.id} className="group relative aspect-square overflow-hidden">
          <Media
            resource={m.photo}
            fill
            size="(max-width: 1024px) 50vw, 33vw"
            imgClassName="object-cover transition duration-500 group-hover:scale-105"
            pictureClassName="absolute inset-0"
          />
          <span className="absolute bottom-0 left-0 bg-brand px-4 py-2 font-heading text-sm uppercase text-black">
            {m.name}
          </span>
        </li>
      ))}
    </ul>
  </section>
)

export const ProcessSteps: React.FC<ProcessStepsBlock> = ({ anchor, heading, intro, steps }) => (
  <section id={anchor || undefined} className="px-4 py-16">
    <SectionHeading heading={heading} intro={intro} />
    <ol className="mx-auto flex max-w-[1500px] flex-wrap justify-center gap-x-10 gap-y-6 xl:gap-x-[5.5rem]">
      {(steps || []).map((s, i) => (
        <li key={s.id} tabIndex={0} className="flip-card h-[min(280px,80vw)] w-[min(280px,80vw)] rounded-full outline-offset-4">
          <div className="flip-inner">
            <div className="flip-face bg-black">
              <span className="sr-only">Step {i + 1}: </span>
              <h3 className="font-heading text-[clamp(1.4rem,2vw,1.75rem)] font-semibold uppercase leading-none !text-brand">
                {s.title}
              </h3>
              {s.tagline ? <p className="mt-4 text-[17px] italic text-white">{s.tagline}</p> : null}
            </div>
            {s.text ? (
              <div className="flip-face flip-back bg-brand">
                <p className="text-[15px] font-bold leading-snug text-black">{s.text}</p>
              </div>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  </section>
)

export const ClientLogos: React.FC<ClientLogosBlock> = ({ heading, logos }) => {
  const list = logos || []
  if (!list.length) return null
  const row = [...list, ...list] // doubled for a seamless loop
  return (
    <section className="overflow-hidden py-14">
      {heading ? <h2 className="section-title mb-8">{heading}</h2> : null}
      <ul className="marquee flex w-max" aria-label="Client logos">
        {row.map((l, i) => {
          const url = bgUrl(l.logo)
          return (
            <li key={`${l.id}-${i}`} aria-hidden={i >= list.length} className="mx-2.5">
              <div
                role="img"
                aria-label={l.name}
                className="client-sprite"
                style={url ? { backgroundImage: `url(${url})` } : undefined}
              />
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export const ServiceSection: React.FC<ServiceSectionBlock & { index?: number }> = ({
  anchor,
  heading,
  body,
  image,
  buttonLabel,
  buttonLink,
}) => (
  <section id={anchor || undefined} className="bg-white">
    <div
      className="mx-auto grid max-w-[1320px] items-center gap-10 px-6 py-14 md:grid-cols-[1fr_2fr]"
    >
      <div>
        <h2 className="font-heading text-[clamp(1.6rem,2.3vw,2rem)] font-normal leading-[1.1]">
          {heading}
        </h2>
        {buttonLabel && buttonLink ? (
          <Link href={buttonLink} className="btn-talk btn-talk-sm mt-6">
            {buttonLabel}
          </Link>
        ) : null}
        {body ? (
          <RichText
            data={body}
            enableGutter={false}
            className="service-body mt-6 max-w-none"
          />
        ) : null}
      </div>
      {image ? (
        <SlideIn>
          <Media resource={image} size="(max-width: 768px) 100vw, 66vw" imgClassName="mx-auto h-auto w-full max-w-[820px]" />
        </SlideIn>
      ) : null}
    </div>
  </section>
)
