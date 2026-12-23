"""Ascend background worker.

Responsibilities (docs/RULEBOOK.md TIME-*/PROT-*/NOTIF-*):
- materialise today's operational day/mission for each user;
- expire protection intervals at the next IST midnight (PROT rules);
- schedule at most one unstarted and one unfinished reminder per IST date,
  suppressing times inside quiet hours;
- deliver due notifications through a pluggable deliver function. The default
  delivery marks in-app notifications delivered and logs; external push
  (FCM/Web Push) is a follow-up slice behind the same function.

Run:  python -m app.worker        (loops every WORKER_POLL_SECONDS, default 60)
"""

from __future__ import annotations

import os
import time as _time
import uuid
from collections.abc import Callable
from datetime import datetime, time, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from . import models, services
from .config import get_settings
from .services import IST

UNSTARTED_REMINDER_TIME = time(9, 0)
UNFINISHED_REMINDER_TIME = time(20, 0)


def _in_quiet_hours(moment_ist: datetime, quiet_start: str, quiet_end: str) -> bool:
    current = moment_ist.strftime("%H:%M")
    if quiet_start <= quiet_end:
        return quiet_start <= current < quiet_end
    return current >= quiet_start or current < quiet_end


def _schedule(db: Session, user_id: uuid.UUID, day, kind: str, title: str, body: str,
              when_ist: datetime, quiet_start: str, quiet_end: str) -> bool:
    existing = db.scalar(select(models.Notification).where(
        models.Notification.user_id == user_id,
        models.Notification.operational_date == day,
        models.Notification.kind == kind))
    if existing is not None:
        return False
    suppressed = _in_quiet_hours(when_ist, quiet_start, quiet_end)
    db.add(models.Notification(
        user_id=user_id,
        operational_date=day,
        kind=kind,
        state="suppressed" if suppressed else "pending",
        title=title,
        body=body,
        payload={},
        scheduled_for=when_ist.astimezone(timezone.utc),
    ))
    db.flush()
    return True


def materialize_user_day(db: Session, user: models.User, day) -> None:
    """Create today's operational day/mission and reminder rows if due.
    Users who never accepted a season are skipped entirely (no activation)."""
    services.materialize_season_lifecycle(db, user, day)
    active = services.get_active_season(db, user.id)
    if active is None:
        return
    if active.activation_date is not None and day < active.activation_date:
        return  # season accepted but start date is still future
    services.ensure_today(db, user, now=services._ist_midnight_utc(day) + timedelta(hours=1))
    settings_row = services.get_settings_row(db, user.id)
    start = datetime.combine(day, UNSTARTED_REMINDER_TIME, tzinfo=IST)
    finish = datetime.combine(day, UNFINISHED_REMINDER_TIME, tzinfo=IST)
    if settings_row.notify_unstarted:
        _schedule(db, user.id, day, "unstarted_reminder",
                  "Today hasn't started", "Start today's mission when you're ready.",
                  start, settings_row.quiet_start, settings_row.quiet_end)
    if settings_row.notify_unfinished:
        _schedule(db, user.id, day, "unfinished_reminder",
                  "Mission still in progress", "Finish today's mission before the day ends.",
                  finish, settings_row.quiet_start, settings_row.quiet_end)


def _mission_for_date(db: Session, user_id, day) -> models.Mission | None:
    return db.scalar(
        select(models.Mission)
        .join(models.OperationalDay, models.Mission.operational_day_id == models.OperationalDay.id)
        .where(models.Mission.user_id == user_id,
               models.OperationalDay.operational_date == day))


def process_due_notifications(db: Session, now: datetime,
                              deliver: Callable[[dict], bool]) -> dict:
    counts = {"delivered": 0, "skipped_state": 0, "failed": 0}
    due = db.scalars(select(models.Notification).where(
        models.Notification.state == "pending",
        models.Notification.scheduled_for.isnot(None),
        models.Notification.scheduled_for <= services._aware_utc(now),
    )).all()
    for note in due:
        mission = _mission_for_date(db, note.user_id, note.operational_date)
        state = mission.state if mission else None
        still_relevant = (
            (note.kind == "unstarted_reminder" and state == "unstarted")
            or (note.kind == "unfinished_reminder" and state == "in_progress")
            or note.kind not in ("unstarted_reminder", "unfinished_reminder")
        )
        if not still_relevant:
            note.state = "suppressed"
            counts["skipped_state"] += 1
            continue
        payload = {
            "id": str(note.id), "kind": note.kind, "title": note.title,
            "body": note.body, "operational_date": note.operational_date.isoformat(),
            "user_id": str(note.user_id),
        }
        if deliver(payload):
            note.state = "delivered"
            note.delivered_at = services.now_utc()
            counts["delivered"] += 1
        else:
            counts["failed"] += 1
    db.flush()
    return counts


def in_app_deliver(payload: dict) -> bool:
    """Default delivery: in-app notification is considered delivered; external
    push channels must be added here. Returns True when accepted."""
    print(f"[worker] deliver {payload['kind']} to user {payload['user_id']}: {payload['title']}")
    return True


def run_once(factory, now: datetime | None = None,
             deliver: Callable[[dict], bool] = in_app_deliver,
             materialize: bool = True) -> dict:
    now = now or services.now_utc()
    day = services.today_ist(now)
    db: Session = factory()
    totals = {"users": 0, "expired_protections": 0, "delivered": 0}
    try:
        if materialize:
            users = db.scalars(select(models.User)).all()
            for user in users:
                totals["users"] += 1
                totals["expired_protections"] += services.materialize_protection_expiry(db, user.id, now)
                materialize_user_day(db, user, day)
        counts = process_due_notifications(db, now, deliver)
        totals["delivered"] = counts["delivered"]
        db.commit()
        return totals
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


def main() -> None:
    from sqlalchemy import create_engine
    from sqlalchemy.orm import sessionmaker

    settings = get_settings()
    engine = create_engine(settings.database_url, pool_pre_ping=True)
    factory = sessionmaker(bind=engine, expire_on_commit=False)
    poll = int(os.environ.get("WORKER_POLL_SECONDS", "60"))
    print(f"[worker] starting, poll every {poll}s")
    # Materializing every user every minute is wasteful: due-notification
    # delivery runs each cycle, while day materialization (season lifecycle,
    # today's mission, reminder scheduling, protection expiry) runs on IST
    # day change and every 15th cycle as a catch-up.
    last_materialized_day = None
    cycle = 0
    while True:
        cycle += 1
        try:
            now = services.now_utc()
            today = services.today_ist(now)
            do_materialize = (
                cycle == 1 or today != last_materialized_day or cycle % 15 == 0
            )
            result = run_once(factory, now=now, materialize=do_materialize)
            if do_materialize:
                last_materialized_day = today
            print(f"[worker] cycle: {result}")
        except Exception as exc:  # keep the loop alive on transient failures
            print(f"[worker] cycle failed: {exc!r}")
        _time.sleep(poll)


if __name__ == "__main__":
    main()
