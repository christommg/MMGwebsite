import type { CollectionConfig } from 'payload'

import { authenticated } from '../access/authenticated'

/** Contact form submissions. Created only by the /next/contact route (server side). */
export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  labels: { singular: 'Enquiry', plural: 'Enquiries' },
  access: { create: () => false, read: authenticated, update: authenticated, delete: authenticated },
  admin: {
    useAsTitle: 'fullName',
    defaultColumns: ['fullName', 'organisation', 'email', 'createdAt'],
  },
  fields: [
    { name: 'fullName', type: 'text', required: true },
    { name: 'organisation', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    { name: 'phone', type: 'text', required: true },
    { name: 'website', type: 'text' },
    { name: 'websiteOfInterest', type: 'text' },
    { name: 'interests', type: 'text', hasMany: true },
    { name: 'brief', type: 'textarea', required: true },
    { name: 'pageUrl', type: 'text', admin: { readOnly: true } },
  ],
}
