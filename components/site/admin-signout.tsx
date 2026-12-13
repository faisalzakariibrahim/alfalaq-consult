'use client'

import { useState } from 'react'

export function AdminSignout() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="h-10 rounded-full border border-falaq/20 px-5 text-sm font-medium text-falaq hover:border-signal"
      >
        Sign out
      </button>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="signout-title"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 grid place-items-center bg-pine/40 p-4"
        >
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h2 id="signout-title" className="font-display text-xl text-falaq">
              Sign out?
            </h2>
            <p className="mt-2 text-sm text-ink">You’ll need the admin password to get back into the dashboard.</p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="h-10 rounded-full border border-falaq/20 px-4 text-sm font-medium text-falaq hover:border-signal"
              >
                Cancel
              </button>
              <form method="POST" action="/api/admin/logout">
                <button type="submit" className="h-10 rounded-full bg-signal px-5 text-sm font-semibold text-white hover:bg-falaq">
                  Sign out
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
