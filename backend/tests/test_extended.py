from datetime import timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select

from app import models, services
from app.config import Settings
from app.main import create_app

MUT = {"X-Ascend-CSRF": "1"}
PW = "correct-horse-1"


@pytest.fixture()
def client(tmp_path):
    url = f"sqlite:///{tmp_path / 'test.db'}"
    settings = Settings(database_url=url, secret_key="test-secret", cookie_secure=False)
    app = create_app(settings)
    with TestClient(app) as c:
        c.app_ref = app  # type: ignore[attr-defined]
        yield c


def _force_all_days(client):
    """Weekday rotation v5: make every draft campaign daily for deterministic tests."""
    db = db_of(client)
    try:
        user = db.scalars(select(models.User)).first()
        season = services.ensure_draft_season(db, user)
        for sc in db.scalars(select(models.SeasonCampaign).where(
                models.SeasonCampaign.season_id == season.id)).all():
            sc.scheduled_days = 127
        db.commit()
    finally:
        db.close()


def register(client):
    r = client.post("/auth/register-owner",
                    json={"email": "owner@example.com", "password": PW,
                          "display_name": "Test Owner"}, headers=MUT)
    assert r.status_code == 201, r.text
    _force_all_days(client)
    accepted = client.post("/onboarding/accept-season", json={}, headers=MUT)
    assert accepted.status_code == 200, accepted.text
    return r.json()


def db_of(client):
    return client.app_ref.state.session_factory()  # type: ignore[attr-defined]


def validate(client, assignment_id, answers=(True, True, False)):
    r = client.post(f"/today/campaigns/{assignment_id}/validation-attempts",
                    json={"answers": list(answers)}, headers=MUT)
    assert r.status_code == 201, r.text
    return r.json()


def test_profile_and_settings(client):
    register(client)
    profile = client.get("/profile")
    assert profile.status_code == 200
    assert profile.json()["display_name"] == "Test Owner"

    patched = client.patch("/profile", json={
        "headline": "Builder", "cgpa": "8.7", "graduation_year": 2028,
        "career_targets": ["AI Engineer"], "links": {"github": "https://github.com/x"}},
        headers=MUT)
    assert patched.status_code == 200, patched.text
    assert patched.json()["headline"] == "Builder"
    assert patched.json()["graduation_year"] == 2028

    bad_quiet = client.patch("/settings", json={"quiet_start": "25:00"}, headers=MUT)
    assert bad_quiet.status_code == 422
    bad_tz = client.patch("/settings", json={"timezone_name": "Mars/Olympus"}, headers=MUT)
    assert bad_tz.status_code == 422

    ok = client.patch("/settings", json={"quiet_start": "23:00", "quiet_end": "07:00"}, headers=MUT)
    assert ok.status_code == 200
    assert ok.json()["quiet_start"] == "23:00"


def test_protection_lifecycle(client):
    register(client)
    today = services.today_ist()

    activated = client.post("/protection/activate",
                            json={"reason_category": "holiday"}, headers=MUT)
    assert activated.status_code == 201, activated.text
    assert activated.json()["covered_dates"] == [today.isoformat()]

    again = client.post("/protection/activate",
                        json={"reason_category": "holiday"}, headers=MUT)
    assert again.status_code == 409

    start = client.post("/today/start", json={}, headers=MUT)
    assert start.status_code == 409  # protected date cannot start

    renewed = client.post("/protection/renew",
                          json={"reason_category": "examination", "reason_text": "semester exams"},
                          headers=MUT)
    assert renewed.status_code == 201, renewed.text
    assert renewed.json()["covered_dates"] == [(today + timedelta(days=1)).isoformat()]

    history = client.get("/protection/history")
    assert history.status_code == 200
    assert len(history.json()["history"]) == 2

    deactivated = client.post("/protection/deactivate", json=None, headers=MUT)
    assert deactivated.status_code == 200
    assert deactivated.json()["deactivated_by"] == "manual"


