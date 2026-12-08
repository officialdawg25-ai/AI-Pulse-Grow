/**
 * End-to-end checks against a running build.
 *   npm run build && npx astro preview --port 4321 &
 *   BASE_URL=http://localhost:4321 npm run test:e2e
 * Uses the Playwright install available on the machine (no extra dependency).
 */
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');

const BASE = process.env.BASE_URL || 'http://localhost:4321';
const SHOTS = process.env.SHOTS_DIR || 'test-results/screens';
mkdirSync(SHOTS, { recursive: true });

const results = [];
const check = async (name, fn) => {
  try { const note = await fn(); results.push({ name, ok: true, note }); console.log(`✔ ${name}${note ? ` — ${note}` : ''}`); }
  catch (e) { results.push({ name, ok: false, note: String(e.message || e) }); console.log(`✘ ${name}\n   ${e.message || e}`); }
};
const assert = (cond, msg) => { if (!cond) throw new Error(msg); };

const browser = await chromium.launch();

// Discover routes from the sitemap
const sm = await (await fetch(`${BASE}/sitemap-0.xml`)).text();
const routes = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
routes.push('/workspace/');

await check(`sitemap lists routes (${routes.length})`, async () => { assert(routes.length >= 20, 'too few routes'); return routes.length + ' routes'; });

// 1. Every route: status, one h1, metadata, console errors, links
const titles = new Map();
const internalLinks = new Set();
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  for (const r of routes) {
    await check(`route ${r}`, async () => {
      const errors = [];
      const onErr = (m) => { if (m.type() === 'error') errors.push(m.text()); };
      const onPageErr = (e) => errors.push(String(e));
      page.on('console', onErr); page.on('pageerror', onPageErr);
      const res = await page.goto(BASE + r, { waitUntil: 'networkidle' });
      page.off('console', onErr); page.off('pageerror', onPageErr);
      assert(res.status() === 200, `status ${res.status()}`);
      const meta = await page.evaluate(() => ({
        h1: document.querySelectorAll('h1').length,
        title: document.title,
        desc: document.querySelector('meta[name="description"]')?.content || '',
        canonical: document.querySelector('link[rel="canonical"]')?.href || '',
        og: document.querySelector('meta[property="og:image"]')?.content || '',
        ld: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => { try { JSON.parse(s.textContent); return true; } catch { return false; } }),
        links: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')),
        imgsNoAlt: [...document.querySelectorAll('img:not([alt])')].length,
        headingSkips: (() => { let last = 0, skips = 0; document.querySelectorAll('main h1, main h2, main h3, main h4').forEach((h) => { const l = +h.tagName[1]; if (last && l > last + 1) skips++; last = l; }); return skips; })(),
      }));
      assert(meta.h1 === 1, `expected 1 h1, got ${meta.h1}`);
      assert(meta.desc.length >= 50 && meta.desc.length <= 320, `description length ${meta.desc.length}`);
      assert(meta.canonical.endsWith(r), `canonical ${meta.canonical}`);
      assert(meta.og, 'missing og:image');
      assert(meta.ld.every(Boolean), 'invalid JSON-LD');
      assert(meta.imgsNoAlt === 0, 'img without alt');
      assert(errors.length === 0, `console errors: ${errors.join(' | ')}`);
      if (titles.has(meta.title)) throw new Error(`duplicate title with ${titles.get(meta.title)}`);
      titles.set(meta.title, r);
      meta.links.filter((h) => h.startsWith('/') && !h.startsWith('//')).forEach((h) => internalLinks.add(h.split('#')[0].split('?')[0]));
      return meta.headingSkips ? `${meta.headingSkips} heading-level skip(s)` : '';
    });
  }
  await page.close();
}

await check('all internal links resolve', async () => {
  const bad = [];
  for (const href of internalLinks) { const r = await fetch(BASE + href); if (r.status !== 200) bad.push(`${href} → ${r.status}`); }
  assert(!bad.length, bad.join(', '));
  return `${internalLinks.size} unique targets`;
});

