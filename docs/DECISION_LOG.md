# Decision Log

Dated record of rulings and their effect on the documentation set. Canonical current rules live in the [Rulebook](RULEBOOK.md); this log is history, not a second rulebook.

## 2026-12-19 — Product framing and stack direction

- Ascend defined as a private single-owner operating system for Project Ascend (to May 2028): persistent, time-aware, rule-based; no fabricated metrics; no LLM/ML in V1.
- Proposed direction recorded (not frozen): Python/FastAPI/PostgreSQL/SQLAlchemy/Pydantic modular monolith + mobile-first Next.js. At that time PostgreSQL-vs-SQLite and hosting/auth/offline choices remained **Open** (`OD-ARC-01/02`) — see [Architecture](ARCHITECTURE.md). (PostgreSQL choice later resolved: ADR-0001 entry below.)
- Working method fixed: propose → discuss trade-offs/edge cases → owner approves → implement incrementally with tests. No code before approval.

## 2026-12-19 — Initial lifecycle spec (v0)

Owner supplied the UX/application-lifecycle specification (first launch, Today before/after start, validation, finish, next-day handling, pages, persistence). It was treated as a draft, not a contract. Review identified the state taxonomy (first launch / not started / ongoing / partial / finished / unresolved / protected / recovery) and deferred operational-day cutoff and recovery rules.

## 2026-12-19 — A–C frozen: mission lifecycle, validation, closure (R1–R10)

- Start mandatory before validation; start recorded once, never casually reset (`LIFE-01/02`).
- Atomic three-answer validation; ≥2 Yes passes (2/3 vs 3/3 preserved); unlimited failed retries with immutable history; validated locks (`LIFE-04/05`).
- Communication questions confirmed: spoken practice / mistake review / repetition with improvement.
- Validation, all-validated milestone, and closure are distinct events (`LIFE-01`).
- Incomplete closure allowed; Communication compulsory for *fully successful* only. Early finish allowed (honest self-validation; elapsed is never productive time).
- All-validated-but-unclosed requires later closure/reconciliation; extra work is optional generic Yes/No (`LIFE-06`).
- Report auto-generated at closure; original preserved; corrections only as audited, reason-mandatory amendments that cannot become retrospective completion (`LIFE-09`, `REP-01/03`). Normal validation ends at closure.
- Outcome taxonomy: `Fully fulfilled` (canonical) / `Partially fulfilled` / `Zero validated`; open past-date = `Unresolved` with no outcome (`LIFE-07`).
- Accidental start vs incorrect timestamp distinguished: the press stands; only factual timestamp errors are correctable, never to improve performance.

## 2026-12-19 — Today display rulings

Compact IST date/time with per-minute local refresh; greeting from persisted profile name (never hardcoded) with IST hour boundaries; mission-state pills `Not started / In progress / Finished / Unresolved` with outcome shown separately; unchanged layout after Start with non-clickable encouragement message and recorded start + elapsed wall-clock; Finish secondary-then-primary pattern; one-decimal percentage formatting with assigned denominators; AI subtitle removed; validation appearance per state; finished missions show View Report; backend errors never fabricate state. Details: [UI/UX §2](UI_UX.md).

## 2026-12-19 — Daily Report flow (F1–F10)

Aggregate failed-attempt count on the report (per-campaign/attempt detail in Mission History; failures never reduce outcome); validated rows show accepted Yes fraction; consistent elapsed-wall-clock terminology with IST timestamps; “Correct a detail” entry, amended/original viewing; Mission History contents incl. unresolved/never-started/protected rows; contextual Back behaviour; warnings name all incomplete commitments; cancel paths persist nothing; newest-first All/7/30-day browsing with honest empty states. Canonical: `REP-*`, `LIFE-09`.

## 2026-12-19 — Monitor presentation frozen (Q1–Q5)

View All → Mission History; Daily Reports separate. Commitment labels `Validated / Not validated / Pending` (→ `Incomplete` at closure). State/outcome separation everywhere. Streak cards open compact detail modals. Protection manually activated; system records interval facts; expiry is time-based regardless of app opens. **Missions Finished = distinct closure events regardless of outcome** (`M-05`). Next Milestone deep-links to Campaigns season details. Unified shell/components. Calculation logic explicitly remains open.

## 2026-12-19 — Time management (T1–T8)