def test_journal_crud_and_draft(client):
    register(client)
    created = client.post("/journal", json={
        "title": "Day one", "body": "Built the backend.", "tags": ["work"],
        "entry_date": "2026-12-20"}, headers=MUT)
    assert created.status_code == 201, created.text
    entry_id = created.json()["id"]

    listed = client.get("/journal", params={"search": "backend"})
    assert len(listed.json()["entries"]) == 1
    none_found = client.get("/journal", params={"search": "absent"})
    assert none_found.json()["entries"] == []

    patched = client.patch(f"/journal/{entry_id}", json={"bookmarked": True}, headers=MUT)
    assert patched.json()["bookmarked"] is True
    bookmarked = client.get("/journal", params={"bookmarked": True})
    assert len(bookmarked.json()["entries"]) == 1

    draft = client.put("/journal/draft", json={"content": {"title": "Drafty"}}, headers=MUT)
    assert draft.status_code == 200
    fetched = client.get("/journal/draft")
    assert fetched.json()["content"]["title"] == "Drafty"  # /journal/draft not shadowed by {id}
    assert client.delete("/journal/draft", headers=MUT).status_code == 204
    assert client.get("/journal/draft").json()["content"] == {}

    assert client.delete(f"/journal/{entry_id}", headers=MUT).status_code == 204
    assert client.get(f"/journal/{entry_id}").status_code == 404


def _finish_day_with_only_first_validated(client):
    today = client.get("/today").json()
    assert client.post("/today/start", json={}, headers=MUT).status_code == 200
    validate(client, today["assignments"][0]["id"])
    fin = client.post("/today/finish", json={"incomplete_confirmed": True}, headers=MUT)
    assert fin.status_code == 201, fin.text
    return today


def _move_today_mission_to_yesterday(client):
    db = db_of(client)
    try:
        mission = db.scalars(select(models.Mission)).first()
        od = db.get(models.OperationalDay, mission.operational_day_id)
        od.operational_date = od.operational_date - timedelta(days=1)
        db.commit()
        return mission.id, od.operational_date
    finally:
        db.close()


def test_reconciliation_recovery_and_escalation(client):
    register(client)
    _finish_day_with_only_first_validated(client)
    mission_id, yesterday = _move_today_mission_to_yesterday(client)

    # Next Start is gated until the past mission is reconciled.
    blocked = client.post("/today/start", json={}, headers=MUT)
    assert blocked.status_code == 409, blocked.text

    pending = client.get("/reconciliation/pending")
    assert pending.status_code == 200
    assert len(pending.json()["pending"]) == 1

    today = client.get("/today").json()
    incomplete = [a for a in today["assignments"]]  # today's fresh mission; use DB for yesterday's ids
    db = db_of(client)
    try:
        assignments = db.scalars(select(models.MissionAssignment).where(
            models.MissionAssignment.mission_id == mission_id)).all()
        dispositions = [
            {"assignment_id": str(a.id), "disposition": "missed"}
            for a in assignments if a.validation_state != "validated"
            and a.campaign_slug != "career-ship"  # tracked-only: no disposition owed
        ]
    finally:
        db.close()
    assert len(dispositions) == 4

    rec = client.post(f"/reconciliation/{mission_id}",
                      json={"dispositions": dispositions}, headers=MUT)
    assert rec.status_code == 200, rec.text
    triggers = {e["trigger_type"] for e in rec.json()["active_episodes"]}
    assert "warning" in triggers  # E3 first avoidable failure
    assert "accountability" in triggers  # E4 two same-date avoidable failures

    # Recovery assignment attaches at Start (oldest backlog: AI before Communication).
    started = client.post("/today/start", json={}, headers=MUT)
    assert started.status_code == 200, started.text
    recovery = [a for a in started.json()["assignments"] if a["assignment_kind"] == "recovery"]
    assert len(recovery) == 1
    assert recovery[0]["campaign_slug"] == "ai-engineering"
    assert started.json()["assignment_count"] == 7

    # Validate everything and finish fully: clears the recovery backlog item and
    # restores Warning (1 consecutive fully fulfilled) but not Accountability (needs 2).
    for a in started.json()["assignments"]:
        if a["status"] != "validated":
            validate(client, a["id"])
    fin = client.post("/today/finish", json={"incomplete_confirmed": True}, headers=MUT)
    assert fin.status_code == 201, fin.text
    assert fin.json()["outcome"] == "fully_fulfilled"

    status = client.get("/accountability/status").json()
    active = {e["trigger_type"] for e in status["active_episodes"]}
    assert "warning" not in active
    assert "accountability" in active

    db = db_of(client)
    try:
        cleared = [b for b in db.scalars(select(models.BacklogItem)).all() if b.state == "cleared"]
        assert len(cleared) == 1
        assert cleared[0].campaign_slug == "ai-engineering"
    finally:
        db.close()


