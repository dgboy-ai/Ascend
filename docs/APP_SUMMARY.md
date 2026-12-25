# Ascend — Complete App Summary (for AI assistants)

Snapshot date: 2026-12-24. Repo: `dgboy-ai/Ascend` (public). This document is the
single authoritative overview of what was built, why, how every page/logic works,
and current state. Canonical detail lives in `docs/RULEBOOK.md` (behavior),
`docs/METRICS.md` (metric definitions), `docs/CURRICULUM.md` (campaign content),
`docs/DECISION_LOG.md` (every ruling), `docs/API_SPEC.md`, `docs/DATA_MODEL.md`.

---

## 1. What Ascend is, and why it was built

Ascend is a **private, invite-only (default max 2 accounts), mobile-first personal operating system** for
one person's multi-year engineering campaign ("Project Ascend", Dec 2026 → May 2028).
It turns a long roadmap (DSA, AI engineering, communication, cloud, core CS,
projects, internship hunt) into **one honest mission per day**: start the day,
work, validate each commitment with three yes/no questions, finish, and get an
immutable daily report. Missed days are never hidden: they flow into
reconciliation, backlog recovery, and a graduated accountability escalation.

Why it exists (owner context, stated plainly):

- Owner: Divyansh Gupta, B.Tech CSE (AI & ML) 2024–May 2028 at ITM University
  Gwalior (Tier-2/3 India), CGPA 8.41. Target: independent software engineer
  credible for India 2027 internships/placements and beyond.
- Market reality he is compensating for: fresher hiring contracting, specialist/AI
  roles premium, Tier-2 pedigree discounted. His counter-strategy: deployed,
  explainable projects + daily DSA + internship pipelines + proof of consistency.
- His admitted gap: past projects (Bastion Shield, Orbit Sentinel, SwasthAI) were
  built hackathon-style with AI assistance and he "can't explain them properly".
  Ascend therefore enforces *doing + documenting + revising* daily, and adds
  explainability practice inside the Communication slot.
- Core product belief: **reliability over demo polish.** Every metric is derived
  deterministically from persisted records. Nothing is fabricated: no invented
  dates, no fake streaks, no green ticks without validation events.

Design principles (frozen):

1. Real daily correctness beats demo features; design for failure, persistence,
   observability, recovery.
2. Server time is authoritative; operational day is the IST calendar date.
3. Corrections happen only through audited amendments; originals are immutable.
4. Campaign-level validation only (no per-question tracking in V1 — see §15).
5. Simple architecture (no LLM/ML anywhere in the product; rule-based domain core).
6. Honest offline behavior: reads cached, mutations fail loudly, nothing pretends
   to have saved. Unsaved form work survives session expiry on-device.

## 2. Domain model in one picture

```
CurriculumVersion (v1, approved, content-hashed)
 └─ Campaign ×11 (canonical roadmap, seeded reference data)
Season (draft → planned → active → completed)
 └─ SeasonCampaign (the plan: mode primary/continuous, planned_minutes, is_compulsory)
OperationalDay (one per IST date; kind working/non-working/protected-covered)
 └─ Mission (unstarted → in_progress → finished; reconciled_at)
     ├─ MissionAssignment ×N (core from season plan + optional recovery)
     │   ├─ ValidationAttempt[] (immutable; source normal|amendment)
     │   ├─ focus_started_at / effort_minutes / effort_source (§8)
     │   └─ BacklogItem link when a core task is missed
     └─ DailyReport (immutable snapshot at close: outcome, elapsed, payload)
Parallel systems:
 ├─ ProtectionInterval + ProtectionCoveredDate (manual pause engine)
 ├─ BacklogItem (outstanding recovery debt) + FailureEvent (cause-classified)
 ├─ AccountabilityEpisode/Event (E3/E4/E5 escalation + restoration)
 ├─ JournalEntry + JournalDraft (daily log, autosaved draft)
 ├─ Notification (in-app; worker-delivered) · AppVisit (VISIT-01)
 └─ IdempotencyKey (safe retries) · AuditEvent
```

