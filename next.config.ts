import type { NextConfig } from 'next'

// Static security headers for every route.
// Content-Security-Policy comes from three places, and exactly one applies to any response:
//   - pages and 404s: middleware.ts sets a per-request nonce policy, replacing the fallback below
//   - /api/*: a strict JSON-only policy (middleware doesn't run there)
//   - everything else (static files): the strict fallback
const FALLBACK_CSP =
  "default-src 'self'; script-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
const API_CSP = "default-src 'none'; frame-ancestors 'none'"
const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value:
      'camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), hid=(), midi=(), magnetometer=(), gyroscope=(), accelerometer=(), display-capture=(), browsing-topics=()',
  },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-DNS-Prefetch-Control', value: 'off' },
  { key: 'Content-Security-Policy', value: FALLBACK_CSP },
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // The site does not use next/image. Keep the optimizer out of the picture.
  images: { unoptimized: true },
  experimental: {
    // Cap how much of a request body Next.js buffers for middleware (default 10 MB).
    middlewareClientMaxBodySize: '16kb',
  },
  async rewrites() {
    return {
      // The Next.js client always sends RSC: 1 with Next-Router-Prefetch. A request with the
      // prefetch header alone makes Next 15.5 render a 500 with a stack trace in the logs.
      // Middleware can't see these headers (Next strips them first), so match them here.
      beforeFiles: [
        {
          source: '/:path*',
          has: [{ type: 'header', key: 'next-router-prefetch' }],
          missing: [{ type: 'header', key: 'rsc' }],
          destination: '/api/bad-request',
        },
      ],
    }
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // Listed after the catch-all, so its Content-Security-Policy replaces the fallback.
      {
        source: '/api/:path*',
        headers: [
          { key: 'Cache-Control', value: 'no-store' },
          { key: 'Content-Security-Policy', value: API_CSP },
        ],
      },
      {
        source: '/:file(hero-bg.mp4|body-bg.mp4|hero-poster.jpg|body-poster.jpg)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }],
      },
    ]
  },
}

export default nextConfig
