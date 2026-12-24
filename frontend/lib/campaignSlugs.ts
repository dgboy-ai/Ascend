// Roadmap card ids (frontend/lib/roadmap.ts) differ from backend campaign
// slugs for most campaigns. Single shared map so every editor (onboarding
// Season review, future-seasons planner) speaks backend slugs to the API.
export const ROADMAP_CAMPAIGN_SLUGS: Record<string, string> = {
  foundation: "foundation",
  dsa: "dsa",
  ai: "ai-engineering",
  amazon: "amazon-level-engineering",
  aws: "aws-cloud",
  corecs: "core-cs-aptitude",
  communication: "communication-leadership",
  "ai-assisted": "ai-assisted-development",
  projects: "project-inventory",
  sidequests: "side-quests",
  career: "career-ship",
};

export function slugForRoadmapId(id: string): string {
  return ROADMAP_CAMPAIGN_SLUGS[id] ?? id;
}
