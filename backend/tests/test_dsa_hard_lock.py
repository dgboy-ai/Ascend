"""Hard-mode DSA forcing (owner decision): DSA-first lock (real slug "dsa"),
focus pause/resume accounting, effort override, manual DSA task tracker."""
import uuid
from datetime import timedelta

import pytest
from sqlalchemy import select
from fastapi.testclient import TestClient

from app import models
from app.config import Settings
from app.main import create_app
from app import services
from app.services import now_utc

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


def register(client):
    r = client.post("/auth/register-owner",
                    json={"email": "owner@example.com", "password": PW,
                          "display_name": "Divyansh Gupta"}, headers=MUT)
    assert r.status_code == 201, r.text


def db_of(client):
    return client.app_ref.state.session_factory()  # type: ignore[attr-defined]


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


def start_today(client):
    _force_all_days(client)
    accepted = client.post("/onboarding/accept-season", json={}, headers=MUT)
    assert accepted.status_code == 200, accepted.text
    by_slug = {a["campaign_slug"]: a["id"] for a in accepted.json()["today"]["assignments"]}
    assert client.post("/today/start", json={}, headers=MUT).status_code == 200
    return by_slug


def backdate_focus(client, assignment_id, minutes):
    db = db_of(client)
    try:
        a = db.get(models.MissionAssignment, uuid.UUID(assignment_id))
        a.focus_started_at = now_utc() - timedelta(minutes=minutes)
        db.commit()
    finally:
        db.close()


def today_by_slug(client):
    return {a["campaign_slug"]: a for a in client.get("/today").json()["assignments"]}


def test_hard_lock_blocks_other_tasks_until_dsa_validated(client):
    register(client)
    patched = client.patch("/settings", json={"dsa_first_lock": True,
                                                "dsa_current_task_num": 7}, headers=MUT)
    assert patched.status_code == 200, patched.text
    assert patched.json()["dsa_first_lock"] is True
    by_slug = start_today(client)

    locked_focus = client.post(f"/today/campaigns/{by_slug['ai-engineering']}/focus-start", headers=MUT)
    assert locked_focus.status_code == 409, locked_focus.text
    assert "dsa_first_locked" in locked_focus.text

    locked_ai = client.post(f"/today/campaigns/{by_slug['ai-engineering']}/validation-attempts",
                            json={"answers": [True, True, True]}, headers=MUT)
    assert locked_ai.status_code == 409, locked_ai.text
    assert "dsa_first_locked" in locked_ai.text

    dsa = client.post(f"/today/campaigns/{by_slug['dsa']}/validation-attempts",
                      json={"answers": [True, True, True]}, headers=MUT)
    assert dsa.status_code == 201, dsa.text

    # Tracker is manual: validation must not auto-advance it.
    assert client.get("/settings").json()["dsa_current_task_num"] == 7

    ai = client.post(f"/today/campaigns/{by_slug['ai-engineering']}/validation-attempts",
                     json={"answers": [True, True, True]}, headers=MUT)
    assert ai.status_code == 201, ai.text


def test_lock_off_by_default_allows_any_order(client):
    register(client)
    assert client.get("/settings").json()["dsa_first_lock"] is False
    by_slug = start_today(client)
    ai = client.post(f"/today/campaigns/{by_slug['ai-engineering']}/validation-attempts",
                     json={"answers": [True, True, True]}, headers=MUT)
    assert ai.status_code == 201, ai.text


def test_pause_excludes_break_and_freezes_on_validation(client):
    register(client)
    by_slug = start_today(client)
    dsa_id = by_slug["dsa"]
    started = client.post(f"/today/campaigns/{dsa_id}/focus-start", headers=MUT)
    assert started.status_code == 200, started.text
    backdate_focus(client, dsa_id, 90)

    paused = client.post(f"/today/campaigns/{dsa_id}/focus-pause", headers=MUT)
    assert paused.status_code == 200, paused.text
    accumulated = paused.json()["focus_accumulated_seconds"]
    assert 5390 <= accumulated <= 5460

    # Second pause is an idempotent no-op (no double counting).
    paused2 = client.post(f"/today/campaigns/{dsa_id}/focus-pause", headers=MUT)
    assert paused2.json()["focus_accumulated_seconds"] == accumulated

    resumed = client.post(f"/today/campaigns/{dsa_id}/focus-resume", headers=MUT)
    assert resumed.status_code == 200, resumed.text
    assert resumed.json()["focus_accumulated_seconds"] == accumulated
    assert resumed.json()["focus_paused_at"] is None

    # 30 more minutes of real work after resume; the break between pause
    # and resume is not in accumulated, so total is 90 + 30.
    backdate_focus(client, dsa_id, 30)
    passed = client.post(f"/today/campaigns/{dsa_id}/validation-attempts",
                         json={"answers": [True, True, True]}, headers=MUT)
    assert passed.status_code == 201, passed.text
    assert passed.json()["effort_source"] == "focus"
    assert 119 <= passed.json()["effort_minutes"] <= 121

    # Timer froze at validation and cannot be paused afterwards.
    mine = today_by_slug(client)["dsa"]
    assert mine["focus_started_at"] is None
    late_pause = client.post(f"/today/campaigns/{dsa_id}/focus-pause", headers=MUT)
    assert late_pause.status_code == 409, late_pause.text
    assert "already_validated" in late_pause.text


