# Deployment (Cloudflare Pages)

**Status: not deployed.** No Cloudflare credentials or project access were available to this session, so nothing has been published and no preview URL exists yet.

## One-time setup (account owner)

1. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → select `officialdawg25-ai/AI-Pulse-Grow`.
2. Build settings: Framework preset **Astro**, build command `npm run build`, output directory `dist`, Node 22.
3. Environment variables (Production and Preview):
   * `PUBLIC_SITE_URL` — confirmed production origin, e.g. `https://aipulsegrow.co.za` (drives canonical URLs, Open Graph and sitemap).
   * `ENQUIRY_WEBHOOK_URL` — **encrypted**. HTTPS endpoint that receives validated enquiries (CRM, Zapier/Make webhook, or an email relay). Until set, the form tells visitors their enquiry was *not* sent.
   * `ENQUIRY_WEBHOOK_TOKEN` — optional, encrypted bearer token for that endpoint.
4. Optional: create a KV namespace, bind it as `RATE_LIMIT` (Settings → Functions → KV bindings) to enable 5-per-hour per-IP enquiry limiting.
5. Every branch push then gets a preview URL (`<branch>.<project>.pages.dev`); `main` deploys to production.

The `functions/` directory is picked up automatically by Pages; `public/_headers` sets security headers and long-term caching for hashed assets.

## Before going live

- [ ] Confirm domain and set `PUBLIC_SITE_URL`.
- [x] Official logo and palette applied (`src/components/Logo.astro`, `src/scripts/logo-mesh.ts`, tokens in `src/styles/global.css`; regenerate icons with `node scripts/generate-images.cjs`).
- [ ] Set `contactEmail` (and phone/socials if real) in `src/data/site.ts`; this also completes the privacy notice.
- [ ] Configure `ENQUIRY_WEBHOOK_URL` and submit a real test enquiry end to end.
- [ ] Complete `legal` in `src/data/site.ts` (entity, registration/VAT, address, Information Officer, PAIA manual, enquiry operator) — every gap shows as a dashed marker on `/terms/` and `/privacy/`.
- [ ] Register the Information Officer with the Information Regulator.
- [ ] Legal review of `/terms/` and `/privacy/` (marked as drafts), then remove the draft notice in `src/layouts/Legal.astro`.
- [ ] Validate pricing.
- [ ] Verify the domain in Google Search Console and submit `/sitemap-index.xml`.
- [ ] If analytics are added, update the privacy notice and CSP (`public/_headers`, `connect-src`/`script-src`).

## Local verification

```bash
npm ci
npm run check        # Astro + TypeScript diagnostics
npm test             # unit tests (recommendation logic, validation)
npm run build
npx astro preview --port 4321 &
npm run test:e2e     # browser tests + screenshots in test-results/
```

To exercise the Pages Function locally, use `npx wrangler pages dev dist` (Wrangler is not a project dependency).
