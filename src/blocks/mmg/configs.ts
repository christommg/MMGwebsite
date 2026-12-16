import type { Block, Field } from 'payload'

/**
 * Page blocks for the Monster Media Group site.
 * Each block maps to one section of the current WordPress/Elementor design.
 */

const anchor: Field = {
  name: 'anchor',
  type: 'text',
  admin: {
    description: 'Optional section id for menu links, e.g. "about" makes /#about scroll here.',
  },
}

const heading: Field = { name: 'heading', type: 'text' }
const intro: Field = { name: 'intro', type: 'textarea' }
const href = (name = 'link', label = 'Link'): Field => ({
  name,
  label,
  type: 'text',
  admin: { description: 'A path such as /web-development/ or /#contact, or a full URL.' },
})
const image = (name = 'image', required = false): Field => ({
  name,
  type: 'upload',
  relationTo: 'media',
  required,
})

export const HeroSlider: Block = {
  slug: 'heroSlider',
  interfaceName: 'HeroSliderBlock',
  labels: { singular: 'Hero slider', plural: 'Hero sliders' },
  fields: [
    {
      name: 'slides',
      type: 'array',
      minRows: 1,
      fields: [
        { name: 'heading', type: 'text', required: true },
        { name: 'subheading', type: 'text' },
        { name: 'buttonLabel', type: 'text' },
        href('buttonLink', 'Button link'),
        image('image', true),
      ],
    },
  ],
}

export const PageIntro: Block = {
  slug: 'pageIntro',
  interfaceName: 'PageIntroBlock',
  labels: { singular: 'Page intro (H1)', plural: 'Page intros' },
  fields: [
    anchor,
    { name: 'heading', label: 'Heading (H1)', type: 'text', required: true },
    { name: 'subheading', type: 'textarea' },
    {
      name: 'style',
      type: 'select',
      defaultValue: 'large',
      options: [
        { label: 'Large (service pages)', value: 'large' },
        { label: 'Small label (homepage)', value: 'small' },
      ],
    },
  ],
}

export const ServiceIconNav: Block = {
  slug: 'serviceIconNav',
  interfaceName: 'ServiceIconNavBlock',
  labels: { singular: 'Service icon menu', plural: 'Service icon menus' },
  fields: [
    {
      name: 'items',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        href('link'),
        image('icon', true),
      ],
    },
  ],
}

export const ExpertiseGrid: Block = {
  slug: 'expertiseGrid',
  interfaceName: 'ExpertiseGridBlock',
  labels: { singular: 'Expertise grid', plural: 'Expertise grids' },
  fields: [
    anchor,
    heading,
    intro,
    {
      name: 'items',
      type: 'array',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'tagline', type: 'text' },
        { name: 'text', type: 'textarea' },
        href('link'),
        image('icon'),
      ],
    },
  ],
}

export const QuoteBanner: Block = {
  slug: 'quoteBanner',
  interfaceName: 'QuoteBannerBlock',
  labels: { singular: 'Quote banner', plural: 'Quote banners' },
  fields: [
    { name: 'quote', type: 'textarea', required: true },
    { name: 'author', type: 'text' },
    { name: 'role', type: 'text' },
    image('background'),
  ],
}

export const TeamGallery: Block = {
  slug: 'teamGallery',
  interfaceName: 'TeamGalleryBlock',
  labels: { singular: 'Team gallery', plural: 'Team galleries' },
  fields: [
    anchor,
    heading,
    intro,
    {
      name: 'members',
      type: 'array',
      fields: [{ name: 'name', type: 'text', required: true }, image('photo', true)],
    },
  ],
}

export const ProcessSteps: Block = {
  slug: 'processSteps',
  interfaceName: 'ProcessStepsBlock',
  labels: { singular: 'Process steps', plural: 'Process steps' },
  fields: [
    anchor,
    heading,
    intro,
    {
      name: 'steps',
      type: 'array',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'tagline', type: 'text' },
        { name: 'text', type: 'textarea' },
      ],
    },
  ],
}

