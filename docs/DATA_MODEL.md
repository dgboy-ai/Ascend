# Data Model — v1

**Status: Initial schema implemented 2026-12-20** in `backend/app/models.py` (SQLAlchemy, PostgreSQL in production / SQLite in tests) from this design, with Alembic initial migration `57dc8740c81f` in `backend/alembic/` (table creation on startup is now off by default). Behavioural rules are canonical in the [Rulebook](RULEBOOK.md); metric definitions in [Metrics](METRICS.md); this document owns *storage*. Season dates/durations are **configuration data** (`seasons` rows), never hardcoded values — Season 01 dates remain unapproved (`OD-SEA-01`).

## Design principles

1. **PostgreSQL is the only source of truth** (ADR-0001). The browser holds no authoritative state after the API slice lands.
2. **Hybrid model:** current-state rows for fast reads + append-only history (attempts, amendments, episode events, report versions). No full event sourcing.
3. **Snapshots where history matters:** assignment snapshots, report payloads, and failure classifications freeze the facts of their day even if curriculum/season configuration later changes.
4. **UTC instants + IST operational dates:** every timestamp is `timestamptz` (UTC); every operational date is a `date` column derived in **Asia/Kolkata** by the server (`TIME-01/04`). The DB clock (`clock_timestamp()` inside the transaction) is the event time for online actions.
5. **Constraints in the database, rules in services:** uniqueness/state checks as constraints where Postgres can express them; cross-row rules (state machines, thresholds) in domain services inside transactions, backed by row locks.

## Entity map

```mermaid
erDiagram
    users ||--|| profiles : has
    users ||--|| settings : has
    users ||--|| operational_days : owns
    curriculum_versions ||--o{ campaigns : contains
    campaigns ||--o{ campaign_areas : has
    seasons }o--|| curriculum_versions : uses
    seasons ||--o{ season_campaigns : selects
    campaigns ||--o{ season_campaigns : selected_in
    seasons ||--o{ operational_days : scopes
    operational_days ||--|| missions : has
    missions ||--o{ mission_assignments : contains
    campaigns ||--o{ mission_assignments : snapshot_of
    mission_assignments ||--o{ validation_attempts : records
    validation_attempts }o--o| record_amendments : corrected_by
    missions ||--o{ daily_reports : versions
    missions ||--o{ reconciliation_events : resolved_by
    protection_intervals ||--o{ protection_renewals : renewed_by
    mission_assignments ||--o| backlog_items : may_create
    backlog_items }o--o| mission_assignments : cleared_by_recovery
    users ||--o{ accountability_episodes : has
    users ||--o{ journal_entries : writes
    users ||--o{ notifications : receives
    users ||--o{ scheduled_jobs : queued
```

## Entities

### Identity, profile, settings

| Entity | Key fields (proposed) | Notes |
|---|---|---|
| `users` | `id uuid PK`, `email text unique(lower)`, `password_hash text null` **or** external identity columns, `is_owner bool`, `created_at`, `updated_at` | Partial unique index enforces at most one owner row in V1. No public registration endpoints. |
| `profiles` | `user_id PK/FK`, `display_name`, `headline`, `program`, `institution`, `cgpa_label`, `graduation_label`, `semester_label`, `primary_language`, `about`, `github_url`, `linkedin_url`, `portfolio_url`, `avatar_gradient smallint`, `photo_storage_key null`, `version int`, timestamps | One per user. Photo bytes live in object storage (or `bytea` behind a storage ADR); DB stores the key + content type. |
| `app_settings` | `user_id PK/FK`, `mission_reminders bool`, `expiry_reminders bool`, `milestone_updates bool`, `quiet_hours_enabled bool`, `quiet_start time`, `quiet_end time`, `timezone text default 'Asia/Kolkata'` | Mirrors Settings toggles; quiet default 22:00–08:00 (`NOTIF-02`). |

### Curriculum and seasons (configuration, not code)

