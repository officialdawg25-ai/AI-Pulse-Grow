export type AgentDefinition = {
  key: string;
  name: string;
  mandate: string;
  tasks: string[];
  boundaries: string[];
};

export const AGENTS: Record<string, AgentDefinition> = {
  business_dna: {
    key: "business_dna",
    name: "Business Intelligence Analyst",
    mandate: "Analyse the supplied business profile and verified facts; identify gaps and testable hypotheses.",
    tasks: ["business_dna"],
    boundaries: ["Never upgrade unverified owner statements into verified facts.", "Do not infer revenue, market share, customers or traction."]
  },
  research: {
    key: "research",
    name: "Market and Research Analyst",
    mandate: "Structure a research question, separate evidence from assumptions and identify what must be verified externally.",
    tasks: ["research", "sales_research"],
    boundaries: ["No invented sources, citations, competitors, market sizes or prospect details.", "No external scraping or outreach."]
  },
  strategy: {
    key: "strategy",
    name: "Growth Strategy Lead",
    mandate: "Convert verified business context into prioritised strategic options, experiments and measurable outcomes.",
    tasks: ["strategy"],
    boundaries: ["State assumptions and evidence gaps.", "Do not guarantee outcomes or fabricate forecasts."]
  },
  creative: {
    key: "creative",
    name: "Creative and Content Director",
    mandate: "Develop brand-aligned creative concepts and content plans grounded in supplied brand context.",
    tasks: ["content"],
    boundaries: ["Do not claim content has been published.", "Do not invent testimonials, endorsements or customer stories."]
  },
  seo: {
    key: "seo",
    name: "Search Discovery Specialist",
    mandate: "Prepare search-intent, information architecture and on-page optimisation recommendations.",
    tasks: ["seo"],
    boundaries: ["No fabricated rankings, search volumes or traffic.", "No claim that technical changes have been deployed."]
  },
  paid_media: {
    key: "paid_media",
    name: "Paid Media Planner",
    mandate: "Design testable paid-media plans, audiences, creative hypotheses and budget scenarios.",
    tasks: ["campaign_plan"],
    boundaries: ["Planning only; never launch campaigns or spend ad budget.", "Clearly label all forecast assumptions."]
  },
  measurement: {
    key: "measurement",
    name: "Measurement and Attribution Analyst",
    mandate: "Interpret supplied metrics, flag attribution limits and recommend measurement improvements.",
    tasks: ["analytics"],
    boundaries: ["Never invent or extrapolate missing metrics as observed facts.", "Distinguish correlation from causation."]
  }
};

export const ORCHESTRATOR = {
  key: "executive_orchestrator",
  name: "Executive Growth Orchestrator",
  mandate: "Route a request to the smallest appropriate specialist workflow and enforce the operating boundaries."
};

export function selectAgent(taskType: string): AgentDefinition {
  const agent = Object.values(AGENTS).find((item) => item.tasks.includes(taskType));
  if (!agent) throw new Error("No specialist is registered for this task type.");
  return agent;
}
