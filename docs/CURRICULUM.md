# Curriculum — Project Ascend master roadmap

Owner-supplied planning content (from `plan.txt` v0.4 §1–3). This document owns roadmap content; rules about how Ascend *uses* it live in the [Rulebook](RULEBOOK.md). Original XP labels in the source roadmap are historical flavour and are **not implemented**. Roadmap windows are planning context, not guaranteed deadlines or proof of learning. External academic/placement dates never move automatically (`TIME-06`).

**Status:** content below is owner-supplied and accepted as the planning source. **Exact season dates, grouping, weekly schedule, and unlock criteria are Open** (`OD-SEA-*` in [Open Decisions](OPEN_DECISIONS.md)). Nothing here may be seeded as progress, mastery, or completed work.

## Correct structure — roadmap vs seasons (owner correction, 2026-12-19)

- **Project Ascend target: May 2028** (graduation horizon).
- **Ten campaigns:** I The Foundation · II DSA Mastery · III AI Engineering · IV Amazon-Level Engineering · V AWS Cloud · VI Core CS & Aptitude · VII Communication & Leadership · VIII AI-Assisted Development · IX Project Inventory · X Side Quests. Each opens its own detailed curriculum (below). Python is the primary language — there is no compulsory C++, Java, or MERN curriculum; backend/REST work lives inside AI Engineering (FastAPI).
- **Roadmap ≠ schedule.** The roadmap defines *what* to learn. A **season** contains selected portions of **multiple campaigns running in parallel**, with independently approved start dates, deadlines, and commitments. Seasons and campaigns must never be conflated, and no season date/duration is finalized by this document.
- The Foundation timeline windows below are **original planning estimates preserved as historical reference only** — not approved deadlines or season boundaries.

## Owner context (owner-supplied facts)

Divyansh Gupta — B.Tech CSE (AI & ML), ITM University Gwalior; CGPA 8.41/10; graduation May 2028. Primary language Python. Targets: Infosys DSE (campus), IBM (dream company), Amazon SDE (long-term), AI-engineering/backend roles. Fifth-semester last exam stated as 22 December 2026; sixth semester expected from 10 January 2027. First full execution day proposed 23 December 2026 — **Proposed**, pending season approval.

## Foundation timeline (original stages — historical planning references only)

| Stage | Original target window | Scope |
|---|---|---|
| Prologue / Level 0 — Protect academics | 1–21 Dec 2026 originally (last exam stated 22 Dec) | Examinations/CGPA first; organise Python/VS Code/Git; no new courses |
| 1 — Independent Programmer | 22 Dec 2026 – 15 Jan 2027 | Python fundamentals, complexity, arrays/sorting/hashing, Git/Linux |
| 2 — Pattern Hunter | 16 Jan – 15 Feb 2027 | Prefix sums, two pointers, sliding window, binary search, stack/queue/heap, SQL basics |
| 3 — Algorithm Strategist | 16 Feb – 15 Mar 2027 | Recursion/DP basics, strings/linked lists/trees, OOP/SOLID, FastAPI |
| 4 — Advanced Problem Solver | 16 Mar – 30 Apr 2027 | Graphs, shortest paths, DSU, advanced DP, bit manipulation, segment trees |
| 5 — Placement Warrior | May – Jun 2027 | Infosys PYQs, 3-hour unseen mocks, DBMS/OS/CN/OOP, aptitude, résumé defence |
| 6 — Campus Challenger | Jul – Aug 2027 | Campus drives (Infosys DSE if offered), backups |
| 7 — Production Engineer | Sep – Oct 2027 | LLD, system design, AWS, Docker/CI-CD, production AI project |
| 8 — Amazon Challenger | Nov – Dec 2027 | Advanced mixed DSA, timed assessments, Leadership Principles + STAR |
| 9 — Professional Engineer | Jan – May 2028 | Full mocks, SDE/AI applications, close weaknesses, graduate |

First milestone June 2027; campus recruitment seventh semester; final milestone May 2028. **Season 01 recommendation:** Independent Programmer — exact grouping/dates Open below. The original weekly plan (3h × 5 days) is historical only; the current normal active-day target is 4h 30m planned (`PRODUCT_SPEC` §2), not an assumption of seven mandatory days per week.

