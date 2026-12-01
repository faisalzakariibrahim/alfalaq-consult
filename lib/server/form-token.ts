import 'server-only'
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

import { MAX_TOKEN_AGE_SECONDS, MIN_FILL_SECONDS } from '@/lib/contact-config'

// Token format: "<issuedAtMs>.<nonce>.<mac>"
//   nonce = 16 random bytes, base64url (22 chars)
//   mac   = base64url HMAC-SHA256(secret, "contact:v2:<issuedAtMs>:<nonce>") (43 chars)
// The MAC proves the timestamp came from this server. The nonce makes each token single-use:
// the API stores sha256(nonce) when a message is accepted and refuses it a second time.

function sign(secret: string, issuedAt: string, nonce: string) {
  return createHmac('sha256', secret).update(`contact:v2:${issuedAt}:${nonce}`).digest('base64url')
}

export function issueFormToken(secret: string | undefined, now = Date.now()): string {
  if (!secret) return ''
  const issuedAt = String(now)
  const nonce = randomBytes(16).toString('base64url')
  return `${issuedAt}.${nonce}.${sign(secret, issuedAt, nonce)}`
}

export type TokenCheck = { ok: true; nonceHash: string } | { ok: false; reason: 'invalid' | 'too_fast' | 'expired' }

export function verifyFormToken(secret: string, token: string, now = Date.now()): TokenCheck {
  const match = /^(\d{13})\.([A-Za-z0-9_-]{22})\.([A-Za-z0-9_-]{43})$/.exec(token)
  if (!match) return { ok: false, reason: 'invalid' }
  const [, issuedAt, nonce, mac] = match
  const expected = Buffer.from(sign(secret, issuedAt, nonce))
  const given = Buffer.from(mac)
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return { ok: false, reason: 'invalid' }
  const ageSeconds = (now - Number(issuedAt)) / 1000
  if (ageSeconds < MIN_FILL_SECONDS) return { ok: false, reason: 'too_fast' }
  if (ageSeconds > MAX_TOKEN_AGE_SECONDS) return { ok: false, reason: 'expired' }
  return { ok: true, nonceHash: createHash('sha256').update(nonce).digest('hex') }
}
