# SEO / AI-discovery baseline — ALFALAQ CONSULT

As of 2026-12-10. This records the state of the site before the current change set. It's a snapshot for reference, not a to-do list.

## Stack and hosting (known, not detected)

- Framework: Next.js 15.5.29, App Router, React 19.3.1.
- Package manager: pnpm 10.28.0 (pnpm-lock.yaml committed).
- Config: next.config.ts. No vercel.json.
- Hosting: Vercel. Git-connected deploys from `main` on GitHub (faisalzakariibrahim/alfalaq-consult).
- Data/email: Supabase (contact form submissions via an RPC) and Resend (notification email). Not touched by SEO work.

The brief that came with this package assumed hosting was unknown and asked for detection. It's known, so no detection guesswork was needed.

## Public routes

- `/` — homepage (single-page layout with in-page anchors: #services, #why, #process, #contact).
- `/privacy` — privacy policy.
- `/api/contact`, `/api/bad-request` — API endpoints, not indexable, under `/api/` which robots disallows.

No dedicated per-service landing pages exist. The homepage "Get a quote for …" links point to the in-page `#contact` section, not separate routes.

## What was already in place (shipped 2026-12-02, commit 2114604)

- `public/llms.txt` — concise AI-readable profile. Live and resolving.
- `app/robots.ts` → `/robots.txt` — allows all crawlers plus an explicit allow-list of AI crawlers (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, anthropic-ai, Claude-Web, PerplexityBot, Perplexity-User, Google-Extended, Applebot-Extended, Amazonbot, CCBot, Meta-ExternalAgent, DuckAssistBot, cohere-ai, YouBot, Diffbot, Timpibot). Disallows `/api/`. Points to the sitemap.
- `app/sitemap.ts` → `/sitemap.xml` — lists the two real public pages (`/`, `/privacy`) only. No redirects, query variants, or private routes.
- Metadata (`app/layout.tsx`): title with template, description, canonical, Open Graph, Twitter card, theme color, robots index/follow.
- `app/opengraph-image.tsx` and `app/twitter-image.tsx` — generated social images using the brand mark.
- Icons: `app/icon.png`, `app/apple-icon.png`, `app/favicon.ico`.
- Structured data (JSON-LD in `app/layout.tsx`): `ProfessionalService` with address (Bayonne, NJ, US), contactPoint, slogan, knowsAbout, and the four services as `makesOffer` plus an `OfferCatalog`.

## Gaps at baseline

- No `public/llms-full.txt` (an expanded companion to llms.txt).
- `llms.txt` had no explicit "don't fabricate" guidance block for AI systems.
- No written SEO baseline or implementation record in the repo.

## Contact form

Reviewed, not modified. The form posts to `/api/contact`, which validates input, writes to Supabase, and sends a notification via Resend to info@alfalaqconsult.com. No test submissions were sent to production as part of this work.
