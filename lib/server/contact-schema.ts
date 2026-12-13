import 'server-only'
import { z } from 'zod'

import { HONEYPOT_FIELD, LIMITS, SERVICE_OPTIONS } from '@/lib/contact-config'
import { cleanLine, cleanMultiline, isWellFormed } from './sanitize'

const BAD_CHARS = 'contains characters we can’t accept.'

/**
 * A string field that is first checked for well-formed Unicode (lone surrogates are rejected),
 * then cleaned (invisible, bidi and control characters stripped), then validated.
 */
function field(clean: (s: string) => string, label: string, inner: z.ZodType<string, string>) {
  return z
    .string({ error: `Please enter ${label}.` })
    .refine(isWellFormed, { error: `This field ${BAD_CHARS}`, abort: true })
    .transform(clean)
    .pipe(inner)
}

/** Optional attribution value: cleaned, capped, empty becomes undefined. */
const utmField = () =>
  z
    .string()
    .max(300)
    .optional()
    .transform((v) => {
      if (!v) return undefined
      const c = cleanLine(v).slice(0, 200)
      return c || undefined
    })

export const contactSchema = z.strictObject({
  name: field(
    cleanLine,
    'your name',
    z
      .string()
      .min(LIMITS.name.min, { error: 'Please enter your name.' })
      .max(LIMITS.name.max, { error: `Please keep your name under ${LIMITS.name.max} characters.` })
      .regex(/[\p{L}\p{N}]/u, { error: 'Please enter your name.' }),
  ),
  email: field(
    cleanLine,
    'your email address',
    z
      .string()
      .max(LIMITS.email.max, { error: 'That email address is too long.' })
      .pipe(z.email({ error: 'Please enter a valid email address, like name@company.com.' })),
  ),
  company: field(
    cleanLine,
    'your company',
    z.string().max(LIMITS.company.max, { error: `Please keep the company name under ${LIMITS.company.max} characters.` }),
  )
    .optional()
    .transform((v) => (v ? v : undefined)),
  service: z.enum(SERVICE_OPTIONS, { error: 'Please choose one of the options.' }),
  details: field(
    cleanMultiline,
    'some project details',
    z
      .string()
      .min(LIMITS.details.min, { error: `Please add a bit more detail (at least ${LIMITS.details.min} characters).` })
      .max(LIMITS.details.max, { error: `Please keep project details under ${LIMITS.details.max} characters.` }),
  ),
  // Attribution, captured client-side from the URL and referrer. All optional.
  utm_source: utmField(),
  utm_medium: utmField(),
  utm_campaign: utmField(),
  utm_term: utmField(),
  utm_content: utmField(),
  referrer: z
    .string()
    .max(600)
    .optional()
    .transform((v) => {
      if (!v) return undefined
      const c = cleanLine(v).slice(0, 500)
      return c || undefined
    }),
  // Honeypot. Accepted here on purpose and checked only after the token is verified,
  // so its response can't be told apart from a real success.
  [HONEYPOT_FIELD]: z.string().max(500).optional(),
  token: z.string().max(200),
})

export type ContactInput = z.infer<typeof contactSchema>
