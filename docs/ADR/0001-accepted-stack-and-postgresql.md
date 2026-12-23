# ADR-0001 — Accepted technology stack direction; PostgreSQL from the start

- **Status:** Accepted (technology direction) — 2026-12-19
- **Scope:** Technology selection only. This ADR does **not** finalize database schema, relationships, API contracts, transaction/idempotency mechanisms, scheduler design, authentication, offline scope, hosting, or dependency versions. Those require later ADRs after escalation/metric rules are complete (see [Open Decisions](../OPEN_DECISIONS.md)).

## Context

Ascend is a single-owner system with an API, a background worker, long-lived historical reports, concurrent database access (API + worker), and transactional rule processing (mission lifecycle, reconciliation, backlog/recovery — see [Rulebook](../RULEBOOK.md)). The owner initially proposed Python/FastAPI/PostgreSQL/SQLAlchemy/Pydantic with a mobile-first Next.js frontend.

## Decision

Adopt PostgreSQL from the beginning, for both local development and production, rather than developing against SQLite and migrating later. SQLite is capable for a small personal app, but a forced later migration — with divergent local/production behaviour during development — is unnecessary cost and risk given the transactional and concurrent shape above.

Accepted stack direction:

| Layer | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| Backend | Python, FastAPI |
| Validation | Pydantic |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Migrations | Alembic |
| Background jobs | Python worker + PostgreSQL (durable job/outbox design still to be decided) |
| Client state | TanStack Query |
| Notifications | FCM/Web Push (+ in-app history; compatibility/e-mail scope still Open) |
| Observability | Structured logs + OpenTelemetry (setup details still Open) |
| Testing | Pytest, Playwright |
| Infrastructure | Docker, GitHub Actions |

Shape: modular monolith with a separate background worker; both reuse the same domain services and business rules. No duplicated frontend/backend business logic, and no unnecessary infrastructure (microservices, Kafka/Kubernetes/Redis queues, WebSockets, vector DB, external AI services remain parked unless measured need justifies them — see [Architecture](../ARCHITECTURE.md)).

## Consequences

- Local development and production share one database technology; test environments must use real PostgreSQL for meaningful transaction/race coverage (see [Test Plan](../TEST_PLAN.md)).
- Infrastructure must provision/run PostgreSQL wherever Ascend runs (local Docker in development; hosting decision still Open, `OD-ARC-02`).
- The hard engineering work remains ahead and is explicitly *not* decided here: schema/relationships, atomic transactions, idempotency, scheduler recovery, state-transition enforcement, metric correctness, and deployment reliability.

## Alternatives considered

- **SQLite first, migrate later:** viable for a small app, but rejected — unnecessary migration and dev/prod divergence for a system designed around concurrent API + worker transactions from the start.
- **Heavier infrastructure (Redis/Celery, microservices):** rejected for V1 as unnecessary for one user; revisit only on measured need.
