/*
 * AI topic queue (owner planning lock 2027-01-02): CampusX order L0-L15
 * (L3/L12/L13 removed), sessions weighted by 2027 interview/project value.
 * Each topic carries 3 subchecks by type:
 *  theory   -> Learn, Explain, Revise
 *  build    -> Learn, Build, Revise
 *  scenario -> Answer, Write, Revise (interview prep, like L4 RAG)
 * Backlog-first: the current topic is always the first not-fully-checked one.
 * Done-state lives in the backend (ai_topic_checks); this file is the static queue.
 */

export type AiCheckType = "theory" | "build" | "scenario";

export interface AiTopic {
  key: string;
  level: string;
  title: string;
  type: AiCheckType;
}

export function checksFor(type: AiCheckType): string[] {
  if (type === "build") return ["Learn", "Build", "Revise"];
  if (type === "scenario") return ["Answer", "Write", "Revise"];
  return ["Learn", "Explain", "Revise"];
}

export function checkDoneKey(topicKey: string, checkLabel: string): string {
  return `${topicKey}:${checkLabel.toLowerCase()}`;
}

const t = (key: string, level: string, title: string, type: AiCheckType): AiTopic => ({
  key,
  level,
  title,
  type,
});

export const AI_TOPICS: AiTopic[] = [
  // L0 SE Fundamentals — 6 packed sessions
  t("L0-S1", "L0 SE", "Python OOP I: classes, objects, methods", "build"),
  t("L0-S2", "L0 SE", "Python OOP II: inheritance, typing, exceptions", "build"),
  t("L0-S3", "L0 SE", "Git + GitHub + venv/pip/project structure", "build"),
  t("L0-S4", "L0 SE", "HTTP / REST / JSON requests in practice", "theory"),
  t("L0-S5", "L0 SE", "SQL basics: CRUD + joins", "build"),
  t("L0-S6", "L0 SE", "Debugging lab: tracebacks, logs, breakpoints", "build"),
  // L1 LLM 101 — 3 packed sessions
  t("L1-S1", "L1 LLM 101", "Next-token prediction + tokens/tokenization", "theory"),
  t("L1-S2", "L1 LLM 101", "Context window + embeddings idea + sampling", "theory"),
  t("L1-S3", "L1 LLM 101", "Hallucination, model choice, chat roles, attention, prompting-vs-RAG-vs-fine-tuning", "theory"),
  // L2 LLM APIs — 6 packed sessions
  t("L2-S1", "L2 APIs", "First LLM API call + provider swap via env keys", "build"),
  t("L2-S2", "L2 APIs", "Streaming responses + token/cost counting", "build"),
  t("L2-S3", "L2 APIs", "Structured outputs: JSON schema, validate-or-retry", "build"),
  t("L2-S4", "L2 APIs", "Failure handling: timeouts, rate limits, backoff", "build"),
  t("L2-S5", "L2 APIs", "Tool calling + multi-step chain intro", "build"),
  t("L2-S6", "L2 APIs", "Async parallel calls + observability logging", "build"),
  // L4 RAG — 6 scenario sessions, no build (HeroRAG already built)
  t("L4-S1", "L4 RAG", "Scenario: pipeline walkthrough + chunking choices", "scenario"),
  t("L4-S2", "L4 RAG", "Scenario: dense vs sparse vs hybrid, reranking, isolation", "scenario"),
  t("L4-S3", "L4 RAG", "Scenario: wrong answers — retrieval or generation fault? Hallucination + abstain", "scenario"),
  t("L4-S4", "L4 RAG", "Scenario: 1M documents, fresh updates, 10x traffic, cut cost", "scenario"),
  t("L4-S5", "L4 RAG", "Scenario: RAG vs fine-tuning vs prompts; embeddings follow-ups", "scenario"),
  t("L4-S6", "L4 RAG", "Scenario: full RAG mock loop + weak-spot list", "scenario"),
  // L5 Agents — 5 sessions
  t("L5-S1", "L5 Agents", "Agent vs workflow + loop anatomy", "theory"),
  t("L5-S2", "L5 Agents", "Tool calling build: tiny search tool in HeroRAG", "build"),
  t("L5-S3", "L5 Agents", "MCP server for HeroRAG search + tool safety basics", "build"),
  t("L5-S4", "L5 Agents", "Memory/state skim + multi-agent when/failures + guardrails", "theory"),
  t("L5-S5", "L5 Agents", "Scenario: design an agent (meetings) under follow-ups", "scenario"),
  // L6 Context Engineering — 3 sessions
  t("L6-S1", "L6 Context", "Context anatomy + token budgeting", "theory"),
  t("L6-S2", "L6 Context", "Compaction + just-in-time retrieval", "theory"),
  t("L6-S3", "L6 Context", "External memory + ordering effects + output clipping", "theory"),
  // L7 Evals — 6 sessions (HeroRAG current phase)
  t("L7-S1", "L7 Evals", "Golden dataset: 20-50 real questions + expected passages", "build"),
  t("L7-S2", "L7 Evals", "Retrieval metrics: recall@k, precision@k, MRR scoring", "build"),
  t("L7-S3", "L7 Evals", "Generation metrics: faithfulness, relevance, correctness", "build"),
  t("L7-S4", "L7 Evals", "Failure bucketing + fix the worst category", "build"),
  t("L7-S5", "L7 Evals", "Regression-run habit + LLM-as-judge basics", "build"),
  t("L7-S6", "L7 Evals", "Metric pitfalls + online signals + agent eval concepts", "theory"),
  // L8 AI Security — 3 sessions
  t("L8-S1", "L8 Security", "Prompt injection (direct + indirect) + data leakage habits", "theory"),
  t("L8-S2", "L8 Security", "Tool safety + RAG access isolation as design answers", "theory"),
  t("L8-S3", "L8 Security", "Mini red-team drill on HeroRAG + guardrail skim", "build"),
  // L9 AI System Design — 6 sessions
  t("L9-S1", "L9 SysDesign", "Requirements/capacity + draw HeroRAG reference architecture", "scenario"),
  t("L9-S2", "L9 SysDesign", "Data layer choices + ingestion at scale", "scenario"),
  t("L9-S3", "L9 SysDesign", "Serving economics: caching, model tiering, batching", "scenario"),
  t("L9-S4", "L9 SysDesign", "Reliability failures + tenant isolation drills", "scenario"),
  t("L9-S5", "L9 SysDesign", "HeroRAG design doc (2 pages) + observability/cost attribution", "build"),
  t("L9-S6", "L9 SysDesign", "Trade-off defense mock: DB down? 10x traffic? Halve the bill?", "scenario"),
  // L10 LLMOps — 3 sessions
  t("L10-S1", "L10 LLMOps", "Dockerize the HeroRAG API", "build"),
  t("L10-S2", "L10 LLMOps", "Versioning (prompt/model/dataset) + monitoring/cost alerts", "build"),
  t("L10-S3", "L10 LLMOps", "One live cloud deploy + CI-on-push + scaling headlines", "build"),
  // L11 Managed Platforms — 3 sessions
  t("L11-S1", "L11 Platforms", "Landscape (Bedrock/Vertex/Azure/hosts) + buy-vs-build RAG", "theory"),
  t("L11-S2", "L11 Platforms", "Routers/gateways + pricing models and surprise costs", "theory"),
  t("L11-S3", "L11 Platforms", "Managed vector DBs + lock-in/exit + self-host awareness", "theory"),
  // L14 Projects — 5 sessions
  t("L14-S1", "L14 Projects", "Project slate decision + HeroRAG public polish (README + eval numbers)", "build"),
  t("L14-S2", "L14 Projects", "Bastion Shield injection-demo recording", "build"),
  t("L14-S3", "L14 Projects", "Third project pick: MCP/agent mini-demo or first OSS contribution", "build"),
  t("L14-S4", "L14 Projects", "Demo recordings + metrics tables for applications", "build"),
  t("L14-S5", "L14 Projects", "Ascend public writeup + portfolio polish", "build"),
  // L15 Interview Prep — 6 sessions
  t("L15-S1", "L15 Interview", "Positioning + recorded 60-second intro", "scenario"),
  t("L15-S2", "L15 Interview", "HeroRAG deep-dive defense mock", "scenario"),
  t("L15-S3", "L15 Interview", "Scenario + debugging-case drills", "scenario"),
  t("L15-S4", "L15 Interview", "GenAI behavioral: verify output + wrong-answer stories", "scenario"),
  t("L15-S5", "L15 Interview", "Think-aloud coding + one parking-lot LLD drill", "scenario"),
  t("L15-S6", "L15 Interview", "Full mixed mock loop + weak-spot revision list", "scenario"),
];

