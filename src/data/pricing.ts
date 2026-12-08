/**
 * SINGLE SOURCE OF TRUTH FOR COMMERCIAL OFFERS.
 *
 * Every price on the website is read from this file. All figures are
 * PROPOSED starting prices in South African rand (ZAR), excluding VAT,
 * and have not yet been validated against the market. Change them here
 * and the packages page, the package explorer, structured data and the
 * homepage will update on the next build.
 */

export const pricingMeta = {
  currency: 'ZAR',
  symbol: 'R',
  vatNote: 'Prices exclude VAT where applicable.',
  status: 'proposed' as const,
  statusNote:
    'These are proposed starting prices for our launch period. Every engagement is confirmed in a written proposal before any invoice is issued.',
  lastReviewed: '2026-12-08',
};

/** R1,500 style, deterministic across Node and browser locales. */
export const formatRand = (amount: number) =>
  `R${Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;

/* ----------------------------------------------------------------------- */
/* A. Once-off intelligence projects                                        */
/* ----------------------------------------------------------------------- */

export type Project = {
  id: string;
  name: string;
  price: number;
  discipline: string; // discipline slug
  summary: string;
  deliverables: string[];
  scope: string[];
  excludes: string[];
  targetWorkingDays: [number, number];
};

export const projects: Project[] = [
  {
    id: 'bi-assessment',
    name: 'Business Intelligence Assessment',
    price: 1500,
    discipline: 'business-intelligence',
    summary: 'A structured first look at the business: what is known, what is missing and where the most valuable opportunities are likely to be.',
    deliverables: ['Business context summary', 'Information-gap assessment', 'Top-five priority observations', '45-minute findings call'],
    scope: ['One owner interview (up to 60 minutes)', 'Review of website and up to five documents', 'One round of clarification questions'],
    excludes: ['Competitor deep-dive', 'Implementation work'],
    targetWorkingDays: [3, 5],
  },
  {
    id: 'business-dna',
    name: 'Business DNA Development',
    price: 2500,
    discipline: 'business-intelligence',
    summary: 'The full structured record of your business, with sources and confidence tagged, ready to power every later engagement.',
    deliverables: ['Business DNA document', 'Evidence register', 'Information-gap assessment', 'Business intelligence profile'],
    scope: ['Up to two interviews (90 minutes total)', 'Review of website and up to 15 documents', 'Up to three named competitors profiled', 'One revision round'],
    excludes: ['Primary customer research (surveys, interviews)', 'Financial audit'],
    targetWorkingDays: [5, 10],
  },
  {
    id: 'growth-roadmap',
    name: 'Growth Strategy & Roadmap',
    price: 3500,
    discipline: 'growth-intelligence',
    summary: 'A prioritised 12-month growth roadmap with a 90-day action plan and the measures that will tell you it is working.',
    deliverables: ['Opportunity register', 'Growth roadmap (90 days / 6 months / 12 months)', 'Prioritised action plan', 'Measurement framework', 'Strategy presentation call'],
    scope: ['Builds on an existing Business DNA or includes a condensed version', 'One strategy workshop (up to 2 hours)', 'One revision round'],
    excludes: ['Implementation of the roadmap', 'Financial modelling beyond indicative estimates'],
    targetWorkingDays: [10, 15],
  },
  {
    id: 'brand-positioning',
    name: 'Brand & Positioning Strategy',
    price: 3500,
    discipline: 'creative-intelligence',
    summary: 'A clear position, a messaging framework your team can apply and a documented brand voice.',
    deliverables: ['Brand positioning document', 'Messaging framework', 'Brand voice guide', 'Creative direction principles'],
    scope: ['One positioning workshop (up to 2 hours)', 'Up to two audience segments', 'Two revision rounds'],
    excludes: ['Logo or visual identity design', 'Website copywriting', 'Photography and video'],
    targetWorkingDays: [10, 15],
  },
  {
    id: 'visibility-audit',
    name: 'Digital Visibility Audit',
    price: 1500,
    discipline: 'market-search-intelligence',
    summary: 'How visible and credible the business is where customers look: search, maps, listings, social and reviews.',
    deliverables: ['Digital presence assessment', 'Search visibility assessment', 'Prioritised fix list', 'Findings call'],
    scope: ['One website (up to 50 pages crawled)', 'Google Business Profile and up to five listings', 'Up to three competitor comparisons'],
    excludes: ['Implementing fixes', 'Ongoing rank tracking', 'Any guarantee of search positions'],
    targetWorkingDays: [3, 7],
  },
  {
    id: 'campaign-blueprint',
    name: 'Campaign Strategy & Blueprint',
    price: 2500,
    discipline: 'campaign-intelligence',
    summary: 'A launch-ready plan for one campaign: objective, audience, channels, message, creative brief, budget split and tracking.',
    deliverables: ['Campaign strategy', 'Campaign blueprint', 'Audience and channel plan', 'Creative brief', 'Budget framework', 'Activation checklist'],
    scope: ['One campaign, up to three channels', 'One revision round'],
    excludes: ['Advertising spend', 'Creative production', 'Campaign management after launch'],
    targetWorkingDays: [5, 10],
  },
];

/* ----------------------------------------------------------------------- */
/* B. Monthly growth management (managed services)                          */
/* ----------------------------------------------------------------------- */

export type ManagedPlan = {
  id: 'start' | 'advance' | 'intelligence';
  name: string;
  price: number;
  from?: boolean;
  positioning: string;
  includes: string[];
  limits: string[];
  excludes: string[];
  reviewCadence: string;
};

export const managedPlans: ManagedPlan[] = [
  {
    id: 'start',
    name: 'Pulse Start',
    price: 1499,
    positioning: 'For small businesses establishing their growth foundation.',
    includes: [
      'Business DNA starter profile (first month)',
      'Monthly growth priorities',
      'Brand messaging guidance',
      'Monthly content calendar',
      'Basic digital presence monitoring',
      'Monthly intelligence summary',
    ],
    limits: [
      'Content calendar of up to 12 planned posts per month, with copy for up to 8',
      'One 30-minute monthly check-in',
      'Email support, response target two working days',
    ],
    excludes: ['Advertising spend and paid campaign management', 'Design production beyond simple templates', 'Website changes'],
    reviewCadence: 'Monthly summary',
  },
  {
    id: 'advance',
    name: 'Pulse Advance',
    price: 3499,
    positioning: 'For businesses ready for coordinated growth.',
    includes: [
      'Expanded Business DNA',
      'Monthly growth strategy',
      'Brand and campaign direction',
      'Content development',
      'Search visibility management',
      'Campaign planning',
      'Performance reporting',
      'Monthly strategy review',
    ],
    limits: [
      'Up to 16 content pieces per month (copy and briefs)',
      'One campaign blueprint per month',
      'Up to 4 hours of search visibility work per month',
      'One 60-minute monthly strategy review',
      'Email support, response target one working day',
    ],
    excludes: ['Advertising spend', 'Paid media management (available as an add-on)', 'Photography, video and complex design'],
    reviewCadence: 'Monthly report and strategy review',
  },
  {
    id: 'intelligence',
    name: 'Pulse Intelligence',
    price: 7499,
    from: true,
    positioning: 'For established businesses seeking integrated intelligence operations.',
    includes: [
      'Advanced Business DNA',
      'Dedicated growth planning',
      'Multi-channel campaign coordination',
      'Advanced brand and content systems',
      'Search and market intelligence',
      'Connected performance reporting',
      'Supported workflow automation',
      'Priority strategic reviews',
    ],
    limits: [
      'Scope agreed in a written statement of work; the price shown is the starting point',
      'Up to three concurrent campaigns at the starting price',
      'Fortnightly strategy reviews',
      'Priority support, response target same working day',
    ],
    excludes: ['Advertising spend', 'Software development and integrations (referred to Noctra Hours where needed)', 'Third-party tool subscriptions'],
    reviewCadence: 'Fortnightly reviews, monthly intelligence report',
  },
];

/* ----------------------------------------------------------------------- */
/* C. Pulse Intelligence software subscriptions                             */
/* ----------------------------------------------------------------------- */

export type SoftwareTier = {
  id: 'explorer' | 'essential' | 'growth' | 'professional' | 'enterprise';
  name: string;
  price: number | null; // null = custom quotation
  modules: string[];
  users: string;
  organisations: string;
  aiAllowance: string;
  documents: string;
  storage: string;
  support: string;
  integrations: string;
  reporting: string;
  upgradeWhen: string;
};

/**
 * Software is NOT yet available. These tiers describe the intended commercial
 * structure for the first releases. The UI must never present them as
 * purchasable until the platform ships.
 */
export const softwareAvailability = {
  available: false,
  note: 'Pulse Intelligence is in development. Subscriptions are not yet on sale. Join the early-access list and we will contact you before the first release opens.',
};

export const softwareTiers: SoftwareTier[] = [
  {
    id: 'explorer',
    name: 'Explorer',
    price: 0,
    modules: ['Business DNA (starter)', 'AI Business Manager (limited)'],
    users: '1 user',
    organisations: '1 organisation',
    aiAllowance: '50 AI credits / month',
    documents: '5 documents',
    storage: '100 MB',
    support: 'Help centre',
    integrations: 'None',
    reporting: 'None',
    upgradeWhen: 'You want to plan, not just profile.',
  },
  {
    id: 'essential',
    name: 'Essential',
    price: 299,
    modules: ['Business DNA', 'AI Business Manager', 'Growth Planner'],
    users: '2 users',
    organisations: '1 organisation',
    aiAllowance: '300 AI credits / month',
    documents: '25 documents',
    storage: '1 GB',
    support: 'Email, two working days',
    integrations: 'None',
    reporting: 'Basic summaries',
    upgradeWhen: 'You need brand and content workflows.',
  },
  {
    id: 'growth',
    name: 'Growth',
    price: 799,
    modules: ['Everything in Essential', 'Brand Studio', 'Human approvals and audit trail', 'Content Intelligence (second release)'],
    users: '5 users',
    organisations: '1 organisation',
    aiAllowance: '1,000 AI credits / month',
    documents: '100 documents',
    storage: '5 GB',
    support: 'Email, one working day',
    integrations: 'Selected integrations (second release)',
    reporting: 'Standard reports',
    upgradeWhen: 'You run campaigns and need performance data in one place.',
  },
  {
    id: 'professional',
    name: 'Professional',
    price: 1499,
    modules: ['Everything in Growth', 'Opportunity Radar, Campaign Workspace, Performance Centre (second release)'],
    users: '10 users',
    organisations: '1 organisation (multi-business planned for third release)',
    aiAllowance: '3,000 AI credits / month',
    documents: '500 documents',
    storage: '20 GB',
    support: 'Priority email and a quarterly review call',
    integrations: 'All supported integrations (second release)',
    reporting: 'Advanced reports and exports',
    upgradeWhen: 'You need custom permissions, multiple businesses or contractual SLAs.',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: null,
    modules: ['All modules', 'Enterprise permissions and multi-business management (third release)'],
    users: 'By agreement',
    organisations: 'By agreement',
    aiAllowance: 'By agreement, with usage reporting',
    documents: 'By agreement',
    storage: 'By agreement',
    support: 'Named contact and agreed SLA',
    integrations: 'Supported plus scoped custom integrations',
    reporting: 'Custom reporting',
    upgradeWhen: '—',
  },
];

export const overages = [
  { item: 'Additional AI credits', price: 'R99 per 500 credits' },
  { item: 'Additional user', price: 'R99 per user / month' },
  { item: 'Additional storage', price: 'R49 per 5 GB / month' },
];

export const aiCreditNote =
  'One AI credit covers a typical question to the AI Business Manager. Larger tasks, such as analysing a long document, use more credits, and the cost is shown before you confirm. Usage never silently exceeds your allowance: you choose whether to top up.';

/* ----------------------------------------------------------------------- */
/* Add-ons and commercial terms                                             */
/* ----------------------------------------------------------------------- */

export const addOns = [
  { name: 'Additional campaign blueprint', price: 'R2,500 per campaign' },
  { name: 'Strategy workshop (up to 2 hours)', price: 'R1,800 per workshop' },
  { name: 'Paid media management', price: 'From R1,500 / month per platform, excluding ad spend' },
  { name: 'Additional content pieces', price: 'R250 per piece (copy and brief)' },
  { name: 'Technology implementation', price: 'Scoped and quoted separately by Noctra Hours' },
];

export const commercialTerms = [
  'Advertising budgets are paid by you directly to the advertising platform, or invoiced separately at cost. They are never included in, or deducted from, AI Pulse Grow fees.',
  'Third-party subscriptions, domain registration, hosting, stock media, printing and external integrations are additional costs where they apply, and are agreed with you before they are incurred.',
  'Once-off projects are invoiced 50% on acceptance of the proposal and 50% on delivery.',
  'Monthly packages are billed in advance. We propose an initial three-month term, then month-to-month with 30 days’ notice.',
  'Every engagement starts with a written proposal that states the scope, deliverables, timeline and price. If something is not in the proposal, it is not included.',
  'We do not guarantee search rankings, follower counts, sales volumes or advertising results. We commit to the work, the quality of the work and honest reporting.',
];