Fixed IST midnight operational day (non-configurable V1); single operational-date concept for mission records/streaks/heatmaps/reports/filters, Journal calendar date separate; mission attribution to assigned date with stale-Start rejection; hybrid logical-state + catch-up + durable scheduled processing (correctness independent of any midnight job); UTC instants displayed in IST, server timestamps authoritative online, device-reported offline times labelled and reconciled; no compulsory intra-day deadlines; effective activation anchor separate from roadmap dates; whole-minute (floor) elapsed, no negative/invalid orderings, inclusive filter windows subject to metrics. Canonical: `TIME-*`.

## 2026-12-19 — Protected Time (PT1–PT4 + coverage/admin 1–10 incl. early deactivation)

Manual uniform modes; excuses remaining obligations without prohibiting learning; pauses streaks and the season counter (effective deadline shifts, original roadmap and external deadlines preserved); existing backlog/records untouched. One operational date per activation (expiry next midnight), precise interval timestamps, deliberate renewal with short reason, no retroactive coverage, no future scheduling in V1 (deferred). Already-started missions: preserved, voluntary validation/closure allowed, protected outcome/reporting, archived unclosed at midnight with no fabricated closure/report/backlog and no post-midnight validation. Activation before Start bars starting that date. Early deactivation ends the interval (duration recorded) but the date remains protected. One active interval; switching recorded; multiple intervals = one protected day. Audited corrections only. Expiry reminders subject to notifications session; offline activation deferred to architecture. Canonical: `PROT-*`.

## 2026-12-19 — Accountability foundations (AC1–AC6) and edge cases 1–13 (frozen)

Provisional `Unresolved`/`Never-started` classifications; reconciliation **required before the next normal Start**; late closure with actual timestamp; late validation only via attested reconciliation (actual submission time + reason, never backdated, never next-day learning); never-started days bulk-acknowledgeable into `Missed` vs `Unrecorded` (both backlog-generating from the historical core plan, neither validation-crediting; only `Missed` is confirmed non-fulfilment, `Unrecorded` is not a confirmed avoidable failure), preserving origin and reason; backlog per outstanding commitment instance created once at final classification, never auto-deleted; recovery = distinct, capacity-capped (max one/day), previous-five-operational-dates priority then oldest overall, DSA→AI→Communication tie-break, denominator-included, one entry cleared per success, no duplicate from failure, deferral-with-reason before Start; protected interactions per `PROT-09`; no automatic confirmed failure from time passing. Canonical: `ACCT-01…05`.

## 2026-12-19 — Discipline detail modals (presentation)

Compact overlay pattern over the preserved Discipline page (scroll/X/outside-tap/Back close; loading/empty/error; no new primary pages). Daily Involvement: date-tap evidence detail; protected/unresolved distinguishable; intensity formula deferred. Accountability: review-only tabs; mock direct-completion affordances removed. Protected Time: full interval history with category space, status distinction, honest empty state. Proposal-level items carried into Open Decisions: first-visit recording semantics (`OD-MON-01`), modal row destination (`OD-UX-04`), removal of mock full-history/month controls (`OD-MON-02`).

## 2026-12-19 — Escalation definitions E1/E2

- **E1:** commitment-level and day-level failures tracked separately; acknowledged `Missed` confirms non-fulfilment but legitimate reasons may excuse it for *disciplinary escalation* without erasing history; `Unrecorded` is not a confirmed avoidable failure; failed attempts are not missed commitments; recovery-only incompletion is `Partially fulfilled` overall but not a missed core day (`ACCT-06`).
- **E2:** eligible day = scheduled in-season operational date excluding protected and approved non-working days (latter **Open**); unexplained absence = consecutive eligible dates after reconciliation with no qualifying recorded core progress and no legitimate explanation; any validated core commitment resets; protected pauses; app visit alone proves nothing; deliberate-avoidance admissions count; `Unrecorded` judged by its reason; provisional dates reconcile before escalation (`ACCT-07`).
- Thresholds, windows, states, restrictions, and consequences remain **Open** (`OD-ESC-02`).

## 2026-12-19 — Documentation baseline created

`plan.txt` v0.4 (owner-supplied snapshot, retained unchanged at repo root) reconciled into `plan.md` + `docs/` with Confirmed/Proposed/Open/Future statuses and cross-referenced canonical ownership. Discrepancies found during reconciliation are listed below — none was silently merged. UI images are **not** copied in this step: the owner will place them into `docs/design/` next; the [manifest](design/README.md) reserves named slots per page/state.

## 2026-12-19 — Technology stack accepted as direction; PostgreSQL decided (ADR-0001)

