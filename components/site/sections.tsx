import Link from 'next/link'
import { headers } from 'next/headers'
import { Clock, Mail, MapPin, Phone, Plus } from 'lucide-react'

import { SectionHead } from '@/components/site/brand'
import { CopyButton } from '@/components/site/copy-button'
import { HeroVideo } from '@/components/site/hero-video'
import { ContactForm } from '@/components/site/contact-form'
import { buttonVariants } from '@/components/ui/button-variants'
import { FACTS, FAQ, INCLUDES, SERVICES, STEPS, WHY } from '@/lib/content'
import { PROJECTS } from '@/lib/work'
import { EMAIL, PHONE, PHONE_E164 } from '@/lib/site'
import { cn } from '@/lib/utils'

export function Hero() {
  return (
    <section id="top" className="relative flex min-h-[100svh] items-end overflow-hidden bg-pine">
      <HeroVideo />
      <div className="relative z-10 mx-auto w-[min(1200px,92vw)] pb-24 pt-32 md:pb-20">
        <h1 className="hero-rise max-w-[13ch] font-display text-[clamp(3rem,8vw,7rem)] leading-[0.98] text-white">Security you can build on.</h1>
        <div className="hero-rise-2 mt-10 grid md:mt-12 gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <p className="max-w-[52ch] text-lg leading-relaxed text-white/85 md:text-xl">
            Alfalaq Consult locks down your systems and puts AI to work for your business. It’s run from Bayonne, NJ by a cybersecurity analyst who
            builds what he secures.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="/book" className={cn(buttonVariants({ size: 'lg' }), 'h-12 rounded-full bg-signal px-7 text-base text-white hover:bg-white hover:text-falaq')}>
              Book a free call
            </a>
            <a
              href="#services"
              className={cn(
                buttonVariants({ size: 'lg', variant: 'outline' }),
                'h-12 rounded-full border-white/60 bg-transparent px-7 text-base text-white hover:bg-white/10 hover:text-white',
              )}
            >
              See services
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Facts() {
  return (
    <section className="mx-auto w-[min(1200px,92vw)] pt-20 md:pt-28">
      <dl className="grid gap-8 border-y border-falaq/15 py-10 sm:grid-cols-3">
        {FACTS.map(([k, v]) => (
          <div key={k}>
            <dt className="font-display text-4xl text-falaq">{k}</dt>
            <dd className="mt-2 text-ink">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export function Services() {
  return (
    <section id="services" className="mx-auto w-[min(1200px,92vw)] py-24 md:py-32">
      <SectionHead
        title="Four services, one rule: secure it first."
        intro="Every engagement starts with the same question: what could go wrong, and how do we stop it? Then we build."
      />
      <div className="divide-y divide-falaq/15 border-y border-falaq/15">
        {SERVICES.map((s) => (
          <article key={s.name} className="grid gap-6 py-10 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-12 md:py-12">
            <div className="flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-md bg-mist text-falaq">
                <s.icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-3xl text-falaq">{s.name}</h3>
                {s.note && <p className="mt-2 inline-block rounded-full bg-signal/15 px-3 py-1 text-sm font-medium text-falaq">{s.note}</p>}
              </div>
            </div>
            <div>
              <p className="max-w-[60ch] text-lg leading-relaxed text-ink">{s.lead}</p>
              <ul className="mt-6 grid gap-x-8 gap-y-2.5 sm:grid-cols-2">
                {s.items.map((i) => (
                  <li key={i} className="flex gap-3 text-[15px] text-ink">
                    <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-signal" />
                    {i}
                  </li>
                ))}
              </ul>
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
                <Link
                  href={`/services/${s.slug}`}
                  className="font-semibold text-falaq underline decoration-signal decoration-2 underline-offset-4 hover:text-signal"
                >
                  Learn more about {s.name.toLowerCase()}
                </Link>
                <a href="#contact" className="text-[15px] font-medium text-ink hover:text-signal">
                  Get a quote
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

// Follows Services directly, so it takes a short top padding (same rhythm as Includes -> Contact).
export function Why() {
  return (
    <section id="why" className="mx-auto w-[min(1200px,92vw)] pb-24 pt-8 md:pb-32">
      <SectionHead title="Built by a defender." intro="Real security operations experience and hands-on AI building, in one small firm." />
      <div className="grid gap-x-16 gap-y-12 md:grid-cols-2">
        {WHY.map((w) => (
          <div key={w.title} className="border-l-2 border-signal pl-6">
            <h3 className="font-display text-2xl text-falaq">{w.title}</h3>
            <p className="mt-3 max-w-[48ch] leading-relaxed text-ink">{w.body}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export function Work() {
  const featured = PROJECTS.slice(0, 3)
  return (
    <section id="work" className="mx-auto w-[min(1200px,92vw)] pb-24 pt-8 md:pb-32">
      <SectionHead
        title="Things I’ve built."
        intro="A sample of the products off the workbench. The same hands that would build yours."
      />
      <div className="grid gap-6 md:grid-cols-3">
        {featured.map((p) => (
          <Link
            key={p.slug}
            href="/work"
            className="group flex flex-col rounded-2xl border border-falaq/15 p-7 transition-colors hover:border-signal"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-signal">{p.category}</span>
              {p.status && (
                <span className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-medium text-ink">{p.status}</span>
              )}
            </div>
            <h3 className="mt-3 font-display text-2xl text-falaq">{p.name}</h3>
            <p className="mt-1.5 font-medium text-falaq/80">{p.tagline}</p>
            <p className="mt-3 text-[15px] leading-relaxed text-ink">{p.summary}</p>
          </Link>
        ))}
      </div>
      <div className="mt-10">
        <Link
          href="/work"
          className="font-semibold text-falaq underline decoration-signal decoration-2 underline-offset-4 hover:text-signal"
        >
          See all work
        </Link>
      </div>
    </section>
  )
}

export async function Faq() {
  const nonce = (await headers()).get('x-nonce') ?? undefined
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }
  return (
    <section id="faq" className="mx-auto w-[min(1200px,92vw)] pb-24 pt-8 md:pb-32">
      <SectionHead title="Questions, answered." intro="The things people usually ask before the first call." />
      <div className="mx-auto max-w-[780px] divide-y divide-falaq/15 border-y border-falaq/15">
        {FAQ.map((f) => (
          <details key={f.q} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-xl text-falaq [&::-webkit-details-marker]:hidden">
              {f.q}
              <Plus className="h-5 w-5 shrink-0 text-signal transition-transform duration-200 group-open:rotate-45" aria-hidden="true" />
            </summary>
            <p className="mt-3 max-w-[64ch] leading-relaxed text-ink">{f.a}</p>
          </details>
        ))}
      </div>
      <script
        type="application/ld+json"
        nonce={nonce}
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
    </section>
  )
}

export function Process() {
  return (
    <section id="process" className="bg-mist/60 py-24 md:py-32">
      <div className="mx-auto w-[min(1200px,92vw)]">
        <SectionHead title="From first call to handoff." intro="Fixed scope, fixed price, weekly updates. You always know where the project stands." />
        <ol className="grid gap-10 md:grid-cols-5 md:gap-6">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative">
              <span className="font-display text-5xl text-signal">{i + 1}</span>
              <h3 className="mt-3 font-display text-2xl text-falaq">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-ink">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function Includes() {
  return (
    <section id="includes" className="mx-auto w-[min(1200px,92vw)] py-24 md:py-32">
      <SectionHead title="Every project comes with this." />
      <div className="grid gap-10 md:grid-cols-3">
        {INCLUDES.map((x) => (
          <div key={x.title} className="rounded-md bg-white p-8 shadow-[0_0_0_1px_hsl(var(--border))]">
            <h3 className="font-display text-2xl text-falaq">{x.title}</h3>
            <p className="mt-3 leading-relaxed text-ink">{x.body}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export function Contact({ token }: { token: string }) {
  return (
    <section id="contact" className="mx-auto w-[min(1200px,92vw)] pb-28 pt-8 md:pb-36">
      <SectionHead title="Tell us what you need." />
      <div className="grid gap-14 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div>
          <p className="max-w-[44ch] text-lg leading-relaxed text-ink">
            Book a free 30-minute discovery call. No pitch and no pressure, just an honest look at your problem and whether we’re the right fit.
          </p>
          <ul className="mt-10 grid gap-4 text-ink">
            <li className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Mail className="h-5 w-5 text-signal" aria-hidden="true" />
              <a href={`mailto:${EMAIL}`} className="font-medium text-falaq underline decoration-signal underline-offset-4">
                {EMAIL}
              </a>
              <CopyButton value={EMAIL} label="Copy" />
            </li>
            <li className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Phone className="h-5 w-5 text-signal" aria-hidden="true" />
              <a href={`tel:${PHONE_E164}`} className="font-medium text-falaq underline decoration-signal underline-offset-4">
                {PHONE}
              </a>
              <CopyButton value={PHONE} label="Copy" />
            </li>
            <li className="flex items-center gap-3">
              <MapPin className="h-5 w-5 text-signal" aria-hidden="true" />
              Bayonne, NJ. Clients anywhere in the US.
            </li>
            <li className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-signal" aria-hidden="true" />
              Replies within one business day.
            </li>
          </ul>
        </div>
        <ContactForm token={token} />
      </div>
    </section>
  )
}
