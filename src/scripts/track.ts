/**
 * Conversion event tracking, vendor-neutral.
 * No analytics vendor is configured (see docs/AUDIT.md). Events are pushed to
 * window.dataLayer, which Google Tag Manager, GA4 or Cloudflare Zaraz can read
 * once one is installed. Nothing is sent anywhere until then.
 * Never include personal data (names, emails, free text) in event payloads.
 */
declare global { interface Window { dataLayer?: Record<string, unknown>[] } }

export function track(event: string, params: Record<string, string | number | boolean> = {}) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });
}

export function bindTracking() {
  document.addEventListener('click', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-track]');
    if (el) track('cta_click', { cta: el.dataset.track || 'unknown', path: location.pathname });
  });
}
