import Link from 'next/link'
import { LogoMark } from '@/components/site/brand'
import { SERVICES } from '@/lib/content'
import { EMAIL } from '@/lib/site'

export function Footer() {
  return (
    <footer className="bg-pine py-16 text-white/75">
      <div className="mx-auto w-[min(1200px,92vw)]">
        <div className="grid gap-10 md:grid-cols-[minmax(0,1.6fr)_repeat(2,minmax(0,1fr))]">
          <div>
            <div className="flex items-center gap-3">
              <LogoMark />
              <span className="font-wordmark text-xl font-extrabold text-white">
                Alfalaq <span className="font-normal text-signal">Consult</span>
              </span>
            </div>
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-signal">Secure · Automate · Innovate</p>
            <p className="mt-5 max-w-[36ch]">A security-first consultancy for cybersecurity, AI and automation, based in Bayonne, NJ.</p>
          </div>
          <div>
            <h4 className="font-semibold text-white">Services</h4>
            <ul className="mt-4 grid gap-2">
              {SERVICES.map((s) => (
                <li key={s.name}>
                  <Link href={`/services/${s.slug}`} className="hover:text-white">
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white">Contact</h4>
            <ul className="mt-4 grid gap-2">
              <li>
                <a href={`mailto:${EMAIL}`} className="hover:text-white">
                  {EMAIL}
                </a>
              </li>
              <li>Bayonne, NJ</li>
            </ul>
          </div>
        </div>
        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6 text-sm">
          <span>© {new Date().getFullYear()} ALFALAQ CONSULT. All rights reserved.</span>
          <nav className="flex flex-wrap items-center gap-5">
            <Link href="/about" className="hover:text-white">
              About
            </Link>
            <Link href="/#contact" className="hover:text-white">
              Contact
            </Link>
            <Link href="/privacy" className="hover:text-white">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  )
}
