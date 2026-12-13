import 'server-only'

import { EMAIL } from '@/lib/site'
import type { ContactEnv } from './env'
import type { ContactInput } from './contact-schema'

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/** Strip anything that could break out of a header line. */
function headerSafe(value: string, max = 120): string {
  return value.replace(/[\r\n\t\u0000-\u001F\u007F-\u009F]+/g, ' ').slice(0, max)
}

/**
 * Sends a notification through Resend's HTTP API if RESEND_API_KEY is set.
 * Never throws: the submission is already saved, so email is best effort.
 */
export async function notifyByEmail(env: ContactEnv, input: ContactInput): Promise<'sent' | 'skipped' | 'failed'> {
  if (!env.resendApiKey) return 'skipped'
  const rows: [string, string][] = [
    ['Name', input.name],
    ['Email', input.email],
    ['Company', input.company ?? '-'],
    ['Service', input.service],
  ]
  if (input.utm_source) {
    rows.push(['Source', input.utm_campaign ? `${input.utm_source} / ${input.utm_campaign}` : input.utm_source])
  } else if (input.referrer) {
    rows.push(['Referred by', input.referrer])
  }
  const html = `<!doctype html><html><body style="font-family:system-ui,sans-serif;color:#2B4A3A">
<h2 style="color:#0D3E26;margin:0 0 16px">New inquiry from the website</h2>
<table cellpadding="6" style="border-collapse:collapse">${rows
    .map(([k, v]) => `<tr><td style="color:#0D3E26;font-weight:600">${escapeHtml(k)}</td><td>${escapeHtml(v)}</td></tr>`)
    .join('')}</table>
<h3 style="color:#0D3E26">Project details</h3>
<p style="white-space:pre-wrap">${escapeHtml(input.details)}</p>
</body></html>`
  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\n${input.details}`
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.resendApiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.resendFrom,
        to: [EMAIL],
        reply_to: input.email,
        // Trusted text first; the visitor's name goes last and is cut short.
        subject: headerSafe(`New website inquiry: ${input.service}, from ${Array.from(input.name).slice(0, 60).join('')}`),
        html,
        text,
      }),
      signal: AbortSignal.timeout(5000),
    })
    if (res.ok) return 'sent'
    // Log only Resend's status and error name; never the key, the body we sent, or visitor data.
    let errName = 'unknown'
    let errMsg = ''
    try {
      const body = (await res.json()) as { name?: unknown; message?: unknown }
      if (typeof body?.name === 'string') errName = body.name.replace(/[^a-z_]/gi, '').slice(0, 40)
      if (typeof body?.message === 'string')
        errMsg = body.message.replace(/[^\s@<>]+@[^\s@<>]+/g, '[address]').replace(/[\r\n]+/g, ' ').slice(0, 200)
    } catch {}
    console.error(`contact: resend rejected status=${res.status} error=${errName} message=${errMsg}`)
    return 'failed'
  } catch (e) {
    console.error(`contact: resend request failed (${e instanceof Error ? e.name : 'unknown'})`)
    return 'failed'
  }
}
