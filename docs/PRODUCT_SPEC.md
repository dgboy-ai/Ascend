# Product Specification

Canonical rules live in the [Rulebook](RULEBOOK.md) (IDs `LIFE-*`, `TIME-*`, `PROT-*`, `ACCT-*`, `REP-*`); metric definitions in [Metrics](METRICS.md); screen/interaction detail in [UI/UX](UI_UX.md). This document owns scope, page inventory, and workflows only — it restates no rule text.

## 1. Product definition — Confirmed

Ascend is a private, single-owner, mobile-first personal growth operating system that executes Project Ascend (see [Curriculum](CURRICULUM.md)): a persistent, time-aware, rule-based system for learning commitments, campaigns, daily missions, progress, discipline, accountability, and historical records. It is not a generic to-do app, leaderboard, chatbot, or demo.

Guiding principles (Confirmed): build for real daily use; reliability, correctness, maintainability, smooth mobile UX; every displayed metric has a legitimate stored-record source and deterministic calculation; never fabricate progress, activity, or statistics; no external LLM/ML dependency in V1; simple architecture without compromising data integrity; design for failure, persistence, observability, and recovery from the start.

## 2. V1 scope and non-goals — Confirmed

**In scope:** private single-owner installable phone-first experience (laptop-responsive); versioned master curriculum and season acceptance; campaign-level daily commitments; one mission clock; honest three-question validation; closure reports; time-aware catch-up; manual Protected Time; mandatory reconciliation; bounded backlog recovery; deterministic Monitor metrics; standalone Journal; Profile; Settings; Notifications; sidebar roadmap access.

**Normal V1 daily plan:** DSA Mastery 120 planned minutes with 2–3 self-chosen questions (baseline two), AI Engineering 120 planned minutes, Communication 30 planned minutes and compulsory. Totals/counts are always derived from the day's assignments, never hardcoded (`M-01`, `M-02`). Planned minutes are estimates; actual learning time is not measured (`TIME-06`).

**Explicit non-goals (V1):** individual DSA question IDs/names, per-subtopic progress, chapter/mastery percentages, assigned revision schedules, per-task clocks or pause/resume, continuous surveillance or productive-time inference, mandatory assessments, XP/achievement scores, LLM/external AI calls of any kind for essential features, journal analysis, public signup. Topic/question-level tracking and adaptive scheduling are **Future**.

## 3. Page inventory — Confirmed structure

Primary bottom navigation (unified shell, see [UI/UX](UI_UX.md)): **Today · Campaigns · Monitor · Journal**. Left sidebar (hamburger and/or swipe): Project Ascend (master roadmap), Profile, Settings, Notifications. Header bell opens Notifications; no fake unread badge.

