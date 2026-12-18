import type { Metadata } from 'next'
import Link from 'next/link'

import { Footer } from '@/components/site/footer'
import { Nav } from '@/components/site/nav'

export const metadata: Metadata = {
  title: 'About',
  description: 'Alfalaq Consult is a security-first technology firm in Bayonne, NJ, building cybersecurity, AI and automation for US clients.',
  alternates: { canonical: '/about' },
}

export default function AboutPage() {
  return (
    <>
      <Nav alwaysSolid />
      <main id="main-content" className="mx-auto w-[min(760px,92vw)] pb-24 pt-36">
        <h1 className="font-display text-[clamp(2.5rem,5vw,4rem)] leading-[1.05] text-falaq">About Alfalaq Consult</h1>

        <div className="mt-8 space-y-5 text-lg leading-relaxed text-ink">
          <p>
            Alfalaq Consult is a security-first technology firm based in Bayonne, New Jersey, working with clients across the US. We
            build in four areas: cybersecurity, AI development, AI automation, and web development.
          </p>
          <p>
            The idea behind the firm is simple. Most software gets built first and secured later, if at all. We flip that. Every
            project starts with one question — what could go wrong, and how do we stop it — and the answer shapes the build from the
            first line of code. Security isn&apos;t a phase at the end. It&apos;s the frame.
          </p>
          <p>
            We work in fixed scope and fixed price. After a free 30-minute call, you get a written proposal with scope, timeline and a
            price within 48 hours. Nothing starts until you&apos;re happy with it, and there are no surprise invoices later.
          </p>
          <p>
            You own everything. Source code, documentation, hosting, and API keys all live in your own accounts from day one. No
            lock-in, nothing held back. If we stopped working together tomorrow, you&apos;d walk away with a system you fully control.
          </p>
          <p>
            Before anything ships, it gets a security review — checked the way an attacker would check it, not just tested for the
            happy path. That&apos;s the whole point of the firm, and it&apos;s included in every engagement, not sold as an add-on.
          </p>
        </div>

        <div className="mt-10 flex flex-wrap gap-4">
          <Link
            href="/book"
            className="inline-flex h-12 items-center rounded-full bg-signal px-7 font-semibold text-white transition-colors hover:bg-falaq"
          >
            Book a free call
          </Link>
          <Link
            href="/work"
            className="inline-flex h-12 items-center rounded-full border border-falaq/20 px-7 font-semibold text-falaq transition-colors hover:border-signal"
          >
            See our work
          </Link>
        </div>
      </main>
      <Footer />
    </>
  )
}