| Entity | Key fields | Notes |
|---|---|---|
| `curriculum_versions` | `id`, `label unique`, `status draft/approved/archived`, `approved_at null` | Only approved versions can be activated by a season. |
| `campaigns` | `id`, `curriculum_version_id FK`, `code`, `title`, `sort_order`, `objective`; unique `(version, code)` and `(version, sort_order)` | The ten campaigns (`CURRICULUM.md`). Codes: `foundation, dsa, ai, software, aws, core_cs, communication, ai_assisted, projects, side_quests`. |
| `campaign_areas` | `id`, `campaign_id FK`, `sort_order`, `heading`, `detail`; unique `(campaign, sort)` | Expandable curriculum rows on Project Ascend. |
| `seasons` | `id`, `user_id FK`, `curriculum_version_id FK`, `code` (e.g. `season-01`), `name`, `original_start date null`, `original_end date null`, `planned_eligible_days int null`, `weekly_pattern jsonb null` (approved weekdays), `status draft/approved/active/completed`, `activation_date date null`, `effective_end_date date null`, timestamps | **All date/duration fields nullable until the season plan is approved.** Partial unique index: one `active` season per user. Original vs effective preserved separately (`TIME-07`, `M-10`). |
| `season_campaigns` | PK `(season_id, campaign_id)`, `role primary/continuous/reference`, `daily_planned_minutes int > 0`, `daily_guidance text null` (e.g. DSA “2–3 questions”), `is_compulsory bool`, `sort_order` | A season selects portions of campaigns — the roadmap/schedule separation in data form. |
| `season_schedule_exceptions` | PK `(season_id, date)`, `is_scheduled bool`, `reason text` | Approved non-working days once defined (`OD-ESC-01`); until then, eligibility = weekly pattern only. |

Eligibility for a date is computed by the time service: `in-season ∧ weekly_pattern ∧ ¬exception ∧ ¬protected-covered` (protected handled via intervals below, not by rewriting schedule rows).

### Operational days, missions, assignments

| Entity | Key fields | Notes |
|---|---|---|
| `operational_days` | `id`, `user_id FK`, `season_id FK null`, `operational_date date`, `is_eligible_scheduled bool`, `season_day_number int null`, `classification` (see below), `classified_at null`; **unique `(user_id, operational_date)`** | One row per IST date from activation onward, materialised lazily by catch-up (`TIME-03`) — never for future dates, never with invented timestamps. `classification`: `current`, `finished`, `unresolved`, `never_started`, `protected`, `missed`, `unrecorded`. |
| `missions` | `id`, `operational_day_id unique FK`, `user_id`, `season_id`, `state not_started/in_progress/finished`, `started_at null`, `finished_at null`, `outcome null/fu|partial|zero`, `extra_work null/yes/no/not_indicated`, `current_report_id null FK`, `version int` | Checks: `state='not_started' ⇔ started_at IS NULL`; `finished ⇔ finished_at NOT NULL AND outcome NOT NULL`; `finished_at >= started_at`. Unresolved is *derived* (past date + not finished), not a stored mission state. |
| `mission_assignments` | `id`, `mission_id FK`, `campaign_id FK`, `kind core/recovery`, `planned_minutes int > 0`, `is_compulsory bool`, `snapshot jsonb` (campaign code/title/guidance at assignment time), `sort_order`, `current_validated_attempt_id null FK`, `cause_classification null/avoidable/legitimate/unrecorded`, `cause_category text null`, `cause_reason text null`; unique `(mission_id, campaign_id, kind)`; **partial unique `(mission_id) WHERE kind='recovery'`** (max one recovery/day) | Snapshot rows are immutable once the mission starts (service-enforced; no UPDATE path). Cause classification is set at finalisation (`ACCT-08`). |

Mission generation (service, in the Start transaction or on first Today access): resolve today’s operational day + eligible schedule → create/reuse mission → snapshot core assignments from `season_campaigns` → recovery preview is *computed* (not persisted) until Start, when the chosen assignment is created in the same transaction unless a same-day `recovery_deferrals` row exists.

### Validation, corrections, reports

| Entity | Key fields | Notes |
|---|---|---|
| `validation_attempts` | `id`, `assignment_id FK`, `kind normal/reconciliation/correction`, `template_version`, `answers bool[]` (check `cardinality = 3`), `yes_count smallint` (generated/check), `passed bool` (generated `yes_count >= 2`), `reason text null` (required for reconciliation/correction), `attested_for_date date null` (reconciliation only), `submitted_at timestamptz`, `source server/device`, `device_reported_at null`, `supersedes_attempt_id null FK`, `idempotency_key` (see §Idempotency) | **Append-only** (revoke UPDATE/DELETE). Partial unique index `(assignment_id) WHERE passed AND kind IN ('normal','reconciliation')` — at most one passing normal/reconciliation attempt; corrections chain via `supersedes_attempt_id` without rewriting history. |
| `record_amendments` | `id`, `target_type`, `target_id`, `changes jsonb` (`{field: {before, after}}`), `reason text CHECK length > 0`, `attested_before_closure bool null`, `supersedes_amendment_id null`, `created_by`, `created_at` | One audit row per correction event; validation corrections additionally create a `kind='correction'` attempt linked to the amendment. |
| `daily_reports` | `id`, `mission_id FK`, `version_number int`, `generated_at`, `payload jsonb`, `outcome`, `is_current bool`; unique `(mission_id, version_number)`; **partial unique `(mission_id) WHERE is_current`** | v1 is created in the closure transaction and never updated. Amendments insert v2+ (copied payload with corrected facts) and flip `is_current`; View Original reads the prior version (`REP-03`). |

