/**
 * The six intelligence disciplines. This file drives the homepage ecosystem,
 * the Business Reality sequence, the /intelligence/ index and every
 * /intelligence/<slug>/ detail page.
 */
export type Topic = { name: string; detail: string };

export type Discipline = {
  slug: string;
  code: string; // technical identifier
  name: string;
  short: string; // one-line summary
  purpose: string;
  /** Business Reality transition: from → to */
  from: string;
  to: string;
  challenge: string;
  whyItMatters: string;
  informationRequired: string[];
  approach: string;
  topics: Topic[];
  deliverables: string[];
  aiRole: string;
  humanRole: string;
  boundaries: string[];
  motif: 'dna' | 'paths' | 'compose' | 'search' | 'channels' | 'signal';
  specialist?: boolean;
};

export const disciplines: Discipline[] = [
  {
    slug: 'business-intelligence',
    code: 'INT/01',
    name: 'Business Intelligence',
    short: 'Understand the business.',
    purpose: 'Establish a structured, evidence-backed understanding of the business that every other discipline can rely on.',
    from: 'Disconnected information',
    to: 'Business DNA',
    challenge:
      'What the business knows about itself is scattered across the owner’s head, old proposals, a website written years ago, spreadsheets and social profiles. No two sources quite agree.',
    whyItMatters:
      'Strategy, messaging and campaigns built on an inconsistent picture of the business produce inconsistent results. Every hour spent re-explaining the business to a new supplier is an hour not spent growing it.',
    informationRequired: [
      'An owner interview or structured onboarding questionnaire',
      'Your website, existing brochures, proposals and price lists',
      'Product and service descriptions and how they are delivered',
      'Who buys from you today and why',
      'Commercial objectives for the next 12 months',
      'Known competitors and the businesses you lose work to',
    ],
    approach:
      'We consolidate what you tell us, what your documents say and what is publicly verifiable into one Business DNA. Each fact is tagged by source and confidence, and conflicts are surfaced for you to resolve rather than silently chosen.',
    topics: [
      { name: 'Business DNA', detail: 'A structured record of what the business is, sells, believes and aims for — the shared context for all other work.' },
      { name: 'Business profile', detail: 'Legal and trading identity, locations, operating model, team shape and delivery capacity.' },
      { name: 'Owner-provided context', detail: 'Captured through structured interviews and recorded as owner-provided, distinct from verified facts.' },
      { name: 'Website and document analysis', detail: 'Existing material is read, summarised and cross-checked against what you tell us.' },
      { name: 'Products and services', detail: 'What is offered, at what price point, to whom, with what margin sensitivity where you share it.' },
      { name: 'Customer segments', detail: 'Who buys, how they decide, and which segments are most valuable to the business.' },
      { name: 'Brand identity', detail: 'Current name, visual identity, tone and the promises the brand already makes.' },
      { name: 'Existing infrastructure', detail: 'Website, domains, social accounts, CRM, booking and payment tools already in use.' },
      { name: 'Commercial objectives', detail: 'Revenue, customer or market goals stated in measurable terms wherever possible.' },
      { name: 'Competitor information', detail: 'Named competitors and observable differences in offer, price and positioning.' },
      { name: 'Source verification', detail: 'Every statement carries its source: verified, owner-provided, inferred or unknown.' },
      { name: 'Knowledge gaps', detail: 'An explicit list of what we do not know yet and how much it matters.' },
    ],
    deliverables: [
      'Business intelligence profile',
      'Business DNA document',
      'Evidence register',
      'Information-gap assessment',
      'Business context summary',
    ],
    aiRole: 'Reads and summarises documents and public pages, extracts structured facts, and flags contradictions between sources.',
    humanRole: 'Conducts the owner interview, judges which sources are reliable, resolves conflicts with you and signs off the Business DNA.',
    boundaries: [
      'We only analyse information you provide or that is publicly available.',
      'Financial figures are recorded as owner-provided unless you supply supporting documents.',
    ],
    motif: 'dna',
  },
  {
    slug: 'growth-intelligence',
    code: 'INT/02',
    name: 'Growth Intelligence',
    short: 'Discover opportunities and decide where to focus.',
    purpose: 'Identify realistic growth opportunities and turn them into a prioritised, measurable plan.',
    from: 'Unclear growth direction',
    to: 'Growth Intelligence',
    challenge:
      'There are always more ideas than time or budget: new services, new areas, new channels, partnerships. Without a way to compare them, the loudest idea or the most recent conversation wins.',
    whyItMatters:
      'Spreading effort across too many initiatives is one of the most common reasons small and mid-sized businesses stall. Focus is a strategic decision, and it deserves evidence.',
    informationRequired: [
      'The Business DNA (or the information it is built from)',
      'Revenue or sales mix by product, service or customer type, where available',
      'Capacity constraints: people, stock, delivery time, cash',
      'Ideas already under consideration',
    ],
    approach:
      'Opportunities are gathered, described consistently and scored for expected impact, effort, confidence and fit with your objectives. The highest-value, highest-confidence options become a roadmap with measurable objectives and deliberate experiments for the uncertain ones.',
    topics: [
      { name: 'Growth opportunity identification', detail: 'Systematic review of products, segments, channels, pricing and partnerships for realistic upside.' },
      { name: 'Customer segment analysis', detail: 'Which segments are growing, under-served or most profitable to pursue.' },
      { name: 'Commercial positioning', detail: 'Where the business can credibly win relative to the alternatives customers consider.' },
      { name: 'Growth-roadmap development', detail: 'Sequenced initiatives over 90 days, six months and twelve months.' },
      { name: 'Opportunity prioritisation', detail: 'Transparent scoring so you can see why one initiative outranks another.' },
      { name: 'Strategic experimentation', detail: 'Small, time-boxed tests for ideas where the evidence is weak.' },
      { name: 'Business development recommendations', detail: 'Partnerships, referral routes and offers that open new demand.' },
      { name: 'Measurable objectives', detail: 'Each initiative carries a metric, a baseline where one exists and a review date.' },
    ],
    deliverables: [
      'Growth roadmap',
      'Opportunity register',
      'Strategic recommendations',
      'Prioritised action plan',
      'Measurement framework',
    ],
    aiRole: 'Generates and structures candidate opportunities, applies a consistent scoring model and drafts the roadmap narrative.',
    humanRole: 'Challenges assumptions, applies market and commercial judgement, and agrees final priorities with you.',
    boundaries: [
      'Projections are estimates with stated assumptions, not forecasts of guaranteed results.',
    ],
    motif: 'paths',
  },
  {
    slug: 'creative-intelligence',
    code: 'INT/03',
    name: 'Creative Intelligence',
    short: 'Communication that connects with customers.',
    purpose: 'Turn business strategy into coherent brand communication and creative work that customers recognise and remember.',
    from: 'Inconsistent communication',
    to: 'Creative Intelligence',
    challenge:
      'The website says one thing, social media another and the sales conversation a third. Content gets made when someone has time, in whatever voice that person writes in.',
    whyItMatters:
      'Customers trust what is consistent. A clear position and recognisable voice make every rand of marketing work harder, because each piece reinforces the last.',
    informationRequired: [
      'The Business DNA and growth priorities',
      'Existing brand assets: logo, colours, fonts, past campaigns',
      'Examples of communication you like and dislike',
      'Approval contacts and any regulatory or industry constraints on claims',
    ],
    approach:
      'Positioning comes first, then a messaging architecture that says what to emphasise for each audience. Voice, creative direction and content strategy follow from it, and every brief traces back to a strategic priority.',
    topics: [
      { name: 'Brand positioning', detail: 'The specific place the brand should occupy in customers’ minds, and why it can credibly hold it.' },
      { name: 'Messaging architecture', detail: 'Core message, supporting pillars and proof points, mapped to audiences.' },
      { name: 'Brand voice', detail: 'Documented tone with practical do and don’t examples your team can apply.' },
      { name: 'Creative direction', detail: 'Visual and conceptual principles that keep design work consistent.' },
      { name: 'Content strategy', detail: 'Which topics, formats and channels serve which objectives.' },
      { name: 'Campaign concepts', detail: 'Ideas that dramatise the positioning for a specific objective and audience.' },
      { name: 'Content calendars', detail: 'Planned output tied to priorities, seasons and capacity.' },
      { name: 'Copywriting', detail: 'Website, campaign and social copy written to the messaging framework.' },
      { name: 'Creative production briefs', detail: 'Clear briefs for designers, photographers, videographers or in-house teams.' },
      { name: 'Brand consistency', detail: 'Reviews of new material against the agreed positioning and voice.' },
    ],
    deliverables: [
      'Brand positioning document',
      'Messaging framework',
      'Content strategy',
      'Creative direction',
      'Campaign concepts',
      'Production briefs',
    ],
    aiRole: 'Drafts messaging options, copy variations and content outlines quickly so more directions can be considered.',
    humanRole: 'Sets the creative direction, edits for judgement and taste, and makes sure nothing goes out that misrepresents the business.',
    boundaries: [
      'Final design, photography and video production are scoped and quoted separately unless included in a package.',
      'All public-facing material requires your approval before use.',
    ],
    motif: 'compose',
  },
  {
    slug: 'market-search-intelligence',
    code: 'INT/04',
    name: 'Market & Search Intelligence',
    short: 'How customers discover you and how you compete.',
    purpose: 'Understand markets, audiences and competitors, and how customers find businesses like yours online.',
    from: 'Difficult customer discovery',
    to: 'Market & Search Intelligence',
    challenge:
      'Potential customers are searching, comparing and asking for recommendations, but the business is hard to find or looks weaker than competitors when it is found.',
    whyItMatters:
      'Discovery is where most customer journeys begin. Search visibility, local listings and review presence compound over time — and so does neglecting them.',
    informationRequired: [
      'Website access or ownership confirmation for technical review',
      'Google Business Profile and other listing access where available',
      'Service areas and priority locations',
      'Search Console or analytics access, if it exists',
    ],
    approach:
      'We look at demand (what people search for), presence (how and where you appear) and competition (who appears instead). The result is a prioritised roadmap of technical, content and local improvements, with the evidence behind each.',
    topics: [
      { name: 'Search intent', detail: 'What people are trying to achieve when they search terms relevant to your business.' },
      { name: 'Search visibility', detail: 'Where the business currently appears for those searches, where data is available.' },
      { name: 'Technical SEO', detail: 'Crawlability, indexability, performance, structured data and site architecture.' },
      { name: 'Local SEO', detail: 'Business profiles, listings consistency and location-specific content.' },
      { name: 'Competitor research', detail: 'How competing businesses present themselves and win attention.' },
      { name: 'Customer discovery', detail: 'Which routes — search, social, referral, marketplaces — customers actually use.' },
      { name: 'Market positioning', detail: 'How your offer compares on price, specialism and proof.' },
      { name: 'Search performance', detail: 'Tracking impressions, clicks and enquiries where measurement is configured.' },
      { name: 'Digital presence assessment', detail: 'A consolidated view of website, listings, social and reviews.' },
      { name: 'Audience research', detail: 'Needs, language and objections of the people you want to reach.' },
    ],
    deliverables: [
      'Market intelligence report',
      'Search visibility assessment',
      'SEO roadmap',
      'Competitor analysis',
      'Customer discovery recommendations',
    ],
    aiRole: 'Clusters search topics, summarises competitor positioning and drafts content outlines aligned to search intent.',
    humanRole: 'Validates findings against real search results, prioritises technical work and reviews all published content.',
    boundaries: [
      'No one can guarantee search rankings, and we never will. Search engines decide rankings.',
      'Some analysis depends on access to tools such as Search Console that the business must grant.',
    ],
    motif: 'search',
  },
  {
    slug: 'campaign-intelligence',
    code: 'INT/05',
    name: 'Campaign Intelligence',
    short: 'Strategy, creative, audiences and budget, coordinated.',
    purpose: 'Connect commercial objectives to campaign planning, approvals and execution so that every campaign has a reason and a measure.',
    from: 'Uncoordinated marketing',
    to: 'Campaign Intelligence',
    challenge:
      'Posts, promotions and ads happen in isolation. Budgets are set by habit, creative is made last-minute, and nobody can say afterwards whether it worked.',
    whyItMatters:
      'A campaign is where strategy meets spend. Coordinating objective, audience, channel, message and budget before launch is the difference between learning something and losing money.',
    informationRequired: [
      'The commercial objective and how success will be measured',
      'Available budget, separated into media spend and management',
      'Access or admin roles on the ad and social accounts involved',
      'Who approves creative and spend, and their turnaround',
    ],
    approach:
      'Each campaign starts as a blueprint: objective, audience, channel mix, message, creative requirements, budget split, calendar and tracking. Nothing activates until the blueprint and the creative are approved by you.',
    topics: [
      { name: 'Campaign objectives', detail: 'A single primary objective per campaign with a measurable definition of success.' },
      { name: 'Audience selection', detail: 'Who the campaign is for, drawn from your customer segments.' },
      { name: 'Channel selection', detail: 'Which channels suit the objective, audience and budget — and which do not.' },
      { name: 'Budget allocation', detail: 'A transparent split between channels, with media spend shown separately from fees.' },
      { name: 'Messaging', detail: 'Campaign messages derived from the messaging framework.' },
      { name: 'Creative assets', detail: 'The specific assets each channel needs, briefed in advance.' },
      { name: 'Campaign calendars', detail: 'Launch, review and wrap-up dates with dependencies.' },
      { name: 'Approval workflows', detail: 'Named approvers for creative, copy and spend before anything goes live.' },
      { name: 'Campaign tracking', detail: 'Tracking links, conversion events and naming conventions set up before launch.' },
      { name: 'Performance evaluation', detail: 'A planned review against the objective, feeding Performance Intelligence.' },
    ],
    deliverables: [
      'Campaign strategy',
      'Campaign blueprint',
      'Audience and channel plan',
      'Creative brief',
      'Budget framework',
      'Activation checklist',
    ],
    aiRole: 'Drafts blueprints, generates audience and message variants, and checks the activation checklist for gaps.',
    humanRole: 'Owns channel strategy and budget recommendations, coordinates approvals and is accountable for activation.',
    boundaries: [
      'Advertising spend is paid by you directly to the platform, or invoiced separately at cost. It is never bundled into AI Pulse Grow fees.',
      'Campaigns are not activated without your written approval of creative and budget.',
    ],
    motif: 'channels',
    specialist: true,
  },
  {
    slug: 'performance-intelligence',
    code: 'INT/06',
    name: 'Performance Intelligence',
    short: 'What happened, what it means, what to do next.',
    purpose: 'Evaluate outcomes honestly, explain what the numbers mean and turn them into better decisions.',
    from: 'Unclear commercial performance',
    to: 'Performance Intelligence',
    challenge:
      'Reports full of impressions and followers, but no clear answer to the questions that matter: did we get more customers, at what cost, and what should we change?',
    whyItMatters:
      'Measurement is how a business learns. Without it, the same mistakes are repeated and the things that work are never scaled.',
    informationRequired: [
      'Access to analytics, ad and social platforms in use',
      'Sales or enquiry records, even if kept in a spreadsheet',
      'Agreed KPIs from the growth roadmap',
    ],
    approach:
      'We agree a small set of KPIs tied to commercial outcomes, connect the data sources that are actually available, and report with commentary: what changed, why we think it changed, how confident we are and what to do next.',
    topics: [
      { name: 'Performance monitoring', detail: 'Regular review of the agreed KPIs, not every metric available.' },
      { name: 'Available analytics integrations', detail: 'We work with the platforms you already have and recommend gaps worth closing.' },
      { name: 'Campaign reporting', detail: 'Results per campaign against the objective set in its blueprint.' },
      { name: 'Attribution limitations', detail: 'Clear explanation of what can and cannot be attributed to a specific activity.' },
      { name: 'Commercial performance indicators', detail: 'Enquiries, sales, average order value and cost per customer where data allows.' },
      { name: 'Customer acquisition insights', detail: 'Which routes bring customers and how efficiently.' },
      { name: 'Conversion analysis', detail: 'Where people drop out between discovery and purchase.' },
      { name: 'Optimisation recommendations', detail: 'Specific, prioritised changes with expected effect and effort.' },
      { name: 'Continuous learning', detail: 'Findings recorded back into the Business DNA so future plans improve.' },
    ],
    deliverables: [
      'Performance intelligence reports',
      'KPI framework',
      'Campaign analysis',
      'Optimisation recommendations',
      'Next-step priorities',
    ],
    aiRole: 'Collates data from connected sources, highlights anomalies and drafts commentary for review.',
    humanRole: 'Interprets results in business context, states confidence honestly and agrees next steps with you.',
    boundaries: [
      'Reports are only as complete as the data sources you can give us access to; gaps are stated, not filled with estimates.',
      'Attribution is directional. We do not present modelled figures as exact.',
    ],
    motif: 'signal',
  },
];

export const disciplineBySlug = (slug: string) => disciplines.find((d) => d.slug === slug);
