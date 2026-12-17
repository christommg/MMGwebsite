'use client'

import Script from 'next/script'
import React, { useEffect, useState } from 'react'

const KEY = 'mmg-consent'
const OPEN_EVENT = 'mmg:open-consent'
type Prefs = { analytics: boolean; marketing: boolean }

/** Reads saved choices. Older saves were the strings 'granted' / 'denied'. */
const read = (): Prefs | null => {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    if (raw === 'granted') return { analytics: true, marketing: true }
    if (raw === 'denied') return { analytics: false, marketing: false }
    const p = JSON.parse(raw)
    return { analytics: !!p.analytics, marketing: !!p.marketing }
  } catch {
    return null
  }
}

const g = (on: boolean) => (on ? 'granted' : 'denied')

/** Opens the cookie preferences again (used by the "Cookie settings" link in the footer). */
export const CookieSettingsButton: React.FC<{ className?: string; children?: React.ReactNode }> = ({ className, children }) => (
  <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}>
    {children || 'Cookie settings'}
  </button>
)

/**
 * Cookie banner with categories + Google Consent Mode v2.
 * GTM loads after the page is idle. Analytics and ad storage stay "denied" until the
 * visitor allows them. In GTM, GA4 and Hotjar need analytics consent; Google Ads and the
 * Facebook Pixel need ad consent.
 */
export const ConsentAndAnalytics: React.FC<{ gtmId?: string }> = ({ gtmId }) => {
  const [saved, setSaved] = useState<Prefs | null | undefined>(undefined)
  const [open, setOpen] = useState(false)
  const [custom, setCustom] = useState(false)
  const [draft, setDraft] = useState<Prefs>({ analytics: false, marketing: false })

  useEffect(() => {
    const p = read()
    setSaved(p)
    setOpen(p === null)
    if (p) setDraft(p)
    const reopen = () => {
      setDraft(read() || { analytics: false, marketing: false })
      setCustom(true)
      setOpen(true)
    }
    window.addEventListener(OPEN_EVENT, reopen)
    return () => window.removeEventListener(OPEN_EVENT, reopen)
  }, [])

  const save = (p: Prefs) => {
    localStorage.setItem(KEY, JSON.stringify({ ...p, at: new Date().toISOString() }))
    setSaved(p)
    setOpen(false)
    setCustom(false)
    const w = window as unknown as { gtag?: (...args: unknown[]) => void }
    w.gtag?.('consent', 'update', {
      analytics_storage: g(p.analytics),
      ad_storage: g(p.marketing),
      ad_user_data: g(p.marketing),
      ad_personalization: g(p.marketing),
    })
  }

  const btn = 'flex-1 px-3 py-2 rounded-full text-sm'

  return (
    <>
      {gtmId ? (
        <>
          <Script id="consent-default" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;
var a=false,m=false;try{var c=localStorage.getItem('${KEY}');if(c==='granted'){a=m=true}else if(c&&c!=='denied'){var p=JSON.parse(c);a=!!p.analytics;m=!!p.marketing}}catch(e){}
gtag('consent','default',{analytics_storage:a?'granted':'denied',ad_storage:m?'granted':'denied',ad_user_data:m?'granted':'denied',ad_personalization:m?'granted':'denied',functionality_storage:'granted',security_storage:'granted',wait_for_update:500});`}
          </Script>
          <Script id="gtm" strategy="lazyOnload">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`}
          </Script>
        </>
      ) : null}
      {open && saved !== undefined ? (
        <div
          role="dialog"
          aria-label="Cookie consent"
          className="fixed bottom-20 left-4 right-4 z-50 max-w-md rounded-2xl sm:bottom-4 sm:left-20 bg-[#111] p-5 text-sm text-white shadow-xl sm:right-auto"
        >
          <p className="mb-1 font-heading text-base font-semibold !text-white">We value your privacy</p>
          {!custom ? (
            <p className="mb-4 text-white/85">
              We use cookies to understand how our site is used and to measure our advertising. You can accept them,
              reject them or choose which ones to allow. See our{' '}
              <a className="underline" href="/privacy-policy/">
                privacy policy
              </a>
              .
            </p>
          ) : (
            <div className="mb-4 space-y-3 text-white/85">
              <label className="flex items-start gap-3">
                <input type="checkbox" checked disabled className="mt-1 h-4 w-4 accent-[#ffe300]" />
                <span>
                  <strong className="text-white">Necessary</strong>: keep the site working and remember your choices.
                  Always on.
                </span>
              </label>
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={draft.analytics}
                  onChange={(e) => setDraft((d) => ({ ...d, analytics: e.target.checked }))}
                  className="mt-1 h-4 w-4 accent-[#ffe300]"
                />
                <span>
                  <strong className="text-white">Analytics</strong>: Google Analytics and Hotjar show us how the site is
                  used.
                </span>
              </label>
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={draft.marketing}
                  onChange={(e) => setDraft((d) => ({ ...d, marketing: e.target.checked }))}
                  className="mt-1 h-4 w-4 accent-[#ffe300]"
                />
                <span>
                  <strong className="text-white">Advertising</strong>: Google Ads and Facebook measure our ads.
                </span>
              </label>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            {!custom ? (
              <button type="button" onClick={() => setCustom(true)} className={`${btn} border border-white/60 hover:bg-white hover:text-black`}>
                Customise
              </button>
            ) : (
              <button type="button" onClick={() => save(draft)} className={`${btn} border border-white/60 hover:bg-white hover:text-black`}>
                Save my choices
              </button>
            )}
            <button
              type="button"
              onClick={() => save({ analytics: false, marketing: false })}
              className={`${btn} border border-white hover:bg-white hover:text-black`}
            >
              Reject all
            </button>
            <button
              type="button"
              onClick={() => save({ analytics: true, marketing: true })}
              className={`${btn} bg-brand font-semibold text-black hover:brightness-95`}
            >
              Accept all
            </button>
          </div>
        </div>
      ) : null}
    </>
  )
}
