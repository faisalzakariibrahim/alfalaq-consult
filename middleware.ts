import { NextResponse, type NextRequest } from 'next/server'

import { siteUrl } from '@/lib/site'

/**
 * Nonce-based Content-Security-Policy.
 * A fresh nonce per request lets Next.js tag its own inline bootstrap scripts, so no
 * 'unsafe-inline' is needed for scripts. Trade-off: pages that read the nonce render per
 * request instead of being prerendered as static HTML. For a small marketing site that cost
 * is negligible and the stronger script policy is worth it.
 */
export function middleware(request: NextRequest) {
  const nonce = btoa(crypto.randomUUID())
  const isDev = process.env.NODE_ENV !== 'production'
  // Upgrade subresource requests only when the site itself is served over https
  // (always true on Vercel). Leaving it off for an http://localhost build lets
  // `next start` be tested locally without the browser rewriting asset URLs to https.
  const upgrade = siteUrl().protocol === 'https:'

  const directives = [
    `default-src 'self'`,
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? ` 'unsafe-eval'` : ''}`,
    // Inline style attributes and the style tag that Radix injects for scroll locking
    // need 'unsafe-inline'. Styles cannot run code, so this is the accepted trade-off.
    `style-src 'self' 'unsafe-inline'`,
    `img-src 'self' data: blob:`,
    `media-src 'self'`,
    `font-src 'self'`,
    `connect-src 'self' https://cal.com https://app.cal.com${isDev ? ' ws: wss:' : ''}`,
    `frame-src 'self' https://cal.com https://app.cal.com`,
    `worker-src 'self'`,
    `manifest-src 'self'`,
    `frame-ancestors 'none'`,
    `base-uri 'self'`,
    `form-action 'self'`,
    `object-src 'none'`,
  ]
  if (upgrade) directives.push('upgrade-insecure-requests')
  const csp = directives.join('; ')

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-nonce', nonce)
  requestHeaders.set('Content-Security-Policy', csp)

  // Advertise machine-readable alternates to agents (RFC 8288).
  const origin = siteUrl().origin
  const linkHeader = [
    `<${origin}/llms.txt>; rel="alternate"; type="text/plain"; title="llms.txt"`,
    `<${origin}/api/markdown>; rel="alternate"; type="text/markdown"; title="Markdown"`,
  ].join(', ')

  // When an agent asks for Markdown on the homepage, serve the Markdown view.
  const accept = request.headers.get('accept') ?? ''
  if (request.nextUrl.pathname === '/' && accept.includes('text/markdown')) {
    const url = request.nextUrl.clone()
    url.pathname = '/api/markdown'
    const rewrite = NextResponse.rewrite(url)
    rewrite.headers.set('Content-Security-Policy', csp)
    rewrite.headers.set('Link', linkHeader)
    return rewrite
  }

  const response = NextResponse.next({ request: { headers: requestHeaders } })
  response.headers.set('Content-Security-Policy', csp)
  response.headers.set('Link', linkHeader)
  return response
}

// Runs on every page and every 404, prefetches included, so all HTML carries the nonce CSP.
// Skipped for:
//   - api/: JSON only, gets a static strict CSP from next.config.ts, and keeping middleware off it
//     means request bodies aren't buffered before the route's own 16 KB cap runs.
//   - _next/static/ and the real static files below: not HTML; they get the static fallback CSP.
export const config = {
  matcher: [
    '/((?!api/|_next/static/|brand/|hero-bg\\.mp4$|body-bg\\.mp4$|hero-poster\\.jpg$|body-poster\\.jpg$|robots\\.txt$|sitemap\\.xml$|\\.well-known/security\\.txt$).*)',
  ],
}
