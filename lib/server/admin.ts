import 'server-only'
import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

/**
 * Minimal single-admin session: a password (ADMIN_PASSWORD) unlocks a cookie
 * signed with the existing CONTACT_FORM_SECRET. No new signing secret needed.
 */
export const ADMIN_COOKIE = 'alfalaq_admin'
export const ADMIN_MAX_AGE = 60 * 60 * 24 * 7 // 7 days

function signingKey(): string | null {
  const s = process.env.CONTACT_FORM_SECRET?.trim()
  return s && s.length >= 32 ? s : null
}

function adminPassword(): string | null {
  const p = process.env.ADMIN_PASSWORD
  return p && p.length >= 8 ? p : null
}

/** True only when both the password and the signing secret are set. */
export function adminConfigured(): boolean {
  return !!signingKey() && !!adminPassword()
}

/** Constant-time password check (compare equal-length SHA-256 digests). */
export function checkPassword(input: string): boolean {
  const pw = adminPassword()
  if (!pw) return false
  const a = createHash('sha256').update(input, 'utf8').digest()
  const b = createHash('sha256').update(pw, 'utf8').digest()
  return timingSafeEqual(a, b)
}

function sign(payload: string, key: string): string {
  return createHmac('sha256', key).update(payload).digest('base64url')
}

/** Issue a signed session token, or null if not configured. */
export function makeToken(): string | null {
  const key = signingKey()
  if (!key) return null
  const payload = String(Date.now())
  return `${payload}.${sign(payload, key)}`
}

/** Verify a session token: valid signature and within MAX_AGE. */
export function verifyToken(token: string | undefined): boolean {
  if (!token) return false
  const key = signingKey()
  if (!key) return false
  const dot = token.indexOf('.')
  if (dot <= 0) return false
  const payload = token.slice(0, dot)
  const sig = token.slice(dot + 1)
  const expected = sign(payload, key)
  const a = Buffer.from(sig)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false
  const ts = Number(payload)
  return Number.isFinite(ts) && Date.now() - ts < ADMIN_MAX_AGE * 1000
}
