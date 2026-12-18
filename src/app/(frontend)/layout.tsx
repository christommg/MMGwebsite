import type { Metadata, Viewport } from 'next'

import { Montserrat, Open_Sans } from 'next/font/google'
import React from 'react'

import { AdminBar } from '@/components/AdminBar'
import { AccessibilityWidget, a11yBootScript } from '@/components/Accessibility'
import { ConsentAndAnalytics } from '@/components/Consent'
import { JsonLd } from '@/components/JsonLd'
import { Footer } from '@/Footer/Component'
import { Header } from '@/Header/Component'
import { Providers } from '@/providers'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { cn } from '@/utilities/ui'
import { draftMode } from 'next/headers'

import './globals.css'
import { getServerSideURL } from '@/utilities/getURL'

const montserrat = Montserrat({ subsets: ['latin'], variable: '--font-montserrat', display: 'swap' })
const openSans = Open_Sans({ subsets: ['latin'], variable: '--font-open-sans', display: 'swap' })

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { isEnabled } = await draftMode()
  const settings = await getCachedGlobal('siteSettings', 0)()

  return (
    <html
      className={cn(montserrat.variable, openSans.variable)}
      data-theme="light"
      lang="en-GB"
      suppressHydrationWarning
    >
      <head>
        <link href="/favicon.ico" rel="icon" sizes="48x48" />
        <link href="/favicon.svg" rel="icon" type="image/svg+xml" />
        <link href="/apple-touch-icon.png" rel="apple-touch-icon" />
        {/* Re-apply saved accessibility settings before first paint */}
        <script dangerouslySetInnerHTML={{ __html: a11yBootScript }} />
        {settings?.organisationSchema ? <JsonLd data={settings.organisationSchema} /> : null}
      </head>
      <body>
        <Providers>
          <AdminBar adminBarProps={{ preview: isEnabled }} />
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:bg-white focus:p-2"
          >
            Skip to content
          </a>
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </Providers>
        <AccessibilityWidget />
        <ConsentAndAnalytics gtmId={process.env.NEXT_PUBLIC_GTM_ID} />
      </body>
    </html>
  )
}

export const viewport: Viewport = { themeColor: '#ffffff' }

export const metadata: Metadata = {
  metadataBase: new URL(getServerSideURL()),
  openGraph: mergeOpenGraph(),
  twitter: { card: 'summary_large_image' },
}
