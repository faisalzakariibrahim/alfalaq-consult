import type { MetadataRoute } from 'next'

import { getPostSlugs } from '@/lib/blog'
import { SERVICES } from '@/lib/content'
import { siteUrl } from '@/lib/site'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl().origin
  const slugs = await getPostSlugs()
  return [
    { url: `${base}/`, changeFrequency: 'monthly', priority: 1 },
    ...SERVICES.map((s) => ({
      url: `${base}/services/${s.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    { url: `${base}/work`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/book`, changeFrequency: 'yearly', priority: 0.7 },
    { url: `${base}/blog`, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${base}/about`, changeFrequency: 'yearly', priority: 0.6 },
    { url: `${base}/terms`, changeFrequency: 'yearly', priority: 0.2 },
    ...slugs.map((slug) => ({
      url: `${base}/blog/${slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    })),
    { url: `${base}/privacy`, changeFrequency: 'yearly', priority: 0.3 },
  ]
}
