/**
 * The four-stage customer journey.
 * Turnaround values are configurable service-level TARGETS in working days,
 * not guarantees. They assume the customer provides inputs on time.
 */
export type Stage = {
  n: string;
  id: string;
  name: string;
  verb: string;
  summary: string;
  whatHappens: string[];
  youProvide: string[];
  weDo: string;
  aiContributes: string;
  specialistsContribute: string;
  targetWorkingDays: [number, number];
  approval: string;
  deliverable: string;
  next: string;
};

export const stages: Stage[] = [
  {
    n: '01',
    id: 'discovery',
    name: 'Discovery & Intelligence Assessment',
    verb: 'Understand',
    summary: 'We build an accurate picture of the business, its customers, its infrastructure and its goals.',
    whatHappens: ['Business assessment form and owner interview', 'Review of website, documents and public presence', 'Mapping of products, services and customers', 'Identification of challenges and information gaps'],
    youProvide: ['Completed business assessment', 'Up to 60 minutes for an interview', 'Access to existing documents and, where relevant, website or listing access'],
    weDo: 'Run the interview, consolidate sources and produce the assessment with evidence and gaps clearly marked.',
    aiContributes: 'Summarises documents and public pages and extracts structured facts for review.',
    specialistsContribute: 'Lead the interview, judge source reliability and write the conclusions.',
    targetWorkingDays: [3, 5],
    approval: 'You confirm the assessment is accurate before strategy work begins.',
    deliverable: 'Business Intelligence Assessment',
    next: 'We recommend whether to proceed to strategy, and which engagement fits.',
  },
  {
    n: '02',
    id: 'strategy',
    name: 'Strategy & Opportunity Mapping',
    verb: 'Decide',
    summary: 'We identify where growth is most likely and agree what to prioritise, with measurable objectives.',
    whatHappens: ['Opportunity identification and scoring', 'Positioning and market review', 'Strategy workshop with you', 'Roadmap and measurement framework'],
    youProvide: ['Feedback on the assessment', 'Up to two hours for a strategy workshop', 'Any sales or performance data you can share'],
    weDo: 'Score opportunities transparently, facilitate the workshop and write the roadmap.',
    aiContributes: 'Generates candidate opportunities and applies the scoring model consistently.',
    specialistsContribute: 'Challenge assumptions, apply market judgement and agree priorities with you.',
    targetWorkingDays: [10, 15],
    approval: 'You approve the roadmap and its priorities.',
    deliverable: 'Business Growth Roadmap',
    next: 'Approved priorities move into creative development and activation.',
  },
  {
    n: '03',
    id: 'activation',
    name: 'Creative Development & Activation',
    verb: 'Act',
    summary: 'We develop brand direction, content and campaigns, and coordinate approved implementation.',
    whatHappens: ['Brand direction and messaging', 'Campaign blueprints and content plans', 'Creative briefs and copy', 'Coordinated implementation of approved work'],
    youProvide: ['Timely approvals from named approvers', 'Account access for channels we manage', 'Advertising budget, paid directly to platforms'],
    weDo: 'Develop the work, run approvals and coordinate activation with you or your suppliers.',
    aiContributes: 'Drafts copy and content variations and checks activation checklists for gaps.',
    specialistsContribute: 'Set creative direction, edit for quality and accuracy and own activation.',
    targetWorkingDays: [5, 20],
    approval: 'Nothing is published, launched or paid for without your explicit approval.',
    deliverable: 'Approved Growth Implementation',
    next: 'Activity is tracked against the objectives set in the roadmap.',
  },
  {
    n: '04',
    id: 'measurement',
    name: 'Measurement & Optimisation',
    verb: 'Learn',
    summary: 'We evaluate results honestly, explain them and decide what to improve next.',
    whatHappens: ['Review of available performance data', 'Campaign and channel results', 'Customer behaviour and conversion review', 'Recommendations and next priorities'],
    youProvide: ['Analytics and platform access', 'Sales or enquiry figures for the period'],
    weDo: 'Collate the data, interpret it in context and present clear recommendations.',
    aiContributes: 'Collates data, flags anomalies and drafts commentary.',
    specialistsContribute: 'Interpret results, state confidence and attribution limits honestly, and agree next steps.',
    targetWorkingDays: [3, 5],
    approval: 'You agree which recommendations to act on.',
    deliverable: 'Performance Intelligence Report',
    next: 'Learnings update the Business DNA, and the cycle continues with sharper priorities.',
  },
];
