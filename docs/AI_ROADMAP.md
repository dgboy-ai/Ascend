# AI Engineering Roadmap — CampusX (saved source + analysis)

> Source: user-provided CampusX "AI Engineering Roadmap" text (overview +
> detailed sections for every level L0–L15), received 2026-12-20. This file is
> the saved reference for date planning. **No dates are decided here.**
>
> **Owner decision (2026-12-20): Ascend's AI Engineering campaign starts at
> L1 LLM 101. L0 Software Engineering Fundamentals is out of scope for this
> campaign** (software/Python fundamentals belong to The Foundation campaign
> and the Python primary track). The app's AI Engineering curriculum has
> been switched to L1–L15 from this source (`frontend/lib/roadmap.ts`,
> backend seed + migration, Campaigns page card); season dates/durations
> remain open until date planning.

## Overview

Sixteen levels (L0–L15) in 7 phases, **286 sessions** total. Most levels end
with a buildable project ("finish by building": a level is done when its
project is built and its outcomes can be demonstrated — watching is not
enough). 14 projects in total, forming a portfolio.

| Phase | Levels | Sessions |
|---|---|---|
| 1 · Foundations | L0–L3 | 67 |
| 2 · Retrieval | L4 | 27 |
| 3 · Agentic | L5–L6 | 35 |
| 4 · Evaluation & Trust | L7–L8 | 32 |
| 5 · Production | L9–L11 | 57 |
| 6 · Frontier & Proof | L12–L14 | 52 |
| 7 · Interview | L15 | 16 |
| **Total** | **16 levels** | **286** |

Session arithmetic checks out per level and per phase (e.g. L2 = 19,
cumulative after L6 = 129 = 45% of 286).

---

## Level 0 — Software Engineering Fundamentals (Foundations)

- **Outcome:** comfortable building, debugging, and deploying real software
  before adding LLMs; the engineering foundation for everything after.
- **Sessions:** 22 (8%). **Assumes:** nothing — this is the start.
- **Interview weight 9/10 · On-the-job weight 10/10** (most work is regular
  software engineering: APIs, databases, testing, debugging, deployments).

| Module | Sessions |
|---|---|
| M0.1 Python for AI Engineering | 4 |
| M0.2 The Web: HTTP, REST & JSON | 3 |
| M0.3 Building APIs with FastAPI | 3 |
| M0.4 Data & Persistence Basics | 2 |
| M0.5 Git & Collaboration | 2 |
| M0.6 AI-Assisted Software Development | 5 |
| M0.7 Containers & Deployment | 2 |
| M0.8 Capstone: Ship a No-AI REST Service | 1 |

- **Capstone:** a real service another person can clone, run, test, call over
  HTTP, and inspect — realistic domain, REST endpoints with persistent CRUD,
  one external API integration, every failure path handled, tests/config/
  logging, clean repo + README, Docker packaging + deployment, verified
  deployed API. Process constraints: use a coding agent during the build,
  diff-review before accepting, validate generated code, explain it without
  the agent, document one AI failure.
- **Courses:** Python, Git & GitHub, SQL, Docker, Advanced FastAPI, Flask
  (CampusX One); Agentic Coding using Claude Code (YouTube playlist).

## Level 1 — LLM 101 (Foundations)

- **Outcome:** a strong mental model of how LLMs work, why they behave as
  they do, and how to choose/use the right model for a task.
- **Sessions:** 15 (5%), cumulative 37 (13%). **Assumes:** none.
- **Interview 8/10 · On-the-job 7/10.** (An accelerated 6-day version exists
  in "100 Days of AI Engineering".)

Modules (12): What an LLM Actually Is (1) · Tokenization (1) · Inside an LLM:
Embeddings, Attention & Transformers (3) · How LLMs Learn (2) · How LLM
Inference Works (1) · Sampling & Generation Parameters (1) · Reasoning
Models & Test-Time Compute (1) · The Context Window (1) · LLM Capabilities &
Failure Modes (1) · Understanding the Model Landscape (1) · Benchmarks &
Leaderboards (1) · Choosing the Right Model (1).

- **Courses:** LLM 101 (coming soon).

