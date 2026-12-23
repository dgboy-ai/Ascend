# API Specification — v1

**Status: Implemented 2026-12-20** in `backend/app/main.py`: `/health`, `/auth/register-owner|login|logout|me|recovery-code|reset-password`, `/bootstrap` (startup router: onboarding state + today-or-null), `/onboarding`, `/onboarding/step`, `/onboarding/accept-season`, `/onboarding/draft` (PATCH, locked after acceptance), `/seasons/complete`, `/today`, `/today/start`, `/today/campaigns/{id}/validation-attempts`, `/today/finish`, `/today/recovery/defer`, `/reports`, `/reports/{id}`, `/profile`, `/settings`, `/protection/current|history|activate|deactivate|renew`, `/reconciliation/pending|{mission_id}`, `/accountability/status`, `/journal` CRUD + `/journal/draft`. Implemented routes currently have no `/api/v1` prefix and use the proposed conventions (server-stamped times, `Idempotency-Key`, `X-Ascend-CSRF` mutation header, session cookie, CORS for the frontend origin); endpoints below beyond this surface are not yet implemented. Behavioural rules: [Rulebook](RULEBOOK.md); storage: [Data Model](DATA_MODEL.md).

## Conventions (proposed)

- Base: `/api/v1`, JSON over HTTPS. Session-cookie auth (see [Architecture](ARCHITECTURE.md) §Auth); every resource is scoped to the session user server-side — client-supplied user ids are never trusted.
- **Server time is authoritative:** mutations stamp `submitted_at` server-side (UTC, displayed IST). Clients never supply event timestamps for online actions.
- **Idempotency:** all mutating endpoints require `Idempotency-Key`; replays return the stored response; key reuse with a different payload → `409 idempotency_conflict`.
- **Optimistic concurrency:** mission/protection mutations accept `expected_version`; mismatch → `409 stale_version`.
- **Errors:** `{ "error": { "code": "...", "message": "...", "details": {...}, "request_id": "..." } }` with codes `unauthenticated`, `forbidden`, `not_found`, `validation_failed`, `illegal_state`, `stale_day`, `already_finished`, `already_expired`, `rate_limited`.
- **Pagination:** cursor-based (`?cursor=&limit=`), newest-first where history is concerned; filters are query params (`window=7d|30d|all`, `category=`, `tab=`).
- Dates in payloads: instants as RFC 3339 UTC; operational dates as `YYYY-MM-DD` (IST). Display formatting stays client-side.

## Endpoint outline

### Auth & session
| Endpoint | Purpose |
|---|---|
| `POST /auth/login` | Single-owner login (mechanism per auth ADR; no registration endpoint) |
| `POST /auth/logout` | Revoke session |
| `GET /auth/me` | Session user + profile summary for the shell |

### Bootstrap, roadmap, seasons
| Endpoint | Purpose |
|---|---|
| `GET /bootstrap` | Shell state: profile, active season, protection status, unread count, visit recorded (`VISIT-01` foreground hook) |
| `GET /roadmap/campaigns` | Ten campaigns + areas (Project Ascend page) |
| `GET /seasons/current` | Active season config (original vs effective dates, Day N, Days Left per `M-10`) |
| `POST /seasons/{id}/activate` | Explicit owner activation (onboarding); stores `activation_date` = server IST date |

### Today lifecycle (core slice)
| Endpoint | Purpose |
|---|---|
| `GET /today?date=` | Today read model (below); default = server IST today; a past `date` returns that day’s record with `is_current=false` |
| `POST /today/missions/{id}/start` | Idempotent start; snapshots assignments incl. chosen recovery (unless deferred) |
| `POST /today/missions/{id}/attempts` | Atomic 3-answer submission (`kind`: normal; reconciliation variant below) |
| `POST /today/missions/{id}/finish` | Closure with `extra_work`; creates report v1 + backlog + failure events transactionally |
| `GET /today/reconciliation` | Pending previous days (unresolved/never-started) blocking Start (`ACCT-02`) |
| `POST /operational-days/{date}/reconcile/attest` | Attested late validation (reason + attested date; actual submission stamp) |
| `POST /operational-days/{date}/reconcile/acknowledge` | Missed/Unrecorded acknowledgement (bulk for never-started) |
| `POST /operational-days/{date}/reconcile/late-close` | Late closure of an unresolved mission + report |

