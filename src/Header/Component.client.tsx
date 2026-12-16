'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useEffect, useState } from 'react'

import type { Header } from '@/payload-types'

import { Logo } from '@/components/Logo/Logo'
import { CMSLink } from '@/components/Link'

interface HeaderClientProps {
  data: Header
}

export const HeaderClient: React.FC<HeaderClientProps> = ({ data }) => {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const navItems = data?.navItems || []

  useEffect(() => setOpen(false), [pathname])

  return (
    <header className="sticky top-0 z-40 border-b border-black/10 bg-white">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-6 px-4 py-4 lg:px-8">
        <Link href="/" aria-label="Monster Media Group home" className="shrink-0">
          <Logo />
        </Link>
        <button
          type="button"
          className="p-2 lg:hidden"
          aria-expanded={open}
          aria-controls="primary-menu"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="sr-only">Menu</span>
          <span aria-hidden className="block h-0.5 w-6 bg-ink" />
          <span aria-hidden className="mt-1.5 block h-0.5 w-6 bg-ink" />
          <span aria-hidden className="mt-1.5 block h-0.5 w-6 bg-ink" />
        </button>
        <nav
          id="primary-menu"
          aria-label="Main"
          className={`${open ? 'flex' : 'hidden'} absolute left-0 right-0 top-full flex-col bg-white px-4 pb-4 shadow-md lg:static lg:flex lg:flex-row lg:flex-wrap lg:justify-end lg:gap-x-1 lg:p-0 lg:shadow-none`}
        >
          {navItems.map(({ link }, i) => (
            <CMSLink
              key={i}
              {...link}
              appearance="inline"
              className="font-heading py-2 text-[13px] uppercase tracking-wide text-[#515a5f] hover:text-black lg:px-1.5 xl:px-2"
            />
          ))}
        </nav>
      </div>
    </header>
  )
}
