# AI Pulse Grow

**Intelligence behind growth.** Marketing website and platform foundations for AI Pulse Grow, an AI-native business growth and intelligence ecosystem (Orion Ventures portfolio).

Static-first [Astro](https://astro.build) site for Cloudflare Pages, with GSAP ScrollTrigger + Canvas 2D motion, a working package explorer and a validated enquiry flow.

## Quick start

```bash
npm ci
npm run dev           # http://localhost:4321
npm run check         # type check
npm test              # unit tests
npm run build && npx astro preview --port 4321 &
npm run test:e2e      # browser tests, screenshots in test-results/
```

## Where things live

| Path | Purpose |
|---|---|
| `src/data/pricing.ts` | **All prices and package scope** (proposed, ZAR excl. VAT) |
| `src/data/disciplines.ts` | Six intelligence disciplines (drives home, index and detail pages) |
| `src/data/journey.ts` | Customer journey stages and SLA targets |
| `src/data/platform.ts` | Pulse Intelligence modules and honest status |
| `src/data/site.ts` | Brand, principles, navigation, contact details and legal identity / Information Officer (unset until confirmed) |
| `src/components/Logo.astro`, `src/scripts/logo-mesh.ts` | Official logo as live SVG and its breathing-network animation |
| `src/styles/global.css` | Design tokens and type hierarchy |
| `src/scripts/signal-field.ts` | Hero particle engine |
| `src/lib/recommend.ts` | Package explorer logic |
| `src/lib/enquiry.ts` | Enquiry schema and validation (browser + server) |
| `functions/api/enquiry.ts` | Cloudflare Pages Function for enquiries |
| `docs/` | Audit, implementation report, commercial architecture, deployment, proposed DB schema |

## Status

Not yet deployed. See [`docs/IMPLEMENTATION_REPORT.md`](docs/IMPLEMENTATION_REPORT.md) for what is built, verified and blocked, and [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for go-live steps.
