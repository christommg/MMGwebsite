import React, { Fragment } from 'react'

import type { Page } from '@/payload-types'

import { ArchiveBlock } from '@/blocks/ArchiveBlock/Component'
import { CallToActionBlock } from '@/blocks/CallToAction/Component'
import { ContentBlock } from '@/blocks/Content/Component'
import { FormBlock } from '@/blocks/Form/Component'
import { MediaBlock } from '@/blocks/MediaBlock/Component'
import { ContactForm } from '@/blocks/mmg/ContactForm'
import { FAQ } from '@/blocks/mmg/FAQ'
import { HeroSlider } from '@/blocks/mmg/HeroSlider'
import { PortfolioGrid } from '@/blocks/mmg/Portfolio'
import {
  ClientLogos,
  ExpertiseGrid,
  PageIntro,
  ProcessSteps,
  QuoteBanner,
  ServiceIconNav,
  ServiceSection,
  TeamGallery,
} from '@/blocks/mmg/Sections'
import { Testimonials } from '@/blocks/mmg/Testimonials'

// Full-width MMG sections handle their own spacing.
const mmg = {
  heroSlider: HeroSlider,
  pageIntro: PageIntro,
  serviceIconNav: ServiceIconNav,
  expertiseGrid: ExpertiseGrid,
  quoteBanner: QuoteBanner,
  teamGallery: TeamGallery,
  processSteps: ProcessSteps,
  portfolioGrid: PortfolioGrid,
  clientLogos: ClientLogos,
  testimonials: Testimonials,
  serviceSection: ServiceSection,
  faq: FAQ,
  contactForm: ContactForm,
}

const generic = {
  archive: ArchiveBlock,
  content: ContentBlock,
  cta: CallToActionBlock,
  formBlock: FormBlock,
  mediaBlock: MediaBlock,
}

export const RenderBlocks: React.FC<{ blocks: Page['layout'][0][] }> = ({ blocks }) => {
  if (!blocks?.length) return null
  let serviceIndex = 0
  return (
    <Fragment>
      {blocks.map((block, index) => {
        const { blockType } = block
        if (blockType in mmg) {
          const Block = mmg[blockType as keyof typeof mmg]
          const extra = blockType === 'serviceSection' ? { index: serviceIndex++ } : {}
          // @ts-expect-error each block receives its own props
          return <Block key={block.id || index} {...block} {...extra} />
        }
        if (blockType in generic) {
          const Block = generic[blockType as keyof typeof generic]
          return (
            <div className="container my-16" key={block.id || index}>
              {/* @ts-expect-error there may be some mismatch between the expected types here */}
              <Block {...block} disableInnerContainer />
            </div>
          )
        }
        return null
      })}
    </Fragment>
  )
}
