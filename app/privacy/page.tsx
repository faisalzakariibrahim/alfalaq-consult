import type { Metadata } from 'next'

import { Footer } from '@/components/site/footer'
import { Nav } from '@/components/site/nav'
import { EMAIL } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Privacy',
  description: 'What the ALFALAQ CONSULT contact form collects, why, how long we keep it, and how to ask us to delete it.',
  alternates: { canonical: '/privacy' },
}

const UPDATED = 'December 12, 2026'

function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="mt-14 font-display text-3xl text-falaq">{children}</h2>
}

export default function PrivacyPage() {
  const mail = (
    <a href={`mailto:${EMAIL}`} className="font-medium text-falaq underline decoration-signal underline-offset-4">
      {EMAIL}
    </a>
  )
  return (
    <>
      <Nav alwaysSolid />
      <main id="main-content" className="mx-auto w-[min(760px,92vw)] pb-28 pt-40 text-lg leading-relaxed text-ink">
        <h1 className="font-display text-[clamp(2.5rem,5vw,4rem)] leading-[1.04] text-falaq">Privacy</h1>
        <p className="mt-4 text-base">Last updated {UPDATED}</p>

        <p className="mt-8">
          This page covers the ALFALAQ CONSULT website. The short version: we only collect what you type into the contact form, we use it to
          reply to you, and you can ask us to delete it at any time.
        </p>

        <H2>What the contact form collects</H2>
        <p className="mt-4">When you send the form, we store:</p>
        <ul className="mt-4 grid list-disc gap-2 pl-6">
          <li>your name</li>
          <li>your email address</li>
          <li>your company name, if you give one</li>
          <li>the service you picked</li>
          <li>the project details you wrote</li>
          <li>
            basic attribution: if you arrive from a link that carries campaign tags (UTM parameters) we store those, and if another
            website sent you we store that address (the referrer), so we know which effort brought you here
          </li>
        </ul>
        <p className="mt-4">
          To limit how many messages can be sent from one connection, we also keep a keyed hash of your IP address (for IPv6, of its
          network prefix). It&apos;s made with a secret key held on our server, so the hash on its own can&apos;t be turned back into an
          IP address without that key. We don&apos;t store the IP address itself in our database, and the hash is deleted within 24
          hours.
        </p>
        <p className="mt-4">
          Like most websites, our hosting provider may keep standard request logs, which include IP addresses, under its own policy.
        </p>

        <H2>Why we collect it</H2>
        <p className="mt-4">
          Your message and contact details are there so we can answer your inquiry and, if we work together, set up the project. The IP hash is
          only used to limit how many messages one connection can send in an hour, which keeps spam out. The attribution is only used to
          see which of our own efforts bring inquiries; it isn&apos;t shared or used to track you across other sites.
        </p>
        <p className="mt-4">We don’t sell your information, share it for advertising, or add you to a mailing list.</p>

        <H2>Where it’s stored</H2>
        <p className="mt-4">
          Form submissions are stored in a database hosted by Supabase. The site runs on Vercel. If email notifications are switched on, a copy
          of your message is sent to our inbox through Resend. These providers process the data on our behalf and only to run these services.
        </p>

        <H2>How long we keep it</H2>
        <ul className="mt-4 grid list-disc gap-2 pl-6">
          <li>Contact form messages: deleted automatically after 12 months. If we end up working together, we may keep what we need for the project.</li>
          <li>IP hashes used for rate limiting: deleted within 24 hours.</li>
        </ul>

        <H2>Cookies and tracking</H2>
        <p className="mt-4">This site doesn’t use advertising cookies, analytics trackers or third-party scripts.</p>

        <H2>Your choices</H2>
        <p className="mt-4">
          You can ask what we hold about you, ask us to correct it, or ask us to delete it. Email {mail} from the address you used on the form
          and say what you’d like. We’ll confirm within 30 days, usually much sooner.
        </p>

        <H2>Changes</H2>
        <p className="mt-4">If we change how we handle your information, we’ll update this page and the date at the top.</p>

        <H2>Contact</H2>
        <p className="mt-4">ALFALAQ CONSULT, Bayonne, NJ. Email {mail}.</p>
      </main>
      <Footer />
    </>
  )
}