export function topicFullyDone(topic: AiTopic, done: Set<string>): boolean {
  return checksFor(topic.type).every((c) => done.has(checkDoneKey(topic.key, c)));
}

/** Backlog-first: first topic (in queue order) not fully checked. */
export function currentAiTopic(done: Set<string>): AiTopic | null {
  return AI_TOPICS.find((topic) => !topicFullyDone(topic, done)) ?? null;
}

/** HeroRAG project-day queue (evaluation phase), one Done check each. */
export interface HeroTask {
  key: string;
  title: string;
}

export const HERO_TASKS: HeroTask[] = [
  { key: "H1", title: "Audit HeroRAG: pipeline gaps vs the RAG checklist" },
  { key: "H2", title: "Golden dataset v1: 20 questions + source passages" },
  { key: "H3", title: "Retrieval eval: recall@k scoring script" },
  { key: "H4", title: "Chunking experiment: 512 vs 1024, compare recall" },
  { key: "H5", title: "Faithfulness check: judge 10 answers against chunks" },
  { key: "H6", title: "Fix the worst failure category the data shows" },
  { key: "H7", title: "Hybrid search: add BM25 if missing, else verify fusion" },
  { key: "H8", title: "Reranker: add + re-run eval comparison" },
  { key: "H9", title: "Design doc v1: architecture + scale follow-ups" },
  { key: "H10", title: "Measure latency + cost per query; note tiering options" },
];

