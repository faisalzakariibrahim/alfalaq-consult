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
    resendFrom: process.env.RESEND_FROM?.trim() || 'ALFALAQ CONSULT <onboarding@resend.dev>',
  }
}