Owner accepted the proposed stack (Next.js/React/TypeScript + Tailwind CSS; Python/FastAPI/Pydantic; PostgreSQL/SQLAlchemy/Alembic; Python worker with PostgreSQL-backed jobs; TanStack Query; FCM/Web Push; structured logs + OpenTelemetry; Pytest/Playwright; Docker/GitHub Actions) and explicitly chose **PostgreSQL over SQLite from the start** for local development and production — fit for API + worker + historical reports + concurrent access + transactional rule processing, avoiding a later forced migration. Modular monolith + separate worker reusing one set of domain services; no duplicated frontend/backend business logic and no unnecessary infrastructure. Recorded in [ADR-0001](ADR/0001-accepted-stack-and-postgresql.md); [Architecture](ARCHITECTURE.md) updated accordingly. Technology choice ≠ architecture design: schema/relationships, transactions, idempotency, scheduler recovery, state transitions, metric correctness, deployment, auth, offline scope, versions, notification compatibility, and observability setup remain **Open**. Sequence reaffirmed: escalation rules and exact metric formulas first, then data model/API/failure-recovery design. No implementation begun.

## 2026-12-19 — Today checkbox visibility and bottom-nav dividers

Owner ruling during Page 1/Page 2 visual review: commitment checkboxes are **not shown at all until the mission session is started** (superseding the earlier disabled-before-start presentation in [UI/UX](../docs/UI_UX.md)); they appear on Start, lock when validated, and remain as record after finish. Bottom navigation gains vertical divider lines between items with a stronger top border and lighter (non-blurred) styling for smoothness on low-end devices. Campaigns Page 2 built to the same visual system (bold cards, glowing Day pill, smaller display typography after owner font-size feedback).

## 2026-12-19 — Monitor deduplication: Today's Commitments lives only in Activity

Owner review found Today's Commitments duplicated verbatim in Overview and Activity. Resolved: Overview keeps season + Mission Status counts + Next Milestone; the commitment-status list (record/evidence view) lives only in Activity. Page 1 checkbox visibility (hidden until Start) and divided bottom-nav styling from the same review round are recorded under the earlier entry above.

## 2026-12-19 — Overview additions approved for testing

Owner approved (subject to hands-on test feedback) three Overview additions beyond the frozen reference layout: **Attention Needed** card (exceptions first, derived from current record), **Season Fulfilment split** (Fully/Partially/Zero counts alongside Missions Finished), and a **Last 7 days** strip (per-date state tiles from confirmed classifications). Implemented in the front-end stand-in derived from the Today demo record; metric formulas for pace/streak/effective-end arithmetic remain Open (`OD-MET-*`). Also in this round: enriched site header (gradient logo tile + accent line), bolder card/nav borders, smaller display typography, hidden-until-start checkboxes on Today.

## 2026-12-19 — Plain-language time label; modal polish

Owner review: “Elapsed wall-clock” is hard to understand. Display label simplified to **Time taken** with the explanation “clock time from start to finish — not study time” (metric concept `M-03` unchanged). Finish/Report modals compacted (smaller type/padding, highlighted outcome/summary, status pills) after overlap feedback; checkboxes hidden until Start (recorded above). Front-end demo mission state is date-scoped to the IST operational date and rolls over automatically at midnight IST (previous day archived locally in the stand-in; real reconciliation behaviour remains `TIME-02`/`ACCT-02`).

## 2026-12-19 — Profile rebuilt as editable; sidebar tap fix; real unread badge

Owner review: Profile page was plain, non-editable, and missing additions. Rebuilt with gradient cover, glowing Class pill, avatar photo (locally resized upload) or gradient initials, highlight stats, and fully editable persisted fields (headline, semester, targets as chips, about, GitHub/LinkedIn). Sidebar preview now reflects the saved profile name/initials. Also fixed in this round: sidebar touch-end was swallowing taps on the profile card (only genuine leftward drags now close it); profile subtitle standardized to “Personal, academic and career details.”; header/sidebar notification badges render only from the actual notifications store (hidden at zero unread).

## 2026-12-19 — Project Ascend corrected: ten campaigns, roadmap ≠ schedule

Owner correction: the built page displayed only the Foundation timeline stages and presented original milestone windows as if finalized. Correct structure recorded: **ten campaigns** (Foundation, DSA Mastery, AI Engineering, Software & System Engineering, AWS Cloud, Core CS & Aptitude, Communication & Leadership, AI-assisted Development, Project Inventory, Side Quests), each with its own curriculum; a season contains selected portions of multiple campaigns in parallel with independently approved dates. Original windows are preserved as historical planning references only (collapsed details card), never primary deadlines. Page rebuilt accordingly with a motivational hero; no season dates, percentages, or unlock criteria invented. Actual DSA/AI/Communication curriculum planning together remains a season-planning prerequisite (`OD-SEA-*`).

