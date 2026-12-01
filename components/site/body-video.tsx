'use client'

import { useEffect, useRef } from 'react'

import { useReducedMotion } from '@/lib/use-reduced-motion'

/** Sticky background video with a white wash behind the page body. */
export function BodyVideo({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLVideoElement>(null)
  const reduced = useReducedMotion()
  useEffect(() => {
    if (reduced) ref.current?.pause()
  }, [reduced])
  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
        <div className="sticky top-0 h-screen overflow-hidden">
          <video
            ref={ref}
            className="absolute inset-0 h-full w-full object-cover"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster="/body-poster.jpg"
          >
            <source src="/body-bg.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-white/[.86]" />
        </div>
      </div>
      <div className="relative z-10">{children}</div>
    </div>
  )
}
