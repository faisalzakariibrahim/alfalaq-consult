import 'server-only'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import type { ContactEnv } from './env'

let cached: { key: string; client: SupabaseClient } | null = null

/** Service-role client. Server only: never import this from a client component. */
export function getSupabaseAdmin(env: ContactEnv): SupabaseClient {
  const key = `${env.supabaseUrl}|${env.supabaseServiceRoleKey.slice(-6)}`
  if (cached?.key === key) return cached.client
  const client = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(8000) }) },
  })
  cached = { key, client }
  return client
}