def test_recovery_deferral_before_start(client):
    register(client)
    _finish_day_with_only_first_validated(client)
    mission_id, _ = _move_today_mission_to_yesterday(client)
    db = db_of(client)
    try:
        assignments = db.scalars(select(models.MissionAssignment).where(
            models.MissionAssignment.mission_id == mission_id)).all()
        dispositions = [
            {"assignment_id": str(a.id), "disposition": "excused"}
            for a in assignments if a.validation_state != "validated"
        ]
    finally:
        db.close()
    # Excuse day 1 so no backlog is outstanding from it; create backlog via day-2 style flow instead:
    rec = client.post(f"/reconciliation/{mission_id}",
                      json={"dispositions": dispositions}, headers=MUT)
    assert rec.status_code == 200, rec.text
    # Excused items are dismissed, so deferral has nothing outstanding here.
    defer = client.post("/today/recovery/defer", json={"reason": "heavy day"}, headers=MUT)
    assert defer.status_code == 404


def test_worker_reminders_and_expiry(client):
    from app import worker

    register(client)
    db = db_of(client)
    try:
        user = db.scalars(select(models.User)).first()
        today = services.today_ist()
        worker.materialize_user_day(db, user, today)
        notes = db.scalars(select(models.Notification)).all()
        today_notes = [n for n in notes if n.operational_date == today]
        expected_kinds = {
            "unstarted_reminder", "dsa_pending_reminder",
            "unfinished_reminder", "streak_risk_reminder"}
        if (today.month, today.day) == (1, 1):
            expected_kinds.add("new_year_resolution")
        assert {n.kind for n in today_notes} == expected_kinds
        assert all(n.state == "pending" for n in today_notes)
        assert any(n.kind == "next_day_reminder"
                   and n.operational_date == today + timedelta(days=1) for n in notes)

        at_10 = services._ist_midnight_utc(today) + timedelta(hours=10)
        delivered = []
        counts = worker.process_due_notifications(db, at_10, lambda p: delivered.append(p) or True)
        # Only 09:00 kinds are due (plus the Jan-1 resolution notice on Jan 1).
        _is_jan1 = (today.month, today.day) == (1, 1)
        assert counts["delivered"] == (2 if _is_jan1 else 1)
        by_kind = {p["kind"]: p for p in delivered}
        assert "unstarted_reminder" in by_kind
        assert "DSA first" in by_kind["unstarted_reminder"]["body"]  # live contextual copy
        if _is_jan1:
            assert "new_year_resolution" in by_kind

        # Start the mission, then 17:00 DSA-pending, 20:00 unfinished and the
        # 21:00 next-day heads-up all become due/relevant by 21:00.
        mission = db.scalars(select(models.Mission)).first()
        mission.state = "in_progress"
        db.flush()
        at_21 = services._ist_midnight_utc(today) + timedelta(hours=21)
        delivered2 = []
        counts2 = worker.process_due_notifications(db, at_21, lambda p: delivered2.append(p) or True)
        assert counts2["delivered"] == 3
        assert {p["kind"] for p in delivered2} == {
            "dsa_pending_reminder", "unfinished_reminder", "next_day_reminder"}

        # Quiet-hours suppression for a freshly materialised future date.
        row = services.get_settings_row(db, user.id)
        row.quiet_start, row.quiet_end = "08:00", "10:00"
        db.flush()
        worker.materialize_user_day(db, user, today + timedelta(days=1))
        future = [n for n in db.scalars(select(models.Notification)).all()
                  if n.operational_date == today + timedelta(days=1)]
        by_kind = {n.kind: n.state for n in future}
        assert by_kind["unstarted_reminder"] == "suppressed"  # 09:00 inside 08:00–10:00
        assert by_kind["unfinished_reminder"] == "pending"
    finally:
        db.close()


def test_notifications_tick_on_open_without_worker(client):
    # Prod has no worker service: opening notifications must schedule today's
    # reminders by itself (lazy tick), with no manual worker run.
    register(client)
    resp = client.get("/notifications")
    assert resp.status_code == 200, resp.text
    kinds = {n["kind"] for n in resp.json()["notifications"]}
    assert {"unstarted_reminder", "dsa_pending_reminder", "unfinished_reminder",
            "streak_risk_reminder", "next_day_reminder"} <= kinds
    _today = services.today_ist()
    if (_today.month, _today.day) == (1, 1):
        assert "new_year_resolution" in kinds