await check('robots.txt and sitemap reference the site', async () => {
  const robots = await (await fetch(`${BASE}/robots.txt`)).text();
  assert(/Sitemap: https?:\/\/.+sitemap-index\.xml/.test(robots), 'robots missing sitemap');
  assert(!sm.includes('/workspace/'), 'workspace should be excluded from sitemap');
});

// 2. Mobile: no horizontal overflow on any route
{
  const ctx = await browser.newContext({ ...devices['Pixel 5'] });
  const page = await ctx.newPage();
  await check('mobile (Pixel 5): no horizontal overflow on any route', async () => {
    const bad = [];
    for (const r of routes) {
      await page.goto(BASE + r, { waitUntil: 'networkidle' });
      // Compare against the device width: if content overflows, mobile browsers
      // widen the layout viewport, so innerWidth alone would hide the problem.
      const o = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, window.innerWidth) - screen.width);
      if (o > 1) bad.push(`${r} (+${o}px)`);
    }
    assert(!bad.length, bad.join(', '));
  });
  await check('mobile menu opens, traps nothing, closes on Escape', async () => {
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    const toggle = page.locator('[data-menu-toggle]');
    await toggle.click();
    assert(await page.locator('#mobile-nav').isVisible(), 'menu not visible');
    assert((await toggle.getAttribute('aria-expanded')) === 'true', 'aria-expanded not true');
    await page.keyboard.press('Escape');
    assert(!(await page.locator('#mobile-nav').isVisible()), 'menu did not close');
  });
  for (const r of ['/', '/packages/', '/intelligence/campaign-intelligence/', '/get-started/', '/pulse-intelligence/']) {
    await page.goto(BASE + r, { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${SHOTS}/mobile${r.replace(/\//g, '_') || '_home'}.png` });
  }
  await ctx.close();
}

// 3. Package explorer: all 9 combinations, size changes outcome
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE + '/packages/', { waitUntil: 'networkidle' });
  const root = page.locator('#explorer');
  await check('package explorer: every combination produces a valid recommendation', async () => {
    const seen = {};
    for (const p of ['visibility', 'growth', 'operation']) for (const s of ['small', 'growing', 'enterprise']) {
      await root.locator(`input[name="priority"][value="${p}"]`).check({ force: true });
      await root.locator(`input[name="size"][value="${s}"]`).check({ force: true });
      const text = await root.locator('[data-explorer-result]').innerText();
      assert(/Pulse (Start|Advance|Intelligence)/.test(text), `${p}/${s} no plan`);
      assert(/R\d/.test(text), `${p}/${s} no price`);
      assert(/Advertising spend/i.test(text), `${p}/${s} no ad-spend exclusion`);
      if (s === 'enterprise') assert(/Request a quotation/.test(text), `${p}/${s} should require quotation`);
      seen[`${p}/${s}`] = text.match(/Pulse (Start|Advance|Intelligence)/)[0];
      const href = await root.locator('[data-explorer-result] a.btn').first().getAttribute('href');
      assert(href.startsWith('/get-started/?'), 'CTA link');
    }
    for (const p of ['visibility', 'growth', 'operation']) {
      const set = new Set(['small', 'growing', 'enterprise'].map((s) => seen[`${p}/${s}`]));
      assert(set.size === 3, `size did not change outcome for ${p}`);
    }
    return '9/9';
  });
  await page.screenshot({ path: `${SHOTS}/explorer-result.png`, fullPage: false });
  await check('explorer CTA prefills the enquiry form', async () => {
    await root.locator('[data-explorer-result] a.btn').first().click();
    await page.waitForLoadState('networkidle');
    assert(await page.locator('input[name="type"][value="quotation"]').isChecked(), 'type not prefilled');
    const checked = await page.locator('input[name="services"]:checked').count();
    assert(checked >= 1, 'services not prefilled');
  });
  await page.close();
}

// 4. Ecosystem tabs
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await check('ecosystem tabs: one panel visible, click and arrow keys switch', async () => {
    const visible = () => page.locator('[data-panel]:visible').count();
    assert((await visible()) === 1, `expected 1 visible panel, got ${await visible()}`);
    await page.locator('[data-tab="2"]').click();
    assert(await page.locator('#eco-panel-2').isVisible(), 'panel 2 not visible');
    await page.keyboard.press('ArrowDown');
    assert(await page.locator('#eco-panel-3').isVisible(), 'arrow key did not move');
    assert(await page.evaluate(() => document.activeElement?.id) === 'eco-tab-3', 'focus did not follow');
    await page.locator('[data-tab="4"]').click();
    assert(await page.locator('[data-eco]').evaluate((e) => e.classList.contains('is-campaign')), 'campaign bridges not highlighted');
  });
  await page.close();
}

