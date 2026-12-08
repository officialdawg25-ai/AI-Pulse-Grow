# AI Pulse Grow — implementation report

8 December 2026 · branch `ccr-5c4be3e4-0rsxjm`

## A. Existing project audit

The repository contained a single `README.md` with a heading and nothing else: no framework, pages, assets, logo, design system, backend, auth, SEO, analytics, forms or deployment configuration. The only reachable Supabase project belongs to an unrelated business and was not touched. No Cloudflare access was available. Full table: [`AUDIT.md`](AUDIT.md).

## B. Brand and experience evolution

| Decision | Why |
|---|---|
| Near-black environment with warm paper (`#f1ede4`) editorial sections | Restrained, cinematic, readable; avoids generic SaaS look |
| Two signal colours only: **Pulse amber** `#f2b84b` and **Growth green** `#79c9a1` | Deliberately not purple/neon; amber reads as signal/heat, green as growth. **Provisional** — no official logo existed to derive the palette from; all colours are tokens in `src/styles/global.css` |
| Type hierarchy: Inter Tight (display, editorial headlines, UI), Instrument Serif italic (editorial accents), JetBrains Mono (technical identifiers like `INT/01`) | Six distinct roles: cinematic display, editorial headline, technical identifier, body, interface label, pricing (tabular numerals). Self-hosted, latin subsets ~130 KB |
| Provisional mark: a pulse waveform crossing a network ring, ending in a rising step | Encodes Pulse / Network / Flow / Growth. Replace if an official logo exists |
| Visual concepts expressed through motion: particles → connections → network → pulse → identity | The brand becomes recognisable without the logo |

Copy follows the brief’s standard: every section answers a commercial question; no vague superlatives, fabricated statistics, testimonials, client logos or ranking guarantees.

## C. Completed website

26 static pages:

| Route | Content |
|---|---|
| `/` | Act I **The Signal** (scroll-driven particle sequence), Act II **Business Reality** (6 transitions, each: challenge, why it matters, what is required, how we address it, what you receive), Act III **Ecosystem** (interactive core + 6 disciplines, accessible tabs), Act IV **Pulse Intelligence** (A/B/C distinction + labelled concept illustration), Act V **Journey**, Act VI **Commercial**, package explorer, principles, final CTA |
| `/intelligence/` + 6 detail pages | Purpose, challenge, discipline-specific motion motif, all topics with explanations, approach, AI vs human roles, required inputs, deliverables, scope boundaries, ways to buy, prev/next |
| `/services/` | Deliverables per discipline, implementation process, approval rules, Noctra Hours referral |
| `/solutions/` + 3 | Small/emerging, growing, enterprise: situation, challenges, focus, recommended path |
| `/pulse-intelligence/` | Managed vs software vs planned, core + 8 modules with honest status, governance, knowledge classes, roadmap R1–R3, security design |
| `/packages/` | Once-off, monthly, software comparison table, overages, add-ons, terms, explorer, custom quote |
| `/journey/` | Four stages with every required dimension and configurable SLA targets |
| `/insights/` + 3 articles | Original educational writing (Business DNA, attribution limits, prioritisation) |
| `/about/` | Philosophy, Signal→Network→Flow→Growth method, principles, Orion Ventures / Noctra Hours operating model |
| `/get-started/` | Business assessment / consultation / quotation / early-access form |
| `/terms/`, `/privacy/` | Plain-language drafts (POPIA-aligned) for legal review |
| `/workspace/` | Honest “not yet available” page (noindex) — no fake login |
| `404` | Branded not-found page |

**Motion system**

| Experience | Technique | Fallback |
|---|---|---|
| Hero signal → network → pulse → identity | Canvas 2D driven by GSAP ScrollTrigger progress over a CSS `position: sticky` stage (native scrolling, no hijacking); particle count 80/120/220 by device capability; render loop pauses off-screen and in background tabs | Reduced motion: single static frame of the formed network, no pinning. No canvas: CSS backdrop. No JS: static hero |
| Business Reality | Scroll-scrubbed progress rail; dots assemble into a line per row | Final state |
| Ecosystem | SVG with flowing signals on spokes, heartbeat core, campaign “bridges” to other disciplines | Static; without JS all six panels show |
| Discipline motifs | DNA cells assemble (with verified/owner/unknown key), paths resolve to a prioritised route, shapes compose, discovery radar, channels connect to a campaign hub, noisy signal becomes indicators | Final state |
| Journey | Scroll-scrubbed line fill | Full line |
| Pricing | Deliberately static for clarity | — |
| Final CTA | Converging pulse rings | Static |

## D. Commercial architecture

See [`COMMERCIAL_ARCHITECTURE.md`](COMMERCIAL_ARCHITECTURE.md). Prices are centralised in `src/data/pricing.ts` and labelled as proposed everywhere they appear. Advertising spend is separated from fees on every relevant surface. Software tiers are visible but explicitly not purchasable. The package explorer’s 3×3 matrix is unit-tested so that business size changes the outcome for every priority, and enterprise always routes to a quotation.

## E. Pulse Intelligence product status

| Module | Release | Status |
|---|---|---|
| Business DNA, AI Business Manager, Growth Planner, Brand Studio | 1 | **Proposed / in design** — labelled “In development” on the site; no code exists yet |
| Content Intelligence, Opportunity Radar, Campaign Workspace, Performance Centre | 2 | Planned |
| Automation, multi-business, enterprise permissions, marketplace, partners, white-label | 3 | Planned |
| Authentication, organisations, RBAC, isolation, approvals, audit log, usage metering, document storage | 1 | **Schema proposed** in [`proposed/pulse-core-schema.sql`](proposed/pulse-core-schema.sql); **not applied** |