**Campaigns (canonical 11, `backend/app/services.py` `_CAMPAIGNS`):**
Foundation (Python fundamentals), DSA Mastery, AI Engineering (CampusX L1–L15,
see §14), Amazon-Level Engineering, AWS Cloud, Core CS & Aptitude,
Communication & Leadership, AI-Assisted Development, Project Inventory
(Bastion Shield / HeroRAG / SwasthAI), Side Quests, **Career & Ship** (added
2026-12-24: daily internship hunt + Git evidence, tracked-only, §8).

**Season 01 seed plan:** DSA Mastery primary 120m, AI Engineering primary 120m,
Communication & Leadership continuous 30m **compulsory**, Career & Ship
continuous 45m **tracked-only**. Owner's live Season 01 was accepted on
2026-12-24 with DSA edited to 90m. Future seasons (02 Builder … 07 Challenger)
are prefilled **planned** presets, all editable; dates optional (no date =
activates right after previous season completes; dated = that morning).
At most **2 primary** campaigns per season (enforced client + server).

## 3. Pages (frontend routes, `frontend/app/`)

- **`/login`** — Sign in / New account (invite-only registration; closes at
  `ASCEND_MAX_USERS`, default 2) / Forgot password (single-use recovery code generated while
  signed in; generic errors). Show/hide password pill (52px touch target).
  Handles `?next=` + `?expired=1` session-expiry returns, restoring stashed work.
- **`/onboarding`** — 4 steps, persisted server-side (`PUT /onboarding/step`):
  1. Welcome (season card chips derived from the actual draft — commitments
     count, planned total, chosen start date; neutral fallbacks, never invented).
  2. Roadmap: all 11 campaigns, one expandable at a time.
  3. Season review: editable plan (name/objectives/dates/minutes/Primary vs
     Continuous/Compulsory per campaign) with **Add/Remove any campaign** as a
     daily commitment (draft autosaves to `PATCH /onboarding/draft`; locked
     after acceptance). Accept activates the season, prepares today's mission
     unstarted.
  4. Future seasons: embedded planner pager (below), skippable.
- **`/` Today (home)** — the core loop (§5). Bootstrap routes: no session →
  login; onboarding incomplete → onboarding; future-start season → "starts on"
  state. Payload-driven commitment cards (unknown future slugs render generically,
  never skipped). Recovery task attaches at Start when backlog exists.
- **`/campaigns`** — live season plan (per-campaign minutes/mode chips), future
  seasons timeline, link to `/planner`. Load failures show error states, never
  fake-empty content.
- **`/monitor`** — Overview (commitment + communication streaks, season progress),
  Activity (date heatmap with involvement intensity + Protected/Unresolved
  markers, history list), Discipline (pending reconciliations, protection
  history, backlog, active accountability episodes). Daily **report modal**:
  outcome, time taken, planned total, per-task attempts + **effort planned vs
  actual with under-planned tasks flagged in red**.
- **`/journal`** — daily log CRUD (date, title, body, tags), debounced draft
  autosave + restore, server-side search/filter, payload limits enforced.
- **`/notifications`** — in-app list, mark read / read-all, visible retry on failure.
- **`/planner`** — standalone future-seasons editor: **one season card at a time**
  (Prev/Next + swipe + progress bar, no six-card scroll, sticky Save footer).
  Compact campaign rows, dates behind a disclosure, Add/Remove per season,
  **Follow-up / Returns / New badges** per campaign (computed live from preceding
  seasons; Season 01 arrives as `carryover_from`), cross-season date-overlap
  validation with pager jump to the offending card on error.
- **`/project-ascend`** — static view of the 11-campaign roadmap (curriculum text).
- **`/profile`** — display name etc. (`GET/PATCH /profile`), load-gated editing.
- **`/settings`** — preferences, Protection engine controls (activate/deactivate/
  renew), recovery-code generation, complete-season, JSON export, and the
  password-confirmed **fresh-start reset** (`POST /account/reset-fresh`, type
  `RESET`; offers export first; separate from accountability).
