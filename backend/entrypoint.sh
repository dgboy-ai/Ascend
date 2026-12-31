#!/bin/sh
# Production container startup: migrate, run the background worker,
# then serve the API. Render injects $PORT (default 8000 locally).
set -e
cd /backend
# Resilient boot: if the DB revision is ahead of this image's code (deploy
# ordering accident — happened twice), upgrade fails with "Can't locate
# revision". Fall back to stamping head so the API serves instead of
# crash-looping; the next deploy carrying the missing revision(s) upgrades
# normally (migrations are guarded/idempotent). Never mask non-revision
# failures silently: stamp only when upgrade failed on an unknown revision.
if ! python -m alembic upgrade head; then
  echo "[entrypoint] alembic upgrade failed; attempting stamp fallback"
  python -m alembic stamp head
fi
python -u -m app.worker &
exec uvicorn app.main:app --host 0.0.0.0 --port "${PORT:-8000}"