## 2026-12-19 — Settings built deeply (protection controls live, not placeholders)

Owner review found the Settings page plain/stub-like. Rebuilt as functional local stand-in controls: Protected Time activate (category + required reason, blocked with guidance if today’s mission already finished), renew-for-tomorrow with reason, category switch recording prior interval end, early deactivation keeping the date protected, and IST-midnight expiry materialised on access. Preferences (mission/expiry/milestone reminders, quiet hours with times) persist locally; Privacy/Export downloads all local stores as JSON with record counts and no casual deletion. Today integrates active protection (suppressed Start before Start; protected pill while an already-started mission continues voluntarily), and Monitor’s Protected Time modal now lists the same real intervals with per-category covered-date counts. Reminder delivery/timing and offline activation remain Open (`OD-NOT-01`, `OD-ARC-01`).

## 2026-12-19 — Backend architecture review: proposed data model + API outline

Owner approved the two pending metric interpretations (excused incomplete = no streak credit, not a failure; heatmap shows involvement intensity alongside Protected/Unresolved status) and directed: no general Reset Progress button in V1 (deletion deliberate, confirmed, separate from accountability, export offered first); Season 01 content/dates/weekly availability stay configurable until the learning plan is finalized. Proposed (not yet approved/final) designs written: [Data Model](DATA_MODEL.md) — entities/relationships/constraints, transaction + idempotency design, midnight/worker recovery, and a frontend audit (every current store is browser-local demo data; nothing is backend-persisted today) — and [API Spec](API_SPEC.md) — endpoint outline, read models, mutation semantics. Database/API design now proceeds without finalizing Season 01 dates (stored as approved configuration). Stack direction itself was already accepted earlier (ADR-0001).

### Reconciliation discrepancies (plan v0.4 vs conversation)

| # | Discrepancy | Resolution recorded |
|---|---|---|
| R-01 | `plan.txt` §9 labels accountability edge cases 1–13 “proposed, pending acknowledgement”; the conversation explicitly froze them. | Conversation wins: Confirmed (`ACCT-01…05`). |
| R-02 | `plan.txt` §9 escalation sketch mentions “two avoidable failures”, rolling 7/30 windows, and a normal→caution→accountability→checkpoint pattern as discussed concepts. | Recorded as **Proposed** history only (`OD-ESC-02`); E1/E2 Confirmed definitions govern inputs. |
| R-03 | `plan.txt` §10 presents first-app-visit recording (D1) as settled; conversation left D1–D3 unanswered. | Downgraded to **Proposed** (`VISIT-01`, `OD-MON-01`). |
| R-04 | `plan.txt` §8 requires a short reason for “each activation/renewal/switch”; conversation froze mandatory reason for *renewal* (and modal records carry a reason field). | Initial-activation reason requirement **Open** (`OD-PROT-01`); category always recorded. |
| R-05 | `plan.txt` §11 presents zero-denominator daily fulfilment and streak *concepts* inside its metric contract. | Formula for assigned>0 is Confirmed (`M-02`); zero-denominator display and streak concepts are **Proposed/Open** (`OD-MET-01…03`). |
| R-06 | Season 01 name/dates/duration vary across mocks and plan illustrations (Independent Programmer vs Independence; Dec 23–Jan 15 vs Dec 23–Feb 15; 24 vs 40 days). | All treated as illustrative; exact season **Open** (`OD-SEA-01`). |
| R-07 | `plan.txt` §12 sidebar dimensions/animation and notification stack read as settled values. | **Proposed** (`OD-UX-05`, `OD-NOT-01`); only behaviour/destinations are Confirmed. |
| R-08 | `plan.txt` §4 interrupted-onboarding resume is fuller than the conversation ruling. | Behaviour **Proposed** (`OD-UX-01`). |
| R-09 | Older/detail screenshots (specific questions, chapter progress, streaks on Today, four-streak Discipline, Mark All Done) contradict frozen rules. | Superseded illustrations; enumerated in [UI/UX §6](UI_UX.md). Latest rules win per `plan.txt` §0. |
| R-10 | E1 introduces “approved non-working days” and legitimate-reason excusing, absent from `plan.txt` v0.4. | Recorded as Confirmed definitions (`ACCT-06/07`) with the term's source **Open** (`OD-ESC-01`). |

## 2026-12-23 — No fourth mandatory daily; internships/news as weekly Side-Quest cadence