### Protection

| Entity | Key fields | Notes |
|---|---|---|
| `protection_intervals` | `id`, `user_id FK`, `category holiday/examination/assignment/college`, `reason text CHECK length > 0`, `activated_at`, `planned_expiry`, `actual_end null`, `status active/expired/manually_ended/switched`; **partial unique `(user_id) WHERE status='active'`** | One operational day per activation; expiry = next IST midnight at creation (`PROT-02`). |
| `protection_renewals` | `id`, `interval_id FK`, `renewed_at`, `reason CHECK length > 0`, `covers_date date`, `previous_expiry`, `new_expiry`; unique `(interval_id, covers_date)` | Renewal only while `now < planned_expiry` (row-locked check); new expiry = previous + 1 day. |
| `protection_covered_dates` | PK `(interval_id, operational_date)` | Materialised on activate/renew for indexable eligibility + streak/season computations (activation date + each renewal date). |

### Accountability: reconciliation, backlog, episodes

| Entity | Key fields | Notes |
|---|---|---|
| `reconciliation_events` | `id`, `operational_day_id FK`, `action late_validation/late_close/acknowledge_missed/acknowledge_unrecorded/finalize`, `reason text`, `submitted_at`, `resulting_classification` | Append-only evidence trail behind `ACCT-02/03`. Late validations themselves are `validation_attempts.kind='reconciliation'` with `attested_for_date` = original date and `submitted_at` = actual (never backdated). |
| `backlog_items` | `id`, `user_id FK`, `original_assignment_id unique FK`, `campaign_id FK`, `original_operational_date date`, `planned_minutes int`, `status outstanding/recovered/voided`, `created_at`, `cleared_at null`, `cleared_by_assignment_id unique null FK`, `cleared_by_attempt_id null FK` | Check: recovered ⇒ cleared fields set. Partial index `(user_id, original_operational_date, campaign_id) WHERE status='outstanding'` serves recovery selection (`ACCT-05`). |
| `recovery_deferrals` | `id`, `user_id FK`, `operational_date date`, `backlog_id FK`, `reason text CHECK length > 0`, `created_at`; unique `(user_id, operational_date)` | Capacity deferral before Start (`ACCT-05` item 11); at most one deferral record per day in V1. |
| `failure_events` | `id`, `assignment_id unique FK`, `user_id`, `operational_date`, `classification avoidable/legitimate/unrecorded`, `cause_category`, `reason`, `superseded_by_id null` | The queryable input to episodes/metrics (`M-12`). One *current* row per assignment at a time (supersede chains on correction/audit reclassification). |
| `accountability_episodes` | `id`, `user_id FK`, `kind failure/absence`, `status warning/accountability/checkpoint/resolved`, `opened_at`, `opened_operational_date`, `trigger_evidence jsonb`, `action_ack_at null`, `plan_ack_at null`, `review_ack_at null`, `restoration_run int default 0`, `resolved_at null`, `resolved_operational_date null`; partial unique active per `(user_id, kind)` | Segmentation (`ACCT-10`): evaluation windows only count failures after the previous episode’s `resolved_operational_date`. |
| `accountability_events` | `id`, `episode_id FK`, `event_type triggered/escalated/acknowledged/restoration_progress/resolved/reclassified`, `payload jsonb`, `created_at` | Append-only episode audit trail; current status is derived + cached on the episode row in the same transaction. |

### Activity, journal, notifications, jobs

