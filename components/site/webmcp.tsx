'use client'

import { useEffect } from 'react'

import { HONEYPOT_FIELD, SERVICE_OPTIONS } from '@/lib/contact-config'
import { EMAIL, PHONE } from '@/lib/site'

/**
 * Registers WebMCP tools for in-browser agents (navigator.modelContext) on page
 * load. The API is experimental, so every call is feature-detected and guarded —
 * if it isn't there, this renders nothing and does nothing.
 */
export function WebMCP() {
  useEffect(() => {
    const ctx = (navigator as unknown as { modelContext?: ModelContext }).modelContext
    if (!ctx || typeof ctx.registerTool !== 'function') return

    const handles: unknown[] = []
    const text = (t: string) => ({ content: [{ type: 'text', text: t }] })
    const register = (tool: RegisterToolArg) => {
      try {
        handles.push(ctx.registerTool(tool))
      } catch {
        // Older/newer draft shape — ignore and move on.
      }
    }

    register({
      name: 'get_contact_info',
      description: 'Get Alfalaq Consult contact details: email, phone, booking link and location.',
      inputSchema: { type: 'object', properties: {} },
      execute: async () =>
        text(
          JSON.stringify({
            email: EMAIL,
            phone: PHONE,
            booking: `${location.origin}/book`,
            location: 'Bayonne, NJ, US',
          }),
        ),
    })

    register({
      name: 'book_a_call',
      description: 'Open the Alfalaq Consult booking page to schedule a free 30-minute call.',
      inputSchema: { type: 'object', properties: {} },
      execute: async () => {
        location.assign('/book')
        return text('Opening the booking page.')
      },
    })

    register({
      name: 'send_contact_message',
      description: 'Send a message to Alfalaq Consult through the contact form on this page.',
      inputSchema: {
        type: 'object',
        required: ['name', 'email', 'message'],
        properties: {
          name: { type: 'string', description: 'Your name' },
          email: { type: 'string', description: 'Your email address' },
          message: { type: 'string', description: 'What you need help with (a sentence or two)' },
          company: { type: 'string', description: 'Your company (optional)' },
          service: { type: 'string', enum: [...SERVICE_OPTIONS], description: 'Which service you need' },
        },
      },
      execute: async (args: Record<string, unknown> = {}) => {
        const token = (document.querySelector('form input[name="token"]') as HTMLInputElement | null)?.value
        if (!token) return text(`The contact form isn't on this page. Email ${EMAIL} instead.`)
        const details = String(args.message ?? '').trim()
        if (details.length < 10) return text('Please include a bit more detail (at least a sentence).')
        const service =
          typeof args.service === 'string' && (SERVICE_OPTIONS as readonly string[]).includes(args.service)
            ? args.service
            : SERVICE_OPTIONS[0]
        const body: Record<string, string> = {
          name: String(args.name ?? ''),
          email: String(args.email ?? ''),
          service,
          details,
          [HONEYPOT_FIELD]: '',
          token,
        }
        if (args.company) body.company = String(args.company)
        try {
          const res = await fetch('/api/contact', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(body),
          })
          const data = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string }
          if (res.ok && data?.ok) return text('Message sent. Alfalaq Consult will reply shortly.')
          return text(`Could not send the message${data?.message ? `: ${data.message}` : ''}. Email ${EMAIL} instead.`)
        } catch {
          return text(`Could not reach the contact form. Email ${EMAIL} instead.`)
        }
      },
    })

    return () => {
      for (const h of handles) {
        try {
          ;(h as { unregister?: () => void })?.unregister?.()
        } catch {
          // ignore
        }
      }
    }
  }, [])

  return null
}

type RegisterToolArg = {
  name: string
  description: string
  inputSchema: Record<string, unknown>
  execute: (args?: Record<string, unknown>) => Promise<unknown>
}

type ModelContext = {
  registerTool: (tool: RegisterToolArg) => unknown
}
