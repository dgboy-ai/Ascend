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

/**
 * Communication Mastery 2027 (owner plan locked 2027-01-02): sliding-window
 * skill rotation — one skill block of 2-3 days with rising difficulty,
 * 5m spaced revision of the previous skill, fixed daily structure
 * 5/10/10/5. Schedule Jan 2-31 below, then the 30-day cycle repeats.
 * Day 1 drill doubles as the baseline recording for Jan 31 comparison.
 */
export interface CommBlock {
  title: string;
  days: number;
  drills: string[];
}

export const COMM_BLOCKS: CommBlock[] = [
  {
    title: "Introducing yourself",
    days: 3,
    drills: [
      "Introduce yourself naturally in 30-45 seconds (social). Record it: this is your baseline.",
      "Introduce yourself to someone new + answer 2 follow-up questions",
      "Introduce yourself professionally (class/recruiter) + follow-ups",
    ],
  },
  {
    title: "Starting and maintaining conversations",
    days: 3,
    drills: [
      "Greetings + ask 3 open questions, respond naturally",
      "Respond and follow up without abruptly changing the subject",
      "Sustain a 3-5 minute simulated conversation",
    ],
  },
  {
    title: "Presentation fundamentals",
    days: 3,
    drills: [
      "Opening: introduce yourself + topic in 60 seconds",
      "Explain 2-3 points with clear transitions",
      "Full mini-presentation (2-3m) + conclusion + invite questions",
    ],
  },
  {
    title: "Integration and baseline review",
    days: 2,
    drills: [
      "Combine intro + conversation + mini presentation in one sitting",
      "Record baseline tasks; save recordings + short self-review",
    ],
  },
  {
    title: "Explaining ideas clearly",
    days: 3,
    drills: [
      "Main point + reason + example + conclusion structure",
      "Explain a technical idea in 2 minutes (e.g. hash map)",
      "Explain the same idea simply to a non-tech listener",
    ],
  },
  {
    title: "Listening and asking questions",
    days: 3,
    drills: [
      "Listen, then summarize the point back before responding",
      "Ask open + clarifying questions, follow up on answers",
      "Sustain a 5-minute Q&A exchange",
    ],
  },
  {
    title: "Fluency and word retrieval",
    days: 3,
    drills: [
      "Speak in thought groups; finish sentences, no restarts",
      "Paraphrase drill: explain around a word you cannot find",
      "Explain a topic keeping going without searching for perfect words",
    ],
  },
  {
    title: "Voice and delivery",
    days: 3,
    drills: [
      "Baseline recording: volume, pace, pauses check",
      "Purposeful pauses + emphasis drill on a short passage",
      "Repeat the same explanation with improved delivery; compare",
    ],
  },
  {
    title: "Non-verbal communication",
    days: 3,
    drills: [
      "Posture + eye contact practice, recorded on camera",
      "Gestures that support meaning while explaining",
      "Short in-person explanation focusing on presence",
    ],
  },
  {
    title: "Teamwork and disagreement",
    days: 3,
    drills: [
      "Clarify a shared goal + suggest roles out loud",
      "Disagree respectfully, with reasons, then converge",
      "Team scenario role-play + accept feedback",
    ],
  },
  {
    title: "Monthly assessment",
    days: 1,
    drills: [
      "Repeat baseline tasks; save recordings, rate 1-5, pick next priority in Journal",
    ],
  },
];

export const COMM_STRUCTURE = "5m revise · 10m drill · 10m simulate · 5m feedback + retry";
const COMM_CYCLE_DAYS = COMM_BLOCKS.reduce((sum, b) => sum + b.days, 0); // 30
const COMM_START = Date.UTC(2027, 0, 2); // 2 Jan 2027

export interface CommSession {
  title: string;
  dayLabel: string;
  drill: string;
  revision: string | null;
  round: number;
}

export function commSessionOfDay(date: Date): CommSession {
  const istKey = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
  const [y, m, d] = istKey.split("-").map(Number);
  const daysSinceStart = Math.floor((Date.UTC(y, m - 1, d) - COMM_START) / 86400000);
  const safeDays = Math.max(0, daysSinceStart);
  const round = Math.floor(safeDays / COMM_CYCLE_DAYS) + 1;
  let pos = safeDays % COMM_CYCLE_DAYS;
  let blockIndex = 0;
  while (blockIndex < COMM_BLOCKS.length - 1 && pos >= COMM_BLOCKS[blockIndex].days) {
    pos -= COMM_BLOCKS[blockIndex].days;
    blockIndex += 1;
  }
  const block = COMM_BLOCKS[blockIndex];
  const level = pos === 0 ? "Easy" : pos === block.days - 1 && block.days > 1 ? "Challenging" : "Medium";
  const previousBlock = COMM_BLOCKS[(blockIndex - 1 + COMM_BLOCKS.length) % COMM_BLOCKS.length];
  const revision =
    safeDays === 0
      ? null
      : pos > 0
        ? `Revise (5m): ${block.title}, yesterday's drill from memory`
        : `Revise (5m): ${previousBlock.title}`;
  return {
    title: block.title,
    dayLabel: `Day ${pos + 1} of ${block.days} · ${level}${round > 1 ? ` · Round ${round}` : ""}`,
    drill: block.drills[Math.min(pos, block.drills.length - 1)],
    revision,
    round,
  };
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