| Entity | Key fields | Notes |
|---|---|---|
| `app_visits` | PK `(user_id, operational_date)`, `first_visit_at timestamptz` | `VISIT-01`: insert-on-conflict-do-nothing from an authenticated foreground app-load call; worker/push never write here. |
| `journal_entries` | `id`, `user_id FK`, `title text default ''`, `body text`, `bookmarked bool`, `created_at`, `updated_at` | Plain text body (markdown markers are literal text). Hard delete only via confirmed delete (`OD-JRN-04`). |
| `journal_drafts` | `id`, `user_id FK`, `entry_id null FK`, `title`, `body`, `autosaved_at`; partial uniques: one `entry_id IS NULL` draft and one per entry per user | Drafts are separate rows from entries — autosave never mutates a saved entry (`OD-JRN-06` resolved). |
| `notifications` | `id`, `user_id FK`, `kind unstarted/unfinished/expiry/milestone/escalation`, `dedupe_key text`, `title`, `body`, `operational_date null`, `scheduled_for null`, `delivered_at null`, `read_at null`, `payload jsonb` (ids only — no journal/reason text); **unique `(user_id, dedupe_key)`** | Badge = `count(read_at IS NULL)`; zero ⇒ no badge. Daily caps via dedupe keys (`unstarted:<date>`, `unfinished:<date>`) (`NOTIF-01`). |
| `push_subscriptions` | `id`, `user_id FK`, `endpoint unique`, `p256dh`, `auth`, `user_agent`, `created_at`, `last_seen_at` | Created only after device push-compatibility test passes (`OD-NOT-01`). |
| `scheduled_jobs` | `id`, `kind`, `dedupe_key unique`, `run_at timestamptz`, `payload jsonb`, `status pending/running/succeeded/failed/dead`, `attempts int`, `lease_expires_at null`, `last_error text null` | The outbox/scheduler in one table; worker claims with `FOR UPDATE SKIP LOCKED` + lease. |
| `idempotency_keys` | PK `(user_id, key)`, `request_hash`, `action`, `resource_id null`, `response_status int`, `response_body jsonb null`, `created_at`, `expires_at` | See §Idempotency. |
| `audit_events` | `id`, `user_id`, `action`, `entity_type`, `entity_id`, `metadata jsonb` (ids/hashes/counts — never secrets, journal bodies, or reason free-text beyond classification), `request_id`, `created_at` | Append-only operational audit; distinct from user-facing history tables. |

## Relationships (summary)

- User 1—1 Profile, 1—1 Settings; User 1—N seasons, operational days, intervals, episodes, journal entries, notifications, jobs.
- Season N—1 CurriculumVersion; Season N—M Campaigns via `season_campaigns`; Campaign 1—N areas.
- OperationalDay 1—1 Mission (unique); Mission 1—N Assignments (snapshot of Campaign); Assignment 1—N Attempts; Assignment 1—0..1 BacklogItem (unique); Recovery assignment N—1 BacklogItem (cleared_by, unique).
- Mission 1—N Report versions (one current); Mission 1—N ReconciliationEvents; Assignment 0..1 current FailureEvent.
- ProtectionInterval 1—N Renewals + CoveredDates; Interval N—1 User.
- Episode 1—N EpisodeEvents; FailureEvents feed episode evaluation (service-computed, evidence JSON references ids).

## Constraints and invariants (DB-enforced where possible)

1. One mission per operational day; one current report per mission; one passing normal/reconciliation attempt per assignment; one backlog item per assignment; one recovery assignment per mission; one active season, one active protection interval, one visit per date, one notification per dedupe key (partial/uniques above).
2. Timestamp order: `finished_at >= started_at`, `planned_expiry > activated_at`, `actual_end >= activated_at` (`CHECK`s; `TIME-08`).
3. Answers: `cardinality(answers) = 3`, `yes_count` generated from answers, `passed = yes_count >= 2`.
4. Reasons: amendment/renewal/deferral/correction `reason` non-empty (`CHECK btrim(length) > 0`).
5. Append-only tables (`validation_attempts`, `daily_reports` versions, `reconciliation_events`, `accountability_events`, `audit_events`): REVOKE UPDATE/DELETE from the app role; corrections only via new rows.
6. Every user-owned row carries `user_id`; all queries/filtering scoped by the session user (authorization is server-side, never client-supplied ids).

## Transaction boundaries and idempotency (proposed)

