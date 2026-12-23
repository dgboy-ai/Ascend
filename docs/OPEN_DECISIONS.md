# Open Decisions

Every unresolved question, proposal, and gate. **Open** = no answer may be invented during implementation. **Proposed** = plan/agent recommendation awaiting explicit owner approval. Dependencies determine order (see [../plan.md](../plan.md) gates).

## Escalation — E3–E5 resolved 2026-12-19 (`ACCT-08…10`)

Thresholds, states, entry actions, restoration, segmentation, and season-end behaviour are Confirmed in the Rulebook. One definition remains open:

| ID | Decision needed | Status / notes |
|---|---|---|
| OD-ESC-01 | Definition and source of *approved non-working days* in `ACCT-07` eligibility (standing weekly pattern? per-season schedule? recorded exceptions?) | **Open** — belongs to weekly-availability/season planning; do not assume weekends. |

## Metrics (`OD-MET-*`)

| ID | Decision needed |
|---|---|
| OD-MET-01…06 | **Resolved 2026-12-19:** zero denominator = Not applicable (`M-02`); streak qualifications (`M-07/M-08`); heatmap levels/states (`M-09`); Season Day/Days Left/adjusted-end arithmetic (`M-10`); report windows (`M-11`). Inputs they depend on (season total/weekly eligibility) remain under `OD-SEA-*`. |
| OD-MET-07 | Accountability headline count definitions: Backlog/Missed/Recovered aggregation scopes, correction effects (`M-14`). |
| OD-MET-08 | Protected summary counting (dates vs intervals vs durations; category switches) (`M-15`). |

## Seasons and curriculum (`OD-SEA-*`)

| ID | Decision needed |
|---|---|
| OD-SEA-01 | Season 01 approved name, start/end dates, total planned days, whether Levels 1–2 are grouped, and effective activation date. Mock ranges (e.g. Dec 23–Jan 15, Dec 23–Feb 15, “Independence”, 24/40 days) are illustrative only. |
| OD-SEA-02 | Weekly eligible-day pattern and realistic capacity (college vs vacation, rest days) — interacts with `OD-ESC-01`, `OD-MET-05`. |
| OD-SEA-03 | Season completion, transition, campaign swapping/retention, future-season unlock criteria, and backlog treatment across transitions (backlog itself never auto-deletes, `ACCT-04`). |
| OD-SEA-04 | Detailed imports: 200-question DSA collection, day-level AI/Communication curriculum references. V1 daily tracking remains campaign-level regardless. |
| OD-SEA-05 | Curriculum weighting/effort attribution if ever promoted from **Future** (fixed versioned effort with canonical IDs). |

## UX details (`OD-UX-*`, `OD-JRN-*`, `OD-MON-*`)

| ID | Decision needed |
|---|---|
| OD-UX-01 | First-launch interrupted-onboarding resume granularity. `plan.txt` §4 resume-from-last-durable-step is **Proposed**; core accept/persist behaviour is Confirmed. |
| OD-UX-02 | Reference screens still to be supplied/reviewed: validation three-modal flow, completed Today, unresolved/reconciliation Today, protected-active Today, protected activation controls. |
| OD-UX-03 | Report amendment flow screens (correction entry, reason capture, amended/original viewing transitions). Rules (`LIFE-09`, `REP-03`) are Confirmed; screens are not. |
| OD-UX-04 | Accountability modal row destination (Proposed: Mission History evidence) and Mission History day-detail layout. |
| OD-UX-05 | Sidebar dimensions/animation values (plan proposes 82% / max 360px / 280ms) and swipe-vs-button finalisation. |
| OD-JRN-01 | **Resolved:** plain text in V1 (markdown markers are plain text; attachments are Future). |
| OD-JRN-02 | Journal J2 sub-detail: entry timestamp behaviour in editor (auto IST creation, display-only chips proposed; separate edited-at). **Open** (minor). |
| OD-JRN-03 | **Resolved:** multiple entries per day allowed; Calendar filters by IST entry date. |
| OD-JRN-04 | **Resolved:** entries editable; deletion requires confirmation. Title-required sub-decision remains **Open** (front-end demo currently: body required, title optional with fallback). |
| OD-JRN-05 | Journal J6: search scope (proposed title+body contains), calendar/bookmark view scope. **Open** (minor). |
| OD-JRN-06 | **Resolved:** autosaved drafts, kept separate from saved entries. Dictation and journal-specific export formats remain **Open** (Settings JSON export includes journal). Journal never feeds rules/metrics (Confirmed). |
| OD-MON-01 | **Resolved:** `VISIT-01` Confirmed (first authenticated foreground visit per IST date; background/worker/push excluded). Offline visit semantics follow `OD-ARC-01`. |
| OD-MON-02 | Protected modal: removal of mock “View Full History” route and month selector (plan §10 states neither in V1) — **Proposed** pending acknowledgement. |
| OD-MON-03 | Streak/Discipline modal *contents* beyond evidence lists (await `OD-MET-02/03`). Presentation pattern is Confirmed. |