Nothing on the site presents a module as live. The AI Business Manager visual is captioned “Concept illustration … Fictional example business. Not live software.”

## F. Technical architecture

* **Frontend:** Astro 7 (static output), TypeScript strict, zero UI framework runtime. Client JS only where interactive: header (≈0.3 KB), reveals/tracking, explorer (4.5 KB gz), form, homepage motion (hero 2.6 KB + GSAP/ScrollTrigger 44 KB gz, homepage only).
* **Content/config:** `src/data/*.ts` (site, disciplines, pricing, journey, platform, solutions, insights).
* **Logic:** `src/lib/recommend.ts`, `src/lib/enquiry.ts` — dependency-free, shared by browser, server and tests.
* **Server:** `functions/api/enquiry.ts` (Cloudflare Pages Function): same-origin check, JSON-only, 20 KB cap, honeypot, optional KV rate limit, authoritative validation, forwarding to a configurable webhook, honest 503 when unconfigured.
* **Database (proposed):** Supabase/Postgres schema with organisation-scoped RLS, role helper function, approvals, append-only audit log, AI usage metering, private document bucket.
* **Analytics:** vendor-neutral `dataLayer` events (`cta_click`, `explorer_result`, `enquiry_submit`, `enquiry_unavailable`) without personal data; nothing is sent until a tag manager is installed.

## G. SEO and discoverability

Implemented: unique titles and descriptions (tested for uniqueness), canonical URLs, `trailingSlash: always`, XML sitemap (workspace excluded), dynamic `robots.txt`, Open Graph/Twitter cards with a 1200×630 image, JSON-LD (Organization site-wide; BreadcrumbList on inner pages; Service with ZAR offers on discipline and packages pages; Article on insights), one `h1` per page, semantic landmarks, internal linking between disciplines, services, packages, solutions and journey. No review/rating markup and no ranking claims.

Remaining: confirm production domain (`PUBLIC_SITE_URL`), verify in Google Search Console, submit sitemap, then monitor coverage. Add real case studies only with client permission.

## H. Performance and test results (actual)

| Check | Result |
|---|---|
| `astro check` (TypeScript + Astro) | 0 errors, 0 warnings |
| Unit tests (`npm test`) | **18/18 pass** — recommendation matrix, validation/sanitisation, Pages Function: 503 unconfigured, 422, 403 cross-origin & `null` origin, 400 honeypot, 415, 200 forward with token, 502 destination failure, 429 rate limit |
| Browser tests (`npm run test:e2e`, Chromium) | **41/41 pass** — all 26 routes 200 with one h1, valid JSON-LD, unique titles, no console errors; 24 internal link targets resolve; no horizontal overflow on Pixel 5 for every route; mobile menu + Escape; explorer 9/9 combinations; explorer → form prefill; ecosystem tabs click + arrow keys + focus; form: empty-submit errors and focus, no-backend “not sent”, 503, 422 mapping, 200 confirmation; reduced-motion static hero; no-JS content visible |
| Hero under 4× CPU throttling, Galaxy S9+ viewport | **59 fps** while scrolling the full sequence |
| Homepage HTML | 15.9 KB gzipped |
| Visual inspection | Desktop and mobile screenshots reviewed; fixes made for: hero headline overflowing the viewport, collapsed whitespace in headlines, ecosystem panels all showing (`hidden` overridden by `display:grid`), mobile layout widened by the ecosystem tab row, clipped hero glow, muddy first hero transition, unlabeled campaign motif, static network behind headline in reduced motion |

Known limitations: tests ran in Chromium only (no Safari/Firefox engines available here); no real-device Android testing; Lighthouse/Core Web Vitals not measured on a deployed URL; CPU throttling approximates but does not replace a low-end phone.

## I. Security review

Verified controls: server-side validation and sanitisation (control chars and angle brackets stripped, length limits, enum/URL/email checks); same-origin enforcement; body size cap; honeypot; optional rate limiting; secrets only via Cloudflare encrypted variables (`.env*` git-ignored, `.env.example` has no values); output in the browser built with `textContent` or escaped HTML; security headers (`CSP`, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, HSTS); no third-party scripts.

Outstanding risks: CSP allows `'unsafe-inline'` scripts (Astro inlines one tiny bootstrap script; move to hashes when deploying); KV rate limiting is best-effort (non-atomic), use Cloudflare WAF rate limiting rules for stronger protection; webhook destination must itself be secured; the proposed RLS schema needs review and automated policy tests before use; no authentication exists yet, so no customer data is collected beyond enquiries.

## J. Deployment

**Not deployed. No preview URL exists.** Blocker: no Cloudflare account access or credentials in this session. The repository is ready for Cloudflare Pages (build `npm run build`, output `dist`, `functions/` auto-detected). Steps: [`DEPLOYMENT.md`](DEPLOYMENT.md).

## K. Remaining work (prioritised)

1. **Connect Cloudflare Pages** and set `PUBLIC_SITE_URL` → first verified preview URL. *(Blocked on account access.)*
2. **Enquiry destination**: set `ENQUIRY_WEBHOOK_URL` (CRM or automation) and publish a contact email — until then visitors are told plainly their enquiry was not sent. *(Blocked on business decision.)*
3. **Official logo and palette**: replace provisional mark/tokens if they exist. *(Blocked on assets.)*
4. Legal review of terms and privacy; appoint and name an information officer (POPIA).
5. Validate proposed pricing with early customers; measure delivery hours to complete the profitability template.
6. Search Console verification and sitemap submission; analytics with consent.
7. Create a dedicated Supabase project; review and apply the proposed schema with RLS tests; build authentication and the first-release modules.
8. Cross-browser (Safari iOS, Firefox) and real low-end Android testing on the preview deployment; Lighthouse on the live URL.
9. Publish further insights; add case studies only with real, permitted results.
