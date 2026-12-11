import localFont from 'next/font/local'

// Self-hosted copies of Gloock and Public Sans (SIL Open Font License, see OFL-*.txt).
export const gloock = localFont({
  src: './fonts/gloock-latin-400-normal.woff2',
  weight: '400',
  style: 'normal',
  display: 'swap',
  variable: '--font-gloock',
  fallback: ['Georgia', 'serif'],
})

// Montserrat for the brand wordmark only (headings keep Gloock).
export const montserrat = localFont({
  src: [
    { path: './fonts/montserrat-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/montserrat-latin-800-normal.woff2', weight: '800', style: 'normal' },
  ],
  display: 'swap',
  variable: '--font-montserrat',
  fallback: ['system-ui', 'sans-serif'],
})

export const publicSans = localFont({
  src: [
    { path: './fonts/public-sans-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/public-sans-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: './fonts/public-sans-latin-600-normal.woff2', weight: '600', style: 'normal' },
    { path: './fonts/public-sans-latin-700-normal.woff2', weight: '700', style: 'normal' },
  ],
  display: 'swap',
  variable: '--font-public-sans',
  fallback: ['system-ui', 'sans-serif'],
})
