// Shared by the contact form (client) and the API route (server). Keep it free of secrets.
export const SERVICE_OPTIONS = [
  'Cybersecurity',
  'AI development',
  'AI automation',
  'Web development',
  'More than one',
  'Not sure yet',
] as const

export type ServiceOption = (typeof SERVICE_OPTIONS)[number]

export const LIMITS = {
  name: { min: 1, max: 100 },
  email: { max: 254 },
  company: { max: 120 },
  details: { min: 10, max: 4000 },
} as const

export const MAX_BODY_BYTES = 16 * 1024
export const MIN_FILL_SECONDS = 3
export const MAX_TOKEN_AGE_SECONDS = 2 * 60 * 60
// Per IP (or IPv6 /64) and across everyone, per window. Enforced atomically in Postgres.
export const RATE_LIMIT = { max: 5, globalMax: 30, windowSeconds: 60 * 60 } as const

// Hidden trap field. A person never sees or fills it.
export const HONEYPOT_FIELD = 'company_site'

export type ContactField = 'name' | 'email' | 'company' | 'service' | 'details'

export type ContactResponse =
  | { ok: true; message: string }
  | { ok: false; code: string; message: string; fieldErrors?: Partial<Record<ContactField, string>> }