// 5. Enquiry form: validation and every server outcome
{
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const fill = async () => {
    await page.fill('#f-name', 'Test Person'); await page.fill('#f-email', 'test@example.co.za');
    await page.fill('#f-biz', 'Example Co'); await page.fill('#f-ind', 'Retail'); await page.fill('#f-loc', 'Cape Town');
    await page.fill('#f-off', 'Furniture'); await page.selectOption('#f-stage', 'Established and growing');
    await page.fill('#f-obj', 'More online orders'); await page.selectOption('#f-budget', 'Not sure yet');
    await page.check('input[name="consent"]');
  };
  await check('enquiry: empty submit shows inline errors and focuses first invalid field', async () => {
    await page.goto(BASE + '/get-started/', { waitUntil: 'networkidle' });
    await page.click('[data-submit]');
    const n = await page.locator('.err').count();
    assert(n >= 7, `expected errors, got ${n}`);
    assert((await page.evaluate(() => document.activeElement?.getAttribute('name'))) === 'name', 'focus not on first invalid');
    return `${n} field errors`;
  });
  await check('enquiry: no backend (static preview) → honest "not sent" message', async () => {
    await page.goto(BASE + '/get-started/', { waitUntil: 'networkidle' });
    await fill(); await page.click('[data-submit]');
    await page.waitForSelector('[data-status].is-warn');
    const t = await page.locator('[data-status]').innerText();
    assert(/was not sent/i.test(t) && /Nothing was stored/i.test(t), t);
    assert(!/received/i.test(t), 'must not claim receipt');
  });
  await check('enquiry: server 503 not_configured → "not sent"', async () => {
    await page.route('**/api/enquiry', (r) => r.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ ok: false, code: 'not_configured' }) }));
    await page.goto(BASE + '/get-started/', { waitUntil: 'networkidle' });
    await fill(); await page.click('[data-submit]');
    await page.waitForSelector('[data-status].is-warn');
    await page.unroute('**/api/enquiry');
  });
  await check('enquiry: server 422 errors are mapped to fields', async () => {
    await page.route('**/api/enquiry', (r) => r.fulfill({ status: 422, contentType: 'application/json', body: JSON.stringify({ ok: false, errors: { email: 'Server says no' } }) }));
    await page.goto(BASE + '/get-started/', { waitUntil: 'networkidle' });
    await fill(); await page.click('[data-submit]');
    await page.waitForSelector('#err-email');
    await page.unroute('**/api/enquiry');
  });
  await check('enquiry: server 200 → confirmation with reference', async () => {
    let body;
    await page.route('**/api/enquiry', (r) => { body = JSON.parse(r.request().postData()); r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, reference: 'APG-TEST-1234' }) }); });
    await page.goto(BASE + '/get-started/', { waitUntil: 'networkidle' });
    await fill(); await page.click('[data-submit]');
    await page.waitForSelector('[data-status].is-ok');
    const t = await page.locator('[data-status]').innerText();
    assert(t.includes('APG-TEST-1234'), 'reference missing');
    assert(body.consent === true && body.email === 'test@example.co.za', 'payload wrong');
    await page.screenshot({ path: `${SHOTS}/enquiry-success.png` });
    await page.unroute('**/api/enquiry');
  });
  await page.close();
}