| Page/area | Purpose | Canonical detail |
|---|---|---|
| First launch | Roadmap + Season 01 recommendation + explicit accept; one-time unless deliberate reset (reset semantics **Open**) | `LIFE-*`, UI/UX §States |
| Today | Current operational date: greeting/clock, season/Day N, mission state, planned effort, validated/assigned + progress, commitment cards, Start / ongoing message / Finish / View Report, protected status, unresolved-work/reconciliation gate | `LIFE-*`, `PROT-*`, `ACCT-02` |
| Campaigns | Active season campaigns, priorities, daily allocations, read-only curriculum details; future seasons locked/upcoming; Next Milestone from Monitor deep-links here | [Curriculum](CURRICULUM.md); unlock/transition rules **Open** |
| Monitor — Overview | Season card (name, original/effective dates, Day N / Days Left), Attention Needed (exceptions first), Mission Status (Missions Finished `M-05`, Backlog), Season Fulfilment split + Last-7-days strip (approved for testing 2026-12-19; formulas in [Metrics](METRICS.md)), Next Milestone. Today's commitment statuses live only in Activity (deduplicated 2026-12-19) | [Metrics](METRICS.md) |
| Monitor — Activity | Today's mission snapshot (state, outcome, start/finish, elapsed wall-clock, commitment statuses); Recent Activity where **View All → Mission History**; separate **Daily Reports** entry | `REP-*`, `M-05` |
| Mission History | Dated mission records incl. unresolved, never-started, acknowledged (Missed/Unrecorded), protected/archived dates; attempts, validations, corrections, recovery evidence, linked reports | `ACCT-*`, `LIFE-09` |
| Daily Reports | Newest-first saved reports; All / 7 days / 30 days filters; report detail with amendment viewing | `REP-*` |
| Monitor — Discipline | Commitment + Communication streak cards; Daily Involvement, Accountability, Protected Time cards — each opens a compact detail modal (no extra primary pages) | [Metrics](METRICS.md), UI/UX §Modals |
| Journal | Standalone private diary; no analysis, scoring, or rule-engine input | Scope details **Open** (`OD-JRN-*`) |
| Project Ascend | Complete **ten-campaign** master roadmap as expandable campaign cards (objective + curriculum per campaign), motivational hero (target May 2028); original stage windows shown only as a collapsed historical reference — never as the season schedule. Roadmap (what) is separate from seasons (when) | [Curriculum](CURRICULUM.md) |
| Profile | Editable owner facts (name, headline, program, institution, CGPA, graduation, semester, primary language, career targets, about, links; avatar photo/gradient); display name feeds Today greeting (`TIME-05`) and sidebar preview | Local stand-in persistence until backend profile slice |
| Settings | Preferences, protection activation/renewal/deactivation controls, notifications, privacy/export | `PROT-10`; deletion/reset semantics **Open** |
| Notifications | Reminders + in-app history; no failure inferred from reminder timing | Triggers/timing **Open** (`OD-NOT-01`) |

## 4. Core workflows

1. **First launch** — resolve IST now; present the full roadmap and recommended Season 01 (DSA Mastery + AI Engineering primary, Communication compulsory) with timeline, objectives, and daily commitments; explicit **Accept Plan & Start Season 01** persists the effective activation date (`TIME-07`) and routes to Today. Never repeated on refresh/errors/reopens. Interrupted-before-accept resume granularity: **Proposed** in `plan.txt` §4 (`OD-UX-01`).
2. **Daily execution** — Today presents the assigned operational date's mission. Start (`LIFE-02`) enables validation (`LIFE-04/05`); Finish (`LIFE-06`) closes and auto-generates the report (`REP-01`). Reopening at any point restores the exact persisted state; backend errors show a truthful error/retry state and never fabricate onboarding or a fresh mission.
3. **Day rollover** — at IST midnight the mission's normal window ends (`TIME-02`). Unclosed work becomes provisional `Unresolved`/`Never-started` (`ACCT-01`); catch-up processing (`TIME-03`) enumerates missed dates without inventing events.
4. **Next-day reconciliation** — previous unresolved work is shown on Today and blocks the next normal Start until finalised (`ACCT-02/03`). Finalisation may create backlog (`ACCT-04`), from which at most one recovery assignment joins a later day's locked set (`ACCT-05`).
5. **Protected days** — manually activated in Settings; Today shows protected status/expiry and no normal Start; already-started missions follow `PROT-06`; history appears in the Protected Time modal (`PROT-10`).
6. **Review** — Monitor Overview/Activity/Discipline present derived views; every number traces to [Metrics](METRICS.md) definitions. Journal writing never affects any rule.

## 5. Persistence principle — Confirmed

The database is the authoritative source of truth. Closing the app, refreshing, restarting phone or backend, or missing a scheduled job must never reset progress, repeat onboarding, duplicate a mission/report/backlog entry, or invent timestamps. Idempotent mutations and catch-up semantics: `TIME-03`, `LIFE-02`, `LIFE-06`, `ACCT-04`.

## 6. Out of scope for this baseline

The first backend slice (auth, schema, Today lifecycle, reports) was implemented 2026-12-20 after owner direction to start the backend; see [Data Model](DATA_MODEL.md), [API Spec](API_SPEC.md) and `backend/README.md`. Deployment choices, export/deletion/reset semantics, and unresolved metric formulas remain **Open** — see [Open Decisions](OPEN_DECISIONS.md) and [Architecture](ARCHITECTURE.md).