## Protection leftovers (`OD-PROT-*`)

| ID | Decision needed |
|---|---|
| OD-PROT-01 | Initial activation free-text reason: mandatory, optional, or category-only? Mandatory short reason is Confirmed for *renewal* (`PROT-02`); `plan.txt` §8 wording extends it to each activation/switch — reconcile explicitly. |
| OD-PROT-02 | Future-scheduled protection: deferred in V1 pending need. |
| OD-PROT-03 | Expiry/renewal reminder exact timing and delivery guarantees (caps and quiet hours resolved in `NOTIF-01/02`; also `OD-NOT-01`). |

## Notifications (`OD-NOT-01`)

**Resolved:** at most one unstarted-mission and one unfinished-mission reminder per day, no floods (`NOTIF-01`); quiet hours **22:00–08:00 IST**; normal reminders suppressed in protection, expiry reminder allowed before quiet hours (`NOTIF-02`). **Still Open:** exact trigger times, channels/permissions/deep links/dedupe mechanics, lock-screen privacy — and push compatibility must be **tested on the owner's phone** before committing to a delivery mechanism (FCM/web-push remains the proposed stack, ADR-0001). No failure may be inferred from reminder timing (`TIME-06`).

## Architecture and operations (`OD-ARC-*`) — all must close before schema/API work

| ID | Decision needed |
|---|---|
| OD-ARC-01 | **Scope resolved:** online-first V1 with cached read-only state; offline mutations/sync deferred. Remaining: cache mechanism details, device-reported timestamp reconciliation and offline protection/visit handling if offline writes are ever promoted (`TIME-04` principle Confirmed). |
| OD-ARC-02 | Deployment target, hosting/region/cost limits, domain/TLS, device push feasibility (**test on owner's phone first**). Authentication direction resolved: secure single-owner account, no public registration — mechanism/session details Open. (Database technology resolved — PostgreSQL, ADR-0001.) |
| OD-ARC-03 | Data model, API/read-model contracts, transaction/idempotency design, worker design, cache-projection criteria — after `OD-ESC-*`, `OD-MET-*`, `OD-SEA-*`. |
| OD-ARC-04 | **Decided:** daily automated backups with tested restore and an explicit retention policy (retention duration/RPO/RTO values Open); export = complete JSON + readable CSV reports. Still Open: account/data deletion and deliberate-reset semantics (reset must never be a casual discipline bypass; onboarding-repeat reset path is Confirmed to exist in principle). |
| OD-ARC-05 | Observability stack and alert thresholds; measured performance targets (plan figures are proposals, not commitments). |
| OD-ARC-06 | Version selections (frameworks/libraries) and delivery pipeline, verified at build time — not recorded here as decisions. |

## Profile / Settings (`OD-PRO-*`)

Profile fields and Settings organisation are implemented in the front-end stand-in (editable profile incl. portfolio; protection/preference/export controls). Remaining: backend sync of the same fields and final Settings detail with the data slice. Owner facts are in [Curriculum](CURRICULUM.md). Settings hosts protection controls (`PROT-10`), notification preferences, privacy/export/backup entry points.

## Future (explicitly out of V1)

Topic/question-level assignment and tracking, spaced-repetition scheduling, curriculum weighting/mastery proof, chapter assessments, finer analytics, communication recording/review, adaptive scheduling, evaluated personal ML/LLM features, native-app integration, and scale-out infrastructure (queues/caching beyond the proposed monolith) — each requires deliberate promotion with its own evidence/definition decision.