## Level 2 — Working with LLM APIs (Orchestration) (Foundations)

- **Outcome:** turn individual LLM calls into reliable software workflows —
  messages, streaming, structured outputs, tools, multi-step orchestration,
  concurrency, failure handling, observability. RAG/agents come later.
- **Sessions:** 19 (7%), cumulative 56 (20%). **Assumes:** L1.
- **Interview 8/10 · On-the-job 10/10** (core daily work).

Modules (12): First API calls & conversation state (2) · Streaming (1) ·
LangChain fundamentals (2) · Structured outputs (2) · Function/tool calling
(3) · Designing good tools (1) · Multi-step LLM workflows (1) · Async,
concurrency & batching (1) · Robustness: retries, timeouts & fallbacks (2) ·
Cost, usage & observability (1) · Other orchestration frameworks (2) ·
Capstone (1).

- **Capstone:** streaming tool-using assistant — sequential/parallel tool
  use, structured outputs, retries & timeouts, recording usage/latency/cost;
  built on LangChain but explainable at the raw-call level.
- **Courses:** GenAI using LangChain, GenAI using Open Source Models, GenAI
  using Gemini (CampusX One).

## Level 3 — Prompt Engineering (Foundations)

- **Outcome:** design instructions that make LLM behavior more reliable and
  predictable. Context engineering comes later (L6).
- **Sessions:** 11 (4%), cumulative 67 (23%). **Assumes:** L2.
- **Interview 5/10 · On-the-job 8/10.**

Modules (9): Anatomy of a prompt (1) · Zero-shot & few-shot prompting (2) ·
Reasoning & decomposition (1) · System prompt design (2) · Controlling
output (1) · Prompt reliability & debugging (2) · Prompt versioning, cost &
caching (1) · Prompt injection basics (1) · Capstone: Optimize a Real Prompt
(uncounted in session total).

- **Capstone:** choose prompts by measurement on a test set — correctness,
  instruction following, output-format adherence, consistency, token usage,
  latency & cost — not intuition.
- **Courses:** Prompt Engineering (CampusX One).

## Level 4 — RAG (Retrieval)

- **Outcome:** build the retrieval layer (ingestion, chunking, embeddings,
  vector search, hybrid retrieval), ground LLMs in external knowledge,
  improve retrieval quality, and learn major RAG architectures beyond naive
  retrieve-and-generate.
- **Sessions:** 27 (9%), cumulative 94 (33%). **Assumes:** L3.
- **Interview 10/10 · On-the-job 9/10** (most frequently asked AI topic).

Modules (15): Data ingestion & document processing (2) · Chunking strategies
(2) · Embeddings fundamentals (2) · Similarity & semantic search (2) ·
Vector databases & ANN search (3) · Sparse & hybrid retrieval (2) ·
Capstone: Hybrid Search Engine (1) · RAG architecture & when to use it (1) ·
Baseline RAG from scratch (2) · Reranking (2) · Query transformation &
RAG-Fusion (2) · Grounding, citations & abstention (1) · RAG variants &
advanced patterns (3) · RAG with frameworks (1) · Capstone: Advanced RAG
Application (1).

- **Capstones:** (1) Hybrid Search Engine — ingest/chunk/embed/index a real
  corpus, dense + BM25 + hybrid, deployed search API/UI. (2) Advanced RAG
  application — document Q&A end to end, baseline + one real improvement,
  graceful degradation on weak evidence, latency/tokens/cost tracked,
  deployed as API/UI.
- **Courses:** Advanced RAG (CampusX One).

## Level 5 — AI Agents (Agentic)

- **Outcome:** systems where models decide next actions, use tools, maintain
  state, recover from failures, collaborate with other agents.
- **Sessions:** 22 (8%), cumulative 116 (41%). **Assumes:** L4.
- **Interview 9/10 · On-the-job 7/10** (knowing when *not* to build an agent
  is part of the skill).

Modules (11): What is an agent? (1) · ReAct, planning & reflection (2) ·
Tools for agents (2) · MCP (3) · Memory basics (2) · Multi-agent
architectures (3) · Building agents with LangGraph (3) · Sandboxed execution
(1) · Agent reliability, UX & failure recovery (2) · Agent frameworks &
libraries (2) · Capstone (1).

