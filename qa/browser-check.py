"""Screenshots + console/CSP checks. Run after qa/start-servers.sh. Usage: python3 qa/browser-check.py"""
import json, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = 'http://localhost:3000'
OUT = Path(__file__).parent
CSP_HOOK = """
window.__csp = [];
document.addEventListener('securitypolicyviolation', e => window.__csp.push(e.violatedDirective + ' ' + e.blockedURI));
"""
problems = []

def watch(page, label):
    page.on('console', lambda m: m.type in ('error', 'warning') and problems.append(f'{label} console.{m.type}: {m.text}'))
    page.on('pageerror', lambda e: problems.append(f'{label} pageerror: {e}'))

def csp(page, label):
    v = page.evaluate('window.__csp')
    for x in v:
        problems.append(f'{label} CSP violation: {x}')
    return v

with sync_playwright() as p:
    b = p.chromium.launch()
    for name, vp, mobile in [('desktop', {'width': 1440, 'height': 900}, False), ('mobile', {'width': 390, 'height': 844}, True)]:
        ctx = b.new_context(viewport=vp, is_mobile=mobile, has_touch=mobile, device_scale_factor=1)
        ctx.add_init_script(CSP_HOOK)
        page = ctx.new_page(); watch(page, name)
        page.goto(BASE + '/', wait_until='networkidle'); page.wait_for_timeout(2600)
        fonts = page.evaluate("Promise.all([document.fonts.ready]).then(() => [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family))")
        print(name, 'fonts loaded:', sorted(set(fonts)))
        page.screenshot(path=str(OUT / f'{name}-top.png'))
        page.screenshot(path=str(OUT / f'{name}-nav-top.png'), clip={'x': 0, 'y': 0, 'width': vp['width'], 'height': 90})
        logos = page.evaluate("[...document.querySelectorAll('img[src*=logo-mark]')].map(i => [i.alt, i.complete && i.naturalWidth > 0, Math.round(i.getBoundingClientRect().width), Math.round(i.getBoundingClientRect().height), i.currentSrc.split('/').pop()])")
        print(name, 'logo imgs [alt, loaded, w, h, file]:', logos)
        if not logos or not all(l[1] and l[2] == 40 and l[3] == 40 for l in logos):
            problems.append(f'{name} logo images not loaded at 40x40: {logos}')
        page.evaluate("window.scrollTo({ top: window.innerHeight * 1.5, behavior: 'instant' })"); page.wait_for_timeout(700)
        page.screenshot(path=str(OUT / f'{name}-nav-solid.png'), clip={'x': 0, 'y': 0, 'width': vp['width'], 'height': 90})
        page.evaluate("window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' })"); page.wait_for_timeout(700)
        page.locator('footer').screenshot(path=str(OUT / f'{name}-footer.png'))
        for anchor in ['services', 'contact']:
            page.goto(f'{BASE}/#{anchor}', wait_until='networkidle'); page.wait_for_timeout(1200)
            page.screenshot(path=str(OUT / f'{name}-{anchor}.png'))
        # Services flows straight into Why now that the dark name band is gone.
        page.goto(BASE + '/', wait_until='networkidle'); page.wait_for_timeout(500)
        page.evaluate("""() => { const y = document.getElementById('why').getBoundingClientRect().top + window.scrollY;
          window.scrollTo({ top: Math.round(y - window.innerHeight * 0.55), behavior: 'instant' }) }"""); page.wait_for_timeout(900)
        page.screenshot(path=str(OUT / f'{name}-services-to-why.png'))
        dom = page.evaluate('''() => {
          const ids = [...document.querySelectorAll('[id]')].map(e => e.id);
          return {
            dupes: ids.filter((v, i) => ids.indexOf(v) !== i),
            nameSection: !!document.getElementById('name'),
            hrefName: [...document.querySelectorAll('a[href]')].filter(a => a.getAttribute('href').endsWith('#name')).length,
            arabic: document.body.innerText.includes('\u0627\u0644\u0641\u0644\u0642'),
            daybreak: document.body.innerText.includes('Named for daybreak'),
            whyFollowsServices: document.getElementById('services')?.nextElementSibling?.id === 'why',
            navWhy: [...document.querySelectorAll('header a')].filter(a => a.textContent.trim() === 'Why us' && a.getAttribute('href') === '/#why').length,
          }
        }''')
        print(name, 'dom:', json.dumps(dom))
        if dom['dupes'] or dom['nameSection'] or dom['hrefName'] or dom['arabic'] or dom['daybreak'] or not dom['whyFollowsServices']:
            problems.append(f'{name} DOM check failed: {dom}')
        if not mobile and dom['navWhy'] != 1:
            problems.append(f'{name} desktop nav should have one "Why us" -> /#why link: {dom}')
        csp(page, name)
        if mobile:
            page.goto(BASE + '/', wait_until='networkidle'); page.wait_for_timeout(500)
            page.get_by_label('Open menu').click(); page.wait_for_timeout(700)
            page.screenshot(path=str(OUT / 'mobile-menu.png'))
            sheet_logo = page.evaluate("[...document.querySelectorAll('[role=dialog] img[src*=logo-mark]')].map(i => i.complete && i.naturalWidth > 0)")
            if sheet_logo != [True]:
                problems.append(f'mobile sheet logo missing or not loaded: {sheet_logo}')
            labels = page.evaluate("[...document.querySelectorAll('[role=dialog] a')].map(a => a.textContent.trim() + ' ' + a.getAttribute('href'))")
            print('mobile menu links:', labels)
            if 'Why us /#why' not in labels or any(l.startswith('About') for l in labels):
                problems.append(f'mobile menu links wrong: {labels}')
            page.get_by_role('dialog').get_by_text('Why us').click(); page.wait_for_timeout(1200)
            top = page.evaluate("document.getElementById('why').getBoundingClientRect().top")
            print('mobile menu "Why us" -> #why top at', round(top))
            if not (0 <= top < 200):
                problems.append(f'Why us link did not land on #why (top={top})')
            csp(page, 'mobile-menu')
        ctx.close()

    # Form flow on desktop: field validation from server, then a real (mock-backed) send.
    ctx = b.new_context(viewport={'width': 1440, 'height': 900}); ctx.add_init_script(CSP_HOOK)
    page = ctx.new_page(); watch(page, 'form')
    page.goto(BASE + '/#contact', wait_until='networkidle')
    page.fill('#contact-name', 'Playwright Tester'); page.fill('#contact-email', 'pw@example.com'); page.fill('#contact-company', 'QA Co')
    page.select_option('#contact-service', 'Cybersecurity'); page.fill('#contact-details', 'Testing the contact form end to end.')
    page.wait_for_timeout(3200)
    page.click('button[type=submit]')
    page.wait_for_selector("text=Message sent. We'll reply within one business day.", timeout=8000)
    page.locator('#contact').screenshot(path=str(OUT / 'desktop-contact-sent.png'))
    btn = page.locator('#contact button[type=submit]')
    print('form: success message shown; button =', btn.inner_text(), '| disabled =', btn.is_disabled())
    if btn.inner_text() != 'Sent' or not btn.is_disabled():
        problems.append('submit button should read "Sent" and be disabled after a successful send')
    csp(page, 'form'); ctx.close()

    # 503 path on the server without env: the form tells people to email directly.
    ctx = b.new_context(viewport={'width': 1440, 'height': 900}); ctx.add_init_script(CSP_HOOK)
    page = ctx.new_page()
    page.on('pageerror', lambda e: problems.append(f'form503 pageerror: {e}'))
    # Page from :3000 (allowed origin), API call sent on to the :3001 server that has no env vars.
    page.route('**/api/contact', lambda r: r.continue_(url='http://localhost:3001/api/contact'))
    page.goto(BASE + '/#contact', wait_until='networkidle')
    page.fill('#contact-name', 'Playwright Tester'); page.fill('#contact-email', 'pw@example.com')
    page.fill('#contact-details', 'Testing the unavailable state.'); page.wait_for_timeout(3200)
    page.click('button[type=submit]')
    page.wait_for_selector('text=Please email us directly', timeout=8000)
    page.locator('#contact').screenshot(path=str(OUT / 'desktop-contact-unavailable.png'))
    print('form: 503 message shown')
    ctx.close()

    # Reduced motion: both videos paused; no pause button on the page.
    ctx = b.new_context(viewport={'width': 1440, 'height': 900}, reduced_motion='reduce'); page = ctx.new_page()
    page.goto(BASE + '/', wait_until='load'); page.wait_for_timeout(1500)
    paused = page.evaluate("[...document.querySelectorAll('video')].map(v => v.paused)")
    buttons = page.locator('button[aria-label$="background video"]').count()
    if not all(paused): problems.append(f'reduced motion: videos still playing {paused}')
    if buttons: problems.append('pause button still present')
    print('reduced motion: videos paused =', paused, '| pause buttons =', buttons)
    ctx.close()

    # 404 + privacy render
    ctx = b.new_context(viewport={'width': 1440, 'height': 900}); ctx.add_init_script(CSP_HOOK); page = ctx.new_page(); watch(page, 'privacy')
    page.goto(BASE + '/privacy', wait_until='networkidle'); page.screenshot(path=str(OUT / 'desktop-privacy.png')); csp(page, 'privacy')
    r = page.goto(BASE + '/does-not-exist', wait_until='networkidle'); print('404 status:', r.status)
    page.screenshot(path=str(OUT / 'desktop-404.png'))
    b.close()

# The 404 page logs a resource 404 in the console by design; ignore exactly that.
problems = [x for x in problems if not ('404' in x and 'privacy console.error: Failed to load resource' in x)]
print('\nPROBLEMS:' if problems else '\nNo console errors, no CSP violations.')
for x in problems:
    print(' -', x)
sys.exit(1 if problems else 0)
