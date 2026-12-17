import { getCachedGlobal } from '@/utilities/getGlobals'
import Link from 'next/link'
import React from 'react'

import { CMSLink } from '@/components/Link'

export async function Footer() {
  const [footerData, settings] = await Promise.all([
    getCachedGlobal('footer', 1)(),
    getCachedGlobal('siteSettings', 0)(),
  ])
  const navItems = footerData?.navItems || []
  const phone = settings?.phone || ''

  return (
    <footer className="mt-auto bg-[linear-gradient(120deg,#c19b00_0%,#e6c800_30%,#ffe300_50%,#e6c800_70%,#c19b00_100%)] text-[#3e3e3e]">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 pb-6 pt-10 font-heading text-[13px] font-medium md:grid-cols-3 md:items-center">
        <div className="space-y-2">
          <Link href="/" aria-label="Monster Media Group home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/mmg-logo-black.png" alt="Monster Media Group" width={170} height={29} />
          </Link>
          {settings?.address ? <p className="whitespace-pre-line">{settings.address}</p> : null}
          {phone ? (
            <p>
              <a href={`tel:${phone.replace(/[^+\d]/g, '')}`} className="hover:text-black">
                {phone.replace(/^\+1-/, '1.').replace(/-/g, '.')}
              </a>
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 md:justify-center">
          {(settings?.socials || []).map((s) => (
            <a
              key={s.url}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-heading uppercase tracking-wide hover:text-black"
            >
              {s.label}
            </a>
          ))}
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-2 md:items-end">
          {navItems.map(({ link }, i) => (
            <CMSLink key={i} {...link} appearance="inline" className="hover:text-black" />
          ))}
          {settings?.wazeUrl ? (
            <a href={settings.wazeUrl} target="_blank" rel="noopener noreferrer" className="hover:text-black">
              Find us on Waze
            </a>
          ) : null}
          {settings?.googleMapsUrl ? (
            <a href={settings.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-black">
              Find us on Google Maps
            </a>
          ) : null}
        </nav>
      </div>
      <p className="pb-8 text-center text-xs font-medium font-heading">
        © {new Date().getFullYear()} {settings?.businessName || 'Monster Media Group'}. All rights reserved.
      </p>
    </footer>
  )
}
