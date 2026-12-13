import { createHmac } from 'node:crypto'
import { NextResponse, type NextRequest } from 'next/server'

import { HONEYPOT_FIELD, MAX_BODY_BYTES, RATE_LIMIT, type ContactField, type ContactResponse } from '@/lib/contact-config'
import { clientRateLimitKey } from '@/lib/server/client-ip'
import { contactSchema } from '@/lib/server/contact-schema'
import { notifyByEmail } from '@/lib/server/email'
import { getContactEnv } from '@/lib/server/env'
import { verifyFormToken } from '@/lib/server/form-token'
import { getSupabaseAdmin } from '@/lib/server/supabase'
import { EMAIL, siteUrl } from '@/lib/site'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const SUCCESS = "Message sent. We'll reply within one business day."

function reply(status: number, body: ContactResponse, extra?: Record<string, string>) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store', ...extra } })
}

function success() {
  return reply(200, { ok: true, message: SUCCESS })
}

function fail(status: number, code: string, message: string, fieldErrors?: Partial<Record<ContactField, string>>) {
  return reply(status, { ok: false, code, message, ...(fieldErrors ? { fieldErrors } : {}) })
}

/**
 * Origins allowed to post. The canonical NEXT_PUBLIC_SITE_URL always counts; in production the
 * project's own *.vercel.app URL is allowed too, so the form keeps working on the deployment URL
 * after a custom domain becomes canonical. The Vercel preview URL is allowed on preview deploys.
 * Dev: localhost too.
 */
function allowedOrigins(): Set<string> {
  const set = new Set<string>([siteUrl().origin])
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) set.add(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
  if (process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_URL) set.add(`https://${process.env.VERCEL_URL}`)
  return set
}

function isLocalOrigin(origin: string) {
  try {
    const u = new URL(origin)
    return u.hostname === 'localhost' || u.hostname === '127.0.0.1' || u.hostname === '[::1]'
  } catch {
    return false
  }
}

function originAllowed(req: NextRequest): boolean {
  let origin = req.headers.get('origin')
  if (!origin || origin === 'null') {
    const referer = req.headers.get('referer')
    if (!referer) return false
    try {
      origin = new URL(referer).origin
    } catch {
      return false
    }
  }
  if (allowedOrigins().has(origin)) return true
  return process.env.NODE_ENV !== 'production' && isLocalOrigin(origin)
}

/** Reads the body with a hard byte cap, so a huge request can't be buffered in full. */
async function readCapped(req: NextRequest, max: number): Promise<string | null> {
  const declared = Number(req.headers.get('content-length') ?? '0')
  if (declared > max) return null
  if (!req.body) return ''
  const reader = req.body.getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    total += value.byteLength
    if (total > max) {
      await reader.cancel().catch(() => undefined)
      return null
    }
    chunks.push(value)
  }
  return new TextDecoder('utf-8', { fatal: false }).decode(Buffer.concat(chunks))
}

