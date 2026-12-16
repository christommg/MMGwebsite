import type { CollectionConfig } from 'payload'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { revalidateHome } from '../hooks/revalidateHome'

export const portfolioCategories = [
  'Advertising',
  'Corporate Identity',
  'Publication Design',
  'Social Media',
  'Web Development',
] as const

export const Portfolio: CollectionConfig = {
  slug: 'portfolio',
  labels: { singular: 'Portfolio item', plural: 'Portfolio' },
  access: { create: authenticated, delete: authenticated, read: anyone, update: authenticated },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'categories', 'sortOrder'] },
  defaultSort: 'sortOrder',
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'categories',
      type: 'select',
      hasMany: true,
      options: portfolioCategories.map((c) => ({ label: c, value: c })),
    },
    { name: 'thumbnail', type: 'upload', relationTo: 'media', required: true },
    {
      name: 'images',
      type: 'array',
      admin: { description: 'Full-size images shown in the lightbox.' },
      fields: [{ name: 'image', type: 'upload', relationTo: 'media', required: true }],
    },
    {
      name: 'sortOrder',
      type: 'number',
      defaultValue: 0,
      admin: { position: 'sidebar', description: 'Lower numbers show first.' },
    },
  ],
  hooks: { afterChange: [revalidateHome], afterDelete: [revalidateHome] },
}
