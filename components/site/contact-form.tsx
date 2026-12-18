'use client'

import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { HONEYPOT_FIELD, LIMITS, SERVICE_OPTIONS, type ContactField, type ContactResponse } from '@/lib/contact-config'
import { EMAIL } from '@/lib/site'
import { cn } from '@/lib/utils'

type Status =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'sent'; message: string }
  | { kind: 'error'; message: string; showEmail: boolean }

const FALLBACK = `Something went wrong on our side and your message wasn't sent. Please email us at ${EMAIL}.`

export function ContactForm({ token }: { token: string }) {
  const [ready, setReady] = useState(false)
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const [errors, setErrors] = useState<Partial<Record<ContactField, string>>>({})
  const formRef = useRef<HTMLFormElement>(null)
  const statusRef = useRef<HTMLParagraphElement>(null)
  const attributionRef = useRef<Record<string, string>>({})

  // The submit button stays disabled until JavaScript has loaded. Without JS the
  // visible email address is the way to get in touch (see the <noscript> note).
  // Also capture attribution once: UTM tags from this URL (or the first one seen
  // this session, kept in sessionStorage), plus an off-site referrer.
  useEffect(() => {
    setReady(true)
    try {
      const KEY = 'alfalaq_attribution'
      const sp = new URLSearchParams(window.location.search)
      const data: Record<string, string> = {}
      for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']) {
        const v = sp.get(k)
        if (v) data[k] = v.slice(0, 200)
      }
      if (Object.keys(data).length === 0) {
        const saved = sessionStorage.getItem(KEY)
        if (saved) Object.assign(data, JSON.parse(saved) as Record<string, string>)
      }
      if (!data.referrer && document.referrer && !document.referrer.startsWith(window.location.origin)) {
        data.referrer = document.referrer.slice(0, 500)
      }
      if (Object.keys(data).length > 0) sessionStorage.setItem(KEY, JSON.stringify(data))
      attributionRef.current = data
    } catch {
      // Private mode or blocked storage: attribution is best-effort.
    }
  }, [])

  useEffect(() => {
    if (status.kind === 'sent' || status.kind === 'error') statusRef.current?.focus()
  }, [status])

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (status.kind === 'sending' || status.kind === 'sent') return
    const f = new FormData(e.currentTarget)
    const payload = {
      name: String(f.get('name') ?? ''),
      email: String(f.get('email') ?? ''),
      company: String(f.get('company') ?? ''),
      service: String(f.get('service') ?? ''),
      details: String(f.get('details') ?? ''),
      [HONEYPOT_FIELD]: String(f.get(HONEYPOT_FIELD) ?? ''),
      token,
      ...attributionRef.current,
    }
    setErrors({})
    setStatus({ kind: 'sending' })
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      let data: ContactResponse | null = null
      try {
        data = (await res.json()) as ContactResponse
      } catch {
        data = null
      }
      if (res.ok && data?.ok) {
        // Full navigation to a dedicated page so Google Ads / GA can count the
        // conversion on a page load. The lead is already stored server-side.
        setStatus({ kind: 'sent', message: data.message })
        window.location.assign('/thank-you')
        formRef.current?.reset()
        return
      }
      if (data && !data.ok) {
        if (data.fieldErrors) setErrors(data.fieldErrors)
        const showEmail = res.status >= 500 || res.status === 429 || res.status === 403
        setStatus({ kind: 'error', message: data.message, showEmail })
        return
      }
      setStatus({ kind: 'error', message: FALLBACK, showEmail: false })
    } catch {
      setStatus({ kind: 'error', message: `We couldn't reach the server. Check your connection, or email us at ${EMAIL}.`, showEmail: false })
    }
  }

  const field = 'h-12 bg-white text-base text-pine'
  const invalid = 'border-red-600 focus-visible:ring-red-600'
  const err = (k: ContactField) =>
    errors[k] ? (
      <p id={`contact-${k}-error`} className="text-sm text-red-700">
        {errors[k]}
      </p>
    ) : null
  const describedBy = (k: ContactField) => (errors[k] ? `contact-${k}-error` : undefined)

  const sending = status.kind === 'sending'

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      {...({
        toolname: 'send_contact_message',
        tooldescription: 'Send a message to Alfalaq Consult: name, email, company, service and project details.',
      } as Record<string, string>)}
      className="relative grid gap-5 rounded-md bg-white p-7 shadow-[0_0_0_1px_hsl(var(--border)),0_30px_60px_-40px_rgba(6,42,24,.45)] sm:grid-cols-2 md:p-9"
    >
      {/* Single-use token, exposed so in-browser agents (WebMCP) can submit too. */}
      <input type="hidden" name="token" value={token} readOnly />
      <div className="grid content-start gap-2">
        <Label htmlFor="contact-name" className="text-falaq">
          Full name
        </Label>
        <Input
          id="contact-name"
          name="name"
          required
          maxLength={LIMITS.name.max}
          autoComplete="name"
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={describedBy('name')}
          className={cn(field, errors.name && invalid)}
        />
        {err('name')}
      </div>
      <div className="grid content-start gap-2">
        <Label htmlFor="contact-email" className="text-falaq">
          Email
        </Label>
        <Input
          id="contact-email"
          name="email"
          type="email"
          required
          maxLength={LIMITS.email.max}
          autoComplete="email"
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={describedBy('email')}
          className={cn(field, errors.email && invalid)}
        />
        {err('email')}
      </div>
      <div className="grid content-start gap-2">
        <Label htmlFor="contact-company" className="text-falaq">
          Company
        </Label>
        <Input
          id="contact-company"
          name="company"
          maxLength={LIMITS.company.max}
          autoComplete="organization"
          aria-invalid={errors.company ? true : undefined}
          aria-describedby={describedBy('company')}
          className={cn(field, errors.company && invalid)}
        />
        {err('company')}
      </div>
      <div className="grid content-start gap-2">
        <Label htmlFor="contact-service" className="text-falaq">
          What do you need?
        </Label>
        <select
          id="contact-service"
          name="service"
          aria-invalid={errors.service ? true : undefined}
          aria-describedby={describedBy('service')}
          className={cn(
            'h-12 rounded-md border border-input bg-white px-3 text-base text-pine focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            errors.service && invalid,
          )}
        >
          {SERVICE_OPTIONS.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        {err('service')}
      </div>
      <div className="grid gap-2 sm:col-span-2">
        <Label htmlFor="contact-details" className="text-falaq">
          Project details
        </Label>
        <Textarea
          id="contact-details"
          name="details"
          required
          minLength={LIMITS.details.min}
          maxLength={LIMITS.details.max}
          rows={5}
          aria-invalid={errors.details ? true : undefined}
          aria-describedby={describedBy('details')}
          className={cn('bg-white text-base text-pine', errors.details && invalid)}
        />
        {err('details')}
      </div>

      {/* Honeypot. Hidden from people and screen readers; bots tend to fill it in. */}
      <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
        <label htmlFor={`contact-${HONEYPOT_FIELD}`}>Company website</label>
        <input id={`contact-${HONEYPOT_FIELD}`} name={HONEYPOT_FIELD} type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-2">
        <p
          ref={statusRef}
          tabIndex={-1}
          role={status.kind === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          className={cn('max-w-[46ch] text-sm outline-none', status.kind === 'error' ? 'text-red-700' : status.kind === 'sent' ? 'font-medium text-falaq' : 'text-ink')}
        >
          {status.kind === 'idle' && (
            <>
              Prefer email? Write to{' '}
              <a href={`mailto:${EMAIL}`} className="text-falaq underline decoration-signal underline-offset-4">
                {EMAIL}
              </a>
              .
            </>
          )}
          {status.kind === 'sending' && 'Sending your message…'}
          {status.kind === 'sent' && status.message}
          {status.kind === 'error' && (
            <>
              {status.message}
              {status.showEmail && !status.message.includes(EMAIL) && (
                <>
                  {' '}
                  You can also email{' '}
                  <a href={`mailto:${EMAIL}`} className="underline underline-offset-4">
                    {EMAIL}
                  </a>
                  .
                </>
              )}
            </>
          )}
        </p>
        {/* Each page load carries one single-use token, so the button locks after a successful send. */}
        <Button type="submit" disabled={!ready || sending || status.kind === 'sent'} className="h-12 rounded-full bg-falaq px-7 text-base text-white hover:bg-pine">
          {sending ? 'Sending…' : status.kind === 'sent' ? 'Sent' : 'Send message'}
        </Button>
      </div>
      <noscript>
        <p className="text-sm text-ink sm:col-span-2">
          This form needs JavaScript. You can email us at {EMAIL} instead.
        </p>
      </noscript>
    </form>
  )
}
