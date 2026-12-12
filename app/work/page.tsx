import type { Metadata } from 'next'
import Link from 'next/link'
import { headers } from 'next/headers'
import { ArrowUpRight } from 'lucide-react'

import { Footer } from '@/components/site/footer'
import { Nav } from '@/components/site/nav'
import { PROJECTS, type Project } from '@/lib/work'
import { SITE_NAME } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Work',
  description:
    'Products built by Alfalaq Consult — security tools, AI apps and automation, from mobile to web.',
  alternates: { canonical: '/work' },
}

function StackChips({ stack }: { stack: string[] }) {
  return (
    <ul className="mt-5 flex flex-wrap gap-2">
      {stack.map((t) => (
        <li
          key={t}
          className="rounded-full border border-falaq/15 px-3 py-1 text-xs font-medium text-ink"
        >
          {t}
        </li>
      ))}
    </ul>
  )
}

function ProjectLink({ p }: { p: Project }) {
  return (
    <a
      href={p.href}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-falaq underline decoration-signal decoration-2 underline-offset-4 hover:text-signal"
    >
      {p.linkLabel}
      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
    </a>
  )
}

function Tag({ p }: { p: Project }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-semibold uppercase tracking-[0.12em] text-signal">
        {p.category}
      </span>
      {p.status && (
        <span className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-medium text-ink">
          {p.status}
        </span>
      )}
    </div>
  )
}

export default async function WorkPage() {
  const nonce = (await headers()).get('x-nonce') ?? undefined
  const featured = PROJECTS.find((p) => p.featured) ?? PROJECTS[0]
  const rest = PROJECTS.filter((p) => p !== featured)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Work by ${SITE_NAME}`,
    itemListElement: PROJECTS.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'SoftwareApplication',
        name: p.name,
        description: p.summary,
        applicationCategory: p.category,
        url: p.href,
      },
    })),
  }

  return (
    <>
      <Nav alwaysSolid />
      <main className="mx-auto w-[min(1040px,92vw)] pb-28 pt-36">
        {/* hero */}
        <h1 className="font-display text-[clamp(2.5rem,5vw,4rem)] leading-[1.05] text-falaq">Work</h1>
        <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-ink">
          Products I’ve designed and built — security tools, AI apps and automation, from iOS to
          the web. Early-stage, but real working systems, not slideware.
        </p>

        {/* featured */}
        <article className="mt-14 rounded-2xl border border-falaq/15 bg-mist/60 p-8 md:p-10">
          <div className="grid gap-8 md:grid-cols-[1.3fr_1fr] md:items-start">
            <div>
              <Tag p={featured} />
              <h2 className="mt-3 font-display text-3xl leading-tight text-falaq md:text-4xl">
                {featured.name}
              </h2>
              <p className="mt-2 text-lg font-medium text-falaq/80">{featured.tagline}</p>
            </div>
            <div>
              <p className="text-ink">{featured.summary}</p>
              <StackChips stack={featured.stack} />
              <ProjectLink p={featured} />
            </div>
          </div>
        </article>

        {/* the rest */}
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {rest.map((p) => (
            <article
              key={p.slug}
              className="flex flex-col rounded-2xl border border-falaq/15 p-7 transition-colors hover:border-signal"
            >
              <Tag p={p} />
              <h2 className="mt-3 font-display text-2xl text-falaq">{p.name}</h2>
              <p className="mt-1.5 font-medium text-falaq/80">{p.tagline}</p>
              <p className="mt-4 text-[15px] leading-relaxed text-ink">{p.summary}</p>
              <div className="mt-auto">
                <StackChips stack={p.stack} />
                <ProjectLink p={p} />
              </div>
            </article>
          ))}
        </div>

        {/* CTA band */}
        <section className="mt-20">
          <div className="rounded-2xl bg-pine px-8 py-12 text-center md:px-14 md:py-16">
            <h2 className="font-display text-[clamp(1.75rem,3.5vw,2.75rem)] leading-tight text-white">
              Want something like this built for you?
            </h2>
            <p className="mx-auto mt-4 max-w-[48ch] text-white/75">
              Book a free 30-minute call. Scope, timeline and a fixed price within 48 hours.
            </p>
            <Link
              href="/#contact"
              className="mt-8 inline-flex h-12 items-center rounded-full bg-signal px-7 font-semibold text-white transition-colors hover:bg-white hover:text-falaq"
            >
              Book a free call
            </Link>
          </div>
        </section>
      </main>
      <Footer />
      <script
        type="application/ld+json"
        nonce={nonce}
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
    </>
  )
}
