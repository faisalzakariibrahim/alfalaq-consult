import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Admin',
  robots: { index: false, follow: false },
}

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const { e } = await searchParams
  const message =
    e === 'unconfigured'
      ? 'Admin login is not configured yet. Set ADMIN_PASSWORD in the environment.'
      : e
        ? 'Wrong password.'
        : null
  return (
    <main className="grid min-h-screen place-items-center bg-mist px-6">
      <div className="w-full max-w-sm rounded-2xl border border-falaq/12 bg-white p-8 shadow-sm">
        <h1 className="font-display text-2xl text-falaq">Alfalaq admin</h1>
        <p className="mt-1 text-sm text-ink">Sign in to view leads.</p>
        <form method="POST" action="/api/admin/login" className="mt-6 grid gap-3">
          <label htmlFor="password" className="text-sm font-medium text-falaq">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="h-11 rounded-lg border border-falaq/20 px-3 text-ink outline-none focus:border-signal"
          />
          {message && <p className="text-sm text-red-600">{message}</p>}
          <button
            type="submit"
            className="mt-2 h-11 rounded-full bg-signal font-semibold text-white transition-colors hover:bg-falaq"
          >
            Sign in
          </button>
        </form>
      </div>
    </main>
  )
}
