// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// The production domain has not been confirmed (see docs/AUDIT.md).
// Set PUBLIC_SITE_URL in the deployment environment before going live:
// canonical URLs, Open Graph URLs and the sitemap are all derived from it.
const site = process.env.PUBLIC_SITE_URL || 'https://aipulsegrow.co.za';

export default defineConfig({
  site,
  trailingSlash: 'always',
  output: 'static',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/workspace/') && !page.includes('/404'),
    }),
  ],
  build: { inlineStylesheets: 'auto' },
});