def test_fully_fulfilled_finish_creates_event_notification(client):
    register(client)
    today = client.get("/today").json()
    assert client.post("/today/start", json={}, headers=MUT).status_code == 200
    for a in client.get("/today").json()["assignments"]:
        if a["status"] != "validated":
            validate(client, a["id"], (True, True, True))
    fin = client.post("/today/finish",
                      json={"extra_work_status": "not_indicated",
                            "incomplete_confirmed": False}, headers=MUT)
    assert fin.status_code == 201 and fin.json()["outcome"] == "fully_fulfilled", fin.text
    notes = client.get("/notifications").json()["notifications"]
    events = [n for n in notes if n["kind"] == "day_fully_fulfilled"]
    assert len(events) == 1
    assert events[0]["state"] == "delivered"
    assert "fully fulfilled" in events[0]["title"].lower()


def test_resolution_text_roundtrip(client):
    register(client)
    patched = client.patch("/settings",
                           json={"resolution_text": "  Show up daily in 2027  "},
                           headers=MUT)
    assert patched.status_code == 200, patched.text
    assert patched.json()["resolution_text"] == "Show up daily in 2027"
    assert client.get("/settings").json()["resolution_text"] == "Show up daily in 2027"


def test_commit45_ticks_and_limits(client):
    register(client)
    today = services.today_ist()
    if not (services.COMMIT45_START <= today <= services.COMMIT45_END):
        pytest.skip("Commit45 window is fixed to Jan 1 – Feb 14, 2027")
    progress = client.get("/commit45/progress")
    assert progress.status_code == 200, progress.text
    assert progress.json()["total_goal"] == 180
    assert progress.json()["total_done"] == 0

    patched = client.patch("/commit45/day",
                           json={"day": today.isoformat(), "self_count": 2,
                                 "learned_count": 1}, headers=MUT)
    assert patched.status_code == 200, patched.text
    assert patched.json()["total_done"] == 3
    assert patched.json()["solved_self"] == 2
    assert patched.json()["learned"] == 1

    over = client.patch("/commit45/day",
                        json={"day": today.isoformat(), "self_count": 3,
                              "learned_count": 2}, headers=MUT)
    assert over.status_code == 422, over.text

    if today < services.COMMIT45_END:
        future = client.patch("/commit45/day",
                              json={"day": (today + timedelta(days=1)).isoformat(),
                                    "self_count": 1, "learned_count": 0}, headers=MUT)
        assert future.status_code == 422, future.text
        assert "commit45_future_day" in future.text

    outside = client.patch("/commit45/day",
                           json={"day": "2027-03-01", "self_count": 1,
                                 "learned_count": 0}, headers=MUT)
    assert outside.status_code == 422, outside.text
    assert "commit45_out_of_window" in outside.text


def test_push_subscription_roundtrip(client):
    register(client)
    key = client.get("/push/vapid-public-key")
    assert key.status_code == 200, key.text
    assert "public_key" in key.json()

    body = {"endpoint": "https://push.example/abc", "p256dh": "pk", "auth": "ak"}
    sub = client.post("/push/subscriptions", json=body, headers=MUT)
    assert sub.status_code == 200, sub.text
    # Idempotent upsert by endpoint.
    again = client.post("/push/subscriptions", json=body, headers=MUT)
    assert again.status_code == 200, again.text

    db = db_of(client)
    try:
        rows = db.scalars(select(models.PushSubscription)).all()
        assert len(rows) == 1
    finally:
        db.close()

    unsub = client.delete("/push/subscriptions", headers=MUT)
    assert unsub.status_code == 200, unsub.text
    db = db_of(client)
    try:
        assert db.scalars(select(models.PushSubscription)).all() == []
    finally:
        db.close()


def test_ai_topic_checks_roundtrip(client):
    register(client)
    assert client.get("/ai/topics/progress").json()["done"] == []

    patched = client.patch("/ai/topics/check",
                           json={"topic_key": "L0-S1", "check_key": "learn", "done": True},
                           headers=MUT)
    assert patched.status_code == 200, patched.text
    assert patched.json()["done"] == ["L0-S1:learn"]

    patched2 = client.patch("/ai/topics/check",
                            json={"topic_key": "L0-S1", "check_key": "build", "done": True},
                            headers=MUT)
    assert patched2.json()["done"] == ["L0-S1:build", "L0-S1:learn"]

    # Toggle off removes the row (real-time untick).
    off = client.patch("/ai/topics/check",
                       json={"topic_key": "L0-S1", "check_key": "learn", "done": False},
                       headers=MUT)
    assert off.json()["done"] == ["L0-S1:build"]

    bad = client.patch("/ai/topics/check",
                       json={"topic_key": "bad key!", "check_key": "learn", "done": True},
                       headers=MUT)
    assert bad.status_code == 422, bad.text
    assert "invalid_topic_key" in bad.text