- **System pages:** branded `not-found` (real HTTP 404), `loading` splash,
  route `error.tsx`, `global-error.tsx` — friendly copy + collapsed technical
  detail; server data is stated safe. **PWA:** manifest (name, icons, shortcuts
  Today/Journal/Monitor/Future seasons), service worker shell cache (v3;
  navigations network-first, static cache-first, `/api/*` never intercepted).

Global chrome: `SiteHeader` (clock, notification bell with unread count, drawer
with real sign-out, stale-data amber marker when header refresh fails),
`BottomNav` (Today/Campaigns/Monitor/Journal; active tab derived from pathname
when no explicit prop), `ConnectivityBanner` (online/offline), `SessionHandler`
(central 401 → stash return path → login), `IstClock` (IST clock + elapsed tickers).

## 4. Frontend architecture

- Next.js 16.5.3 (Turbopack) + React + TypeScript + Tailwind CSS v4, mobile-first
  single-column max-width 430px shell.
- Single API client (`frontend/lib/api.ts`): same-origin `/api` base proxied by
  Next rewrites to `BACKEND_URL`; `cache: no-store`; CSRF + `Idempotency-Key`
  headers on mutations; in-flight GET dedupe; 25s timeout; typed `ApiError`
  kinds (auth/validation/domain/network/timeout/server/http) with friendly copy,
  domain codes, and 422 field arrays; malformed-200 guard. *No* hardcoded hosts.
- Device-local unsaved-work stash (`lib/unsaved.ts`): journal editor, profile
  form, onboarding plan, Today validation answers, settings protection form —
  restored after session-expiry re-login with a visible note.
- Shared curriculum source: `frontend/lib/roadmap.ts` (11 campaigns) +
  `frontend/lib/campaignSlugs.ts` (roadmap-id → backend-slug map used by both
  editors). Error UI system: `components/ErrorState.tsx` (`errorInfo`,
  friendly titles/bodies, full/section/inline variants, collapsed detail).

## 5. The daily loop (Today) — end to end

1. **Morning:** first authenticated foreground visit records `AppVisit`
   (VISIT-01, once per IST date). If today is protected, mission shows covered
   and cannot start. If past missions are unresolved, Start is blocked until
   reconciliation (§7). Recovery attaches at Start when backlog is outstanding.
2. **Start** (mandatory before any validation): one atomic start, idempotent
   replay safe (`Idempotency-Key`); mission = `in_progress`, `started_at` set.
3. **Work + focus:** each task card has **▶ Start focus** (first tap wins,
   idempotent) with a live ticking elapsed chip. No tap = effort attributed
   sequentially at validation (previous validated task or mission start → this
   validation). See §8.
4. **Validate** per task: tap card → modal with the campaign's three fixed
   questions (DSA/AI: wrote/documented, practiced, revised; Communication:
   spoken practice, mistake review, repetition-with-improvement; generic
   fallback for other campaigns). **≥2 Yes of 3 passes.** Failed attempts are
   immutable, retained, retryable, and never reduce fulfilment (they count in
   `failed_attempts`). Already-validated refuses normal re-attempts (409).
   Transport failures keep answers in the modal for retry — a failed request
   never fakes a failure result.
5. **Amend** (before closure only): audited correction of a validated task —
   mandatory reason, attestation the activity occurred before closure, full
   3-answer resubmission; original attempt preserved; a failing amendment
   returns the task to pending and clears its effort record.
6. **Finish:** allowed any time after start. Unfinished *gating* tasks require
   explicit incomplete confirmation. Closure atomically writes the immutable
   `DailyReport`:
   - **Outcome** (gating assignments only; tracked-only excluded):
     `fully_fulfilled` (all gating validated) / `partially_fulfilled` /
     `zero_validated`. All-validated ≠ silently closed; finish is explicit.
   - Unvalidated core tasks (non-tracked) create **BacklogItem** (outstanding)
     + provisional **FailureEvent**; validated recovery clears exactly one
     backlog item.
   - Payload snapshot per task: planned minutes, attempts/failed, focus start,
     validated-at, effort minutes/source/status (§8), plus mission elapsed
     (whole-minute floor, start→finish), validated/assigned counts (all tasks),
     planned total, `under_effort_count`.

