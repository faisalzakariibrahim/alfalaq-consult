import { BodyVideo } from '@/components/site/body-video'
import { Footer } from '@/components/site/footer'
import { Nav } from '@/components/site/nav'
import { Contact, Facts, Faq, Hero, Includes, Process, Services, Why, Work } from '@/components/site/sections'
import { WebMCP } from '@/components/site/webmcp'
import { issueFormToken } from '@/lib/server/form-token'

// Rendered per request: the CSP nonce and the contact form's signed timestamp are both per visit.
export const dynamic = 'force-dynamic'

export default function Home() {
  const token = issueFormToken(process.env.CONTACT_FORM_SECRET?.trim())
  return (
    <>
      <Nav />
      <main id="main-content">
        <Hero />
        <BodyVideo>
          <Facts />
          <Services />
          <Why />
          <Work />
          <Process />
          <Includes />
          <Faq />
          <Contact token={token} />
        </BodyVideo>
        <WebMCP />
      </main>
      <Footer />
    </>
  )
}
