/*
 * Canonical Project Ascend roadmap — the single frontend data source shared by
 * onboarding and the Master Roadmap page (docs/CURRICULUM.md owns the content).
 * Python is the primary language; there is no compulsory C++, Java, or MERN
 * curriculum — backend/REST work lives inside AI Engineering (FastAPI).
 * Season dates/durations are NOT defined here; they stay unapproved until the
 * season plan is finalized.
 */

export type RoadmapCampaign = {
  id: string;
  numeral: string;
  title: string;
  emoji: string;
  tint: string;
  accent: string;
  summary: string;
  objective: string;
  areas: string[];
  note?: string;
};

export const PROJECT_ASCEND_CAMPAIGNS: RoadmapCampaign[] = [
  {
    id: "foundation",
    numeral: "I",
    title: "The Foundation",
    emoji: "🧱",
    tint: "bg-amber-50",
    accent: "from-[#f59e0b] to-[#fbbf24]",
    summary: "Exams protected, fundamentals clear, tools in place.",
    objective:
      "Strong roots first: protect academics and CGPA during exams, build rock-solid Python fundamentals, and get organised with Git, Linux, and a clean workspace.",
    areas: [
      "Protect academics: examinations and CGPA first",
      "Python fundamentals and clean coding habits",
      "Time & space complexity thinking",
      "Arrays, sorting & hashing foundations",
      "Git & Linux essentials",
      "Organised workspace: VS Code, notes, revision habits",
    ],
  },
  {
    id: "dsa",
    numeral: "II",
    title: "DSA Mastery",
    emoji: "</>",
    tint: "bg-[#e9f1fe]",
    accent: "from-[#2f6df6] to-[#6db3ff]",
    summary: "Independent problem-solving, from Bronze to Legendary.",
    objective:
      "Solve independently, recognise patterns, defend correctness and complexity, and revisit until the technique transfers. Validated Array Hybrid curriculum (200 tasks: Vol.1 Master + Vol.2, docs/DSA_ROADMAP.md) is the deep array track; strings/trees/graphs follow the Bronze→Legendary ladder. ~375-problem expansion remains a flexible long-term target, not a quota.",
    areas: [
      "Array Fundamentals & State — in-place transforms, duplicates, state tracking (Vol.1 001–014)",
      "Hashing, Sorting & Counting (Vol.1 008–014)",
      "Prefix Sums, Range Updates & Windows (Vol.1 015–032)",
      "Subarray Reasoning, Greedy & Intervals (Vol.1 033–047)",
      "Binary Search & Feasibility (Vol.1 048–053)",
      "Stacks, Heaps & Resource Allocation (Vol.1 054–060)",
      "Recursion, Combinations & DP — hybrid partition bridge (Vol.1 061–075)",
      "Bits, Mathematics & Matrices (Vol.1 076–085)",
      "Array Hybrid Transfer Vol.2 — state/prefix/windows/greedy/stacks/DP-bits (101–175)",
      "Blind Mocks A–J — timed, no hints (086–100 · 176–200)",
      "Beyond Arrays: strings, trees, graphs & wider DP (Bronze→Legendary ladder continues)",
    ],
    note: "Combat rule: understand → attempt alone 20–40 min without AI → identify pattern → implement → defend → revisit at 1/3/7 days.",
  },
  {
    id: "ai",
    numeral: "III",
    title: "AI Engineering",
    emoji: "🧠",
    tint: "bg-[#f1eafe]",
    accent: "from-[#7c4dff] to-[#a98bff]",
    summary: "LLM 101 to production AI in 15 levels: RAG, agents, evals, security, LLMOps, interview prep.",
    objective: "CampusX AI Engineering Roadmap starting at L1 LLM 101 — L0 Software Engineering Fundamentals is out of scope for this campaign (foundations live in The Foundation campaign). Mental models first, then LLM APIs and orchestration, prompt engineering, RAG, agents, context engineering, evaluations, AI security, system design, LLMOps on AWS, managed platforms, multimodal, fine-tuning, portfolio projects, and interview prep. Every level ends by building. HeroRAG is an immediate project-learning reference.",
    areas: [
      "L1 · LLM 101 — tokenization, embeddings/attention/transformers, how LLMs learn, inference, sampling, reasoning models, context window, capabilities & failure modes, model landscape, choosing the right model",
      "L2 · Working with LLM APIs — conversation state, streaming, LangChain fundamentals, structured outputs, tool calling, designing tools, multi-step workflows, async/concurrency, retries/timeouts/fallbacks, cost & observability",
      "L3 · Prompt Engineering — anatomy, zero/few-shot, reasoning & decomposition, system prompts, controlling output, reliability & debugging, versioning/cost/caching, injection basics",
      "L4 · RAG — ingestion, chunking, embeddings, similarity & semantic search, vector databases/ANN, sparse & hybrid retrieval, reranking, query transformation/RAG-Fusion, grounding/citations/abstention, deployed RAG application",
      "L5 · AI Agents — ReAct/planning/reflection, tools, MCP, memory, multi-agent architectures, LangGraph, sandboxed execution, reliability & failure recovery",
      "L6 · Context Engineering — context as a resource, selection & assembly, compression/compaction, memory & state offloading, long-context strategies, tool context, caching, harness engineering",
      "L7 · LLM Evaluations — methods & paradigms, offline vs online, benchmarking, custom evals, eval suites & regression testing, RAG evals, agent evals",
      "L8 · AI Security — threat model, prompt injection & exfiltration, jailbreaks/guardrails, agent & tool security, RAG knowledge security, PII/secrets, red teaming, governance",
      "L9 · AI System Design — design framework, context/knowledge architecture, model routing, latency optimization, caching, reliability & graceful degradation, pipeline orchestration, monitoring/feedback, design document",
      "L10 · LLMOps — experiment tracking, prompt versioning, eval release gates, runtime guardrails, serving/containerization, CI/CD, AWS deployment, monitoring/observability, incidents & rollbacks",
      "L11 · Managed AI Platforms — Bedrock/Vertex/Azure anatomy, identity/networking/tenancy, regions/compliance, capacity/quota/cost, open-weight platforms, routers & gateways, build-vs-buy, portability/lock-in",
      "L12 · Multimodal 101 — vision tokens/documents/generation, audio tokens/STT-TTS/realtime voice, cross-modal retrieval, choosing multimodal models, deep research, on-device/edge",
      "L13 · Fine-Tuning — should you fine-tune, data curation, SFT, LoRA/QLoRA, preference tuning/DPO, RFT, distillation, evaluating fine-tunes, serving the adapter",
      "L14 · Projects — document Q&A platform, resume to JD screening agent, multi-agent research system, MCP server for a real tool, monitored production API, voice/multimodal build, portfolio & positioning",
      "L15 · GenAI Interview Prep — positioning, RAG & agentic scenarios, fine-tuning interviews, LLMOps debugging, system-design interviews, project defense, behavioral communication, full mock loop",
    ],
    note: "Starts at L1 LLM 101 by owner decision (2026-12-20). L0 Software Engineering Fundamentals belongs to The Foundation campaign, not this one.",
  },
  {
    id: "amazon",
    numeral: "IV",
    title: "Amazon-Level Engineering",
    emoji: "⚙️",
    tint: "bg-[#e8eef7]",
    accent: "from-[#2563eb] to-[#38bdf8]",
    summary: "Clean code, OOP/SOLID, LLD and system design at Amazon level.",
    objective:
      "Engineer like a professional: clean code, testing, object-oriented design, design patterns, low-level design, and systems that scale and tolerate failure.",
    areas: [
      "Git, Linux, testing, clean code",
      "OOP: encapsulation, inheritance, abstraction, polymorphism",
      "SOLID, DRY, KISS; patterns: Factory, Strategy, Observer, Builder, Singleton, Adapter",
      "LLD: classes, interfaces, extensibility",
      "System design: load balancing, caching, queues, replication, sharding",
      "Consistency, idempotency, retries, fault tolerance",
      "Challenges: parking lot, library, cart, notifications, URL shortener, rate limiter, job queue, AI inference API",
    ],
  },
  {
    id: "aws",
    numeral: "V",
    title: "AWS Cloud",
    emoji: "☁️",
    tint: "bg-[#e0f2fe]",
    accent: "from-[#0284c7] to-[#38bdf8]",
    summary: "Practical cloud skill: secure, cost-aware, hands-on.",
    objective:
      "Use AWS Skill Builder practically (not certificates alone): build, secure, and operate cloud infrastructure with least privilege and billing alerts, and delete what you don't use.",
    areas: [
      "Console/CLI, IAM, billing",
      "EC2/SSH, S3, VPC",
      "RDS, DynamoDB",
      "Lambda / API Gateway, ECS",
      "SQS/SNS, CloudWatch",
      "KMS / Secrets Manager, infrastructure as code",
    ],
  },
  {
    id: "corecs",
    numeral: "VI",
    title: "Core CS & Aptitude",
    emoji: "🎓",
    tint: "bg-[#e4f7ec]",
    accent: "from-[#1faa59] to-[#5ed598]",
    summary: "DBMS, OS, networks and aptitude: the interview core.",
    objective:
      "Master the computer-science fundamentals and aptitude that service-based and product interviews depend on, while independent coding stays central.",
    areas: [
      "DBMS: keys, normalisation, ACID, indexes",
      "SQL: joins, grouping, subqueries, CTEs, window functions",
      "OS: processes, threads, scheduling, deadlocks",
      "Networks: TCP/UDP, HTTP, DNS, OSI, REST",
      "Quantitative aptitude: percentages, ratios, time-work, probability",
      "Reasoning, verbal, pseudocode and written English",
    ],
  },
  {
    id: "communication",
    numeral: "VII",
    title: "Communication & Leadership",
    emoji: "🗣️",
    tint: "bg-[#e4f7ec]",
    accent: "from-[#12805c] to-[#34d399]",
    summary: "Speak clearly, explain simply, defend decisions.",
    objective:
      "Fluency, clarity, and controlled delivery: concise explanations, strategic pauses, and confident project storytelling. Repetition over variety. Amazon's Leadership Principles are study content here. Never invent metrics.",
    areas: [
      "60-second introduction",
      "Explain a concept simply",
      "Explain a project without notes",
      "Think aloud on DSA",
      "Defend engineering decisions",
      "Realistic mock interviews",
      "8–12 genuine STAR stories (later 20–30)",
    ],
    note: "Compulsory in normal seasons: at least 30 planned minutes every regular day.",
  },
  {
    id: "ai-assisted",
    numeral: "VIII",
    title: "AI-Assisted Development",
    emoji: "🤖",
    tint: "bg-[#eef2ff]",
    accent: "from-[#4f46e5] to-[#818cf8]",
    summary: "generate selectively → review → test → debug → deploy.",
    objective:
      "A working method, not a tracked campaign: use AI tools for speed without surrendering understanding. DSA hints only after an independent attempt; verification is mandatory on everything.",
    areas: [
      "Requirements → design → generate selectively",
      "Review every generated change",
      "Test, debug, then deploy",
      "Agents for review, refactoring and testing",
      "Agent output never substitutes for understanding",
    ],
  },
  {
    id: "projects",
    numeral: "IX",
    title: "Project Inventory",
    emoji: "🛠️",
    tint: "bg-[#fff6e8]",
    accent: "from-[#d97706] to-[#fbbf24]",
    summary: "Upgrade what exists. No unnecessary new projects.",
    objective:
      "Demonstrate software engineering, AI, cloud, system design, testing, teamwork, and ownership through three real projects, deepened rather than multiplied.",
    areas: [
      "Bastion Shield: mechanisms, automated tests, MCP, threat model",
      "HeroRAG: hybrid retrieval, golden dataset, regression tests, quality/latency/cost",
      "SwasthAI: architecture, safety, API tests, deployment docs and defence",
    ],
  },
  {
    id: "sidequests",
    numeral: "X",
    title: "Side Quests",
    emoji: "✨",
    tint: "bg-[#fdeef4]",
    accent: "from-[#e11d48] to-[#fb7185]",
    summary: "Opportunities around the mission: never at its expense.",
    objective:
      "Fetch the opportunities that appear: hackathons, internships, open source, college life. Protect sleep, health, friendships, and guilt-free rest.",
    areas: [
      "Hackathons roughly every 4 to 6 weeks when appropriate (AI eval, security, backend, cloud)",
      "Internships: twice-weekly search (AI, backend, SDE)",
      "Open source: docs and bug fixes first, then meaningful contributions",
      "College, clubs, IEEE, networking",
      "Gaming, movies, friends: enjoyed without guilt",
      "Sleep, exercise, meals, flexible recovery days",
    ],
  },
  {
    id: "career",
    numeral: "XI",
    title: "Career & Ship",
    emoji: "🧭",
    tint: "bg-[#e6f4f1]",
    accent: "from-[#0d9488] to-[#14b8a6]",
    summary: "Internship hunt, applications, and daily shipping evidence.",
    objective:
      "Daily 45-minute hunt-and-ship block (non-compulsory, streak-safe): research openings, tailor and send applications, keep the tracker current, deep-scan tech news on Sundays, and end DSA/AI days with meaningful commits pushed (target ≥5/day, floor 1/day so no calendar day is blank) logged in the Journal. Never empty commits.",
    areas: [
      "Opening research: startups/product first, contests & programs by calendar",
      "Applications: tailored resume, referral notes, follow-ups",
      "Sunday news scan: AI & industry shifts in ~15 minutes",
      "Tracker upkeep: every application logged the same day",
      "Ship evidence: ≥5 meaningful commits/day (DSA + project), Journal-logged",
    ],
  },
];
