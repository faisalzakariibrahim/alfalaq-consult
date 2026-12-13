import type { Metadata } from 'next'
import Link from 'next/link'
import { Check } from 'lucide-react'

import { Footer } from '@/components/site/footer'
import { Nav } from '@/components/site/nav'

export const metadata: Metadata = {
  title: 'Thank you',
  description: 'Your message is in — we’ll be in touch shortly.',
  robots: { index: false, follow: true },
  alternates: { canonical: '/thank-you' },
}

export default function ThankYouPage() {
  return (
    <>
      <Nav alwaysSolid />
      <main id="main-content" className="mx-auto grid min-h-[60vh] w-[min(760px,92vw)] place-items-center pb-24 pt-36 text-center">
        <div>
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-signal/15 text-signal">
            <Check className="h-7 w-7" aria-hidden="true" />
          </span>
          <h1 className="mt-6 font-display text-[clamp(2.25rem,4.5vw,3.5rem)] leading-tight text-falaq">You’re all set.</h1>
          <p className="mx-auto mt-4 max-w-[46ch] text-lg leading-relaxed text-ink">
            Thanks for reaching out. Your message is in, and you’ll hear back shortly — usually the same day. If it’s
            urgent, just reply to the confirmation and it’ll come straight to the top.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/"
              className="inline-flex h-12 items-center rounded-full bg-falaq px-7 font-semibold text-white transition-colors hover:bg-pine"
            >
              Back to home
            </Link>
            <Link
              href="/work"
              className="inline-flex h-12 items-center rounded-full border border-falaq/20 px-7 font-semibold text-falaq transition-colors hover:border-signal"
            >
              See what we’ve built
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
