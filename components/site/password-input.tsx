'use client'

import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

/**
 * Admin password field with a show/hide toggle. The value is typed by the person and
 * posted by the form; this component only flips the input type.
 */
export function PasswordInput() {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <input
        id="password"
        name="password"
        type={show ? 'text' : 'password'}
        autoComplete="current-password"
        required
        className="h-11 w-full rounded-lg border border-falaq/20 px-3 pr-11 text-ink outline-none focus:border-signal"
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? 'Hide password' : 'Show password'}
        aria-pressed={show}
        className="absolute inset-y-0 right-0 grid w-11 place-items-center text-ink hover:text-signal"
      >
        {show ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
      </button>
    </div>
  )
}