## 6. Protection engine (manual pause)

Uniform **Holiday / Examination / Assignment / College** modes. One operational
date per activation with precise timestamps; expiry at next IST midnight.
Protected dates pause streaks/season counters and shift the effective season
deadline (while preserving original/external deadlines). Early deactivation
keeps the date protected; renewal needs an explicit short reason. An
already-started mission may continue/close voluntarily; an unstarted mission
cannot start on a protected date. Legitimately excused incomplete days carry
no avoidable-failure penalty and no streak credit.

## 7. Reconciliation, backlog, recovery, escalation

- **Classification:** `Finished`, provisional `Unresolved`, `Never-started`,
  `Protected`. Past unfinished/unreconciled missions block the next Start.
- **Reconciliation:** bulk-acknowledge each incomplete gating task as
  `Missed` (confirms avoidable non-fulfilment) or `Unrecorded` (not confirmed;
  still generates backlog), or `Excused` (dismisses backlog/failure). Tracked-only
  tasks never appear here. Historical core plan generates the backlog items
  (one per outstanding commitment, idempotent, never auto-deleted).
- **Recovery:** a distinct assignment attached at Start (not a replacement,
  not double credit), max 1/day. Pool: previous five operational dates'
  backlog, oldest first, then oldest overall; tie-break DSA → AI →
  Communication. Counts in the day's denominator; success clears exactly one
  backlog item. Deferral before Start with reason is allowed; failure creates
  no duplicate backlog.
- **Escalation (E3–E5)** on cause-classified failures (avoidable /
  legitimate-excused / unrecorded):
  - **Warning (E3):** first confirmed avoidable core failure.
  - **Accountability (E4):** 2 in one date, or 2 distinct dates within rolling
    7 IST calendar days.
  - **Checkpoint Recovery (E5):** 3 consecutive eligible unexplained days
    (after reconciliation).
  Restoration needs 1 / 2 / 3 consecutive fully-fulfilled eligible missions
  respectively, plus required acknowledgements. Protected days pause runs;
  episode segmentation prevents re-triggering from resolved history; season
  overdue during escalation preserves deadlines and blocks the next season.

## 8. Effort tracking + audit fixes (added 2026-12-24)

- Per assignment: `focus_started_at`, `effort_minutes`, `effort_source`
  (`focus` | `sequential`). Set at validation/amendment-pass; shown red when
  `effort < planned` ("under by Xm") in Today cards, Today report, and Monitor
  report. **Visibility only: outcome/fulfilment/streaks unchanged** (owner
  ruling: flags dishonest 1h-for-2h days in red without punishing speed).
- **Career & Ship is tracked-only** (slug-special-cased in the domain core):
  validated/displayed like others but excluded from outcome, backlog,
  reconciliation, recovery, and escalation — it can never gate a streak.
- **Audit fix:** reconciliation-closed reports previously counted elapsed
  wall-clock until reconciliation (inflatable by days); now capped at the
  operational date’s IST midnight.

## 9. Metrics (all derived, `docs/METRICS.md` owns definitions)

- **Commitment streak:** consecutive eligible dates ending in fully-fulfilled
  closed missions (incl. assigned recovery). **Communication streak:** same,
  for validated compulsory Communication. Protected/non-working pause both;
  unresolved stays pending until reconciled.
- **Heatmap:** actual involvement intensity (None/Low/Medium/Full) overlaid
  with Protected/Unresolved markers. **Season Day** counts eligible dates only;
  **Days Left** = remaining eligible dates after today. 7-day report window =
  today + previous 6 IST dates; 30-day = today + previous 29. Zero assigned
  displays `Not applicable` (never fake zeros).

## 10. Auth & security

