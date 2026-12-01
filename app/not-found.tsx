import Link from 'next/link'
import type { Metadata } from 'next'

import { Horizon } from '@/components/site/brand'
import { Footer } from '@/components/site/footer'
import { Nav } from '@/components/site/nav'
import { buttonVariants } from '@/components/ui/button-variants'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Page not found', robots: { index: false } }

export default function NotFound() {
  return (
    <>
      <Nav alwaysSolid />
      <main className="mx-auto min-h-[70vh] w-[min(1200px,92vw)] pb-28 pt-40">
        <Horizon />
        <p className="mt-8 font-display text-6xl text-signal">404</p>
        <h1 className="mt-4 font-display text-[clamp(2.25rem,4.6vw,3.75rem)] leading-[1.04] text-falaq">This page isn’t here.</h1>
        <p className="mt-6 max-w-[48ch] text-lg leading-relaxed text-ink">The link may be old or mistyped. Head back to the homepage, or get in touch if you were looking for something specific.</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/" className={cn(buttonVariants({ size: 'lg' }), 'h-12 rounded-full bg-falaq px-7 text-base text-white hover:bg-pine')}>
            Back to the homepage
          </Link>
          <Link href="/#contact" className={cn(buttonVariants({ size: 'lg', variant: 'outline' }), 'h-12 rounded-full border-falaq/40 bg-transparent px-7 text-base text-falaq hover:bg-mist')}>
            Contact us
          </Link>
        </div>
      </main>
      <Footer />
    </>
  )
}
