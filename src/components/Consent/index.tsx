'use client'

import Script from 'next/script'
import React, { useEffect, useState } from 'react'

const KEY = 'mmg-consent'
type Choice = 'granted' | 'denied'

/**
 * Cookie banner + Google Consent Mode v2.
 * GTM loads after the page is idle. Analytics and ad storage stay "denied" until the
 * visitor accepts. In GTM, set GA4, Ads, Hotjar and the Facebook Pixel to require consent.
 */
export const ConsentAndAnalytics: React.FC<{ gtmId?: string }> = ({ gtmId }) => {
  const [choice, setChoice] = useState<Choice | null | undefined>(undefined)

  useEffect(() => {
    setChoice((localStorage.getItem(KEY) as Choice | null) ?? null)
  }, [])

  const decide = (value: Choice) => {
    localStorage.setItem(KEY, value)
    setChoice(value)
    const w = window as unknown as { gtag?: (...args: unknown[]) => void }
    w.gtag?.('consent', 'update', {
      ad_storage: value,
      ad_user_data: value,
      ad_personalization: value,
      analytics_storage: value,
    })
  }

  return (
    <>
      {gtmId ? (
        <>
          <Script id="consent-default" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;
var c=null;try{c=localStorage.getItem('${KEY}')}catch(e){}
var v=c==='granted'?'granted':'denied';
gtag('consent','default',{ad_storage:v,ad_user_data:v,ad_personalization:v,analytics_storage:v,functionality_storage:'granted',security_storage:'granted',wait_for_update:500});`}
          </Script>
          <Script id="gtm" strategy="lazyOnload">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`}
          </Script>
        </>
      ) : null}
      {choice === null ? (
        <div
          role="dialog"
          aria-label="Cookie consent"
          className="fixed bottom-4 left-4 right-4 z-50 max-w-md rounded bg-[#111] p-5 text-sm text-white shadow-xl sm:right-auto"
        >
          <p className="mb-1 font-heading text-base font-semibold !text-white">We value your privacy</p>
          <p className="mb-4 text-white/85">
            We use cookies to understand how our site is used and to measure our advertising. You
            can accept or reject them. See our{' '}
            <a className="underline" href="/privacy-policy/">
              privacy policy
            </a>
            .
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => decide('denied')}
              className="flex-1 border border-white px-3 py-2 hover:bg-white hover:text-black"
            >
              Reject all
            </button>
            <button
              type="button"
              onClick={() => decide('granted')}
              className="flex-1 bg-brand px-3 py-2 font-semibold text-black hover:brightness-95"
            >
              Accept all
            </button>
          </div>
        </div>
      ) : null}
    </>
  )
}
