'use client'

import { useEffect } from 'react'
import Cal, { getCalApi } from '@calcom/embed-react'

/**
 * Official Cal.com inline embed. A plain iframe of a booking page 404s, so this
 * uses Cal's embed library, which builds the correct embed URL and handles the
 * post-booking redirect configured on the event.
 */
export function CalEmbed({ calLink }: { calLink: string }) {
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const cal = await getCalApi()
      if (cancelled) return
      cal('ui', { hideEventTypeDetails: false, layout: 'month_view' })
    })()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <Cal
      calLink={calLink}
      style={{ width: '100%', height: '100%', minHeight: '640px', overflow: 'scroll' }}
      config={{ layout: 'month_view' }}
    />
  )
}