### Reports & corrections
| Endpoint | Purpose |
|---|---|
| `GET /reports?window=` | Daily Reports list (`M-11` windows) |
| `GET /reports/{id}?version=` | Report detail (current or original version) |
| `POST /reports/{id}/amendments` | Audited correction (mandatory reason; validation corrections carry full 3 answers) |
| `GET /export` / `GET /export/reports.csv` | Complete JSON export / readable CSV reports (Settings) |

### Protection
| Endpoint | Purpose |
|---|---|
| `GET /protection/current` | Active interval + covered dates |
| `POST /protection/activate` | `{category, reason}` → interval expiring next IST midnight; `409` if today already finished |
| `POST /protection/renew` | `{reason}` → covers next date seamlessly (locked, pre-expiry only) |
| `POST /protection/switch` | `{category, reason}` → ends current (`switched`) + starts new at same instant |
| `POST /protection/deactivate` | Manual end; date remains protected (`PROT-08`) |
| `GET /protection/intervals?category=&cursor=` | History for the Discipline modal |

### Monitor & history
| Endpoint | Purpose |
|---|---|
| `GET /monitor/overview` | Season card, Mission Status, fulfilment split, attention items, next milestone ref |
| `GET /monitor/activity` | Today’s mission snapshot + recent activity |
| `GET /history/missions?cursor=` | Mission History list (all classifications incl. protected/never-started) |
| `GET /history/days/{date}` | Day evidence: attempts, validations, corrections, recovery links, report ref |
| `GET /monitor/involvement?from=&to=` | Daily Involvement cells + selected-day detail (`M-09`, `VISIT-01`) |
| `GET /monitor/accountability?tab=` | Backlog/Missed/Recovery tabs (`M-14` aggregation per final ruling) |
| `GET /monitor/streaks` | Commitment + Communication streak values and contributing dates (`M-07/M-08`) |

### Journal, profile, settings, notifications
| Endpoint | Purpose |
|---|---|
| `GET/POST /journal/entries`, `GET/PATCH/DELETE /journal/entries/{id}` | CRUD; DELETE via confirmed UI flow (no bulk/casual delete) |
| `PUT /journal/drafts/{key}` / `DELETE /journal/drafts/{key}` | Autosaved drafts, separate from entries |
| `GET/PATCH /profile`, `POST /profile/photo`, `DELETE /profile/photo` | Profile incl. portfolio link; photo upload processed server-side |
| `GET/PATCH /settings` | Reminder toggles + quiet hours |
| `GET /notifications?unread=` , `POST /notifications/{id}/read`, `POST /notifications/read-all` | In-app history; badge = unread count (hidden at zero) |
| `POST /push/subscriptions` | Device push registration (only after phone compatibility test) |
| `GET /health`, `GET /ready` | Liveness/readiness (no auth) |

## Key read models (proposed shapes)

- **Today:** `{ server_now, operational_date, is_current_day, season:{code,name,day_number,days_left,original_end,effective_end}, mission:{id,state,started_at,finished_at,elapsed_minutes,outcome,extra_work}, assignments:[{id,campaign_code,title,planned_minutes,compulsory,kind,status,accepted_yes_count,recovery_of:{date,campaign}}], validated_count, assigned_count, percent (number|null), protection:{active,category,reason,expires_at,covered_today}|null, reconciliation_pending:[...], accountability_status:{level,reason,restoration:{required,progress}}|null, report:{id,version}|null }` — `percent: null` renders “Not applicable” (`M-02`).
- **Report:** snapshot payload of `REP-01` plus `version`, `amended: bool`, `failed_attempts_total`.
- **Monitor Overview/Activity/Discipline** mirror the frozen presentation; every number carries the `M-*` definition from [Metrics](METRICS.md) — no client-side metric invention.

## Mutation semantics summary

| Action | Locking | Failure behaviour |
|---|---|---|
| Start / Attempt / Finish / Reconcile | Mission/day row lock; state + IST-date checks in-transaction | Replay → stored response; illegal/stale → typed `409`, no partial writes |
| Activate/Renew/Switch/Deactivate protection | Interval row lock; partial-unique active index | Expired renewal → `409 already_expired`; switch is one transaction (end+start) |
| Report amendment | Append-only version insert; flip `is_current` | Original version untouched; metrics recompute on read |
| Worker jobs | `FOR UPDATE SKIP LOCKED` + lease | Retry with backoff; dedupe keys; dead-letter + alert after max attempts |

## Explicitly deferred from this outline

Offline mutation/sync endpoints (V1 is online-first with cached read-only state, `OD-ARC-01`), push delivery mechanics (pending phone test), account deletion/reset endpoints (semantics Open — and **no general Reset Progress endpoint will exist in V1**).