export async function POST(req: NextRequest) {
  try {
    if (!originAllowed(req)) {
      return fail(403, 'forbidden_origin', 'This form can only be sent from our website.')
    }

    const contentType = req.headers.get('content-type') ?? ''
    if (!/^application\/json\s*(;|$)/i.test(contentType)) {
      return fail(415, 'unsupported_media_type', 'Please send the form as JSON.')
    }

    const raw = await readCapped(req, MAX_BODY_BYTES)
    if (raw === null) return fail(413, 'too_large', 'That message is too long to send. Please shorten it.')

    let body: unknown
    try {
      body = JSON.parse(raw)
    } catch {
      return fail(400, 'bad_json', 'We couldn’t read that request.')
    }
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      return fail(400, 'bad_json', 'We couldn’t read that request.')
    }

    const parsed = contactSchema.safeParse(body)
    if (!parsed.success) {
      const fieldErrors: Partial<Record<ContactField, string>> = {}
      let other = false
      for (const issue of parsed.error.issues) {
        const key = issue.path[0]
        if (key === 'name' || key === 'email' || key === 'company' || key === 'service' || key === 'details') {
          fieldErrors[key] ??= issue.message
        } else {
          other = true
        }
      }
      if (Object.keys(fieldErrors).length > 0) {
        return fail(400, 'validation', 'Please fix the highlighted fields and send again.', fieldErrors)
      }
      return fail(400, other ? 'bad_request' : 'validation', 'We couldn’t accept that request. Please refresh the page and try again.')
    }
    const input = parsed.data

    const env = getContactEnv()
    if (!env) {
      return fail(503, 'unavailable', `The contact form isn’t available right now. Please email us directly at ${EMAIL}.`)
    }

    const check = verifyFormToken(env.formSecret, input.token)
    if (!check.ok) {
      if (check.reason === 'too_fast') return fail(400, 'too_fast', 'That was quick. Please wait a few seconds and press Send again.')
      if (check.reason === 'expired') return fail(400, 'expired', 'This page has been open a while. Please refresh it and send your message again.')
      return fail(400, 'invalid_token', 'We couldn’t verify this form. Please refresh the page and try again.')
    }

    // Honeypot, checked only now so a bot can't learn which field is the trap: the answer is
    // byte-for-byte the same as a real success, and nothing is stored or sent.
    if (input[HONEYPOT_FIELD]) return success()

    const ipKey = clientRateLimitKey(req.headers)
    if (!ipKey) {
      return fail(400, 'no_client_ip', `We couldn’t process this request. Please email us at ${EMAIL}.`)
    }
    const ipHash = createHmac('sha256', env.ipHashSalt).update(ipKey).digest('hex')

    // One atomic call: refuses a reused token, applies the per-IP and global limits,
    // records the token and the rate-limit hit, and stores the message.
    const { data: outcome, error: rpcError } = await getSupabaseAdmin(env).rpc('contact_submit', {
      p_ip_hash: ipHash,
      p_token_hash: check.nonceHash,
      p_name: input.name,
      p_email: input.email,
      p_company: input.company ?? null,
      p_service: input.service,
      p_details: input.details,
      p_ip_limit: RATE_LIMIT.max,
      p_global_limit: RATE_LIMIT.globalMax,
      p_window_seconds: RATE_LIMIT.windowSeconds,
      p_utm_source: input.utm_source ?? null,
      p_utm_medium: input.utm_medium ?? null,
      p_utm_campaign: input.utm_campaign ?? null,
      p_utm_term: input.utm_term ?? null,
      p_utm_content: input.utm_content ?? null,
      p_referrer: input.referrer ?? null,
    })
    if (rpcError) {
      console.error('contact: submit failed', rpcError.code ?? 'unknown')
      return fail(500, 'server_error', `Something went wrong on our side and your message wasn’t sent. Please email us at ${EMAIL}.`)
    }
    if (outcome === 'token_used') {
      return fail(400, 'token_used', 'This form has already been sent. Refresh the page if you’d like to send another message.')
    }
    if (outcome === 'rate_limited') {
      return fail(429, 'rate_limited', 'You’ve sent several messages in the last hour. Please try again later.')
    }
    if (outcome === 'busy') {
      return fail(429, 'busy', `We’re getting an unusual number of messages right now. Please email us directly at ${EMAIL}.`)
    }
    if (outcome !== 'ok') {
      console.error('contact: unexpected submit outcome')
      return fail(500, 'server_error', `Something went wrong on our side and your message wasn’t sent. Please email us at ${EMAIL}.`)
    }

    const mail = await notifyByEmail(env, input)
    if (mail === 'failed') console.error('contact: email notification failed')

    return success()
  } catch {
    console.error('contact: unexpected error')
    return fail(500, 'server_error', `Something went wrong on our side and your message wasn’t sent. Please email us at ${EMAIL}.`)
  }
}

function methodNotAllowed() {
  return reply(405, { ok: false, code: 'method_not_allowed', message: 'Method not allowed.' }, { Allow: 'POST' })
}

export const GET = methodNotAllowed
export const PUT = methodNotAllowed
export const PATCH = methodNotAllowed
export const DELETE = methodNotAllowed
export const HEAD = methodNotAllowed
export const OPTIONS = methodNotAllowed
