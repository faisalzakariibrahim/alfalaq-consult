import type { Metadata } from 'next'
import Link from 'next/link'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { ArrowRight, Check } from 'lucide-react'

import { Footer } from '@/components/site/footer'
import { Nav } from '@/components/site/nav'
import { SERVICES, STEPS, INCLUDES } from '@/lib/content'
import { SITE_NAME, siteUrl } from '@/lib/site'

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }))
}

function find(slug: string) {
  return SERVICES.find((s) => s.slug === slug)
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const s = find(slug)
  if (!s) return {}
  const title = `${s.name}`
  const description = s.lead
  const path = `/services/${s.slug}`
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: `${title} | ${SITE_NAME}`, description, url: path, type: 'article' },
    twitter: { card: 'summary_large_image', title: `${title} | ${SITE_NAME}`, description },
  }
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const s = find(slug)
  if (!s) notFound()

  const nonce = (await headers()).get('x-nonce') ?? undefined
  const base = siteUrl().origin
  const others = SERVICES.filter((x) => x.slug !== s.slug)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: s.name,
    description: s.lead,
    serviceType: s.name,
    url: `${base}/services/${s.slug}`,
    areaServed: { '@type': 'Country', name: 'United States' },
    provider: { '@type': 'ProfessionalService', name: SITE_NAME, '@id': `${base}/#business` },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: `${s.name} offerings`,
      itemListElement: s.items.map((i) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: i } })),
    },
  }

  return (
    <>
      <Nav alwaysSolid />
      <main id="main-content" className="pb-28 pt-36">
        {/* hero */}
        <section className="mx-auto w-[min(880px,92vw)]">
          <Link href="/#services" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:text-falaq">
            <ArrowRight className="h-4 w-4 rotate-180" aria-hidden="true" /> All services
          </Link>
          <div className="mt-6 flex items-center gap-4">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-mist text-falaq">
              <s.icon className="h-7 w-7" aria-hidden="true" />
            </span>
            {s.note && <span className="rounded-full bg-signal/15 px-3 py-1 text-sm font-medium text-falaq">{s.note}</span>}
          </div>
          <h1 className="mt-6 font-display text-[clamp(2.4rem,5vw,3.75rem)] leading-[1.05] text-falaq">{s.name}</h1>
          <p className="mt-5 max-w-[56ch] text-xl leading-relaxed text-ink">{s.lead}</p>
          <Link
            href="/#contact"
            className="mt-8 inline-flex h-12 items-center rounded-full bg-signal px-7 font-semibold text-white transition-colors hover:bg-falaq"
          >
            Get a quote
          </Link>
        </section>

        {/* what's included */}
        <section className="mx-auto mt-20 w-[min(880px,92vw)]">
          <h2 className="font-display text-3xl text-falaq">What this covers</h2>
          <ul className="mt-6 grid gap-x-10 gap-y-4 sm:grid-cols-2">
            {s.items.map((i) => (
              <li key={i} className="flex gap-3 text-lg text-ink">
                <Check className="mt-1 h-5 w-5 shrink-0 text-signal" aria-hidden="true" />
                {i}
              </li>
            ))}
          </ul>
        </section>

        {/* who it's for */}
        <section className="mx-auto mt-20 w-[min(880px,92vw)]">
          <h2 className="font-display text-3xl text-falaq">Who it&apos;s for</h2>
          <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-ink">{s.who}</p>
        </section>

        {/* how we work */}
        <section className="mx-auto mt-20 w-[min(880px,92vw)]">
          <h2 className="font-display text-3xl text-falaq">How we work</h2>
          <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {STEPS.map((step, idx) => (
              <li key={step.title} className="rounded-xl border border-falaq/12 p-6">
                <span className="font-display text-2xl text-signal">{idx + 1}</span>
                <h3 className="mt-2 font-semibold text-falaq">{step.title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-ink">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* every engagement includes */}
        <section className="mx-auto mt-20 w-[min(880px,92vw)]">
          <h2 className="font-display text-3xl text-falaq">Every engagement includes</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {INCLUDES.map((inc) => (
              <div key={inc.title}>
                <h3 className="font-semibold text-falaq">{inc.title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-ink">{inc.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA band */}
        <section className="mx-auto mt-24 w-[min(880px,92vw)]">
          <div className="rounded-2xl bg-pine px-8 py-12 text-center md:px-14 md:py-16">
            <h2 className="font-display text-[clamp(1.75rem,3.5vw,2.75rem)] leading-tight text-white">
              Ready to talk through your {s.name.toLowerCase()} project?
            </h2>
            <p className="mx-auto mt-4 max-w-[48ch] text-white/75">
              Book a free 30-minute discovery call. Scope, timeline and a fixed price within 48 hours.
            </p>
            <Link
              href="/#contact"
              className="mt-8 inline-flex h-12 items-center rounded-full bg-signal px-7 font-semibold text-white transition-colors hover:bg-white hover:text-falaq"
            >
              Book a free call
            </Link>
          </div>
        </section>

        {/* other services */}
        <section className="mx-auto mt-20 w-[min(880px,92vw)]">
          <h2 className="font-display text-2xl text-falaq">Other services</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {others.map((o) => (
              <Link
                key={o.slug}
                href={`/services/${o.slug}`}
                className="group flex items-center justify-between gap-3 rounded-xl border border-falaq/12 p-5 transition-colors hover:border-signal"
              >
                <span className="flex items-center gap-3">
                  <o.icon className="h-5 w-5 text-falaq" aria-hidden="true" />
                  <span className="font-medium text-falaq">{o.name}</span>
                </span>
                <ArrowRight className="h-4 w-4 text-ink transition-transform group-hover:translate-x-0.5 group-hover:text-signal" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
      <script
        type="application/ld+json"
        nonce={nonce}
        // JSON.stringify output with "<" escaped cannot break out of the script element.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
    </>
  )
}
