export type Crumb = { name: string; href: string };

export function breadcrumbLd(crumbs: Crumb[], site: URL | undefined) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: new URL(c.href, site).toString(),
    })),
  };
}

/** Service schema: only describes what is actually offered; no ratings or reviews. */
export function serviceLd(opts: { name: string; description: string; url: string; site: URL | undefined; offers?: { name: string; price: number }[] }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: opts.name,
    description: opts.description,
    url: new URL(opts.url, opts.site).toString(),
    provider: { '@id': new URL('/#organization', opts.site).toString() },
    areaServed: { '@type': 'Country', name: 'South Africa' },
    ...(opts.offers?.length
      ? {
          offers: opts.offers.map((o) => ({
            '@type': 'Offer',
            name: o.name,
            price: o.price,
            priceCurrency: 'ZAR',
            priceSpecification: { '@type': 'PriceSpecification', price: o.price, priceCurrency: 'ZAR', valueAddedTaxIncluded: false },
          })),
        }
      : {}),
  };
}
