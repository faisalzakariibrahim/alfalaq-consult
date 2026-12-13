import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

import { AdminSignout } from '@/components/site/admin-signout'
import { CopyButton } from '@/components/site/copy-button'
import { ADMIN_COOKIE, adminConfigured, verifyToken } from '@/lib/server/admin'
import { getContactEnv } from '@/lib/server/env'
import { getSupabaseAdmin } from '@/lib/server/supabase'

export const metadata: Metadata = { title: 'Leads', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

type Lead = {
  id: string
  created_at: string
  name: string | null
  email: string | null
  company: string | null
  service: string | null
  details: string | null
  utm_source: string | null
  utm_campaign: string | null
  referrer: string | null
}

function fmt(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })
  } catch {
    return iso
  }
}

function source(l: Lead): string {
  if (l.utm_source) return l.utm_campaign ? `${l.utm_source} / ${l.utm_campaign}` : l.utm_source
  if (l.referrer) {
    try {
      return new URL(l.referrer).hostname.replace(/^www\./, '')
    } catch {
      return l.referrer
    }
  }
  return 'Direct'
}

export default async function AdminPage() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value
  if (!adminConfigured() || !verifyToken(token)) redirect('/admin/login')

  const env = getContactEnv()
  let leads: Lead[] = []
  let error: string | null = null
  if (!env) {
    error = 'Supabase environment is not configured.'
  } else {
    const sb = getSupabaseAdmin(env)
    const res = await sb
      .from('contact_submissions')
      .select('id,created_at,name,email,company,service,details,utm_source,utm_campaign,referrer')
      .order('created_at', { ascending: false })
      .limit(500)
    if (res.error) error = res.error.message
    else leads = (res.data ?? []) as Lead[]
  }

  return (
    <main className="min-h-screen bg-mist px-6 py-10">
      <div className="mx-auto w-[min(1100px,96vw)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl text-falaq">Leads</h1>
            <p className="mt-1 text-sm text-ink">{leads.length} submission{leads.length === 1 ? '' : 's'}</p>
          </div>
          <AdminSignout />
        </div>

        {error && <p className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p>}

        <div className="mt-6 overflow-x-auto rounded-xl border border-falaq/12 bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-falaq/12 text-xs uppercase tracking-wide text-ink">
              <tr>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Company</th>
                <th className="px-4 py-3 font-semibold">Service</th>
                <th className="px-4 py-3 font-semibold">Source</th>
                <th className="px-4 py-3 font-semibold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-falaq/8">
              {leads.map((l) => (
                <tr key={l.id} className="align-top">
                  <td className="whitespace-nowrap px-4 py-3 text-ink">{fmt(l.created_at)}</td>
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-falaq">{l.name}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-ink">
                    {l.email ? (
                      <span className="flex items-center gap-2">
                        <a href={`mailto:${l.email}`} className="text-falaq underline decoration-signal underline-offset-2">
                          {l.email}
                        </a>
                        <CopyButton value={l.email} label="" />
                      </span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 text-ink">{l.company}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-ink">{l.service}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-ink">{source(l)}</td>
                  <td className="px-4 py-3 text-ink">
                    <span className="block max-w-[340px] whitespace-pre-wrap">{l.details}</span>
                  </td>
                </tr>
              ))}
              {leads.length === 0 && !error && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-ink">
                    No submissions yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  )
}
