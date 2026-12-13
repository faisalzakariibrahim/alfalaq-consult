'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowUp, MessageSquare } from 'lucide-react'

/**
 * Site-wide chrome: a scroll-progress bar, a back-to-top button and a floating
 * "Let's talk" button. Rendered once in the root layout. Hidden on /admin.
 */
export function SiteChrome() {
  const pathname = usePathname()
  const [progress, setProgress] = useState(0)
  const [showTop, setShowTop] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement
      const max = el.scrollHeight - el.clientHeight
      const y = el.scrollTop || window.scrollY
      setProgress(max > 0 ? Math.min(1, y / max) : 0)
      setShowTop(y > 600)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  if (pathname?.startsWith('/admin')) return null

  return (
    <>
      <div aria-hidden="true" data-chrome className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5">
        <div className="h-full bg-signal" style={{ width: `${progress * 100}%` }} />
      </div>

      <div data-chrome className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 print:hidden">
        {showTop && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Back to top"
            className="grid h-11 w-11 place-items-center rounded-full border border-falaq/15 bg-white text-falaq shadow-md transition-colors hover:border-signal hover:text-signal"
          >
            <ArrowUp className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
        <Link
          href="/#contact"
          aria-label="Contact us"
          className="inline-flex h-12 items-center gap-2 rounded-full bg-signal pl-4 pr-5 font-semibold text-white shadow-lg transition-colors hover:bg-falaq"
        >
          <MessageSquare className="h-5 w-5" aria-hidden="true" />
          <span className="text-sm">Let’s talk</span>
        </Link>
      </div>
    </>
  )
}