Invite-only accounts (registration closes at `ASCEND_MAX_USERS`, default 2; every query is user-scoped, verified by cross-user isolation tests). Argon2id password hashing; HMAC session tokens in
HttpOnly cookies carrying a password fingerprint (any password change/reset
invalidates all sessions); one-time hashed recovery codes (generatable while
signed in, CLI fallback `python -m app.manage_owner`); login/reset throttling
(10 failures / 15 min bucket → 429, self-pruning). Mutations require
`X-Ascend-CSRF`; `Idempotency-Key` replay + integrity-race guard make retries
safe. Security headers on every response; `/health` does a real DB ping (503
when down); API docs (`/docs`, `/openapi.json`) **off by default**
(`ASCEND_ENABLE_DOCS`). Password-confirmed fresh-start reset wipes user data
but keeps curriculum reference data.

## 11. Backend architecture

- FastAPI app factory (`backend/app/main.py`, 51 routes), domain core in
  `services.py` (~2,300 lines: lifecycle, protection, reconciliation, recovery,
  escalation, metrics, journal, planner, effort), SQLAlchemy models (25 tables,
  §12), Pydantic schemas with strict payload limits (journal body ≤20k chars,
  draft JSON ≤100KB, etc.), env-driven config (`backend/.env`, template in
  `.env.example`; secrets never in git).
- PostgreSQL from day one (API + worker concurrency); Alembic revisions:
  initial schema → recovery codes/backlog link → onboarding state → season
  `created_at` → canonical campaigns → performance indexes → CampusX AI →
  DSA Array Hybrid content → Career & Ship campaign → colon names + planned
  retrofit → effort columns. SQLite used only in tests.
- Worker (`worker.py`): materializes per-user days (throttled cadence: first
  cycle, IST day-change, every 15th cycle) and delivers due in-app
  notifications (max 1 unstarted + 1 unfinished/day, quiet hours 22:00–08:00
  IST, suppressed during protection except expiry). **Push delivery is a stub**
  (`in_app_deliver`); FCM/Web Push planned, needs phone testing.
- Performance: grouped attempt stats, single-SQL unresolved-mission queries,
  SQL-side streak/failure counts, 10 perf indexes, ON CONFLICT visit recording,
  savepoint get-or-create (20 concurrent bootstraps verified clean).

## 12. Data model (25 tables)

`users` (invite-only, max 2 by default), `owner_recovery_codes`, `user_profiles`,
`user_settings`, `curriculum_versions`, `campaigns`, `seasons`,
`season_campaigns`, `operational_days`, `missions`, `mission_assignments`
(+ focus/effort columns), `validation_attempts`, `daily_reports`, `app_visits`,
`protection_intervals`, `protection_covered_dates`, `backlog_items`,
`failure_events`, `accountability_episodes`, `accountability_events`,
`journal_entries`, `journal_drafts`, `notifications`, `idempotency_keys`,
`audit_events`.

## 13. API surface (grouped; base `/api` via proxy in dev/prod)

Auth: `register-owner`, `login`, `logout`, `me`, `recovery-code`,
`reset-password`. Bootstrapping: `bootstrap`, `onboarding`
(GET/step/draft/accept-season/plan GET+PUT), `seasons/complete`.
Today: `today`, `today/start`, `.../focus-start`, `.../validation-attempts`,
`.../amendments`, `today/finish`, `today/recovery/defer`.
Protection: `current/history/activate/deactivate/renew`.
Accountability: `reconciliation/pending`, `reconciliation/{id}`,
`accountability/status`, `backlog`. Journal: CRUD + `journal/draft` (GET/PUT/DELETE).
Data: `metrics/overview`, `history/missions`, `reports`, `reports/{id}`,
`notifications` (+read/read-all), `profile`, `settings`,
`account/reset-fresh`, `health`. Draft patch accepts campaign **adds**
(valid new slugs create rows) and `remove_campaign_slugs`, with final-set
guards (≥1 commitment, ≤2 primary, minutes 15–480).

## 14. Curriculum sources

- **AI Engineering = CampusX roadmap**, L1 LLM 101 → L15 (L0 excluded by owner
  ruling; fundamentals live in The Foundation). Saved in full in
  `docs/AI_ROADMAP.md` (16 levels, 286 sessions, prerequisites, weights).
