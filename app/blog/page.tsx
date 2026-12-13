import type { Metadata } from 'next'
import Link from 'next/link'

import { Footer } from '@/components/site/footer'
import { Nav } from '@/components/site/nav'
import { formatDate, getAllPosts } from '@/lib/blog'

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Practical notes on cybersecurity, AI and automation from Alfalaq Consult.',
  alternates: { canonical: '/blog' },
}

export default async function BlogIndex() {
  const posts = await getAllPosts()
  return (
    <>
      <Nav alwaysSolid />
      <main id="main-content" className="mx-auto w-[min(820px,92vw)] pb-28 pt-36">
        <h1 className="font-display text-[clamp(2.5rem,5vw,4rem)] leading-[1.05] text-falaq">Blog</h1>
        <p className="mt-4 max-w-[56ch] text-lg text-ink">
          Practical notes on cybersecurity, AI and automation. No fluff.
        </p>

        {posts.length === 0 ? (
          <p className="mt-16 text-ink">No posts yet.</p>
        ) : (
          <div className="mt-14 divide-y divide-falaq/12 border-t border-falaq/12">
            {posts.map((p) => (
              <article key={p.slug} className="py-8">
                <p className="text-sm text-ink">{formatDate(p.date)}</p>
                <h2 className="mt-2 font-display text-2xl text-falaq">
                  <Link href={`/blog/${p.slug}`} className="hover:text-signal">
                    {p.title}
                  </Link>
                </h2>
                <p className="mt-2 max-w-[62ch] text-ink">{p.description}</p>
                <Link
                  href={`/blog/${p.slug}`}
                  className="mt-3 inline-block text-sm font-semibold text-falaq underline decoration-signal decoration-2 underline-offset-4 hover:text-signal"
                >
                  Read more
                </Link>
              </article>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </>
  )
}
