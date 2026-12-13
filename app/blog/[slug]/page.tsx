import type { Metadata } from 'next'
import Link from 'next/link'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { ArrowRight } from 'lucide-react'

import { Footer } from '@/components/site/footer'
import { Nav } from '@/components/site/nav'
import { formatDate, getPost, getPostSlugs } from '@/lib/blog'
import { SITE_NAME, siteUrl } from '@/lib/site'

export async function generateStaticParams() {
  return (await getPostSlugs()).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) return {}
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { title: `${post.title} | ${SITE_NAME}`, description: post.description, type: 'article' },
    twitter: { card: 'summary_large_image', title: `${post.title} | ${SITE_NAME}`, description: post.description },
  }
}

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) notFound()

  const nonce = (await headers()).get('x-nonce') ?? undefined
  const base = siteUrl().origin
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    author: { '@type': 'Person', name: post.author },
    publisher: { '@type': 'Organization', name: SITE_NAME, '@id': `${base}/#business` },
    mainEntityOfPage: `${base}/blog/${post.slug}`,
  }

  return (
    <>
      <Nav alwaysSolid />
      <main id="main-content" className="mx-auto w-[min(760px,92vw)] pb-28 pt-36">
        <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:text-falaq">
          <ArrowRight className="h-4 w-4 rotate-180" aria-hidden="true" /> All posts
        </Link>
        <p className="mt-6 text-sm text-ink">
          {formatDate(post.date)} · {post.author}
        </p>
        <h1 className="mt-3 font-display text-[clamp(2.2rem,4.5vw,3.5rem)] leading-[1.08] text-falaq">{post.title}</h1>
        <article
          className="prose prose-lg mt-10 max-w-none prose-headings:font-display prose-headings:text-falaq prose-p:text-ink prose-li:text-ink prose-strong:text-falaq prose-a:text-signal prose-a:underline prose-a:decoration-2 prose-a:underline-offset-4 hover:prose-a:text-falaq"
          // Trusted: HTML is rendered from our own markdown files at build time.
          dangerouslySetInnerHTML={{ __html: post.html }}
        />
        <div className="mt-16 rounded-2xl bg-pine px-8 py-10 text-center">
          <p className="font-display text-2xl text-white">Have a project in mind?</p>
          <Link
            href="/#contact"
            className="mt-6 inline-flex h-12 items-center rounded-full bg-signal px-7 font-semibold text-white transition-colors hover:bg-white hover:text-falaq"
          >
            Book a free call
          </Link>
        </div>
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
