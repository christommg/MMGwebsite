import type { GlobalConfig } from 'payload'
import { revalidateTag } from 'next/cache'

export const SiteSettings: GlobalConfig = {
  slug: 'siteSettings',
  label: 'Site settings',
  access: { read: () => true },
  fields: [
    { name: 'businessName', type: 'text', defaultValue: 'Monster Media Group' },
    { name: 'address', type: 'textarea', defaultValue: '#18 Francis Road, Maraval, 120101, Trinidad and Tobago, West Indies' },
    { name: 'phone', type: 'text', defaultValue: '+1-868-227-6418' },
    {
      name: 'socials',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
      ],
    },
    { name: 'wazeUrl', type: 'text' },
    { name: 'googleMapsUrl', type: 'text' },
    {
      name: 'organisationSchema',
      label: 'Organisation schema (JSON-LD)',
      type: 'json',
      admin: { description: 'LocalBusiness JSON-LD added to every page.' },
    },
  ],
  hooks: {
    afterChange: [
      ({ doc, req: { context } }) => {
        if (!context.disableRevalidate) revalidateTag('global_siteSettings', 'max')
        return doc
      },
    ],
  },
}