export function currentHeroTask(done: Set<string>): HeroTask | null {
  return HERO_TASKS.find((task) => !done.has(`${task.key}:done`)) ?? null;
}

/** Communication prompt of the day (rotates by day of year). */
export const COMM_PROMPTS = [
  "60-second intro: who you are, why CSE, why AI — out loud, no notes",
  "Explain HeroRAG to a non-tech person in 2 minutes",
  "One STAR story from your project: situation, task, action, result",
  "Explain recursion in simple words, then one real example",
  "Why should we hire you in 30 seconds? Say it like you mean it",
  "Describe a bug you fixed: how you found it, what you changed",
  "Walk through your resume projects without looking at notes",
];

export function commPromptOfDay(date: Date): string {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const dayOfYear = Math.floor((Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - start) / 86400000);
  return COMM_PROMPTS[dayOfYear % COMM_PROMPTS.length];
}

/** DSA first-step hint by roadmap module (001-200 in docs/DSA_ROADMAP.md). */
export function dsaHint(taskNum: number): string {
  if (taskNum >= 1 && taskNum <= 7) {
    return "Arrays: write the brute force first, then optimize it.";
  }
  if (taskNum >= 8 && taskNum <= 14) {
    return "Hashing: decide what to store in a dict/set, then one pass.";
  }
  return "Attempt alone for 20m first. Then hint/video for the approach only, and rewrite blank.";
}
