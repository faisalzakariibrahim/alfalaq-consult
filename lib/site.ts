export const EMAIL = 'info@alfalaqconsult.com'
export const PHONE = '(646) 916-3148'
export const PHONE_E164 = '+16469163148'
export const SITE_NAME = 'ALFALAQ CONSULT'

// Cal.com booking link. Leave empty and the /book page shows an email fallback
// instead of the scheduler.
export const BOOKING_URL = 'https://cal.com/alfalaqconsult/intro-call'
export const SITE_TITLE = 'ALFALAQ CONSULT | Cybersecurity, AI and Automation'
export const SITE_DESCRIPTION =
  'ALFALAQ CONSULT is a security-first technology consultancy in Bayonne, NJ: cybersecurity, AI development, AI automation and web development.'

// Longer "about the business" description — used in structured data and meant to
// match the Google Business Profile description word for word.
export const SITE_BUSINESS_DESCRIPTION =
  "ALFALAQ CONSULT is a security-first technology firm in Bayonne, New Jersey, working with clients across the US. We do cybersecurity, AI development, AI automation, and web development. Every project starts with the same question: what could go wrong, and how do we stop it? It's run by a cybersecurity analyst who builds what he secures, so protection is part of the work, not an afterthought. Clients get a free call, a written proposal with a fixed price within 48 hours, and full ownership of their code, accounts, and documentation from day one. No lock-in, and every build is security-reviewed before it ships."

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