- **Capstone (choose one track):** A) Research agent — Planner → Researcher →
  Analyst → Writer, dynamic planning, explicit state, retries. B) MCP-powered
  agent — a server plus an agent that uses it. C) Coding/data agent —
  Plan → write → run → inspect → fix. Requirements: ≥3 useful tools,
  multi-step autonomous execution, explicit state, stopping conditions,
  failure recovery, logs/progress visibility, one human approval point, one
  framework explained from first principles.
- **Courses:** LangGraph (notes), CrewAI, Agno, MCP (notes); Building
  Multi-Agent Systems, AI Agents using Google ADK, Memory in LLMs (coming
  soon) — CampusX One.

## Level 6 — Context Engineering (Agentic)

- **Outcome:** manage the limited context window deliberately — what enters,
  stays, gets compressed, or is moved outside — and build the agent harness
  that applies these decisions across long-running work.
- **Sessions:** 13 (5%), cumulative 129 (45%). **Assumes:** L5.
- **Interview 6/10 · On-the-job 8/10.**

Modules (9): The context window as a resource (1) · Context selection &
assembly (2) · Compression & compaction (2) · Memory & state offloading (2) ·
Long-context strategies (1) · Tool context management (1) · Context caching
& efficiency (1) · Harness engineering (2) · Capstone (1).

- **Capstone:** context-managed long-horizon agent — a long task that
  degrades naively, explicit context budget, compaction/offloading/retrieval,
  harness wrapping, managed-vs-keep-everything comparison.
- **Courses:** Context Engineering (coming soon).

## Level 7 — LLM Evaluations (Evaluation & Trust)

- **Outcome:** design, execute, and automate comprehensive evaluations for
  LLMs and AI applications to ensure quality, safety, reliability in
  production.
- **Sessions:** 17 (6%), cumulative 146 (51%). **Assumes:** L4 and L5 (not
  L6 — can run parallel to Context Engineering).
