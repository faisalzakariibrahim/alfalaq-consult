'use client'

import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'

import { useReducedMotion } from '@/lib/use-reduced-motion'

export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null)
  const reduced = useReducedMotion()
  const [playing, setPlaying] = useState(true)

  useEffect(() => {
    if (reduced && ref.current) {
      ref.current.pause()
      setPlaying(false)
    }
  }, [reduced])

  const toggle = () => {
    const v = ref.current
    if (!v) return
    if (v.paused) {
      v.play().then(
        () => setPlaying(true),
        () => setPlaying(false),
      )
    } else {
      v.pause()
      setPlaying(false)
    }
  }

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
      <button
        type="button"
        onClick={toggle}
        className="absolute bottom-5 right-5 z-10 flex items-center gap-2 rounded-full border border-white/40 bg-black/30 px-3 py-1.5 text-sm text-white backdrop-blur hover:bg-black/50"
        aria-label={playing ? 'Pause background video' : 'Play background video'}
      >
        {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
        {playing ? 'Pause' : 'Play'}
      </button>
    </>
  )
}