## Campaigns (master scope)

### DSA Mastery
**Canonical deep track (arrays): [DSA_ROADMAP.md](DSA_ROADMAP.md)** — validated Infosys SE & DSE Array Hybrid Mastery curriculum (Vol.1 Master Curriculum tasks 001–100 + Vol.2 Questions 101–200; prerequisite-ordered modules, CORE→TRANSFER→GAP→BLIND, 1/3/7-day mastery gates), with beginner→medium gap validation in [DSA_VALIDATION.md](DSA_VALIDATION.md) (cliffs flagged at Vol.1 054→055 stack entry and 061–063 recursion→DP bridge, Vol.2 entry task 101; hybrid-transfer bridges otherwise verified). Arrays are the deep track; strings/trees/graphs/wider DP continue on the Bronze (arrays, sorting, hashing) → Silver (prefix sums, sliding windows, two pointers) → Gold (greedy, binary search, stacks, heaps) → Platinum (array DP, hybrid patterns, PYQs) → Diamond (strings ~15, linked lists ~10, trees ~25, graphs ~25, broader DP ~25) → Master (backtracking/tries ~15, number theory/DSU/range ~20) → Legendary (~40 Amazon-style mixed unseen) ladder. ~375-problem expansion remains a flexible long-term target, not a requirement.
Combat rule: understand → attempt independently 20–40 min without AI → identify pattern → implement without generated solution code → defend correctness/complexity/edge cases → revisit at 1/3/7 days. “Mastered” means solving independently again and transferring the technique. Question-level assignments, revision scheduling, and mastery tracking are **Future**; V1 validates campaign-level daily work only (`LIFE-04`).

### AI Engineering
**Canonical source: [AI_ROADMAP.md](AI_ROADMAP.md)** — the CampusX AI Engineering Roadmap (16 levels L0–L15 in 7 phases, 286 sessions, each level ending in a buildable project; saved in full 2026-12-20: modules, session counts, prerequisites, interview/on-the-job weights, capstones, and the 14-project portfolio spine). Ascend's AI Engineering campaign will be restructured from that source when season dates are planned (see the analysis in AI_ROADMAP.md for the dependency graph and gaps vs the previous generic chain). **Owner decision (2026-12-20): Ascend's AI Engineering campaign starts at L1 LLM 101.** L0 Software Engineering Fundamentals is out of scope for this campaign (software/Python fundamentals belong to The Foundation campaign and the Python primary track). The app's AI Engineering curriculum now follows L1-L15 from this source across `frontend/lib/roadmap.ts`, the backend seed, and the Campaigns page. HeroRAG is an immediate project-learning reference (see L4/L5/L10/L14 lineage in AI_ROADMAP.md). Exact season grouping/dates/durations/weights: **Open** (date planning pending). Ascend itself remains LLM-free in V1.

### Amazon-Level Engineering
Git/Linux/testing/clean code; OOP and SOLID/DRY/KISS; patterns (Factory, Strategy, Observer, Builder, Singleton, Adapter); LLD; system design (load balancing, caching, queues, replication, sharding, consistency, idempotency, retries); challenges from parking lot/library/cart/notifications to URL shortener, rate limiter, file storage, job queue, AI inference API.

### AWS Cloud
Practical AWS Skill Builder use (not certificates alone), billing alerts, least privilege, cleanup. Areas: Console/CLI, IAM, billing, EC2/SSH, S3, VPC, RDS, DynamoDB, Lambda/API Gateway, ECS, SQS/SNS, CloudWatch, KMS/Secrets Manager, Bedrock, infrastructure as code.

### Core CS + Aptitude
DBMS (keys, normalisation, ACID, indexes; SQL joins/grouping/subqueries/CTEs/window functions); OS (processes/threads/scheduling/deadlocks); networks (TCP/UDP/HTTP/DNS/OSI/REST); quantitative aptitude; reasoning; verbal/pseudocode/written English. Aptitude supports service-based/backup routes; independent coding remains central.

