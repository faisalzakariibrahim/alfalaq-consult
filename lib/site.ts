export const EMAIL = 'alfalaqconsult@protonmail.com'
export const SITE_NAME = 'ALFALAQ CONSULT'
export const SITE_TITLE = 'ALFALAQ CONSULT | Cybersecurity, AI and Automation'
export const SITE_DESCRIPTION =
  'ALFALAQ CONSULT is a security-first technology consultancy in Bayonne, NJ: cybersecurity, AI development, AI automation and web development.'

/** Canonical origin. Set NEXT_PUBLIC_SITE_URL in production (e.g. https://example.com). */
export function siteUrl(): URL {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL
  if (fromEnv) {
    try {
      return new URL(fromEnv)
    } catch {
      // fall through to the defaults below
    }
  }
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
  if (vercel) return new URL(`https://${vercel}`)
  return new URL('http://localhost:3000')
}
