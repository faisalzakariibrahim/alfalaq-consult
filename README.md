# ALFALAQ CONSULT website

Marketing site for ALFALAQ CONSULT, a security-first cybersecurity, AI and automation consultancy in Bayonne, NJ.

Next.js 15 (App Router), React 19, Tailwind 3, a few shadcn/ui components, Supabase for the contact form, optional Resend for email alerts. Deploys to Vercel.

## Setup

Needs Node 20.9+ and pnpm 10.

```bash
pnpm install
cp .env.example .env.local   # then fill it in
pnpm dev                     # http://localhost:3000
```

Other scripts:

| Command | What it does |
| --- | --- |
| `pnpm build` | Production build (also runs lint and type checks) |
| `pnpm start` | Serve the production build |
| `pnpm lint` | ESLint, fails on any warning |
| `pnpm typecheck` | `tsc --noEmit` |

## Environment variables

All of them are listed in `.env.example` with comments.

| Name | Required | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | yes | Canonical origin, e.g. `https://alfalaqconsult.com`. Used for canonical links, sitemap, Open Graph and the API's Origin check. Baked in at build time, so redeploy after changing it. |
| `SUPABASE_URL` | yes | Supabase project URL. Server only. |
| `SUPABASE_SERVICE_ROLE_KEY` | yes | Server only. Never give it a `NEXT_PUBLIC_` prefix. |
| `CONTACT_FORM_SECRET` | yes | 32+ characters. Signs the form's timestamp. `openssl rand -base64 48` |
| `IP_HASH_SALT` | yes | 16+ characters. Salts the IP hash used for rate limiting. `openssl rand -base64 32` |
| `RESEND_API_KEY` | no | If set, each submission is emailed to alfalaqconsult@protonmail.com. |
| `RESEND_FROM` | no | Sender address on a domain you've verified in Resend. |
| `TRUST_PROXY_HEADERS` | no | Off Vercel only. Set to `1` behind your own reverse proxy so the right-most `X-Forwarded-For` entry is used as the client IP. Without it, production off Vercel can't determine an IP and the form answers 400. |

If any required variable is missing, the site still works and `/api/contact` answers 503. The form then tells visitors to email directly.

## Database

The migration is `supabase/migrations/0001_contact.sql`. It's idempotent, so running it twice is safe. It creates:

- `contact_submissions`: the messages
- `contact_rate_limits`: one row per accepted message, keyed by a keyed hash of the IP (IPv6 by its /64)
- `contact_form_tokens_used`: hashes of form tokens already used, so each token works once
- `contact_submit()`: the only write path. In one locked transaction it refuses a reused token, applies 5 per IP per hour and 30 per hour across everyone, then records the token, the rate-limit hit and the message
- `contact_purge_expired()` plus two pg_cron jobs: hourly (rate-limit rows over 24 hours, token rows over 3 hours) and daily (messages over 12 months). `contact_submit()` also deletes a small batch of expired rows on every call, as a backstop

RLS is on for all three tables with no policies. Tables, the identity sequence and both functions are revoked from `anon` and `authenticated`; only the service role can call `contact_submit()`.

Apply it one of two ways:

1. **Supabase CLI**: `supabase link --project-ref <ref>` then `supabase db push`.
2. **SQL editor**: paste the file into Dashboard > SQL Editor and run it.

The migration enables `pg_cron` itself. After applying, check the jobs exist:

```sql
select jobname, schedule, active from cron.job where jobname like 'alfalaq_%';
```

## How the contact form is protected

- Only `POST` with `Content-Type: application/json`, body capped at 16 KB. Middleware doesn't run on `/api/*`, so nothing buffers a body before that cap.
- `Origin` (or `Referer`) must match `NEXT_PUBLIC_SITE_URL`. Vercel preview URLs are allowed on preview deployments; localhost is allowed in dev.
- Strict zod schema; unknown fields are rejected. Strings with lone surrogates are rejected. Bidi overrides, zero-width characters and C0/C1 controls are stripped from every field (newlines are kept in the details) before anything is stored or emailed.
- Each page load carries a signed, single-use token with a random nonce. It's refused if it's under 3 seconds or over 2 hours old, or if it has already been used.
- Hidden honeypot field, checked only after the token. A filled trap gets exactly the same 200 response as a real send, and nothing is stored or emailed.
- 5 sends per IP per hour and 30 per hour in total, enforced atomically in Postgres so it works across serverless instances.
- Client IP: on Vercel from `ipAddress()` (`@vercel/functions`), with no fallback. Elsewhere, proxy headers are trusted only in development or with `TRUST_PROXY_HEADERS=1`. In production with no trustworthy IP the API answers 400 instead of sharing one bucket.
- Errors are generic. Logs contain error codes, never form contents.

