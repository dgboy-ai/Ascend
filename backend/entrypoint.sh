#!/bin/sh
# Production container startup: migrate, run the background worker,
# then serve the API. Render injects $PORT (default 8000 locally).
set -e
cd /backend
python -m alembic upgrade head
python -u -m app.worker &
exec uvicorn app.main:app --host 0.0.0.0 --port "${PORT:-8000}"