// 6. Reduced motion
{
  const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await check('reduced motion: hero is static (no scroll pinning) and still drawn', async () => {
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    const live = await page.locator('[data-signal]').evaluate((e) => e.classList.contains('is-live'));
    assert(!live, 'hero should not pin with reduced motion');
    const drawn = await page.locator('[data-signal-canvas]').evaluate((c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; });
    assert(drawn > 1000, 'canvas empty');
    await page.screenshot({ path: `${SHOTS}/reduced-motion-hero.png` });
  });
  await check('reduced motion: logo network stays still', async () => {
    const n = page.locator('.hdr svg[data-mesh] [data-n="0"]');
    const a = await n.getAttribute('transform');
    await page.waitForTimeout(600);
    assert(a === (await n.getAttribute('transform')), 'logo moved under reduced motion');
  });
  await ctx.close();
}

// 6b. Logo: the network breathes continuously and links follow the people
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await check('logo: nodes move continuously and links stay attached', async () => {
    await page.goto(BASE + '/privacy/', { waitUntil: 'networkidle' });
    const svg = page.locator('.hdr svg[data-mesh]');
    const read = () => svg.evaluate((s) => {
      const n = s.querySelector('[data-n="5"]').getAttribute('transform');
      const l = s.querySelector('line[data-a="1"][data-b="5"]');
      return { n, x2: l.getAttribute('x2'), y2: l.getAttribute('y2') };
    });
    const a = await read(); await page.waitForTimeout(500); const b = await read();
    assert(a.n !== b.n, 'logo is static');
    assert(b.n === `translate(${b.x2} ${b.y2})`, `link detached: ${b.n} vs ${b.x2},${b.y2}`);
    assert((await svg.locator('[data-n]').count()) === 13 && (await svg.locator('line').count()) === 23, 'wrong node/link count');
  });
  await ctx.close();
}

// 7. No JavaScript: content remains accessible
{
  const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await check('no-JS: hero copy, all six discipline panels and pricing are visible', async () => {
    await page.goto(BASE + '/', { waitUntil: 'load' });
    assert(await page.locator('h1').isVisible(), 'h1 hidden');
    assert((await page.locator('[data-panel]:visible').count()) === 6, 'panels hidden without JS');
    await page.goto(BASE + '/packages/', { waitUntil: 'load' });
    assert(await page.locator('#bi-assessment').isVisible(), 'pricing hidden');
  });
  await ctx.close();
}

// 8. Low-power device: hero frame rate under 4× CPU throttling on a phone viewport
{
  const ctx = await browser.newContext({ ...devices['Galaxy S9+'] });
  const page = await ctx.newPage();
  await check('hero animation under 4× CPU throttle (mobile)', async () => {
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const fps = await page.evaluate(async () => {
      const h = document.querySelector('[data-signal]').offsetHeight;
      let frames = 0; const t0 = performance.now();
      await new Promise((res) => { const tick = (t) => { frames++; window.scrollTo(0, ((t - t0) / 3000) * (h - innerHeight)); t - t0 < 3000 ? requestAnimationFrame(tick) : res(); }; requestAnimationFrame(tick); });
      return Math.round(frames / 3);
    });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    assert(fps >= 24, `only ${fps} fps`);
    return `${fps} fps while scrolling the full sequence`;
  });
  await ctx.close();
}

// 9. Desktop screenshots of key pages and hero phases
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  for (const r of ['/', '/intelligence/', '/intelligence/business-intelligence/', '/packages/', '/pulse-intelligence/', '/journey/', '/about/', '/get-started/', '/services/', '/solutions/growing-business/', '/insights/what-attribution-can-and-cannot-tell-you/']) {
    await page.goto(BASE + r, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${SHOTS}/desktop${r.replace(/\//g, '_') || '_home'}.png` });
  }
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  const h = await page.locator('[data-signal]').evaluate((e) => e.offsetHeight - innerHeight);
  for (const f of [0.2, 0.45, 0.75, 0.95]) {
    await page.evaluate((y) => scrollTo(0, y), Math.round(h * f));
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${SHOTS}/hero-phase-${Math.round(f * 100)}.png` });
  }
  await page.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
writeFileSync('test-results/e2e-summary.json', JSON.stringify(results, null, 2));
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
