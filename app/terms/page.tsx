import type { Metadata } from 'next'
import Link from 'next/link'

import { Footer } from '@/components/site/footer'
import { Nav } from '@/components/site/nav'
import { EMAIL } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Terms',
  description: 'The terms for using the Alfalaq Consult website.',
  robots: { index: true, follow: true },
  alternates: { canonical: '/terms' },
}

const UPDATED = 'December 18, 2026'

export default function TermsPage() {
  return (
    <>
      <Nav alwaysSolid />
      <main id="main-content" className="mx-auto w-[min(760px,92vw)] pb-24 pt-36">
        <h1 className="font-display text-[clamp(2.25rem,4vw,3.25rem)] leading-tight text-falaq">Terms of use</h1>
        <p className="mt-3 text-sm text-ink">Last updated: {UPDATED}</p>

        <div className="mt-8 space-y-6 text-ink">
          <section>
            <h2 className="font-display text-xl text-falaq">About these terms</h2>
            <p className="mt-2 leading-relaxed">
              These terms cover your use of alfalaqconsult.com. By using the site, you agree to them. If you don&apos;t, please
              don&apos;t use the site.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-falaq">The site is informational</h2>
            <p className="mt-2 leading-relaxed">
              The content here describes Alfalaq Consult and its services. It&apos;s provided as is, without warranty, and may change
              or be updated at any time. Nothing on the site is a binding offer or professional advice on its own.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-falaq">Any work is governed by a separate agreement</h2>
            <p className="mt-2 leading-relaxed">
              Browsing the site or sending a message doesn&apos;t create a client relationship. Any actual work is covered by a
              separate written agreement that sets the scope, price, timeline, ownership and confidentiality for that project. Where
              those terms and these differ, the signed agreement wins.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-falaq">Content and trademarks</h2>
            <p className="mt-2 leading-relaxed">
              The text, design and brand marks on this site belong to Alfalaq Consult. You&apos;re welcome to read, link to and quote
              the site with attribution. Don&apos;t copy it wholesale or present it as your own.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl text-falaq">Contact</h2>
            <p className="mt-2 leading-relaxed">
              Questions about these terms? Email{' '}
              <a href={`mailto:${EMAIL}`} className="font-medium text-falaq underline decoration-signal underline-offset-4">
                {EMAIL}
              </a>
              .
            </p>
          </section>
        </div>

        <div className="mt-10">
          <Link href="/" className="font-semibold text-falaq underline decoration-signal decoration-2 underline-offset-4 hover:text-signal">
            Back to home
          </Link>
        </div>
      </main>
      <Footer />
    </>
  )
}
