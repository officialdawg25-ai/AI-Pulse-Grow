/**
 * Central brand and site configuration.
 *
 * Anything marked `null` is information that has not been confirmed by the
 * business. The UI reads these values and degrades honestly when they are
 * missing instead of inventing an email address, phone number or address.
 */
export const site = {
  name: 'AI Pulse Grow',
  tagline: 'Intelligence behind growth.',
  description:
    'AI Pulse Grow is an AI-native business growth and intelligence ecosystem that turns business information into strategic decisions, creative execution and measurable commercial progress.',
  locale: 'en_ZA',
  country: 'ZA',
  currency: 'ZAR',
  parent: 'Orion Ventures',
  /** Public enquiry email. Not yet confirmed — set before launch. */
  contactEmail: null as string | null,
  /** Public WhatsApp / phone number. Not yet confirmed. */
  contactPhone: null as string | null,
  /** Social profiles. Only list profiles that genuinely exist. */
  socials: [] as { label: string; href: string }[],
};

/**
 * Legal identity, required on the privacy notice (POPIA) and terms
 * (ECT Act s43). Every null renders as a visible "to be confirmed" marker
 * so the drafts cannot go live looking complete when they are not.
 */
export const legal = {
  /** Registered legal name of the responsible party, e.g. "Orion Ventures (Pty) Ltd t/a AI PulseGrow". */
  entityName: null as string | null,
  registrationNumber: null as string | null,
  vatNumber: null as string | null,
  physicalAddress: null as string | null,
  /**
   * Information Officer (POPIA s55; PAIA s1). By law this is the head of the
   * private body (for a company, the CEO / managing director or equivalent)
   * unless that person has authorised someone else. Must be registered with
   * the Information Regulator before processing begins.
   */
  informationOfficer: {
    name: null as string | null,
    role: null as string | null,
    email: null as string | null,
    phone: null as string | null,
  },
  /** Optional deputy (POPIA s56). */
  deputyInformationOfficer: null as null | { name: string; email: string },
  /** Where the PAIA manual will be published (PAIA s51). */
  paiaManualUrl: null as string | null,
  /** Who receives enquiries after the website (CRM, automation, mailbox). */
  enquiryOperator: null as string | null,
};

export const principles = [
  {
    id: 'evidence',
    title: 'Evidence before assumptions',
    body: 'Recommendations are tied to the information they rest on. Where evidence is thin we say so, and we label inference as inference.',
  },
  {
    id: 'control',
    title: 'Human control before consequential action',
    body: 'Nothing is published, launched, spent or sent on your behalf without an explicit approval from an authorised person.',
  },
  {
    id: 'context',
    title: 'Shared business context',
    body: 'Every discipline works from the same Business DNA, so strategy, creative and measurement stop contradicting each other.',
  },
  {
    id: 'transparency',
    title: 'Transparent reasoning',
    body: 'You can see why a recommendation was made, which sources informed it and what remains unknown.',
  },
  {
    id: 'accountable',
    title: 'Accountable AI',
    body: 'AI accelerates research, drafting and analysis. Named people remain accountable for what is delivered to you.',
  },
  {
    id: 'connected',
    title: 'Connected growth operations',
    body: 'Planning, creative, campaigns and reporting are one loop, so what you learn this month shapes what you do next month.',
  },
];

export type NavItem = { label: string; href: string; children?: NavItem[] };

export const nav: NavItem[] = [
  { label: 'Intelligence', href: '/intelligence/' },
  { label: 'Services', href: '/services/' },
  { label: 'Solutions', href: '/solutions/' },
  { label: 'Pulse Intelligence', href: '/pulse-intelligence/' },
  { label: 'Packages', href: '/packages/' },
  { label: 'Insights', href: '/insights/' },
  { label: 'About', href: '/about/' },
];

export const primaryCta = { label: 'Get started', href: '/get-started/' };
