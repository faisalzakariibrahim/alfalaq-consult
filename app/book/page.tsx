import type { Metadata } from 'next'
import Link from 'next/link'
import { Mail } from 'lucide-react'

import { CalEmbed } from '@/components/site/cal-embed'
import { Footer } from '@/components/site/footer'
import { Nav } from '@/components/site/nav'
import { BOOKING_URL, EMAIL } from '@/lib/site'

// "alfalaqconsult/intro-call" from the full booking URL, for the Cal embed.
const calLink = BOOKING_URL.replace(/^https?:\/\/(app\.)?cal\.com\//, '')

export const metadata: Metadata = {
  title: 'Book a call',
  description: 'Book a free 30-minute call with Alfalaq Consult. Scope, timeline and a fixed price within 48 hours.',
  alternates: { canonical: '/book' },
}

export default function BookPage() {
  return (
    <>
      <Nav alwaysSolid />
      <main id="main-content" className="mx-auto w-[min(900px,92vw)] pb-24 pt-36">
        <h1 className="font-display text-[clamp(2.5rem,5vw,4rem)] leading-[1.05] text-falaq">Book a free call</h1>
        <p className="mt-4 max-w-[58ch] text-lg leading-relaxed text-ink">
          Pick a time that works for you. Thirty minutes, no pitch — an honest look at your problem and whether we’re the
          right fit. You’ll have scope, a timeline and a fixed price within 48 hours of the call.
        </p>

        {BOOKING_URL ? (
          <>
            <div className="mt-10 overflow-hidden rounded-2xl border border-falaq/15 bg-white p-2 md:p-4">
              <CalEmbed calLink={calLink} />
            </div>
            <p className="mt-4 text-sm text-ink">
              Calendar not loading?{' '}
              <a
                href={BOOKING_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-falaq underline decoration-signal underline-offset-4"
              >
                Open it on Cal.com
              </a>
              .
            </p>
          </>
        ) : (
          <div className="mt-10 rounded-2xl border border-falaq/15 bg-mist/60 p-8">
            <h2 className="font-display text-2xl text-falaq">Scheduling is almost ready</h2>
            <p className="mt-3 max-w-[54ch] text-ink">
              The online calendar is being set up. In the meantime, email us and we’ll find a time by reply — usually the
              same day.
            </p>
            <a
              href={`mailto:${EMAIL}`}
              className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-signal px-6 font-semibold text-white transition-colors hover:bg-falaq"
            >
              <Mail className="h-5 w-5" aria-hidden="true" />
              {EMAIL}
            </a>
            <p className="mt-6 text-sm text-ink">
              Or{' '}
              <Link href="/#contact" className="font-medium text-falaq underline decoration-signal underline-offset-4">
                send a message
              </Link>{' '}
              and we’ll come back to you.
            </p>
          </div>
        )}
      </main>
      <Footer />
    </>
  )
}