def test_week_review_and_new_year_resolution_delivery(client):
    from datetime import date as _date

    from app import worker

    register(client)
    db = db_of(client)
    try:
        user = db.scalars(select(models.User)).first()
        # 2027-01-03 is a Sunday; 2027-01-01 is the resolution day.
        for kind, op_day, hour in (("week_review", _date(2027, 1, 3), 17),
                                   ("new_year_resolution", _date(2027, 1, 1), 9)):
            db.add(models.Notification(
                user_id=user.id, operational_date=op_day, kind=kind,
                state="pending", title="placeholder", body="placeholder",
                payload={},
                scheduled_for=services._ist_midnight_utc(op_day) + timedelta(hours=hour)))
        db.flush()

        delivered = {}
        deliver = lambda p: delivered.__setitem__(p["kind"], p) or True  # noqa: E731
        # Jan-1 resolution delivers on Jan 1 itself (relevance window).
        worker.process_due_notifications(
            db, services._ist_midnight_utc(_date(2027, 1, 1)) + timedelta(hours=10), deliver)
        assert "new_year_resolution" in delivered
        assert "DSA left:" in delivered["new_year_resolution"]["body"]
        # Sunday week review delivers that Sunday evening.
        worker.process_due_notifications(
            db, services._ist_midnight_utc(_date(2027, 1, 3)) + timedelta(hours=18), deliver)
        assert "week_review" in delivered
        assert "showed up 0/6" in delivered["week_review"]["body"]
        db.commit()
    finally:
        db.close()


def test_streak_risk_payload_is_critical_with_today_url(client):
    from app import worker

    register(client)
    db = db_of(client)
    try:
        user = db.scalars(select(models.User)).first()
        today = services.today_ist()
        mission, od, season, day = services.ensure_today(db, user)
        mission.state = "in_progress"
        db.flush()
        db.add(models.Notification(
            user_id=user.id, operational_date=day, kind="streak_risk_reminder",
            state="pending", title="x", body="y", payload={},
            scheduled_for=services._ist_midnight_utc(day) + timedelta(hours=21, minutes=45)))
        db.flush()
        delivered = []
        worker.process_due_notifications(
            db, services._ist_midnight_utc(day) + timedelta(hours=22),
            lambda p: delivered.append(p) or True)
        assert len(delivered) == 1
        payload = delivered[0]
        assert payload["kind"] == "streak_risk_reminder"
        assert payload["category"] == "critical"
        assert payload["url"] == "/"
        assert payload["tag"] == "streak_risk_reminder"
        assert "Validate DSA by 23:00" in payload["body"]
        db.commit()
    finally:
        db.close()


def test_checkpoint_episode_from_seeded_history(client):
    register(client)
    db = db_of(client)
    try:
        user = db.scalars(select(models.User)).first()
        season = services.ensure_active_season(db, user, services.today_ist())
        base = services.today_ist() - timedelta(days=2)
        season.activation_date = base  # eligible window covers the seeded run
        db.flush()
        for offset in range(3):
            day = base + timedelta(days=offset)
            od = db.scalar(select(models.OperationalDay).where(
                models.OperationalDay.user_id == user.id,
                models.OperationalDay.operational_date == day,
                models.OperationalDay.season_id == season.id))
            if od is None:
                od = models.OperationalDay(user_id=user.id, operational_date=day,
                                           season_id=season.id, day_kind="eligible",
                                           classification_status="eligible")
                db.add(od)
                db.flush()
            mission = db.scalar(select(models.Mission).where(
                models.Mission.operational_day_id == od.id))
            if mission is None:
                mission = models.Mission(operational_day_id=od.id, user_id=user.id,
                                         season_id=season.id, state="finished")
                db.add(mission)
                db.flush()
            else:
                mission.state = "finished"
                db.flush()
            db.add(models.FailureEvent(mission_id=mission.id, assignment_id=None,
                                       cause_classification="avoidable", status="confirmed",
                                       occurred_date=day))
        db.flush()
        created = services.evaluate_episodes(db, user.id)
        assert "checkpoint_recovery" in created
        assert "warning" in created
        assert "accountability" in created
    finally:
        db.close()