def test_effort_override_wins_over_timer(client):
    register(client)
    by_slug = start_today(client)
    dsa_id = by_slug["dsa"]
    assert client.post(f"/today/campaigns/{dsa_id}/focus-start", headers=MUT).status_code == 200
    backdate_focus(client, dsa_id, 130)
    passed = client.post(f"/today/campaigns/{dsa_id}/validation-attempts",
                         json={"answers": [True, True, True],
                               "effort_override_minutes": 45}, headers=MUT)
    assert passed.status_code == 201, passed.text
    assert passed.json()["effort_minutes"] == 45
    assert passed.json()["effort_source"] == "manual"


def test_amend_keeps_recorded_effort_and_fail_clears_focus(client):
    register(client)
    by_slug = start_today(client)
    dsa_id = by_slug["dsa"]
    assert client.post(f"/today/campaigns/{dsa_id}/focus-start", headers=MUT).status_code == 200
    backdate_focus(client, dsa_id, 60)
    passed = client.post(f"/today/campaigns/{dsa_id}/validation-attempts",
                         json={"answers": [True, True, True]}, headers=MUT)
    assert passed.status_code == 201, passed.text
    effort_before = passed.json()["effort_minutes"]
    assert effort_before == 60

    # Simulate stale focus fields; an amendment must not recount from them.
    db = db_of(client)
    try:
        a = db.get(models.MissionAssignment, uuid.UUID(dsa_id))
        a.focus_started_at = now_utc() - timedelta(hours=10)
        a.focus_accumulated_seconds = 999999
        db.commit()
    finally:
        db.close()

    amended = client.post(f"/today/campaigns/{dsa_id}/amendments",
                          json={"answers": [True, True, True], "reason": "correction"},
                          headers=MUT)
    assert amended.status_code == 201, amended.text
    assert amended.json()["effort_minutes"] == effort_before
    assert amended.json()["effort_source"] == "focus"

    failed = client.post(f"/today/campaigns/{dsa_id}/amendments",
                         json={"answers": [False, False, False], "reason": "marked in error"},
                         headers=MUT)
    assert failed.status_code == 201, failed.text
    mine = today_by_slug(client)["dsa"]
    assert mine["status"] == "not_validated"
    assert mine["effort_minutes"] is None
    assert mine["focus_started_at"] is None
    assert mine["focus_accumulated_seconds"] == 0


def test_amend_of_other_task_blocked_while_dsa_pending(client):
    register(client)
    assert client.patch("/settings", json={"dsa_first_lock": True}, headers=MUT).status_code == 200
    by_slug = start_today(client)
    assert client.post(f"/today/campaigns/{by_slug['dsa']}/validation-attempts",
                       json={"answers": [True, True, True]}, headers=MUT).status_code == 201
    assert client.post(f"/today/campaigns/{by_slug['ai-engineering']}/validation-attempts",
                       json={"answers": [True, True, True]}, headers=MUT).status_code == 201
    # Amend DSA to a fail: DSA is pending again, so amending AI locks too.
    assert client.post(f"/today/campaigns/{by_slug['dsa']}/amendments",
                       json={"answers": [False, False, False], "reason": "in error"},
                       headers=MUT).status_code == 201
    blocked = client.post(f"/today/campaigns/{by_slug['ai-engineering']}/amendments",
                          json={"answers": [True, True, True], "reason": "correction"},
                          headers=MUT)
    assert blocked.status_code == 409, blocked.text
    assert "dsa_first_locked" in blocked.text


def test_tracker_bounds_are_validated(client):
    register(client)
    for bad in (0, 201, -1):
        r = client.patch("/settings", json={"dsa_current_task_num": bad}, headers=MUT)
        assert r.status_code == 422, (bad, r.text)
    for good in (1, 200):
        r = client.patch("/settings", json={"dsa_current_task_num": good}, headers=MUT)
        assert r.status_code == 200, r.text
        assert r.json()["dsa_current_task_num"] == good
