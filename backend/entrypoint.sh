#!/bin/sh
# Production container startup: migrate, run the background worker,
# then serve the API. Render injects $PORT (default 8000 locally).
set -e
cd /backend
# Resilient boot: if the DB revision is ahead of this image's code (deploy
# ordering accident — happened twice), upgrade fails with "Can't locate
# revision". ONLY then fall back to stamping head so the API serves instead
# of crash-looping; the next deploy carrying the missing revision(s)
# upgrades normally (migrations are guarded/idempotent). Any other upgrade
# failure (bad SQL etc.) must fail the boot loudly, never be stamped over.
set +e
upgrade_out=$(python -m alembic upgrade head 2>&1)
upgrade_rc=$?
set -e
printf '%s\n' "$upgrade_out"
if [ $upgrade_rc -ne 0 ]; then
  case "$upgrade_out" in
    *"Can't locate revision identified by"*)
      echo "[entrypoint] DB revision unknown to this image; stamping head"
      python -m alembic stamp head
      ;;
    *)
      echo "[entrypoint] alembic upgrade failed for a non-revision reason; aborting boot"
      exit $upgrade_rc
      ;;
  esac
fi
python -u -m app.worker &
exec uvicorn app.main:app --host 0.0.0.0 --port "${PORT:-8000}"
