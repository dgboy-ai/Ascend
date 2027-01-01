"""Ascend background worker.

Responsibilities (docs/RULEBOOK.md TIME-*/PROT-*/NOTIF-*):
- materialise today's operational day/mission for each user;
- expire protection intervals at the next IST midnight (PROT rules);
- schedule per IST date (settings-gated): 09:00 unstarted + 17:00 DSA-pending
  (notify_unstarted), 20:00 unfinished + 21:45 streak-risk (notify_unfinished),
  21:00 next-day heads-up for tomorrow (notify_next_day); suppressing times
  inside quiet hours. Copy is generated live at delivery time. The API also
  runs this on app open (lazy tick in main.py) because prod has no worker
  service — the standalone worker loop remains for optional deployment;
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
DSA_PENDING_REMINDER_TIME = time(17, 0)
UNFINISHED_REMINDER_TIME = time(20, 0)
NEXT_DAY_REMINDER_TIME = time(21, 0)
STREAK_RISK_REMINDER_TIME = time(21, 45)  # before default quiet hours (22:00)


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
    quiet = (settings_row.quiet_start, settings_row.quiet_end)
    if settings_row.notify_unstarted:
        _schedule(db, user.id, day, "unstarted_reminder",
                  "Today hasn't started", "Start today's mission when you're ready.",
                  datetime.combine(day, UNSTARTED_REMINDER_TIME, tzinfo=IST), *quiet)
        _schedule(db, user.id, day, "dsa_pending_reminder",
                  "🎯 DSA still pending", "DSA Mastery is not validated yet.",
                  datetime.combine(day, DSA_PENDING_REMINDER_TIME, tzinfo=IST), *quiet)
    if settings_row.notify_unfinished:
        _schedule(db, user.id, day, "unfinished_reminder",
                  "Mission still in progress", "Finish today's mission before the day ends.",
                  datetime.combine(day, UNFINISHED_REMINDER_TIME, tzinfo=IST), *quiet)
        _schedule(db, user.id, day, "streak_risk_reminder",
                  "🔥 Streak dies at midnight", "Validate DSA by 23:00 or sleep.",
                  datetime.combine(day, STREAK_RISK_REMINDER_TIME, tzinfo=IST), *quiet)
    if settings_row.notify_next_day:
        # Heads-up tonight about tomorrow (operational_date = tomorrow).
        _schedule(db, user.id, day + timedelta(days=1), "next_day_reminder",
                  "Tomorrow's mission unlocks at midnight",
                  "DSA sprint first thing tomorrow. Sleep on time tonight.",
                  datetime.combine(day, NEXT_DAY_REMINDER_TIME, tzinfo=IST), *quiet)
    if day.weekday() == 6 and settings_row.notify_unfinished:
        # Sunday weekly resolution review (live copy at delivery).
        _schedule(db, user.id, day, "week_review",
                  "📊 Week review",
                  "Your weekly resolution check-in.",
                  datetime.combine(day, time(17, 0), tzinfo=IST), *quiet)
    if day.month == 1 and day.day == 1:
        # Once-a-year resolution notice (actual Jan 1 only, quiet-respected).
        _schedule(db, user.id, day, "new_year_resolution",
                  "🎆 Happy New Year — your 2027 resolution",
                  "Show up daily this year.",
                  datetime.combine(day, UNSTARTED_REMINDER_TIME, tzinfo=IST), *quiet)


def _mission_for_date(db: Session, user_id, day) -> models.Mission | None:
    return db.scalar(
        select(models.Mission)
        .join(models.OperationalDay, models.Mission.operational_day_id == models.OperationalDay.id)
        .where(models.Mission.user_id == user_id,
               models.OperationalDay.operational_date == day))


def _assignments_of(db: Session, mission) -> list:
    if mission is None:
        return []
    return db.scalars(select(models.MissionAssignment).where(
        models.MissionAssignment.mission_id == mission.id)).all()


def _is_relevant(note, mission, assigns, now) -> bool:
    """Delivery-time relevance from live mission state (not schedule-time
    guesses): a reminder whose moment has passed only lands if still true."""
    if note.kind == "week_review":
        return True
    if note.kind == "next_day_reminder":
        # Only on the evening it refers to (day before its operational_date);
        # suppress if first processed later, when its copy would be stale.
        return (services.today_ist(services._aware_utc(now))
                == note.operational_date - timedelta(days=1))
    if note.kind == "new_year_resolution":
        return services.today_ist(services._aware_utc(now)) == note.operational_date
    if mission is None or mission.covered_by_protection:
        return False
    remaining = [a for a in assigns if a.validation_state != "validated"]
    if note.kind == "unstarted_reminder":
        return mission.state == "unstarted"
    if note.kind == "dsa_pending_reminder":
        return (mission.state != "finished"
                and any(a.campaign_slug == services.DSA_SLUG for a in remaining))
    if note.kind == "unfinished_reminder":
        return mission.state == "in_progress"
    if note.kind == "streak_risk_reminder":
        return mission.state == "in_progress" and len(remaining) > 0
    return True  # unknown/future kinds pass through


# Category + tap-target per kind (notification format standard 2027-01-02):
# critical = red glow, warning = amber, reminder = blue, win = green, info = violet.
CATEGORY_BY_KIND = {
    "streak_risk_reminder": "critical",
    "unfinished_reminder": "warning",
    "dsa_pending_reminder": "warning",
    "unstarted_reminder": "reminder",
    "next_day_reminder": "reminder",
    "week_review": "reminder",
    "late_night_test": "reminder",
    "day_fully_fulfilled": "win",
    "protection_active": "info",
    "new_year_resolution": "info",
}

URL_BY_KIND = {
    "week_review": "/monitor",
    "day_fully_fulfilled": "/monitor",
    "protection_active": "/settings",
}


def category_for(kind: str | None) -> str:
    return CATEGORY_BY_KIND.get(kind or "", "reminder")


def url_for(kind: str | None) -> str:
    return URL_BY_KIND.get(kind or "", "/")


def _live_copy(db: Session, note, mission, assigns):
    """Real, contextual title/body from the mission as it stands at delivery
    (remaining tasks, DSA task number) — replaces schedule-time placeholders.
    Format: emoji title (short), body = one action + one reason, <=110 chars."""
    if note.kind == "next_day_reminder":
        return ("🌅 Tomorrow unlocks at midnight",
                "DSA sprint first thing tomorrow. Sleep on time tonight.")
    if note.kind == "week_review":
        # operational_date is the Sunday; count show-up days Mon-Sat before it.
        sunday = note.operational_date
        monday = sunday - timedelta(days=6)
        rows = db.execute(
            select(models.OperationalDay.operational_date)
            .join(models.Mission, models.Mission.operational_day_id == models.OperationalDay.id)
            .join(models.MissionAssignment, models.MissionAssignment.mission_id == models.Mission.id)
            .where(models.Mission.user_id == note.user_id,
                   models.OperationalDay.operational_date >= monday,
                   models.OperationalDay.operational_date < sunday,
                   models.MissionAssignment.validation_state == "validated")
        ).all()
        shown = len({d for (d,) in rows})
        return ("📊 Week review",
                f"This week: showed up {shown}/6 days. Tomorrow: DSA sprint first.")
    if note.kind == "new_year_resolution":
        showup = services._showup_year(db, note.user_id, note.operational_date)
        row = services.get_settings_row(db, note.user_id)
        task_num = getattr(row, "dsa_current_task_num", 1) or 1
        remaining = max(0, 201 - task_num)
        return ("🎆 Happy New Year — your resolution",
                f"Show up daily in {showup['year']}: {showup['count']}/{showup['goal']} so far. "
                f"DSA left: {remaining}. First move: 25m sprint Task {task_num:03d}.")
    if mission is None:
        return None
    total = len(assigns)
    remaining = [a for a in assigns if a.validation_state != "validated"]
    if note.kind == "unstarted_reminder":
        row = services.get_settings_row(db, note.user_id)
        task_num = getattr(row, "dsa_current_task_num", 1) or 1
        return ("▶️ Today hasn't started",
                f"Start today's mission: {total} tasks waiting. "
                f"DSA first: 25m sprint on Task {task_num:03d}.")
    if note.kind == "dsa_pending_reminder":
        return ("🎯 DSA still pending",
                "DSA not validated yet. 25m sprint now, deadline midnight.")
    if note.kind == "unfinished_reminder":
        names = ", ".join(a.campaign_title for a in remaining[:3])
        suffix = f": {names}" if names else ""
        return ("◷ Mission still in progress",
                f"{len(remaining)} of {total} left today{suffix}. Finish before day end.")
    if note.kind == "streak_risk_reminder":
        return ("🔥 Streak dies at midnight",
                f"Validate DSA by 23:00 or sleep. {len(remaining)} left.")
    return None


def process_due_notifications(db: Session, now: datetime,
                              deliver: Callable[[dict], bool],
                              user_id: uuid.UUID | None = None) -> dict:
    counts = {"delivered": 0, "skipped_state": 0, "failed": 0}
    stmt = select(models.Notification).where(
        models.Notification.state == "pending",
        models.Notification.scheduled_for.isnot(None),
        models.Notification.scheduled_for <= services._aware_utc(now),
    )
    if user_id is not None:
        stmt = stmt.where(models.Notification.user_id == user_id)
    due = db.scalars(stmt).all()
    for note in due:
        mission = _mission_for_date(db, note.user_id, note.operational_date)
        assigns = _assignments_of(db, mission)
        if not _is_relevant(note, mission, assigns, now):
            note.state = "suppressed"
            counts["skipped_state"] += 1
            continue
        live = _live_copy(db, note, mission, assigns)
        if live is not None:
            note.title, note.body = live
        payload = {
            "id": str(note.id), "kind": note.kind, "title": note.title,
            "body": note.body, "operational_date": note.operational_date.isoformat(),
            "user_id": str(note.user_id),
            "category": category_for(note.kind), "url": url_for(note.kind),
            "tag": note.kind,
        }
        if deliver(payload):
            note.state = "delivered"
            note.delivered_at = services.now_utc()
            counts["delivered"] += 1
            _send_web_push(db, note.user_id, payload)
        else:
            counts["failed"] += 1
    db.flush()
    return counts


def _send_web_push(db: Session, user_id, payload: dict) -> None:
    import json
    from .config import get_settings
    cfg = get_settings()
    if not cfg.vapid_private_key or not cfg.vapid_public_key:
        print(f"[webpush] skipped kind={payload.get('kind')}: VAPID keys not configured on server")
        return
    try:
        from pywebpush import webpush, WebPushException
    except ImportError as exc:
        print(f"[webpush] skipped kind={payload.get('kind')}: pywebpush not installed ({exc!r})")
        return
    subs = db.scalars(select(models.PushSubscription).where(
        models.PushSubscription.user_id == user_id)).all()
    if not subs:
        print(f"[webpush] skipped kind={payload.get('kind')}: no subscriptions for user {user_id}")
        return
    body = json.dumps({
        "title": payload["title"], "body": payload["body"],
        "url": payload.get("url") or url_for(payload.get("kind")),
        "tag": payload.get("tag") or payload.get("kind") or "ascend",
        "category": payload.get("category") or category_for(payload.get("kind")),
    })
    # Env values pasted into dashboards often carry stray whitespace/newlines
    # (even inside "mailto: <addr>"), which invalidates VAPID signing (FCM 400).
    subject = "".join((cfg.vapid_subject or "").split()) or "mailto:admin@ascend.local"
    claims = {"sub": subject}
    for sub in subs:
        try:
            # Urgency high + long TTL: default (ttl=0, normal priority) lets
            # Android Doze defer delivery until the phone is next used, which
            # looks like "nothing arrives until I open the app".
            resp = webpush(
                subscription_info={"endpoint": sub.endpoint, "keys": {"p256dh": sub.p256dh.strip(), "auth": sub.auth.strip()}},
                data=body,
                vapid_private_key=cfg.vapid_private_key.strip(),
                vapid_claims=claims,
                ttl=86400,
                headers={"Urgency": "high"},
            )
            status = getattr(resp, "status_code", "?")
            print(f"[webpush] sent {payload.get('kind')} status={status} to user {user_id} endpoint={sub.endpoint[:48]}...")
        except WebPushException as exc:
            status = exc.response.status_code if exc.response is not None else None
            detail = ""
            try:
                detail = exc.response.text[:200] if exc.response is not None else ""
            except Exception:
                pass
            print(f"[webpush] FAILED status={status} kind={payload.get('kind')} detail={detail!r} exc={exc!r}")
            if status in (404, 410):
                db.delete(sub)
        except Exception as exc:
            print(f"[webpush] ERROR kind={payload.get('kind')} exc={exc!r}")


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
