# Ascend Backend

FastAPI + SQLAlchemy + PostgreSQL backend (vertical slice: owner auth, bootstrap,
Today lifecycle start → validation attempts → finish → daily report).

## Run locally (Postgres via Docker Compose)

Docker Desktop must be running:

```powershell
docker compose -f infra/docker-compose.yml up -d --build
```

- API: http://localhost:8000/health
- Postgres is exposed on host port **5433** (avoids a local Postgres on 5432).

## Run locally (existing Postgres on 127.0.0.1:5432)

`backend/.env` (gitignored) holds the generated `ASCEND_SECRET_KEY` and the
local `DATABASE_URL`; config loads it automatically (real env vars win).

```powershell
..\.venv\Scripts\python.exe -m alembic upgrade head
..\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

Run from the `backend/` directory.

## Worker (reminders / protection expiry)

```powershell
..\.venv\Scripts\python.exe -m app.worker
```

## Implemented API surface

Auth (incl. one-time recovery-code password reset + `python -m app.manage_owner`
CLI for `--show-owner` / `--reset-password` / `--new-recovery-code`), onboarding
(persisted step + draft season + explicit acceptance; registration no longer
auto-activates a season), bootstrap/Today lifecycle, reports, Profile, Settings, Protection
(activate/deactivate/renew/history), reconciliation gate + endpoint,
accountability status (E3–E5 episodes), recovery deferral, Journal CRUD +
drafts. Frontend `/login` and Today are wired; other frontend pages still use
their localStorage demos.

## Tests

```powershell
..\.venv\Scripts\python.exe -m pytest tests -q
```

Tests use a temporary SQLite database and cover: owner registration (once only),
login, `VISIT-01` first-visit recording, Today start/validation/finish/report,
idempotency replay, CSRF-header requirement, and backlog/failure-event creation.

## Not yet implemented

External push delivery (FCM/Web Push) behind the worker's deliver function;
frontend wiring for Profile/Journal/Settings/Protection/Reconciliation pages
(backend APIs exist); Alembic is in place (initial migration
`57dc8740c81f`) — future schema changes need new revisions.
