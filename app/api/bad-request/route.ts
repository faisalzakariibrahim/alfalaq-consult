// Target of a rewrite in next.config.ts for malformed requests that Next.js would otherwise
// turn into a 500 (a router-prefetch header on a plain document request). Not linked anywhere.
export const dynamic = 'force-dynamic'

function badRequest() {
  return new Response('Bad request', { status: 400, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } })
}

export const GET = badRequest
export const HEAD = badRequest
export const POST = badRequest
export const PUT = badRequest
export const PATCH = badRequest
export const DELETE = badRequest
export const OPTIONS = badRequest