### Optional: Cloudflare Turnstile

Not included. Turnstile loads a third-party script and iframe from `challenges.cloudflare.com`, which means adding that host to `frame-src` (scripts already load through the nonce with `'strict-dynamic'`), adding a server-side check against Cloudflare's siteverify API, and updating the privacy page since visitor data would go to Cloudflare. None of that can be tested offline, so it wasn't added untested. If spam gets past the single-use token, per-IP and global limits, it's the next step.

## Security headers

`next.config.ts` sets HSTS (with preload), `nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP, CORP and `X-Frame-Options: DENY` on every route, and turns off `X-Powered-By`.

Every response gets exactly one Content-Security-Policy:

- Pages and 404s (prefetches included): `middleware.ts` sets a policy with a fresh nonce per request.
- `/api/*`: `default-src 'none'; frame-ancestors 'none'`, from `next.config.ts`.
- Static files (videos, posters, `/brand/*`, robots, sitemap, security.txt, `/_next/static`): a strict fallback with `script-src 'none'`.

A document request carrying `Next-Router-Prefetch` without `RSC` (something the Next.js client never sends, and which made Next 15.5 throw a 500) is rewritten to a plain 400. Middleware can't see those headers, so the rule lives in `next.config.ts` rewrites.

About the nonce policy: scripts need the nonce, so there's no `'unsafe-inline'` for scripts. Two trade-offs:

- Pages render per request instead of being prerendered, because the nonce changes every time. On a site this size the cost is small.
- `style-src` allows `'unsafe-inline'`. React style attributes and the scroll-lock style Radix injects for the mobile menu need it. Inline styles can't run code.

`upgrade-insecure-requests` is added whenever `NEXT_PUBLIC_SITE_URL` is https. It's left off for an `http://localhost` build so you can test `pnpm start` locally.

Vulnerability reports: see `SECURITY.md` and `/.well-known/security.txt`. Update the `Expires` date in security.txt before 2027-11-30.

## Media and fonts

- Logo: `public/brand/` has the shield mark at 64 and 128 px (used as a 40 px `<img>` in the nav, mobile menu and footer) and the full logo with lettering (`alfalaq-logo-full.jpg`, used for the JSON-LD `logo` and `image`). The favicon set is `app/favicon.ico`, `app/icon.png` (512 px) and `app/apple-icon.png` (180 px); Next.js writes the link tags. The Open Graph image draws the 128 px mark from `public/brand/` at build time.
- Background videos and their posters are in `public/`: `hero-bg.mp4` (5.4 MB), `hero-poster.jpg`, `body-bg.mp4` (1.3 MB), `body-poster.jpg`. Replace them in place to swap footage. They're cached for a week.
- Gloock and Public Sans are self-hosted from `app/fonts/` through `next/font/local`. No requests go to Google. Licenses (SIL OFL) sit next to the files.
- `assets/fonts/` holds `.woff` copies used only to draw the Open Graph image.

## Deploying to Vercel

1. Push the repo to GitHub and import it in Vercel. Framework preset: Next.js. Install command `pnpm install`, build command `pnpm build`.
2. Add the environment variables above for Production (and Preview if you want the form to work on previews).
3. Apply the migration to your Supabase project.
4. Add your domain in Vercel, then set `NEXT_PUBLIC_SITE_URL` to it and redeploy.
5. Once the domain is live on https and you're sure every subdomain serves https, you can submit it to hstspreload.org.

## QA scripts

`qa/` has the local checks used before launch. They don't touch any real service.

```bash
pnpm test:unit               # IP keys and text cleaning (node --test)
./qa/gitignore-check.sh      # env files, Vercel and Supabase CLI state stay out of git
sudo ./qa/pg/run.sh          # migration against a throwaway local PostgreSQL 16 with Supabase-like roles
NEXT_PUBLIC_SITE_URL=http://localhost:3000 pnpm build
./qa/start-servers.sh        # mock Supabase :54321, app with test env :3000, no env :3001, no trusted IP :3003
./qa/api-tests.sh            # headers, CSP, every API path, limits, single use, IP handling
python3 qa/browser-check.py  # Playwright screenshots, console and CSP checks
./qa/stop-servers.sh
```

`qa/pg/` includes a small stand-in for the `pg_cron` extension (it records jobs, it doesn't run them) because the real extension can't be installed offline. The tests run each job's stored command by hand to prove it deletes the right rows. On Supabase the real pg_cron is used.
