'use client'

import { useEffect, useRef } from 'react'

import { useReducedMotion } from '@/lib/use-reduced-motion'

export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null)
  const reduced = useReducedMotion()

  // Visitors who ask their system to reduce motion get the still poster frame.
  useEffect(() => {
    if (reduced) ref.current?.pause()
  }, [reduced])

  return (
    <>
      <video
        ref={ref}
        className="absolute inset-0 h-full w-full object-cover"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster="/hero-poster.jpg"
        aria-hidden="true"
      >
        <source src="/hero-bg.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,42,24,.55)_0%,rgba(6,42,24,0)_22%,rgba(6,42,24,0)_45%,rgba(6,42,24,.82)_100%)]" />
    </>
  )
}
