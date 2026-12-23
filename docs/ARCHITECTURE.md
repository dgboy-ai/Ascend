# Architecture — stack direction accepted; design not frozen

**Status:** Technology stack **accepted as direction** on 2026-12-19 ([ADR-0001](ADR/0001-accepted-stack-and-postgresql.md)). This document is still not a schema, API contract, or detailed architecture: finalization is gated on escalation/metrics/season decisions plus `OD-ARC-01…06` in [Open Decisions](OPEN_DECISIONS.md), and each further accepted choice must be recorded as an ADR (see [ADR index](ADR/README.md)). Behavioural rules are canonical in the [Rulebook](RULEBOOK.md) — this document only proposes *how* they might be realized. Choosing technologies is not the same as designing the architecture.

## Proposed shape

Small modular monolith with a separate durable background worker; no distributed-system machinery for one user. Phone/laptop PWA → HTTPS REST → FastAPI modular monolith → PostgreSQL (source of truth); worker shares the same application services (never alternate logic) for scheduled catch-up operations and notifications; structured observability around both; secure, tested backups.

```mermaid
flowchart TD
    Phone[Phone or laptop PWA] -->|HTTPS REST| API[FastAPI modular monolith]
    Phone -.-> Cache[Optional offline cache and outbox]
    API --> DB[(PostgreSQL source of truth)]
    Worker[Python scheduled worker] --> DB
    Worker --> Push[Push and optional email adapter]
    Push --> Phone
    API --> Obs[Logs metrics traces health]
    Worker --> Obs
    DB --> Backup[Secure backups and tested restore]
```

## Accepted stack direction (2026-12-19; versions Open)

| Layer | Proposal |
|---|---|
| UI | Next.js / React / TypeScript, Tailwind CSS, accessible primitives |
| Client data | TanStack Query; offline IndexedDB/service-worker only if scope is approved |
| API | Python + FastAPI + Pydantic, REST/OpenAPI, explicit error contracts; no duplicate Next.js business backend |
| Persistence | PostgreSQL via SQLAlchemy (2-style) + Alembic; constraints and transactional writes enforce Rulebook invariants |
| Scheduling | Shared domain services; Python worker with durable job/outbox rows (leases, retries, catch-up) — no Redis/Celery initially |
| Auth | Secure single-owner login, no public signup; provider/session mechanics **Open** |
| Push | FCM/web-push adapter + in-app history; optional email; device support/cost to verify |
| Observability | Structured logs + OpenTelemetry (setup/alert thresholds **Open**) |
| Delivery/QA | pytest + real-PostgreSQL integration tests, frontend unit + Playwright mobile E2E, Docker, GitHub Actions — versions/targets **Open** |

Alternatives explicitly parked unless measured need justifies them: microservices, Kafka, Kubernetes, Redis queues, WebSocket/SSE, vector DB, external AI services, paid monitoring. PostgreSQL-over-SQLite is **decided** (ADR-0001): PostgreSQL from the start in development and production, because Ascend's API + worker + transactional rule processing fits it and a later SQLite→PostgreSQL migration is unnecessary. Hosting/deployment shape remains Open (`OD-ARC-02`).

## Module boundaries (proposal)

Identity/profile/settings; roadmap/campaigns/seasons; time/clock and operational dates; assignments/mission lifecycle; validation/attempts/amendments; reporting; protection; reconciliation/backlog/recovery; accountability evaluation; metrics queries; visits/activity; journal; notifications/jobs; audit/export. Controllers translate requests, domain services enforce Rulebook rules, repositories persist. A pure, injectable clock and idempotency keys on every critical mutation are proposed design constraints flowing from `TIME-03/04` and `ACCT-04` — concrete mechanisms await ADR review.

## Data model and API (proposed designs, pending approval)

The proposed relational design lives in [Data Model](DATA_MODEL.md) (entities, relationships, constraints, transaction/idempotency design, worker recovery, frontend audit) and the proposed contract surface in [API Spec](API_SPEC.md). Headlines: hybrid current-state + append-only history (attempts, amendments, report versions, episode events); assignment/report snapshots; season dates/durations as approved configuration rows — never hardcoded; one active season/protection, one closure/report-current, one visit/day, one backlog item per assignment enforced by partial unique indexes. No migrations or endpoints exist until the owner approves these designs (`OD-ARC-03`).

## Worker, offline, security, observability (proposals/open items)

Durable leased jobs keyed by eligible date/trigger with catch-up and dedupe; correctness never depends on the worker (`TIME-03`); external push delivery is best-effort, never exactly-once. **Decided:** offline = online-first V1 with cached read-only state (offline mutations deferred, `OD-ARC-01`); auth = secure single-owner account, no public registration (mechanism still needs its ADR); backups = daily automated + tested restore with an explicit retention policy (values Open); export = complete JSON + readable CSV reports. **Still Open:** session/CSRF mechanics, hosting, deletion/reset semantics (no general Reset Progress in V1), observability setup/alert thresholds, RPO/RTO values (`OD-ARC-01…05`). Log redaction (never journal/reason/token contents), health/readiness, and correlation IDs are required design constraints. Performance figures quoted in `plan.txt` §13 are unverified proposals, not targets.
