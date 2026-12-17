'use client'

import React, { useEffect, useRef, useState } from 'react'

import type { ContactFormBlock } from '@/payload-types'
import { SectionHeading } from './Sections'

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string
      reset: (id?: string) => void
    }
  }
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY

const field =
  'w-full rounded-xl border border-black/10 bg-[#f5f5f5] px-4 py-3 text-ink outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/40 aria-[invalid=true]:border-brand aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-brand'
const label = 'mb-1 block font-heading text-xs uppercase tracking-wide text-ink'

// Same order as the service icons; anything else (e.g. Speciality) goes last.
const INTEREST_ORDER = [
  'brand strategy',
  'social media',
  'digital advertising',
  'advertising',
  'web development',
  'app development',
  'data science',
  'pr & events',
  'digital transformation',
]
const interestRank = (l?: string | null) => {
  const i = INTEREST_ORDER.indexOf((l || '').trim().toLowerCase())
  return i === -1 ? INTEREST_ORDER.length : i
}

export const ContactForm: React.FC<ContactFormBlock> = ({
  anchor,
  heading,
  intro,
  interests,
  submitLabel,
  successMessage,
}) => {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [error, setError] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const box = useRef<HTMLDivElement>(null)
  const widget = useRef<HTMLDivElement>(null)
  const widgetId = useRef<string | undefined>(undefined)

  // Load Turnstile only when the form scrolls near the viewport, to keep pages fast.
  useEffect(() => {
    if (!SITE_KEY || !box.current) return
    const render = () => {
      if (widget.current && window.turnstile && !widgetId.current) {
        widgetId.current = window.turnstile.render(widget.current, { sitekey: SITE_KEY })
      }
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        io.disconnect()
        if (window.turnstile) return render()
        const s = document.createElement('script')
        s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
        s.async = true
        s.onload = render
        document.head.appendChild(s)
      },
      { rootMargin: '400px' },
    )
    io.observe(box.current)
    return () => io.disconnect()
  }, [])

  // Our own validation messages (yellow), instead of the browser's bubbles.
  const messageFor = (el: HTMLInputElement | HTMLTextAreaElement) =>
    el.validity.valueMissing
      ? 'Please fill in this field.'
      : el.validity.typeMismatch && el.type === 'email'
        ? 'Please enter a valid email address, like name@company.com.'
        : el.validationMessage
  const fieldsOf = (form: HTMLFormElement) =>
    Array.from(form.elements).filter(
      (el): el is HTMLInputElement | HTMLTextAreaElement =>
        (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) && el.willValidate && !!el.name,
    )
  const onFieldInput = (e: React.FormEvent<HTMLFormElement>) => {
    const el = e.target as HTMLInputElement
    if (errors[el.name] && el.checkValidity()) {
      setErrors(({ [el.name]: _gone, ...rest }) => rest)
    }
  }
  const err = (name: string) =>
    errors[name]
      ? { 'aria-invalid': true as const, 'aria-describedby': `cf-err-${name}` }
      : {}
  const Err = ({ name }: { name: string }) =>
    errors[name] ? (
      <p id={`cf-err-${name}`} className="mt-2 flex items-center gap-2 rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-black">
        <span aria-hidden className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-black text-xs font-bold text-brand">
          !
        </span>
        {errors[name]}
      </p>
    ) : null

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const invalid = fieldsOf(e.currentTarget).filter((el) => !el.checkValidity())
    if (invalid.length) {
      setErrors(Object.fromEntries(invalid.map((el) => [el.name, messageFor(el)])))
      invalid[0].focus()
      return
    }
    setErrors({})
    setState('sending')
    setError('')
    const fd = new FormData(e.currentTarget)
    const body = {
      fullName: fd.get('fullName'),
      organisation: fd.get('organisation'),
      email: fd.get('email'),
      phone: fd.get('phone'),
      website: fd.get('website'),
      websiteOfInterest: fd.get('websiteOfInterest'),
      interests: fd.getAll('interests'),
      brief: fd.get('brief'),
      company: fd.get('company'), // honeypot
      token: fd.get('cf-turnstile-response'),
      pageUrl: window.location.href,
    }
    try {
      const res = await fetch('/next/contact/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error || 'Something went wrong. Please try again.')
      setState('done')
      const w = window as unknown as { dataLayer?: unknown[] }
      w.dataLayer?.push({ event: 'generate_lead', form: 'contact' })
    } catch (err) {
      setState('error')
      setError((err as Error).message)
      window.turnstile?.reset(widgetId.current)
    }
  }

  return (
    <section id={anchor || undefined} className="bg-panel px-4 py-16" ref={box}>
      <SectionHeading heading={heading} intro={intro} />
      {state === 'done' ? (
        <p role="status" className="mx-auto max-w-2xl rounded-2xl bg-white p-8 text-center text-lg text-ink">
          {successMessage}
        </p>
      ) : (
        <form noValidate onSubmit={onSubmit} onInput={onFieldInput} className="mx-auto grid max-w-4xl gap-5 rounded-2xl bg-white p-6 shadow-sm sm:p-10 md:grid-cols-2">
          <p className="text-sm md:col-span-2">
            Fields marked <span aria-hidden>*</span>
            <span className="sr-only">with an asterisk</span> are required.
          </p>
          <div>
            <label htmlFor="cf-name" className={label}>Full name *</label>
            <input id="cf-name" name="fullName" required autoComplete="name" className={field} {...err('fullName')} />
            <Err name="fullName" />
          </div>
          <div>
            <label htmlFor="cf-org" className={label}>Organisation *</label>
            <input id="cf-org" name="organisation" required autoComplete="organization" className={field} {...err('organisation')} />
            <Err name="organisation" />
          </div>
          <div>
            <label htmlFor="cf-email" className={label}>Email *</label>
            <input id="cf-email" name="email" type="email" required autoComplete="email" className={field} {...err('email')} />
            <Err name="email" />
          </div>
          <div>
            <label htmlFor="cf-phone" className={label}>Phone *</label>
            <input id="cf-phone" name="phone" type="tel" required autoComplete="tel" className={field} {...err('phone')} />
            <Err name="phone" />
          </div>
          <div>
            <label htmlFor="cf-web" className={label}>Your website</label>
            <input id="cf-web" name="website" autoComplete="url" className={field} {...err('website')} />
            <Err name="website" />
          </div>
          <div>
            <label htmlFor="cf-webint" className={label}>A website you like</label>
            <input id="cf-webint" name="websiteOfInterest" className={field} {...err('websiteOfInterest')} />
            <Err name="websiteOfInterest" />
          </div>
          {interests?.length ? (
            <fieldset className="md:col-span-2">
              <legend className={label}>Areas of interest</legend>
              <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
                {[...interests].sort((a, b) => interestRank(a.label) - interestRank(b.label)).map((it) => (
                  <label key={it.id} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" name="interests" value={it.label} className="h-4 w-4 accent-black" />
                    {it.label}
                  </label>
                ))}
              </div>
            </fieldset>
          ) : null}
          <div className="md:col-span-2">
            <label htmlFor="cf-brief" className={label}>Brief *</label>
            <textarea id="cf-brief" name="brief" required rows={6} className={field} {...err('brief')} />
            <Err name="brief" />
          </div>
          <div aria-hidden className="absolute -left-[9999px]">
            <label>
              Company
              <input name="company" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <div className="md:col-span-2" ref={widget} />
          {error ? (
            <p role="alert" className="text-red-700 md:col-span-2">
              {error}
            </p>
          ) : null}
          <div className="md:col-span-2">
            <button type="submit" disabled={state === 'sending'} className="btn-talk rounded-full !px-10 disabled:opacity-60">
              {state === 'sending' ? 'Sending…' : submitLabel || 'Send'}
            </button>
          </div>
        </form>
      )}
    </section>
  )
}
