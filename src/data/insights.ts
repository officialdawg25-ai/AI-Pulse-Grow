/**
 * Educational articles. Original writing only: no fabricated case studies,
 * client results or statistics. Add new articles to this array.
 */
export type Article = {
  slug: string;
  title: string;
  dek: string;
  topic: string;
  discipline: string;
  published: string; // ISO date
  readMinutes: number;
  sections: { h?: string; p: string[]; list?: string[] }[];
};

export const articles: Article[] = [
  {
    slug: 'business-dna-single-source-of-truth',
    title: 'Business DNA: why growth starts with one shared understanding',
    dek: 'Most marketing problems are information problems in disguise. A structured record of what your business is, sells and aims for fixes more than it seems.',
    topic: 'Business Intelligence',
    discipline: 'business-intelligence',
    published: '2026-12-08',
    readMinutes: 6,
    sections: [
      { p: [
        'Ask five people in a business to describe what it sells, who it sells to and why customers choose it, and you will usually get five different answers. None of them is wrong, exactly. Each reflects what that person sees. But when those five descriptions turn into a website, a sales pitch, a social media calendar, an advertising brief and a pricing decision, the business ends up speaking with five voices.',
        'That inconsistency is expensive in ways that rarely show up on a report: customers who are not quite sure what you do, suppliers who need the business explained again, campaigns that contradict the website, and decisions made on assumptions nobody has checked.',
      ] },
      { h: 'What a Business DNA is', p: [
        'A Business DNA is a structured, maintained record of the facts that every growth decision depends on. It is not a brand book and it is not a business plan, although it draws on both. It answers practical questions: what exactly do we offer, at what price, to whom, delivered how, compared with which alternatives, towards which goals?',
        'The structure matters as much as the content. Each statement is recorded with where it came from and how confident we can be in it.',
      ], list: [
        'Verified: confirmed against a document or reliable public source.',
        'Owner-provided: stated by the business, recorded as such, not independently checked.',
        'Inferred: a reasonable conclusion that still needs confirming.',
        'Unknown: something that matters but has not been established yet.',
      ] },
      { h: 'Why labelling evidence changes decisions', p: [
        'Separating what is known from what is believed sounds academic until you see what it does to planning. When an assumption such as “our best customers are corporate clients” is labelled as owner-provided rather than verified, it invites a simple question: can we check that against sales records? Often the answer reshapes the plan.',
        'Equally useful is an explicit list of unknowns. A gap that is written down can be prioritised, closed or consciously accepted. A gap that is invisible gets filled with guesses.',
      ] },
      { h: 'How it connects to everything else', p: [
        'Once a Business DNA exists, every other piece of growth work starts from it. Strategy uses it to judge which opportunities fit. Creative work uses it to keep messaging accurate. Search work uses its description of services and locations. Campaigns use its customer segments. Performance reporting feeds what is learned back into it.',
        'That loop is the real value. The record improves every month, and so does the quality of decisions that depend on it.',
      ] },
      { h: 'Where to start', p: [
        'You do not need software to begin. Write down, in one document, your services and prices, your three most valuable customer types and why they buy, your main competitors, and your goals for the next twelve months. Next to each statement, note where it came from. Then list the five things you wish you knew. That page is the beginning of a Business DNA.',
      ] },
    ],
  },
  {
    slug: 'what-attribution-can-and-cannot-tell-you',
    title: 'What marketing attribution can and cannot tell you',
    dek: 'Attribution reports look precise. Understanding their limits is the difference between learning from your marketing and being misled by it.',
    topic: 'Performance Intelligence',
    discipline: 'performance-intelligence',
    published: '2026-12-08',
    readMinutes: 7,
    sections: [
      { p: [
        'Every advertising platform will tell you how many sales or enquiries it was responsible for. Add those numbers together across platforms and you will often find they claim more results than the business actually had. That is not necessarily dishonesty. It is the nature of attribution, and it is worth understanding before you move budget based on it.',
      ] },
      { h: 'What attribution is', p: [
        'Attribution is the practice of assigning credit for an outcome, such as a purchase or an enquiry, to the marketing activity that preceded it. Because customers often encounter a business several times before acting, someone has to decide how to share the credit. Different rules give different answers.',
      ], list: [
        'Last-click gives all credit to the final interaction before the result.',
        'First-click gives it to the interaction that introduced the customer.',
        'Platform-reported attribution usually counts any result within a window after someone saw or clicked an ad on that platform.',
        'Modelled or data-driven attribution distributes credit using statistical estimates.',
      ] },
      { h: 'What it can tell you', p: [
        'Used consistently, attribution is good at comparing similar things within one channel: which of two ads, audiences or landing pages produced more measurable responses. It can show trends over time and highlight activities that produce nothing measurable at all.',
      ] },
      { h: 'What it cannot tell you', p: [
        'Attribution struggles with anything it cannot see. Word of mouth, a recommendation in a WhatsApp group, a sign outside the shop and a phone call after a Google search are frequently invisible or misattributed. Privacy controls in browsers and phones increasingly limit tracking, so a growing share of journeys are estimated rather than observed.',
        'Most importantly, attribution measures correlation, not cause. An ad shown to people who were already going to buy will appear to perform well. Whether it changed anything is a different question, and answering it usually requires a deliberate test, such as pausing activity in one area while keeping it running in another.',
      ] },
      { h: 'A practical approach', p: [
        'Report attributed results, but label them as directional. Compare platform claims with what your own records show: enquiries received, sales made, revenue banked. Ask new customers how they heard about you and record the answer. Use small, deliberate experiments to test the activities that matter most to your budget.',
        'The goal is not perfect measurement, which does not exist. The goal is decisions that are honest about their evidence.',
      ] },
    ],
  },
  {
    slug: 'prioritising-growth-opportunities',
    title: 'How to prioritise growth opportunities when everything looks important',
    dek: 'A simple, transparent way to compare growth ideas so that the business focuses on the few that matter.',
    topic: 'Growth Intelligence',
    discipline: 'growth-intelligence',
    published: '2026-12-08',
    readMinutes: 6,
    sections: [
      { p: [
        'Growing businesses rarely suffer from a shortage of ideas. A new service line, a second location, a partnership, a loyalty programme, a new social channel, a price change: each sounds promising, and each competes for the same limited time, cash and attention. Without a consistent way to compare them, the decision tends to go to whichever idea was mentioned most recently or most enthusiastically.',
      ] },
      { h: 'Describe every opportunity the same way', p: [
        'Before scoring anything, write each idea down in the same format: what it is, who it is for, what would have to be true for it to work, what it would cost to try and how you would know whether it worked. This step alone removes many ideas, because some cannot be described clearly.',
      ] },
      { h: 'Score on four questions', p: [
        'For each opportunity, give a simple score from one to five on four questions. Keep the scoring transparent so others can challenge it.',
      ], list: [
        'Impact: if it works, how much does it move the objective that matters most this year?',
        'Confidence: how strong is the evidence that it will work, as opposed to the hope?',
        'Effort: how much time, money and disruption does a meaningful test require? Score low effort high.',
        'Fit: how well does it match what the business is already good at and known for?',
      ] },
      { h: 'Treat low confidence as a reason to test, not to skip', p: [
        'High-impact ideas with low confidence are often the most valuable to investigate, but not to commit to. Design a small, time-boxed experiment that would raise or lower your confidence: a pilot with a few customers, a landing page that measures interest, or a single campaign with a clear success threshold.',
      ] },
      { h: 'Choose few, and say no explicitly', p: [
        'Pick the top two or three opportunities and give each a metric, a baseline where one exists, an owner and a review date. Write down what you are deliberately not doing this quarter. A visible “not now” list prevents the rejected ideas from quietly absorbing time.',
        'Revisit the scores when new evidence arrives. Prioritisation is not a one-off decision; it is a habit of comparing options honestly.',
      ] },
    ],
  },
];
