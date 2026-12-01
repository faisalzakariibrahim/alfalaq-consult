import 'server-only'
import { isIP } from 'node:net'
import { ipAddress } from '@vercel/functions/headers'

/**
 * Normalise an address into a rate-limit key.
 * IPv4 stays as is. IPv4-mapped IPv6 becomes IPv4. Other IPv6 addresses are cut to their /64,
 * because one subscriber or server usually controls a whole /64.
 * Returns null for anything that isn't a valid IP.
 */
export function rateLimitKey(raw: string | null | undefined): string | null {
  if (!raw) return null
  let ip = raw.trim()
  if (ip.startsWith('[')) {
    const end = ip.indexOf(']')
    if (end === -1) return null
    ip = ip.slice(1, end)
  } else if (/^\d{1,3}(\.\d{1,3}){3}:\d+$/.test(ip)) {
    ip = ip.slice(0, ip.lastIndexOf(':')) // IPv4 with a port
  }
  ip = ip.replace(/%.*$/, '') // IPv6 zone id
  const version = isIP(ip)
  if (version === 4) return ip
  if (version !== 6) return null

  const groups = expandIPv6(ip)
  if (!groups) return null
  // ::ffff:a.b.c.d (IPv4-mapped)
  if (groups.slice(0, 5).every((g) => g === 0) && groups[5] === 0xffff) {
    return [groups[6] >> 8, groups[6] & 0xff, groups[7] >> 8, groups[7] & 0xff].join('.')
  }
  return `${groups
    .slice(0, 4)
    .map((g) => g.toString(16))
    .join(':')}::/64`
}

function expandIPv6(ip: string): number[] | null {
  let text = ip.toLowerCase()
  // Trailing dotted IPv4 (e.g. ::ffff:192.0.2.1) -> two hex groups
  const v4 = /(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(text)
  if (v4) {
    const b = v4.slice(1).map(Number)
    if (b.some((n) => n > 255)) return null
    text = text.slice(0, v4.index) + ((b[0] << 8) | b[1]).toString(16) + ':' + ((b[2] << 8) | b[3]).toString(16)
  }
  const halves = text.split('::')
  if (halves.length > 2) return null
  const head = halves[0] ? halves[0].split(':') : []
  const tail = halves.length === 2 && halves[1] ? halves[1].split(':') : []
  const missing = 8 - head.length - tail.length
  if (halves.length === 1 ? missing !== 0 : missing < 1) return null
  const all = [...head, ...Array<string>(halves.length === 2 ? missing : 0).fill('0'), ...tail]
  const nums = all.map((g) => (/^[0-9a-f]{1,4}$/.test(g) ? parseInt(g, 16) : NaN))
  return nums.some(Number.isNaN) ? null : nums
}

type Env = { VERCEL?: string; NODE_ENV?: string; TRUST_PROXY_HEADERS?: string }

/**
 * Where the client IP comes from:
 * - On Vercel: ipAddress() from @vercel/functions (the platform-set x-real-ip). One source, no fallback.
 * - Elsewhere: proxy headers are trusted only in development or when TRUST_PROXY_HEADERS=1.
 *   Then the right-most X-Forwarded-For entry is used (the one your own proxy appended),
 *   falling back to X-Real-IP.
 * - Otherwise there's no trustworthy source and this returns null (the API answers 400).
 */
export function clientRateLimitKey(headers: Headers, env: Env = process.env as Env): string | null {
  if (env.VERCEL === '1') return rateLimitKey(ipAddress(headers))
  const trust = env.NODE_ENV !== 'production' || env.TRUST_PROXY_HEADERS === '1'
  if (!trust) return null
  const xff = headers
    .get('x-forwarded-for')
    ?.split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  const fromXff = xff?.length ? rateLimitKey(xff[xff.length - 1]) : null
  if (fromXff) return fromXff
  const fromRealIp = rateLimitKey(headers.get('x-real-ip'))
  if (fromRealIp) return fromRealIp
  // Local development without a proxy: one shared bucket is fine.
  return env.NODE_ENV !== 'production' ? 'dev-local' : null
}