### Communication + Leadership
Compulsory in normal seasons, ≥30 planned minutes/day. Fluency, clarity, concise explanation, pace, pauses, modulation; repetition over variety. Progression: 60-second intro → explain a concept simply → explain a project without notes → think aloud on DSA → defend decisions → realistic mocks. Prepare 8–12 genuine STAR stories (later 20–30); never invent metrics. Leadership Principles (Amazon's 16) are study content only. Daily V1 validation uses the three spoken-practice questions (`LIFE-04`); detailed exercises are owner-supplied later.

### AI-assisted Development (working method, not a tracked campaign)
Requirements → design → generate selectively → review → test → debug → deploy. DSA hints only after independent attempt; AI output never substitutes for understanding.

### Project Inventory (upgrade existing — no unnecessary new projects)
**Bastion Shield** (mechanisms, automated tests, MCP, threat model); **HeroRAG** (hybrid retrieval, golden dataset, regression tests, quality/latency/cost measurement); **SwasthAI** (architecture, safety, API tests, deployment docs/defence). Demonstrate engineering, AI, cloud, system design, testing, teamwork, ownership.

### Side Quests (opportunistic, never at the mission's expense)
Hackathons roughly every 4–6 weeks when appropriate (AI eval/security/backend/cloud focus); internships twice-weekly search (AI/backend/SDE); open-source docs/bug-fixes then meaningful contributions; college/clubs/IEEE/networking; gaming/movies/friends, sleep, exercise, meals, flexible recovery — without guilt and never compelled overwork.

### Career & Ship (daily hunt-and-ship block, added 2026-12-24)
**Canonical source: owner decision 2026-12-24** — a fourth daily commitment (45m, continuous, **non-compulsory** so it never gates fulfilment, continuity streaks, or accountability): opening research (startups/product first, contests/programs by calendar), tailored applications + follow-ups, application-tracker upkeep same-day, and a Sunday ~15m tech-news deep-scan. Git evidence rule: DSA/AI days end with meaningful commits pushed (target **≥5/day** — DSA solutions/notes + project chunks; floor **1/day** so no GitHub calendar day is blank) and the count is logged in the Journal; empty/spam commits are banned. GitHub shades are relative to the owner's own graph (no fixed universal threshold; at the 2026-12-24 calibration of ~12.6 commits/active day, steady 5/day reads light-mid and strengthens as blank days disappear). Guidance companion: the first hour of the AI Engineering block is implementation-only (build today's chunk before new theory). Supersedes the “internships twice-weekly” Side Quests cadence during application windows; see the two-track strategy in `DECISION_LOG.md`.

## Seasons — how roadmap becomes time

A season is a time-bounded prioritisation of ongoing campaigns, not a campaign itself. At most two primary campaigns at once; Communication continues compulsorily. Future seasons retain, focus, or introduce campaigns per approved plans. Season/curriculum records are versioned owner-approved data — UI components never hardcode curriculum details. Future-season visibility is locked/upcoming until eligibility + explicit owner activation rules are approved (**Open**).

**Season 01 (Open specifics):** recommended as Independent Programmer with DSA Mastery + AI Engineering primary and Communication compulsory. Unapproved: exact start/end dates, total planned days, whether Levels 1–2 are grouped into one season, weekly eligible-day pattern, and capacity assumptions for college vs vacation periods. Illustrative ranges seen in mocks (e.g. Dec 23–Jan 15; Dec 23–Feb 15) are **not** decisions. Effective Day 1 mechanics: `TIME-07`.

**Season end & next season (implemented):** A season's plan is editable only while it is a draft during onboarding review; acceptance locks it. The effective end is the approved deadline shifted by protected dates inside the window, or the date the approved planned-eligible-days count is reached (protected/non-working dates don't count). The first opening after the effective end auto-completes the season (completion date = effective end), shows a season summary (eligible days, finished missions by outcome, validated commitments), and prepares a next-season draft copied from the finished configuration — with **no invented dates** — for the owner to edit and accept. The owner may also end a season early via `POST /seasons/complete` once today is finished and no reconciliation is pending. A future start date shows a “starts on” state with no mission until that date.