export const PortfolioGrid: Block = {
  slug: 'portfolioGrid',
  interfaceName: 'PortfolioGridBlock',
  labels: { singular: 'Portfolio grid', plural: 'Portfolio grids' },
  fields: [
    anchor,
    heading,
    intro,
    {
      name: 'limit',
      type: 'number',
      defaultValue: 100,
      admin: { description: 'Shows items from the Portfolio collection, in their sort order.' },
    },
  ],
}

export const ClientLogos: Block = {
  slug: 'clientLogos',
  interfaceName: 'ClientLogosBlock',
  labels: { singular: 'Client logos', plural: 'Client logos' },
  fields: [
    heading,
    {
      name: 'logos',
      type: 'array',
      admin: {
        description:
          'Each logo is a 110x138 sprite: grey version on top, colour version below (shown on hover).',
      },
      fields: [{ name: 'name', type: 'text', required: true }, image('logo', true)],
    },
  ],
}

export const Testimonials: Block = {
  slug: 'testimonials',
  interfaceName: 'TestimonialsBlock',
  labels: { singular: 'Testimonials', plural: 'Testimonials' },
  fields: [
    heading,
    image('background'),
    {
      name: 'items',
      type: 'array',
      fields: [
        { name: 'quote', type: 'textarea', required: true },
        { name: 'name', type: 'text', required: true },
        { name: 'role', type: 'text' },
        image('logo'),
      ],
    },
  ],
}

export const ServiceSection: Block = {
  slug: 'serviceSection',
  interfaceName: 'ServiceSectionBlock',
  labels: { singular: 'Service section', plural: 'Service sections' },
  fields: [
    anchor,
    { name: 'heading', type: 'text', required: true },
    { name: 'body', type: 'richText' },
    image('image'),
    {
      name: 'imagePosition',
      type: 'select',
      defaultValue: 'right',
      options: [
        { label: 'Right', value: 'right' },
        { label: 'Left', value: 'left' },
      ],
    },
    { name: 'buttonLabel', type: 'text', defaultValue: "LET'S TALK" },
    { ...href('buttonLink', 'Button link'), defaultValue: '/#contact' } as Field,
  ],
}

export const FAQ: Block = {
  slug: 'faq',
  interfaceName: 'FAQBlock',
  labels: { singular: 'FAQ', plural: 'FAQs' },
  fields: [
    { ...anchor, defaultValue: 'faq' } as Field,
    { name: 'heading', type: 'text', defaultValue: 'FREQUENTLY ASKED QUESTIONS' },
    intro,
    {
      name: 'items',
      type: 'array',
      admin: { description: 'Published with FAQPage schema so Google and AI assistants can quote it.' },
      fields: [
        { name: 'question', type: 'text', required: true },
        { name: 'answer', type: 'textarea', required: true },
        { name: 'buttonLabel', type: 'text' },
        href('buttonLink', 'Button link'),
      ],
    },
  ],
}

export const ContactForm: Block = {
  slug: 'contactForm',
  interfaceName: 'ContactFormBlock',
  labels: { singular: 'Contact form', plural: 'Contact forms' },
  fields: [
    { ...anchor, defaultValue: 'contact' } as Field,
    { name: 'heading', type: 'text', defaultValue: "LET'S TALK" },
    intro,
    {
      name: 'interests',
      type: 'array',
      label: 'Areas of interest',
      fields: [{ name: 'label', type: 'text', required: true }],
    },
    { name: 'submitLabel', type: 'text', defaultValue: 'Let the magic begin' },
    {
      name: 'successMessage',
      type: 'textarea',
      defaultValue: 'Thank you! We have your brief and will be in touch shortly.',
    },
  ],
}

export const mmgBlocks: Block[] = [
  HeroSlider,
  PageIntro,
  ServiceIconNav,
  ExpertiseGrid,
  QuoteBanner,
  TeamGallery,
  ProcessSteps,
  PortfolioGrid,
  ClientLogos,
  Testimonials,
  ServiceSection,
  FAQ,
  ContactForm,
]
