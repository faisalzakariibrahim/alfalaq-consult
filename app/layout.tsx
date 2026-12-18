import type { Metadata, Viewport } from 'next'
import { headers } from 'next/headers'

import { Analytics } from '@vercel/analytics/next'

import { SiteChrome } from '@/components/site/site-chrome'

import { gloock, montserrat, publicSans } from './fonts'
import { EMAIL, PHONE_E164, SITE_BUSINESS_DESCRIPTION, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, siteUrl } from '@/lib/site'
import './globals.css'

const base = siteUrl()

export const metadata: Metadata = {
  metadataBase: base,
  title: { default: SITE_TITLE, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    locale: 'en_US',
  },
  twitter: { card: 'summary_large_image', title: SITE_TITLE, description: SITE_DESCRIPTION },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false, email: false, address: false },
}

export const viewport: Viewport = {
  themeColor: '#0B0C10',
  colorScheme: 'light',
}

const SERVICES = [
  {
    name: 'Cybersecurity',
    description:
      'Vulnerability and penetration testing, security audits and risk assessments, incident response planning, AI-assisted threat detection, and compliance support for SOC 2 and ISO 27001.',
  },
  {
    name: 'AI development',
    description:
      'Custom AI agents and assistants, search and answers over private documents, Claude and GPT integrations, multi-model pipelines, and full AI SaaS builds, secured from the start.',
  },
  {
    name: 'AI automation',
    description:
      'End-to-end workflow automation, CRM, email and reporting pipelines, AI agents that make routine decisions, custom API integrations, and Zapier, Make.com and n8n builds.',
  },
  {
    name: 'Web development',
    description:
      'Website design and build, full-stack web applications, e-commerce and SaaS platforms, security hardening, and SEO and performance tuning.',
  },
]

const areaServed = { '@type': 'Country', name: 'United States' }

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  '@id': `${base.origin}/#business`,
  name: SITE_NAME,
  description: SITE_BUSINESS_DESCRIPTION,
  slogan: 'Security you can build on.',
  url: base.origin,
  email: EMAIL,
  telephone: PHONE_E164,
  logo: `${base.origin}/brand/logo-512.png`,
  image: `${base.origin}/brand/logo-512.png`,
  sameAs: ['https://x.com/alfalaqconsult'],
  address: { '@type': 'PostalAddress', addressLocality: 'Bayonne', addressRegion: 'NJ', addressCountry: 'US' },
  geo: { '@type': 'GeoCoordinates', latitude: 40.6687, longitude: -74.1143 },
  areaServed,
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'sales',
    email: EMAIL,
    telephone: PHONE_E164,
    areaServed: 'US',
    availableLanguage: 'English',
  },
  knowsAbout: [
    'Cybersecurity',
    'Penetration testing',
    'Security audits',
    'Incident response',
    'SOC 2 compliance',
    'ISO 27001',
    'AI development',
    'AI agents',
    'Retrieval-augmented generation',
    'AI automation',
    'Workflow automation',
    'Web development',
  ],
  makesOffer: SERVICES.map((service) => ({
    '@type': 'Offer',
    itemOffered: {
      '@type': 'Service',
      name: service.name,
      description: service.description,
      areaServed,
      provider: { '@id': `${base.origin}/#business` },
    },
  })),
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Services',
    itemListElement: SERVICES.map((service) => ({
      '@type': 'OfferCatalog',
      name: service.name,
      itemListElement: [
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: service.name, description: service.description } },
      ],
    })),
  },
}

const websiteLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${base.origin}/#website`,
  url: base.origin,
  name: SITE_NAME,
  publisher: { '@id': `${base.origin}/#business` },
  inLanguage: 'en-US',
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const nonce = (await headers()).get('x-nonce') ?? undefined
  return (
    <html lang="en" className={`${gloock.variable} ${montserrat.variable} ${publicSans.variable}`}>
      <body>
        <a
          href="#main-content"
          className="sr-only z-[60] focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:rounded-md focus:bg-falaq focus:px-4 focus:py-2 focus:font-medium focus:text-white"
        >
          Skip to content
        </a>
        {children}
        <SiteChrome />
        <script
          type="application/ld+json"
          nonce={nonce}
          // JSON.stringify output with "<" escaped cannot break out of the script element.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
        <script
          type="application/ld+json"
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd).replace(/</g, '\\u003c') }}
        />
        <Analytics />
      </body>
    </html>
  )
}
