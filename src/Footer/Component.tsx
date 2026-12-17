import { getCachedGlobal } from '@/utilities/getGlobals'
import Link from 'next/link'
import React from 'react'

import { CMSLink } from '@/components/Link'
import { CookieSettingsButton } from '@/components/Consent'

// Small inline icons (Font Awesome Free 6 paths, CC BY 4.0)
const Icon = ({ d, viewBox = '0 0 512 512', className = 'h-3.5 w-3.5' }: { d: string; viewBox?: string; className?: string }) => (
  <svg aria-hidden viewBox={viewBox} className={`${className} shrink-0 fill-current`}>
    <path d={d} />
  </svg>
)
const icons = {
  phone:
    'M164.9 24.6c-7.7-18.6-28-28.5-47.4-23.2l-88 24C12.1 30.2 0 46 0 64C0 311.4 200.6 512 448 512c18 0 33.8-12.1 38.6-29.5l24-88c5.3-19.4-4.6-39.7-23.2-47.4l-96-40c-16.3-6.8-35.2-2.1-46.3 11.6L304.7 368C234.3 334.7 177.3 277.7 144 207.3L193.3 167c13.7-11.2 18.4-30 11.6-46.3l-40-96z',
  mail: 'M48 64C21.5 64 0 85.5 0 112c0 15.1 7.1 29.3 19.2 38.4L236.8 313.6c11.4 8.5 27 8.5 38.4 0L492.8 150.4c12.1-9.1 19.2-23.3 19.2-38.4c0-26.5-21.5-48-48-48L48 64zM0 176L0 384c0 35.3 28.7 64 64 64l384 0c35.3 0 64-28.7 64-64l0-208L294.4 339.2c-22.8 17.1-54 17.1-76.8 0L0 176z',
  facebook:
    'M80 299.3V512H196V299.3h86.5l18-97.8H196V166.9c0-51.7 20.3-71.5 72.7-71.5c16.3 0 29.4 .4 37 1.2V7.9C291.4 4 256.4 0 236.2 0C129.3 0 80 50.5 80 159.4v42.1H14v97.8H80z',
  linkedin:
    'M416 32H31.9C14.3 32 0 46.5 0 64.3v383.4C0 465.5 14.3 480 31.9 480H416c17.6 0 32-14.5 32-32.3V64.3c0-17.8-14.4-32.3-32-32.3zM135.4 416H69V202.2h66.5V416zm-33.2-243c-21.3 0-38.5-17.3-38.5-38.5S80.9 96 102.2 96c21.2 0 38.5 17.3 38.5 38.5 0 21.3-17.2 38.5-38.5 38.5zm282.1 243h-66.4V312c0-24.8-.5-56.7-34.5-56.7-34.6 0-39.9 27-39.9 54.9V416h-66.4V202.2h63.7v29.2h.9c8.9-16.8 30.6-34.5 62.9-34.5 67.2 0 79.7 44.3 79.7 101.9V416z',
  file: 'M64 0C28.7 0 0 28.7 0 64L0 448c0 35.3 28.7 64 64 64l256 0c35.3 0 64-28.7 64-64l0-288-128 0c-17.7 0-32-14.3-32-32L224 0 64 0zM256 0l0 128 128 0L256 0zM112 256l160 0c8.8 0 16 7.2 16 16s-7.2 16-16 16l-160 0c-8.8 0-16-7.2-16-16s7.2-16 16-16zm0 64l160 0c8.8 0 16 7.2 16 16s-7.2 16-16 16l-160 0c-8.8 0-16-7.2-16-16s7.2-16 16-16zm0 64l160 0c8.8 0 16 7.2 16 16s-7.2 16-16 16l-160 0c-8.8 0-16-7.2-16-16s7.2-16 16-16z',
  waze: 'M502.2 201.7C516.7 287.5 471.2 369.6 389 409.8c13 34.1-12.4 70.2-48.3 70.2a51.7 51.7 0 0 1 -51.6-49c-6.4 .2-64.2 0-76.3-.6A51.7 51.7 0 0 1 159 479.9c-33.9-1.4-58-34.8-47-67.9-37.2-13.1-72.5-34.9-99.6-70.8-13-17.3-.5-41.8 20.8-41.8 46.3 0 32.2-54.2 43.2-110.3C94.8 95.2 193.1 32 288.1 32c102.5 0 197.2 70.7 214.1 169.7zM373.5 388.3c42-19.2 81.3-56.7 96.3-102.1 40.5-123.1-64.2-228-181.7-228-83.5 0-170.3 55.4-186.1 136-9.5 48.9 5 131.4-68.8 131.4 24.9 33.1 58.3 52.6 93.7 64 24.7-21.8 63.9-15.5 79.8 14.3 14.2 1 79.2 1.2 87.9 .8a51.4 51.4 0 0 1 79.1-16.4zM205.1 187.1c0-34.7 50.8-34.8 50.8 0s-50.8 34.7-50.8 0zm116.6 0c0-34.7 50.9-34.8 50.9 0s-50.9 34.8-50.9 0zm-122.6 70.7c-3.4-16.9 22.2-22.2 25.6-5.2l.1 .3c4.1 21.4 29.9 44 64.1 43.1 35.7-.9 59.3-22.2 64.1-42.8 4.5-16.1 28.6-10.4 25.5 6-5.2 22.2-31.2 62-91.5 62.9-42.6 0-80.9-27.8-87.9-64.3z',
  map: 'M565.6 36.2C572.1 40.7 576 48.1 576 56l0 336c0 10-6.2 18.9-15.5 22.4l-168 64c-5.2 2-10.9 2.1-16.1 .3L192.5 417.5l-160 61c-7.4 2.8-15.7 1.8-22.2-2.7S0 463.9 0 456L0 120c0-10 6.1-18.9 15.5-22.4l168-64c5.2-2 10.9-2.1 16.1-.3L383.5 94.5l160-61c7.4-2.8 15.7-1.8 22.2 2.7zM48 136.5l0 284.6 120-45.7 0-284.6L48 136.5zM360 422.7l0-285.4-144-48.9 0 285.4 144 48.9zm48-1.5l120-45.7 0-284.6L408 136.5l0 284.6z',
}

