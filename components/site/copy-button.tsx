'use client'

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'

import { cn } from '@/lib/utils'

export function CopyButton({ value, label = 'Copy', className = '' }: { value: string; label?: string; className?: string }) {
  const [done, setDone] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setDone(true)
      setTimeout(() => setDone(false), 1500)
    } catch {
      // Clipboard can be blocked (permissions, insecure context). Nothing useful to do.
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={done ? 'Copied' : `${label}: ${value}`}
      className={cn('inline-flex items-center gap-1 text-xs font-medium text-ink transition-colors hover:text-signal', className)}
    >
      {done ? <Check className="h-3.5 w-3.5 text-signal" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
      {done ? 'Copied' : label}
    </button>
  )
}