- **DSA deep track = Infosys SE & DSE Array Hybrid** (owner-shared PDFs):
  Vol. 1 Master Curriculum tasks 001–100 + Vol. 2 tasks 101–200, verbatim in
  `docs/DSA_ROADMAP.md`, beginner→medium validation in `docs/DSA_VALIDATION.md`
  (hybrid-transfer bridges verified; cliffs flagged at 054→055 stacks and
  061–063 recursion→DP — insert on-ramps, keep 2h/day DSA as the allocation).
  Guidance only: no per-question tracking exists in the app (explicit Future).
- Canonical docs map: `RULEBOOK.md` owns behavior (`LIFE/TIME/PROT/ACCT/REP/
  NOTIF/VISIT-*`), `METRICS.md` owns metric definitions, `CURRICULUM.md` owns
  content scope, `DECISION_LOG.md` owns every ruling and its rationale.

## 15. Testing & verification

- **45 backend pytest tests** (`backend/tests/`): today flow, onboarding,
  password reset + CLI, wiring/CSRF/idempotency, extended
  reconciliation/recovery/escalation/worker, planner, hardening
  (health/docs/throttle/headers/journal limits), effort tracking (focus,
  sequential fallback, under-flag, reconciliation elapsed cap). Fresh-DB
  migrate + downgrade/upgrade cycles verified per revision.
- **Playwright smoke** (5 tests, headless Chromium vs prod build): login form,
  branded 404, unauthenticated redirects incl. `?next=` return path, password
  visibility toggle. Plus repeated ad-hoc browser verifications during
  development (hooks-order crash, bottom-nav aria-current, chunk serving).

## 16. Deployment status

- **Now (dev rig):** PostgreSQL `127.0.0.1:5432`, backend Uvicorn :8000,
  production frontend :3002, worker process; phone access via Cloudflare quick
  tunnel (URL rotates per run; dies on laptop sleep) or direct hotspot IP.
  Docker daemon not running locally, so Compose path is untested.
- **Planned free production (configured, awaiting owner account clicks):**
  Neon Postgres (Singapore) + Render free Docker web service (sleeps when idle;
  `render.yaml` Blueprint: migrate→worker→uvicorn on `$PORT` via
  `backend/entrypoint.sh`) + Vercel frontend (`vercel.json`, rootDirectory
  `frontend`, `BACKEND_URL` proxy) + `ASCEND_CORS_ORIGINS` set to the Vercel
  origin. Steps in `docs/DEPLOY_FREE.md`. Real Day-1 account is to be created
  on the deployed site; local data is disposable (fresh-start reset exists).
- **Not yet:** push notifications delivery, automated backups/restore drills
  (export exists; import/restore does not), question-level DSA tracking.

## 17. Key decisions worth knowing (one-liners; full text in DECISION_LOG)

- No fourth compulsory core campaign — the daily hunt block (§8) is tracked-only.
- Internship strategy is two-track: startups/product main track (deployed
  projects > pedigree), contests/GSoC/LFX secondary by calendar (HackWithInfy
  Feb 2027, Flipkart GRiD Jun 2027, GSoC proposals Mar 2027, LFX Term 1 Feb 2027).
- Explainability (teach-back his three projects) lives inside the Communication
  slot; DSA stays 2h primary. GitHub habit: ≥5 meaningful commits/day target
  (DSA solutions + project chunks), floor 1/day (no blank calendar days),
  counted in Journal — GitHub shades are relative to his own graph (~12.6
  commits/active day in 2026), so steady 5/day strengthens over time.
- Multi-season planning: editable presets for Seasons 02–07, undated seasons
  auto-activate on predecessor completion, dated ones on their start date.
- Honest-failure offline model; session expiry preserves unsaved work on-device.

## 18. Run it locally

PostgreSQL `ascend`/`ascend` on :5432 → `cd backend; alembic upgrade head;
uvicorn app.main:app --port 8000` (+ `python -m app.worker`) and
`cd frontend; npm run build; npm run start -- -p 3002`. Register the owner at
`/login` on first run (registration closes after), then generate a recovery
code in Settings and save it in password notes. Tests: `pytest` in `backend/`,
`npm run typecheck/build` and Playwright smoke in `frontend/`.