Owner asked whether to add another mandatory daily skill (e.g. internship research/applications, news reading, or a skill from current “coding agents changed development” guidance) alongside DSA, AI Engineering, and compulsory Communication.

- **Ruled: no new mandatory daily commitment.** The core stays DSA + AI Engineering + compulsory Communication. A daily internship obligation manufactures fake applications on no-opening days and avoidable-failure debt; daily news reading is passive consumption with low proof value. Both dilute the core without building verifiable progress.
- **Internships/news live in Side Quests (non-compulsory):** internship scan + genuine-match applications twice a week (~30 min, already in the Side Quests roadmap areas); a short Sunday news/release-notes scan attached to weekly planning. Neither creates backlog, streak effects, or accountability events.
- **Revision (same day, after India-specific research):** the weekly framing understated the Indian fresher calendar. Summer-internship applications peak **Dec–Feb for a May–Jul start** (the owner is in that window now, halfway through 3rd year), and final-year placements run ~Jul 2027–Mar 2028. During those defined windows the internship/job hunt is a **daily tracked effort** (applications pipeline: target list, resume, applications sent, tests/interviews) — still outside Ascend’s core mission denominator/accountability, but not a casual weekly side quest. Outside the windows it reverts to weekly maintenance (resume/GitHub/LinkedIn upkeep). India context (2026 data): IT fresher hiring share down to ~24%, TCS FY27 intake 25k (lowest since FY20), entry-level demand ~30% of supply, specialised/AI hiring at premium pay heading to ~45–55% of campus hiring — proof-of-work (deployed project, internships, tests) is the differentiator, which this plan already builds.
- **Video-named 2027 skills are already embedded, not new dailies:** fundamentals/DSA (DSA campaign), system design (building/deploying Ascend), agent-direction + testing/evals (working method), writing (docs + one-page summaries), problem discovery with real users (deploy → onboard 5–10 users → fix what breaks), communication (already compulsory). Hiring data behind the video (2026 studies: junior code-intensive hiring down ~40% at Copilot-adopting firms; remaining junior roles screen for problem solving/communication/attention to detail) supports proof-of-work over added daily obligations.
- Revisit only if a season plan explicitly rebalances minutes (season plans remain editable configuration; this ruling changes no rulebook semantics).
- **DSA allocation + GitHub-green habit (owner ruling, 2026-12-24):** DSA stays **primary 120m** in Season 01 (no reallocation to maintenance-only). Project explainability is added **inside Communication** (teach-back rotation; the separately-decided 1-hour daily sprint remains the Jan–Mar deep block). New daily habit: **≥5 meaningful commits/day** (DSA solution + writeup, project chunks, tests/docs — never spam), logged in Journal (`github-green` tag) with a Sunday zero-blank-days check; targets also include first merged PRs in other repos (2026 baseline: 1,572 commits / 125 active days / 0 PRs merged) and Python share rising via Ascend backend work. DSA roadmap intake/validation recorded in [DSA_VALIDATION.md](DSA_VALIDATION.md): hybrid-transfer bridges verified; cliffs flagged at Vol.1 054→055 and 061–063, Vol.2 entry task 101; guidance-only update (no per-question tracking — V1 campaign-level validation unchanged).
- **Two-track internship strategy (Tier-2/3 reality, owner-supplied video + verified calendar):** main track = startups/product companies (year-round; deployed projects/portfolio over pedigree/CGPA) via LinkedIn/Internshala/Wellfound/AICTE/Y Combinator, applications daily in the Dec–Feb window; secondary track by strength = coding contests (HackWithInfy via placement officer, early-Feb registration for pre-final-year batch; Flipkart GRiD mid-to-late-June, resume-screening first), open source (GSoC 2027: orgs announced 18 Feb, discussions 18 Feb–14 Mar, proposals 15–30 Mar, max 2 proposals; LFX/CNCF Term 1: applications 3–16 Feb, term 8 Mar–28 May), and government backups (NeGD/MeitY final-year 75%+, NCCS 60%+ with college recommendation quarterly, DRDO labs per-lab; C-DOT restricted to top-30 NIRF — not pursued). Non-coding preparation that gates these: one-page resume + LinkedIn/portfolio profiles (screening rounds happen before any coding test), application pipeline tracking, short outreach writing to founders/team leads, placement-cell coordination and deadline discipline, open-source etiquette (issue/PR hygiene, asking in org channels, proposal feedback loops), eligibility/document readiness (marksheets, recommendation letters), and interview storytelling (project decisions: what was planned, what the agent built, what was caught/fixed).