const square = 'flex h-8 w-8 items-center justify-center bg-black/10 text-[#3e3e3e] transition hover:bg-black hover:text-brand'

export async function Footer() {
  const [footerData, settings] = await Promise.all([
    getCachedGlobal('footer', 1)(),
    getCachedGlobal('siteSettings', 0)(),
  ])
  const navItems = footerData?.navItems || []
  const phone = settings?.phone || ''
  const socials = settings?.socials || []
  const socialIcon = (label: string) => (/linkedin/i.test(label) ? icons.linkedin : /facebook/i.test(label) ? icons.facebook : null)

  return (
    <footer className="mt-auto bg-[radial-gradient(ellipse_at_center,#ffe300_0%,#ecd000_35%,#c9a500_75%,#b89300_100%)] font-heading text-[13px] font-medium text-[#3e3e3e]">
      <div className="mx-auto grid max-w-6xl gap-8 px-6 pb-6 pt-12 text-center md:grid-cols-3 md:items-start md:text-left">
        <div className="space-y-4">
          {settings?.address ? <p className="whitespace-pre-line leading-relaxed">{settings.address.replace(/, (?=Maraval|Trinidad)/g, ',\n')}</p> : null}
          {phone ? (
            <p>
              <a href={`tel:${phone.replace(/[^+\d]/g, '')}`} className="inline-flex items-center gap-1.5 hover:text-black">
                <Icon d={icons.phone} className="h-3 w-3" />
                {phone.replace(/^\+1-/, '1.').replace(/-/g, '.')}
              </a>
            </p>
          ) : null}
        </div>
        <div className="flex flex-col items-center gap-5">
          <Link href="/" aria-label="Monster Media Group home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/mmg-logo-black.png" alt="Monster Media Group" width={170} height={29} loading="lazy" />
          </Link>
          <div className="flex gap-1.5">
            <a href="/#contact" aria-label="Contact us" className={square}>
              <Icon d={icons.mail} />
            </a>
            {socials.map((s) => {
              const d = socialIcon(s.label || '')
              return (
                <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label || 'Social'} className={square}>
                  {d ? <Icon d={d} viewBox={/linkedin/i.test(s.label || '') ? '0 0 448 512' : '0 0 320 512'} /> : s.label}
                </a>
              )
            })}
          </div>
        </div>
        <nav aria-label="Footer" className="flex flex-col items-center gap-2 md:items-end">
          {navItems.map(({ link }, i) => (
            <span key={i} className="inline-flex items-center gap-1.5">
              <Icon d={icons.file} viewBox="0 0 384 512" className="h-3 w-3" />
              <CMSLink {...link} appearance="inline" className="hover:text-black" />
            </span>
          ))}
          {settings?.wazeUrl ? (
            <a href={settings.wazeUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-black">
              <Icon d={icons.waze} className="h-3 w-3" />
              Find us on Waze
            </a>
          ) : null}
          {settings?.googleMapsUrl ? (
            <a href={settings.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-black">
              <Icon d={icons.map} viewBox="0 0 576 512" className="h-3 w-3" />
              Find us on Google Maps
            </a>
          ) : null}
          <CookieSettingsButton className="hover:text-black" />
        </nav>
      </div>
      <p className="pb-10 text-center text-xs">
        © {new Date().getFullYear()} {settings?.businessName || 'Monster Media Group'}. All rights reserved.
      </p>
    </footer>
  )
}