- **Interview 8/10 · On-the-job 10/10** ("How would you know your system
  works?" is a decisive question).

Modules (9): Introduction to LLM evaluations (1) · Evaluation methods &
paradigms (1) · Offline vs online evaluations (2) · Model evaluations &
benchmarking (1) · The evolution of knowledge benchmarks (1) · Custom model
evaluations (1) · Building an eval suite & regression testing (2) · RAG
Evals (5) · Agent Evals (3). No separate capstone; the eval suite itself is
the build outcome.

- **Courses:** LLM Evaluations (coming soon).

## Level 8 — AI Security (Evaluation & Trust)

- **Outcome:** secure LLM, RAG, and agent systems against model-specific
  attacks, unsafe actions, data leakage, and regulatory risk.
- **Sessions:** 15 (5%), cumulative 161 (56%). **Assumes:** L7.
- **Interview 5/10 · On-the-job 7/10.**

Modules (9): AI threat model (1) · Prompt injection & data exfiltration (3) ·
Jailbreaks, guardrails & moderation (2) · Agent & tool security (2) · RAG &
knowledge security (1) · Data privacy, PII & secrets (2) · Red teaming AI
systems (2) · Responsible AI & governance (1) · Capstone (1).

- **Capstone:** red-team an app already built (direct/indirect injection,
  malicious retrieved docs, jailbreaks, private-data extraction, tool misuse,
  unauthorized actions), then add least-privilege tools, permission checks,
  guardrails, PII/secrets protection, approval gates, sandboxing, security
  regression tests.
- **Courses:** LLM Guardrails (coming soon).

## Level 9 — AI System Design (Production)

- **Outcome:** design a complete production AI application and defend every
  architectural choice across quality, latency, cost, reliability, UX.
- **Sessions:** 16 (6%), cumulative 177 (62%). **Assumes:** L8.
- **Interview 9/10 · On-the-job 8/10.**

Modules (10): The AI system design framework (2) · Context & knowledge
architecture (2) · Model routing & gateways (2) · Latency & inference
optimization (2) · Caching architecture (1) · Reliability, guardrails &
graceful degradation (2) · AI pipeline orchestration (1) · Monitoring,
feedback & continuous improvement (1) · AI system design case studies (2) ·
Capstone (1).

- **Capstone:** complete AI system design document — requirements/success
  criteria, traffic & constraints, architecture diagram, model choice &
  routing, context/RAG architecture, tools/agents, caching, latency & cost
  budget, reliability/fallback, security/guardrails, evaluation/monitoring,
  feedback loop, scaling strategy, rejected alternatives.
- **Courses:** AI System Design (coming soon); further reading: *AI
  Engineering* — Chip Huyen.

## Level 10 — LLMOps: From Development to Production (Production)

- **Outcome:** take the RAG app and agent already built into production —
  versioned, evaluated on every change, guarded, containerized, deployed on
  AWS, monitored — and keep improving them with real users.
- **Sessions:** 23 (8%), cumulative 200 (70%). **Assumes:** L0, L4, L5, L7, L8.
- **Interview 7/10 · On-the-job 9/10.**

Modules (11): What LLMOps adds (1) · Preparing your apps for production (1) ·
Experiment tracking & prompt versioning (2) · Evaluation as a release gate
(2) · Runtime guardrails (2) · Application serving & containerization (3) ·
CI/CD with GitHub Actions (2) · Deployment on AWS (3) · Monitoring &
observability (3) · Incidents, rollbacks & change management (1) ·
Capstone (3).

- **Capstone:** one app, whole lifecycle — versioned prompts & tracked runs,
  CI gate blocking regressions, guardrails with logged blocks, streaming
  stack in Compose, CI/CD to EC2 via CodeDeploy, dashboards/alerts/traces,
  rollback + runbook.
- **Courses:** LLMOps (coming soon).

## Level 11 — Managed AI Platforms (Production)

- **Outcome:** ship on platforms teams actually buy (cloud managed AI,
  open-weight hosting, routers/gateways) and know what to hand over vs keep.
- **Sessions:** 18 (6%), cumulative 218 (76%). **Assumes:** L9, L10.
- **Interview 6/10 · On-the-job 7/10.**

Modules (10): The three ways to consume a model (1) · Platform anatomy:
Bedrock, Vertex AI & Azure AI Foundry (2) · Identity, networking & tenancy
(2) · Regions, residency & compliance (1) · Capacity, quotas & cost (2) ·
Open-weight model platforms (2) · Model routers & LLM gateways (2) ·
Managed building blocks: build or buy (3) · Portability, lock-in & migration
(2) · Capstone (1).

- **Capstone:** redeploy an existing app on a managed platform — cloud
  identity (no API key), private path, recorded data handling, one component
  bought + one built, re-run evals after the move, gateway fallback, capacity
  sizing & budget alert, platform decision record.
- **Courses:** none mapped yet.

## Level 12 — Multimodal 101: Beyond Text (Frontier & Proof)

- **Outcome:** mental model of image/audio/video models, their distinct
  failure modes, and choosing the right model when a task stops being
  text-only.
- **Sessions:** 20 (7%), cumulative 238 (83%). **Assumes:** L1, L2, L4 (can
  start well before L11 despite sitting at position 12).
- **Interview 4/10 · On-the-job 5/10** (domain-dependent).

Modules (13): Beyond text: what a multimodal model is (1) · Vision: how
images become tokens (1) · Vision: capabilities & failure modes (1) · Vision:
documents, charts & visual RAG (3) · Vision: image & video generation (2) ·
Audio: how sound becomes tokens (1) · Audio: speech-to-text & text-to-speech
(2) · Audio: realtime voice agents (3) · Cross-modal search & retrieval (1) ·
Choosing a multimodal model (1) · Deep research & long-horizon scenarios (2) ·
On-device & edge modalities (1) · Capstone (1).

- **Capstone:** one realistic build with ≥2 modalities, real inputs, observed
  modality-specific failures, latency + cost per request quoted, one real
  failure documented, runnable by someone else.
- **Courses:** LLM 101 (coming soon).

## Level 13 — Fine-Tuning (Frontier & Proof)

- **Outcome:** fine-tune only when prompting, retrieval, and orchestration
  have measurably run out — and prove with eval numbers the tune was worth
  its data, training, and serving cost.
- **Sessions:** 16 (6%), cumulative 254 (89%). **Assumes:** L1, L7, L11.
- **Interview 7/10 · On-the-job 3/10** (rarely done on the job; concepts
  matter more than hands-on training).

Modules (10): Should you fine-tune? (1) · Data curation for fine-tuning (2) ·
Supervised Fine-Tuning (SFT) (2) · LoRA & QLoRA (2) · Preference tuning & DPO
(2) · Reinforcement Fine-Tuning (RFT) (1) · Distillation (1) · Evaluating
fine-tunes (2) · Serving the adapter (2) · Capstone (1).

- **Capstone:** a LoRA that beats a strong prompted baseline on a narrow task
  — metric & threshold upfront, clean leak-free dataset, reproducible run,
  same-set comparison & cost, regressions checked, served, decision record.
- **Courses:** none mapped yet.

## Level 14 — Projects (Frontier & Proof)

- **Outcome:** proof, not concepts — portfolio builds composing earlier
  levels; ship 3–5 public.
- **Sessions:** 16 (6%), cumulative 270 (94%). **Assumes:** L4, L5, L10, L12.
- **Interview 10/10 · On-the-job 6/10** (biggest shortlisting factor).

Modules (7): Document Q&A platform (3) · Resume ↔ JD screening agent (2) ·
Multi-agent research report system (3) · MCP server for a real tool (2) ·
Monitored production API (2) · Voice or multimodal build (3) · Portfolio &
positioning (1).

- **Courses:** none mapped yet.

## Level 15 — GenAI / AI Engineer Interview Prep (Interview)

- **Outcome:** convert everything learned into interview performance —
  scenario questions, system-design discussions, debugging cases, trade-off
  defense under interview conditions. Does not re-teach concepts.
- **Sessions:** 16 (6%), cumulative 286 (100%). **Assumes:** L14.
- **Interview 9/10 · On-the-job 1/10.**

Modules (10): Interview strategy & role positioning (1) · Production RAG
interview scenarios (2) · Agentic AI interview scenarios (2) · Fine-tuning &
model adaptation interviews (1) · LLMOps & production debugging interviews
(2) · AI system-design interviews (2) · Staying current without chasing hype
(1) · Project & portfolio defense (2) · Behavioral communication for AI
engineers (1) · Capstone (2).

- **Capstone:** full mock loop — Round 1: rapid production scenarios (RAG
  accuracy drop, agent expensive loop, provider latency doubling, fine-tune
  regression, prompt change doubling cost, retriever failures). Round 2:
  system design from ambiguous brief. Round 3: deep project defense.
- **Courses:** AI Engineer Interview Prep (CampusX One).

## The 14 projects (portfolio spine)

L0 No-AI REST Service · L2 streaming tool-using assistant · L3 Optimize a
Real Prompt · L4 Hybrid Search Engine + Advanced RAG Application · L5
Production-Style Agent · L6 Context-Managed Long-Horizon Agent · L8
Red-Team & Secure an Agentic RAG App · L9 AI System Design Document · L10
LLMOps Project · L11 Managed-Platform Deployment · L12 Multimodal Build ·
L13 LoRA vs Prompted Baseline · L15 Full Mock Interview Loop. (L1 and L7
have no separate capstone project; L7's build outcome is the eval suite.)

---

# Analysis

## Internal consistency

- Session counts sum correctly at every level, phase, and cumulative marker
  (286 total; phase sums 67+27+35+32+57+52+16 = 286).
- Module session counts sum to each level total, with two exceptions to
  note when planning: L3's capstone ("Optimize a Real Prompt") carries no
  session count in the source, and L7 has no capstone module (its last two
  modules — RAG Evals 5, Agent Evals 3 — are the practical bulk).
- Weights are plausible and consistent with the stated rationale: the
  highest interview weights are L4 RAG (10), L14 Projects (10), L0/L5/L9/L15
  (9); highest on-the-job weights are L0, L2, L7 (10). L15 is explicitly
  interview-only (1/10 on-the-job), L13 explicitly company-rare (3/10).

## Dependency structure (for date planning)

Stated prerequisites form a DAG, not a strict chain — useful parallelism:

- L0 → L1 → L2 → L3 → L4 → L5 → L6 is the spine.
- L7 assumes only L4 + L5, so **Evals can run parallel to L6**.
- L8 assumes L7; L9 assumes L8; L11 assumes L9 + L10.
- L10 assumes L0, L4, L5, L7, L8 (prod-ifying the L4 RAG + L5 agent).
- L12 assumes only L1 + L2 + L4, so **Multimodal can start much earlier**
  than its position suggests (after RAG, before/with Agents).
- L13 assumes L1 + L7 + L11 — concepts (L1/L7) are early, but serving the
  adapter (M13.9) genuinely needs L11 platforms.
- L14 assumes L4 + L5 + L10 + L12 (portfolio composition needs prod +
  multimodal).
- Capstones are cumulative by design: L8 attacks your own L4/L5 app; L10
  productionizes those same apps; L11 redeploys one of them; L14 composes
  everything. One evolving software system carries the whole roadmap —
  which maps cleanly onto Ascend's Project Inventory (HeroRAG ≈ L4/L5/L10
  lineage; Bastion Shield ≈ security/testing angle from L0/L8).

## Gaps vs Ascend's current AI Engineering campaign

Ascend's current campaign areas (pre-CampusX integration) are a generic
arrow-chain: Python engineering → FastAPI backend → ML foundations → DL/LLMs
→ RAG → agents → evals → security → production deployment. Against CampusX:

1. **Missing entirely today:** Context Engineering as its own level (L6),
   AI System Design as a defended design document (L9), Managed AI Platforms
   / gateways / lock-in (L11), Multimodal (L12), Fine-Tuning decision-making
   (L13), Interview Prep as a capstone loop (L15), and per-level capstone
   projects as completion criteria.
2. **Different foundation:** CampusX L0 is software engineering for AI —
   Python for AI, HTTP/REST/JSON, FastAPI, persistence, Git, AI-assisted
   dev, Docker — whereas Ascend's old chain front-loads ML theory. Ascend
   already has ML-in-the-loop via DSA/Core-CS/campaigns; L0 fits Ascend's
   Season-01 "Independent Programmer" shape better.
3. **Level projects vs Ascend projects:** CampusX L14's five builds overlap
   HeroRAG (Document Q&A platform) and extend it (Resume↔JD agent, MCP
   server, monitored API, voice/multimodal). Date planning should decide:
   adopt CampusX projects wholesale, or map HeroRAG/Bastion Shield/SwasthAI
   onto L4/L5/L8/L10/L14 checkpoints.
4. **Frameworks:** L2 teaches LangChain fundamentals then requires explaining
   raw calls; L5 offers LangGraph/CrewAI/Agno/Google ADK. Ascend's
   AI-assisted-development method (campaign VIII) should govern tool choice
   here — no framework becomes compulsory identity.
5. **"Coming soon" courses:** L1, L6 (partially), L7, L8 (guardrails), L9,
   L10, L12 courses are marked coming soon on CampusX One, and L11/L13/L14
   have no course mapping. Date planning must allow self-study time for
   those levels, not just course time.

## Proposed integration (when dates are planned)

- Keep AI Engineering as **one** Ascend campaign; restructure its detail
  into the 7 phases / 16 levels above (modules as expandable areas, capstone
  as the completion outcome per level) in the single canonical data source
  (`frontend/lib/roadmap.ts` + backend seed + `CURRICULUM.md` together).
- Sequence by the prerequisite DAG, not raw level order: exploit the
  L6∥L7 and early-L12 parallelism; place L14 portfolio builds after L10.
- Season 01 scope decision (during date planning): which levels belong to
  Season 01 vs later seasons — L0–L3 foundations and the L4 RAG capstones
  are the natural Season-01 core; Agents/Evals/Security are the likely
  Season-02 territory unless capacity proves otherwise.
- Nothing in this file sets dates. **Date planning is a separate step.**
