'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Menu } from 'lucide-react'

import { LogoMark } from '@/components/site/brand'
import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { NAV } from '@/lib/content'

/** Transparent over the hero, solid once scrolled. Pass `alwaysSolid` on pages without a hero. */
export function Nav({ alwaysSolid = false }: { alwaysSolid?: boolean }) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    if (alwaysSolid) return
    const on = () => setScrolled(window.scrollY > window.innerHeight * 0.6)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [alwaysSolid])
  const solid = alwaysSolid || scrolled
  const link = solid ? 'text-ink hover:text-falaq' : 'text-white/90 hover:text-white'
  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${solid ? 'bg-white/95 shadow-[0_1px_0_hsl(var(--border))] backdrop-blur' : 'bg-transparent'}`}
    >
      <div className="mx-auto flex h-[72px] w-[min(1200px,92vw)] items-center justify-between">
        <Link href="/#top" className="flex items-center gap-3" aria-label="ALFALAQ CONSULT home">
          <LogoMark alt="ALFALAQ CONSULT logo" />
          <span className={`font-wordmark text-xl font-extrabold ${solid ? 'text-falaq' : 'text-white'}`}>
            Alfalaq <span className={`font-normal ${solid ? 'text-signal' : 'text-white/70'}`}>Consult</span>
          </span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-9 text-[15px] font-medium md:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={`transition-colors ${link}`}>
              {n.label}
            </Link>
          ))}
          <Button asChild className="h-10 rounded-full bg-signal px-5 text-white hover:bg-falaq">
            <Link href="/#contact">Book a free call</Link>
          </Button>
        </nav>
        <Sheet>
          <SheetTrigger asChild>
            <button className={`md:hidden ${solid ? 'text-falaq' : 'text-white'}`} aria-label="Open menu">
              <Menu className="h-7 w-7" />
            </button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[80vw] max-w-sm bg-white">
            <SheetTitle className="flex items-center gap-3 font-wordmark text-2xl font-extrabold text-falaq">
              <LogoMark />
              <span>Alfalaq <span className="font-normal text-signal">Consult</span></span>
            </SheetTitle>
            <SheetDescription className="sr-only">Site navigation</SheetDescription>
            <nav aria-label="Mobile" className="mt-8 grid gap-5 text-lg font-medium text-ink">
              {NAV.map((n) => (
                <SheetClose asChild key={n.href}>
                  <Link href={n.href} className="hover:text-falaq">
                    {n.label}
                  </Link>
                </SheetClose>
              ))}
              <SheetClose asChild>
                <Button asChild className="mt-2 h-12 rounded-full bg-falaq text-white hover:bg-pine">
                  <Link href="/#contact">Book a free call</Link>
                </Button>
              </SheetClose>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}
