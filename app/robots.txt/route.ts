import { siteUrl } from '@/lib/site'

// Served as a Route Handler (not the Next metadata helper) so it can carry a
// Content-Signal line, which the metadata helper can't express.
export const dynamic = 'force-dynamic'

const AI_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'anthropic-ai',
  'Claude-Web',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'Amazonbot',
  'CCBot',
  'Meta-ExternalAgent',
  'DuckAssistBot',
  'cohere-ai',
  'YouBot',
  'Diffbot',
  'Timpibot',
]

// How our content may be used. We welcome search, AI answers and training.
const CONTENT_SIGNAL = 'Content-Signal: search=yes, ai-input=yes, ai-train=yes'

function group(userAgent: string): string {
  return [`User-agent: ${userAgent}`, CONTENT_SIGNAL, 'Allow: /', 'Disallow: /api/', 'Disallow: /admin'].join('\n')
}

export function GET() {
  const base = siteUrl().origin
  const body =
    [group('*'), ...AI_CRAWLERS.map(group)].join('\n\n') +
    `\n\nHost: ${base}\nSitemap: ${base}/sitemap.xml\n`
  return new Response(body, {
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'public, max-age=3600',
    },
  })
}
