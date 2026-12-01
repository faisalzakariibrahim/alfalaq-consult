import type { Metadata, Viewport } from 'next'
import { headers } from 'next/headers'

import { gloock, publicSans } from './fonts'
import { EMAIL, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, siteUrl } from '@/lib/site'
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
  themeColor: '#0E5C36',
  colorScheme: 'light',
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  '@id': `${base.origin}/#business`,
  name: SITE_NAME,
  description: SITE_DESCRIPTION,
  url: base.origin,
  email: EMAIL,
  logo: `${base.origin}/brand/alfalaq-logo-full.jpg`,
  image: `${base.origin}/brand/alfalaq-logo-full.jpg`,
  address: { '@type': 'PostalAddress', addressLocality: 'Bayonne', addressRegion: 'NJ', addressCountry: 'US' },
  areaServed: { '@type': 'Country', name: 'United States' },
  knowsAbout: ['Cybersecurity', 'Penetration testing', 'AI development', 'AI automation', 'Web development'],
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const nonce = (await headers()).get('x-nonce') ?? undefined
  return (
    <html lang="en" className={`${gloock.variable} ${publicSans.variable}`}>
      <body>
        {children}
        <script
          type="application/ld+json"
          nonce={nonce}
          // JSON.stringify output with "<" escaped cannot break out of the script element.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
      </body>
    </html>
  )
}
