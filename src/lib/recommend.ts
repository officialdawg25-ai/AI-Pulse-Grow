import { managedPlans, projects, formatRand, type ManagedPlan, type Project } from '../data/pricing.ts';

export type Priority = 'visibility' | 'growth' | 'operation';
export type Size = 'small' | 'growing' | 'enterprise';

export const priorityOptions: { id: Priority; label: string }[] = [
  { id: 'visibility', label: 'Establish my business and online visibility' },
  { id: 'growth', label: 'Generate and manage business growth' },
  { id: 'operation', label: 'Build a connected intelligence operation' },
];

export const sizeOptions: { id: Size; label: string }[] = [
  { id: 'small', label: 'Small / emerging business' },
  { id: 'growing', label: 'Growing established business' },
  { id: 'enterprise', label: 'Multi-team / enterprise' },
];

type Rule = {
  first: Project['id'][];
  plan: ManagedPlan['id'];
  quote: boolean;
  why: string;
  next: string;
};

/** Recommendation matrix: priority × business size. Every cell is defined. */
const matrix: Record<Priority, Record<Size, Rule>> = {
  visibility: {
    small: {
      first: ['visibility-audit'],
      plan: 'start',
      quote: false,
      why: 'You need to be found and trusted before spending on promotion. An audit shows exactly what is holding visibility back, and Pulse Start keeps a steady, affordable rhythm of improvement.',
      next: 'Request the Digital Visibility Audit. We confirm scope in a short proposal before invoicing.',
    },
    growing: {
      first: ['visibility-audit'],
      plan: 'advance',
      quote: false,
      why: 'An established business usually has visibility gaps worth more than a small one. The audit prioritises them, and Pulse Advance includes monthly search visibility work and reporting to close them.',
      next: 'Book a consultation to confirm the audit scope and whether Pulse Advance fits your team.',
    },
    enterprise: {
      first: ['visibility-audit', 'business-dna'],
      plan: 'intelligence',
      quote: true,
      why: 'Across several teams or locations, visibility problems usually stem from inconsistent information. Business DNA creates one source of truth, and the audit shows where it is not reflected publicly.',
      next: 'Request a quotation. Multi-location scope is priced in a written statement of work.',
    },
  },
  growth: {
    small: {
      first: ['bi-assessment'],
      plan: 'start',
      quote: false,
      why: 'Before investing in growth, confirm where it is most likely to come from. The assessment gives you clear priorities at low cost; Pulse Start then turns them into a monthly plan.',
      next: 'Start with the Business Intelligence Assessment. Upgrade to Pulse Advance when you are ready to run campaigns.',
    },
    growing: {
      first: ['growth-roadmap'],
      plan: 'advance',
      quote: false,
      why: 'You have demand and activity; what is missing is prioritisation. A Growth Roadmap scores your options, and Pulse Advance executes and measures the top priorities each month.',
      next: 'Book a consultation to plan the roadmap workshop.',
    },
    enterprise: {
      first: ['business-dna', 'growth-roadmap'],
      plan: 'intelligence',
      quote: true,
      why: 'Growth across teams needs a shared understanding of the business and an agreed set of priorities, then coordinated execution with governance.',
      next: 'Request a quotation for a scoped Pulse Intelligence engagement.',
    },
  },
  operation: {
    small: {
      first: ['business-dna'],
      plan: 'start',
      quote: false,
      why: 'A connected operation starts with a shared source of business context. For a small business, Business DNA plus Pulse Start delivers that foundation without the cost of a full intelligence operation, which is likely more than you need today.',
      next: 'Start with Business DNA Development. We will tell you honestly when a larger package becomes worthwhile.',
    },
    growing: {
      first: ['business-dna'],
      plan: 'advance',
      quote: false,
      why: 'Business DNA gives your team and suppliers one shared picture of the business. Pulse Advance connects strategy, content, campaigns and reporting around it, with a clear path to Pulse Intelligence as you scale.',
      next: 'Book a consultation to scope your Business DNA and first three months.',
    },
    enterprise: {
      first: ['business-dna'],
      plan: 'intelligence',
      quote: true,
      why: 'This is what Pulse Intelligence is designed for: integrated growth planning, multi-channel coordination and connected reporting, with governance built in.',
      next: 'Request a quotation. We will scope a statement of work with you.',
    },
  },
};

export type Recommendation = {
  plan: ManagedPlan;
  first: Project[];
  quote: boolean;
  why: string;
  next: string;
  indicative: string;
  includes: string[];
  excludes: string[];
};

export function recommend(priority: Priority, size: Size): Recommendation {
  const rule = matrix[priority]?.[size];
  if (!rule) throw new Error(`No recommendation for ${priority}/${size}`);
  const plan = managedPlans.find((p) => p.id === rule.plan)!;
  const first = rule.first.map((id) => projects.find((p) => p.id === id)!);
  const firstTotal = first.reduce((sum, p) => sum + p.price, 0);
  const planPrice = `${plan.from ? 'from ' : ''}${formatRand(plan.price)}/month`;
  const indicative = rule.quote
    ? `${formatRand(firstTotal)} once-off to start, then ${planPrice} — confirmed by quotation`
    : `${formatRand(firstTotal)} once-off, then ${planPrice}`;
  return {
    plan,
    first,
    quote: rule.quote,
    why: rule.why,
    next: rule.next,
    indicative,
    includes: [...first.map((p) => `${p.name} (once-off)`), ...plan.includes.slice(0, 5)],
    excludes: Array.from(new Set(['Advertising spend', ...plan.excludes])).slice(0, 4),
  };
}

export const isPriority = (v: unknown): v is Priority => priorityOptions.some((o) => o.id === v);
export const isSize = (v: unknown): v is Size => sizeOptions.some((o) => o.id === v);
