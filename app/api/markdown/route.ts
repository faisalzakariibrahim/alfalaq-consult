import { SERVICES } from '@/lib/content'
import { EMAIL, PHONE, SITE_BUSINESS_DESCRIPTION, SITE_NAME, siteUrl } from '@/lib/site'

// A Markdown representation of the homepage, served when an agent sends
// `Accept: text/markdown` (middleware rewrites `/` here). Far cheaper to read
// than the full HTML.
export const dynamic = 'force-dynamic'

export function GET() {
  const base = siteUrl().origin
  const services = SERVICES.map((s) => `- **${s.name}** — ${s.lead} ([details](${base}/services/${s.slug}))`).join('\n')

  const md = `# ${SITE_NAME}

${SITE_BUSINESS_DESCRIPTION}

## Services

${services}

## How we work

A free 30-minute call, then a written proposal with scope, timeline and a fixed price within 48 hours. You own all code, accounts and documentation from day one, and every build gets a security review before launch.

## Contact

- Email: [${EMAIL}](mailto:${EMAIL})
- Phone: [${PHONE}](tel:${PHONE.replace(/[^0-9+]/g, '')})
- Location: Bayonne, NJ — serving the US
- Book a call: ${base}/book

## Key pages

- [Services](${base}/#services)
- [Work](${base}/work)
- [Blog](${base}/blog)
- [About](${base}/about)
- [Contact](${base}/#contact)
- [Privacy](${base}/privacy)
- [Terms](${base}/terms)
`

  return new Response(md, {
    headers: {
      'content-type': 'text/markdown; charset=utf-8',
      'cache-control': 'public, max-age=3600',
      link: `<${base}/llms.txt>; rel="alternate"; type="text/plain"`,
    },
  })
}
