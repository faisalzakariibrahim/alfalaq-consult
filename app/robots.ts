import type { MetadataRoute } from 'next'

import { siteUrl } from '@/lib/site'

// AI answer engines and training crawlers we explicitly welcome. Listing them
// by name makes intent clear and keeps a stray future block from shutting them
// out. They get the same access as everyone else: the whole site except /api/.
const AI_CRAWLERS = [
  'GPTBot', // OpenAI training
  'OAI-SearchBot', // ChatGPT search index
  'ChatGPT-User', // ChatGPT live browsing
  'ClaudeBot', // Anthropic training
  'anthropic-ai', // Anthropic
  'Claude-Web', // Claude live browsing
  'PerplexityBot', // Perplexity index
  'Perplexity-User', // Perplexity live browsing
  'Google-Extended', // Gemini / Vertex training
  'Applebot-Extended', // Apple Intelligence
  'Amazonbot', // Amazon / Alexa
  'CCBot', // Common Crawl
  'Meta-ExternalAgent', // Meta AI
  'DuckAssistBot', // DuckDuckGo AI
  'cohere-ai', // Cohere
  'YouBot', // You.com
  'Diffbot', // Diffbot
  'Timpibot', // Timpi
]

export default function robots(): MetadataRoute.Robots {
  const base = siteUrl().origin
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/api/', '/admin'] },
      ...AI_CRAWLERS.map((userAgent) => ({ userAgent, allow: '/', disallow: ['/api/', '/admin'] })),
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  }
}
