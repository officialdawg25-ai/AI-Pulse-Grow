export type Solution = {
  slug: string;
  name: string;
  audience: string;
  headline: string;
  situation: string;
  challenges: string[];
  focus: { title: string; body: string }[];
  startWith: string[]; // project ids
  plan: 'start' | 'advance' | 'intelligence';
};

export const solutions: Solution[] = [
  {
    slug: 'small-business',
    name: 'Small & emerging businesses',
    audience: 'Owner-led businesses, typically under ten people, establishing a reliable flow of customers.',
    headline: 'Build the foundation before you buy the megaphone.',
    situation:
      'You are the strategist, the marketer and often the person delivering the work. Marketing happens when there is time, and it is hard to know which of the many things you could do will matter.',
    challenges: [
      'Being found by the right customers locally and online',
      'Explaining clearly what makes you different',
      'Turning occasional posts into consistent communication',
      'Knowing where to spend a small budget',
    ],
    focus: [
      { title: 'Clarity first', body: 'A Business Intelligence Assessment establishes what you offer, who buys it and what is holding growth back.' },
      { title: 'Visibility that compounds', body: 'Fix the basics customers use to find and check you: search, maps, listings and reviews.' },
      { title: 'A rhythm you can sustain', body: 'A monthly content calendar and priorities sized to your capacity, not an agency’s.' },
    ],
    startWith: ['bi-assessment', 'visibility-audit'],
    plan: 'start',
  },
  {
    slug: 'growing-business',
    name: 'Growing established businesses',
    audience: 'Businesses with a proven offer, a team and a marketing budget that needs coordinating.',
    headline: 'Turn activity into coordinated growth.',
    situation:
      'There is demand and there is marketing activity, but strategy, content, campaigns and reporting are handled by different people or suppliers who do not share the same picture of the business.',
    challenges: [
      'Prioritising between competing growth initiatives',
      'Keeping brand and messaging consistent across a team',
      'Planning campaigns with clear objectives and budgets',
      'Reporting that leads to decisions',
    ],
    focus: [
      { title: 'One shared context', body: 'Business DNA gives every person and supplier the same, current understanding of the business.' },
      { title: 'A roadmap with measures', body: 'Growth priorities scored, sequenced and tied to the KPIs that will prove them.' },
      { title: 'Campaigns as a system', body: 'Blueprints, approvals and tracking set up before spend, reviewed after.' },
    ],
    startWith: ['business-dna', 'growth-roadmap'],
    plan: 'advance',
  },
  {
    slug: 'enterprise',
    name: 'Multi-team & enterprise',
    audience: 'Organisations with several teams, brands or locations, and governance requirements.',
    headline: 'An intelligence operation, governed.',
    situation:
      'Information lives in departments. Each team runs its own tools and reports, approvals are slow or inconsistent, and leadership lacks one view of what is working.',
    challenges: [
      'Consistent positioning across brands, regions or business units',
      'Clear approval and accountability for external communication',
      'Comparable reporting across teams and channels',
      'Responsible, auditable use of AI',
    ],
    focus: [
      { title: 'Governed intelligence', body: 'Shared Business DNA with permissions, approvals and audit trails designed in.' },
      { title: 'Integrated planning', body: 'Growth, brand, campaign and performance planning connected across teams.' },
      { title: 'Scoped engineering', body: 'Where integrations or systems are required, Noctra Hours scopes and delivers them under a separate agreement.' },
    ],
    startWith: ['business-dna', 'growth-roadmap'],
    plan: 'intelligence',
  },
];
