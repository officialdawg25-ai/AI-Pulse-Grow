/**
 * Pulse Intelligence platform modules and delivery status.
 *
 * status:
 *  - 'in-development'  : first release, being built now, not available
 *  - 'planned'         : second or third release, designed but not started
 * No module is 'live'. Do not change a status to 'live' until the module is
 * deployed and usable by customers.
 */
export type ModuleStatus = 'live' | 'in-development' | 'planned';

export type PlatformModule = {
  id: string;
  name: string;
  release: 1 | 2 | 3;
  status: ModuleStatus;
  summary: string;
  capabilities: string[];
  discipline: string;
};

export const platformModules: PlatformModule[] = [
  {
    id: 'business-dna',
    name: 'Business DNA',
    release: 1,
    status: 'in-development',
    summary: 'Establish your business profile through structured onboarding, documents and verified information.',
    capabilities: ['Guided onboarding', 'Document ingestion', 'Source and confidence tagging', 'Knowledge-gap tracking'],
    discipline: 'business-intelligence',
  },
  {
    id: 'ai-business-manager',
    name: 'AI Business Manager',
    release: 1,
    status: 'in-development',
    summary: 'Ask questions about your business, answered from your Business DNA and authorised documents.',
    capabilities: ['Answers cite their sources', 'Separates verified, owner-provided, AI-generated and unknown', 'Respects document permissions'],
    discipline: 'business-intelligence',
  },
  {
    id: 'growth-planner',
    name: 'Growth Planner',
    release: 1,
    status: 'in-development',
    summary: 'Create, review and manage strategic priorities, goals, roadmaps and experiments.',
    capabilities: ['Opportunity scoring', 'Roadmaps and milestones', 'Experiment tracking'],
    discipline: 'growth-intelligence',
  },
  {
    id: 'brand-studio',
    name: 'Brand Studio',
    release: 1,
    status: 'in-development',
    summary: 'Develop brand positioning, voice, messaging and creative briefs.',
    capabilities: ['Positioning canvas', 'Voice guide', 'Brief builder'],
    discipline: 'creative-intelligence',
  },
  {
    id: 'content-intelligence',
    name: 'Content Intelligence',
    release: 2,
    status: 'planned',
    summary: 'Organise content calendars, briefs, campaigns and approval workflows.',
    capabilities: ['Content calendar', 'Brief-to-approval workflow'],
    discipline: 'creative-intelligence',
  },
  {
    id: 'opportunity-radar',
    name: 'Opportunity Radar',
    release: 2,
    status: 'planned',
    summary: 'Review potential opportunities with evidence, source references and confidence indicators.',
    capabilities: ['Evidence-linked opportunities', 'Confidence indicators'],
    discipline: 'market-search-intelligence',
  },
  {
    id: 'campaign-workspace',
    name: 'Campaign Workspace',
    release: 2,
    status: 'planned',
    summary: 'Plan campaigns, assign tasks, coordinate approvals and manage campaign assets.',
    capabilities: ['Campaign blueprints', 'Tasks and approvals', 'Asset library'],
    discipline: 'campaign-intelligence',
  },
  {
    id: 'performance-centre',
    name: 'Performance Centre',
    release: 2,
    status: 'planned',
    summary: 'Connect supported analytics sources and review available results.',
    capabilities: ['Supported analytics connections', 'KPI tracking', 'Report generation'],
    discipline: 'performance-intelligence',
  },
];

export const governance = [
  'Authentication',
  'Organisation permissions',
  'Role-based access',
  'Business data isolation',
  'Evidence tracking',
  'Human approvals',
  'Audit logs',
  'Usage monitoring',
  'Secure document management',
  'Reporting',
];

export const releases = [
  {
    n: 1,
    name: 'First release',
    status: 'In development',
    items: ['Authentication', 'Organisation workspace', 'Business DNA onboarding', 'Document ingestion', 'AI Business Manager', 'Growth Planner', 'Brand Studio', 'Human approvals', 'Audit trail'],
  },
  {
    n: 2,
    name: 'Second release',
    status: 'Planned',
    items: ['Content Intelligence', 'Opportunity Radar', 'Campaign Workspace', 'Performance Centre', 'Supported external integrations'],
  },
  {
    n: 3,
    name: 'Third release',
    status: 'Planned',
    items: ['Advanced automation', 'Multi-business management', 'Enterprise permissions', 'Integration marketplace', 'Partner ecosystem', 'White-label and licensing'],
  },
];

export const knowledgeClasses = [
  { id: 'verified', label: 'Verified', detail: 'Confirmed against a document or reliable public source, which is cited.' },
  { id: 'owner', label: 'Owner-provided', detail: 'Stated by you or your team, recorded as such and not independently verified.' },
  { id: 'ai', label: 'AI-generated', detail: 'A recommendation or inference produced by the system, always labelled and open to review.' },
  { id: 'unknown', label: 'Unknown', detail: 'Information the system does not have. It says so instead of guessing.' },
];
