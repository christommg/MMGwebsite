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
      <h1 className="font-heading text-base font-medium uppercase tracking-[2px]">{heading}</h1>
    </section>
  ) : (
    <section id={anchor || undefined} className="px-4 pb-6 pt-10 text-center">
      <h1 className="font-heading text-[clamp(1.8rem,4vw,2.6rem)] font-normal uppercase tracking-wide">
        {heading}
      </h1>
      {subheading ? <p className="section-intro">{subheading}</p> : null}
    </section>
  )

export const ServiceIconNav: React.FC<ServiceIconNavBlock> = ({ items }) => (
  <nav aria-label="Our services" className="border-b border-black/5 bg-white">
    <ul className="mx-auto flex max-w-6xl flex-wrap justify-center gap-2 px-4 py-6 sm:gap-5">
      {(items || []).map((it) => (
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
      <ul className="mx-auto grid max-w-6xl gap-x-10 gap-y-14 px-6 py-16 sm:grid-cols-2 lg:grid-cols-3">
        {(items || []).map((it) => {
          const inner = (
            <>
              {it.icon ? (
                <Media
                  resource={it.icon}
                  alt=""
                  size="200px"
                  imgClassName="mx-auto h-[150px] w-[150px] transition group-hover:scale-105"
                />
              ) : null}
              <h3 className="mt-6 font-heading text-xl font-semibold uppercase">{it.title}</h3>
              {it.tagline ? <p className="mt-1 font-heading text-base text-ink">{it.tagline}</p> : null}
              {it.text ? <p className="mt-3 text-base leading-relaxed">{it.text}</p> : null}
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

export const QuoteBanner: React.FC<QuoteBannerBlock> = ({ quote, author, role, background }) => (
  <section
    className="relative bg-black bg-cover bg-fixed bg-center px-6 py-24 text-center"
    style={bgUrl(background) ? { backgroundImage: `url(${bgUrl(background)})` } : undefined}
  >
    <div className="absolute inset-0 bg-black/55" />
    <figure className="relative mx-auto max-w-4xl">
      <blockquote className="font-heading text-[clamp(1.3rem,2.4vw,2rem)] font-light leading-snug text-white">
        <span aria-hidden className="mr-2 text-5xl leading-none text-brand">
          “
        </span>
        {quote}
      </blockquote>
      {author ? (
        <figcaption className="mt-6 text-white/90">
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
    <ol className="mx-auto grid max-w-6xl gap-8 sm:grid-cols-2 lg:grid-cols-4">
      {(steps || []).map((s, i) => (
        <li key={s.id} className="border-t-4 border-brand bg-white p-6 shadow-sm">
          <span className="font-heading text-sm text-body">{String(i + 1).padStart(2, '0')}</span>
          <h3 className="mt-1 font-heading text-xl font-semibold uppercase">{s.title}</h3>
          {s.tagline ? <p className="mt-1 font-heading text-ink">{s.tagline}</p> : null}
          {s.text ? <p className="mt-3 leading-relaxed">{s.text}</p> : null}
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
  imagePosition,
  buttonLabel,
  buttonLink,
}) => (
  <section id={anchor || undefined} className="odd:bg-white even:bg-panel">
    <div
      className={`mx-auto grid max-w-6xl items-center gap-10 px-6 py-16 md:grid-cols-2 ${imagePosition === 'left' ? 'md:[&>*:first-child]:order-2' : ''}`}
    >
      <div>
        <h2 className="font-heading text-[clamp(1.5rem,2.6vw,2rem)] font-normal leading-tight">{heading}</h2>
        {buttonLabel && buttonLink ? (
          <Link href={buttonLink} className="btn-talk mt-5">
            {buttonLabel}
          </Link>
        ) : null}
        {body ? (
          <RichText
            data={body}
            enableGutter={false}
            className="prose-p:text-body mt-6 max-w-none text-[1.05rem] leading-relaxed"
          />
        ) : null}
      </div>
      {image ? (
        <Media resource={image} size="(max-width: 768px) 100vw, 50vw" imgClassName="mx-auto h-auto w-full max-w-lg" />
      ) : null}
    </div>
  </section>
)