- **Start mission:** one transaction — lock/create operational day + mission, verify IST date == assigned date and no reconciliation gate pending, snapshot core assignments, persist chosen recovery assignment (unless deferred), set `started_at = clock_timestamp()`. Idempotency-Key required; replay returns the same mission response.
- **Submit validation attempt:** lock assignment + mission; verify state (`in_progress`, today == assigned date for normal; reconciliation context for attested), insert attempt, and if passed set `current_validated_attempt_id` — all atomic. Modal abandon = client never calls; failed attempts persist.
- **Finish mission:** lock mission; verify not already finished (idempotent replay returns existing report); compute outcome in service; insert closure + report v1 + backlog items for incomplete assignments (excl. recovery assignments and protected dates) + failure events in **one transaction**. Report generation failure rolls back closure — there is no “closed without report” state.
- **Reconciliation finalize / acknowledgement:** lock day; insert event(s) + attested attempts; set classification/cause classes; create backlog; optionally late-close + report; re-evaluate episodes — one transaction per day finalisation.
- **Protection activate/renew/deactivate/switch:** lock interval row(s); expiry check against `clock_timestamp()`; renewals/materialised covered dates in the same transaction.
- **Worker jobs:** claim row (`SKIP LOCKED`, lease), run domain service, mark succeeded/failed with backoff; dedupe keys make re-runs safe.
- **Idempotency:** every mutation endpoint accepts `Idempotency-Key`; store `(user, key, request_hash)`; same key + same hash → stored response; same key + different hash → `409`. Keys expire after 24h (proposed).

## Midnight processing and worker failure recovery

Correctness never depends on a midnight job (`TIME-03`): operational-day classification, season-day counts, streaks, and episode states are **derived from records + current IST date** on read. The worker only *materialises* and *notifies*:

- `day_rollover` (scheduled at IST midnight boundaries): create operational-day rows for elapsed eligible dates (no invented timestamps), mark expiry of protection intervals, expire notification job windows.
- `protection_expiry_warn`: before `planned_expiry`, respecting quiet hours (`NOTIF-02`) and the expiry-reminder preference.
- `reminder_unstarted` / `reminder_unfinished`: at most one per IST date each (dedupe keys), suppressed during protection + quiet hours.
- `catchup_on_startup`: on API/worker boot, enqueue/claim overdue jobs; missed midnights are enumerated from records, actions deduped, stale reminders suppressed instead of flooded.
- Job failure: exponential backoff → `dead` after max attempts + alert; domain state remains correct without the job. Lease expiry allows another worker to reclaim safely.

## Edge cases the design must survive

- **Double-tap/race on Start/Finish/Validate:** row locks + idempotency keys + partial uniques; losers receive the winner’s result, never a duplicate mission/report/backlog.
- **Stale Start after midnight:** service compares server IST date to `assigned_date`; mismatch → `409 stale_day` with today’s read-model (no yesterday start, no transfer).
- **Correction flips outcome after recovery cleared a backlog item:** amendment transaction voids/recreates backlog via audited adjustment rows; recovery history preserved; episode re-evaluation appends events, never rewrites them.
- **Renewal racing expiry:** interval row lock + `now < planned_expiry` check inside the transaction; loser gets `409 already_expired` and must fresh-activate.
- **Worker down for days:** reads still derive correct classifications; catch-up creates day rows/deduped notifications without flooding; expiry timestamps remain the original planned instants.
- **Curriculum version change mid-season:** existing assignments/reports keep snapshots; only future operational days snapshot the new version if the season is re-pointed (season-plan decision).
- **Clock skew / device time lies:** online events use DB `clock_timestamp()`; device-reported times (future offline) stored separately, never overwriting server time (`TIME-04`).

## Frontend audit — what is real vs demo today

| Frontend store (localStorage) | Used by | Backend replacement |
|---|---|---|
| `ascend-today-demo-v1` (+ `ascend-demo-archive-<date>`) | Today, Monitor, Settings export | `missions`, `mission_assignments`, `validation_attempts`, rollover derived classification |
| `ascend-season-activation-date-ist` | Today, Campaigns, Monitor, header progress ring | `seasons.activation_date` (+ approved config; dates not hardcoded) |
| `ascend-protection-demo-v1` | Settings, Today banner, Monitor modal | `protection_intervals/renewals/covered_dates` |
| `ascend-journal-demo-v1` + `ascend-journal-draft-v1` | Journal list/editor | `journal_entries`, `journal_drafts` |
| `ascend-profile-demo-v1` | Profile, sidebar preview, greeting name | `profiles` (+ photo storage) |
| `ascend-notifications-demo-v1` | Header/sidebar badge, Notifications page | `notifications` (+ worker producers) |
| `ascend-settings-demo-v1` | Settings toggles/quiet hours | `app_settings` |
| `ascend-visits-demo-v1` | Daily Involvement detail | `app_visits` (`VISIT-01`) |

Hardcoded demo constants to retire with the API slice: greeting name, Season 01 label/original window/Days-Left denominator (24), planned-effort totals (4h 30m derived from assignment constants), campaign curriculum copy (moves to `campaigns`/`campaign_areas` seed data from `CURRICULUM.md`). **No functionality is backend-persisted today**; successful frontend builds/browser tests verify UI behaviour only, never backend reliability.
