import 'server-only'

export type ContactEnv = {
  supabaseUrl: string
  supabaseServiceRoleKey: string
  formSecret: string
  ipHashSalt: string
  resendApiKey?: string
  resendFrom: string
}

/** Returns null when a required variable is missing, so the API can answer 503. */
export function getContactEnv(): ContactEnv | null {
  const supabaseUrl = process.env.SUPABASE_URL?.trim()
  const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  const formSecret = process.env.CONTACT_FORM_SECRET?.trim()
  const ipHashSalt = process.env.IP_HASH_SALT?.trim()
  if (!supabaseUrl || !supabaseServiceRoleKey || !formSecret || !ipHashSalt) return null
  if (formSecret.length < 32 || ipHashSalt.length < 16) return null
  return {
    supabaseUrl,
    supabaseServiceRoleKey,
    formSecret,
    ipHashSalt,
    resendApiKey: process.env.RESEND_API_KEY?.trim() || undefined,
    resendFrom: cleanSender(process.env.RESEND_FROM),
  }
}

const DEFAULT_SENDER = 'ALFALAQ CONSULT <onboarding@resend.dev>'
const ADDRESS = '[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\\.[A-Za-z0-9-]+)+'
const BARE_ADDRESS = new RegExp(`^${ADDRESS}$`)
const NAMED_ADDRESS = new RegExp(`^[^<>"=]+ <${ADDRESS}>$`)

/** Accepts `a@b.c` or `Name <a@b.c>`, strips pasted quotes, and falls back to the default sender. */
function cleanSender(raw: string | undefined): string {
  const v = (raw ?? '').trim().replace(/^['"`]+|['"`]+$/g, '').trim()
  if (!v) return DEFAULT_SENDER
  if (BARE_ADDRESS.test(v) || NAMED_ADDRESS.test(v)) return v
  console.error('contact: RESEND_FROM is not a valid sender, using the default')
  return DEFAULT_SENDER
}
