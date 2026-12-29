"""Per-task effort tracking (owner decision 2026-12-24): focus tap starts
the clock, effort is recorded at validation, reports flag under-planned
tasks (visibility only: mission outcome is unchanged)."""
from datetime import datetime, time, timedelta, timezone
from zoneinfo import ZoneInfo

import pytest
from sqlalchemy import select
from fastapi.testclient import TestClient

from app import models
from app.config import Settings
from app.main import create_app

MUT = {"X-Ascend-CSRF": "1"}
PW = "correct-horse-1"
IST = ZoneInfo("Asia/Kolkata")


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
    _force_all_days(client)
    return r.json()


def _force_all_days(client):
    """Weekday rotation v5: make every draft campaign daily for deterministic tests."""
    from app import services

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


def db_of(client):
    return client.app_ref.state.session_factory()  # type: ignore[attr-defined]


def assignments_by_slug(client):
    today = client.get("/today").json()
    return {a["campaign_slug"]: a for a in today["assignments"]}


def test_focus_start_effort_and_under_flag(client):
    register(client)
    accepted = client.post("/onboarding/accept-season", json={}, headers=MUT)
    assert accepted.status_code == 200, accepted.text
    by_slug = {a["campaign_slug"]: a["id"] for a in accepted.json()["today"]["assignments"]}

    # Focus before mission Start is refused.
    early = client.post(f"/today/campaigns/{by_slug['dsa']}/focus-start", headers=MUT)
    assert early.status_code == 409

    assert client.post("/today/start", json={}, headers=MUT).status_code == 200

    # First tap wins; second tap is an idempotent no-op.
    first = client.post(f"/today/campaigns/{by_slug['dsa']}/focus-start", headers=MUT)
    assert first.status_code == 200, first.text
    assert first.json()["already_started"] is False
    assert first.json()["focus_started_at"]
    second = client.post(f"/today/campaigns/{by_slug['dsa']}/focus-start", headers=MUT)
    assert second.json()["already_started"] is True
    # Same instant; SQLite round-trip drops the tz suffix on read-back.
    assert second.json()["focus_started_at"].startswith(first.json()["focus_started_at"][:19])

    # Validate DSA instantly: focus-sourced effort ~0 minutes (under 120 planned).
    passed = client.post(f"/today/campaigns/{by_slug['dsa']}/validation-attempts",
                         json={"answers": [True, True, True]}, headers=MUT)
    assert passed.status_code == 201, passed.text
    assert passed.json()["effort_source"] == "focus"
    assert 0 <= passed.json()["effort_minutes"] <= 1

    # AI without a focus tap falls back to sequential attribution.
    ai_passed = client.post(f"/today/campaigns/{by_slug['ai-engineering']}/validation-attempts",
                            json={"answers": [True, True, True]}, headers=MUT)
    assert ai_passed.json()["effort_source"] == "sequential"

    comm = client.post(f"/today/campaigns/{by_slug['communication-leadership']}/validation-attempts",
                       json={"answers": [True, True, True]}, headers=MUT)
    assert comm.status_code == 201

    for slug in ("core-cs-aptitude", "project-inventory"):
        r = client.post(f"/today/campaigns/{by_slug[slug]}/validation-attempts",
                        json={"answers": [True, True, True]}, headers=MUT)
        assert r.status_code == 201, r.text

    # Career & Ship (tracked-only) unvalidated: no confirmation needed and
    # the day still closes fully fulfilled despite under-effort flags.
    fin = client.post("/today/finish", json={}, headers=MUT)
    assert fin.status_code == 201, fin.text
    assert fin.json()["outcome"] == "fully_fulfilled"
    report = fin.json()["report"]
    snap = {s["campaign_slug"]: s for s in report["assignments"]}
    assert snap["dsa"]["effort_source"] == "focus"
    assert snap["dsa"]["effort_status"] == "under"
    assert snap["dsa"]["validated_at"]
    assert snap["ai-engineering"]["effort_source"] == "sequential"
    assert snap["career-ship"]["effort_status"] == "not_validated"
    assert report["under_effort_count"] >= 1


def test_reconciliation_elapsed_capped_at_operational_day_end(client):
    register(client)
    assert client.post("/onboarding/accept-season", json={}, headers=MUT).status_code == 200
    # Start but never finish: reconciliation-close is the path under test.
    assert client.post("/today/start", json={}, headers=MUT).status_code == 200

    # Backdate: operational day yesterday, mission started 22:00 IST that day.
    db = db_of(client)
    try:
        mission = db.scalars(select(models.Mission)).first()
        od = db.get(models.OperationalDay, mission.operational_day_id)
        od.operational_date = od.operational_date - timedelta(days=1)
        mission.started_at = datetime.combine(
            od.operational_date, time(22, 0), tzinfo=IST).astimezone(timezone.utc)
        db.commit()
        mission_id = mission.id
        assignments = db.scalars(select(models.MissionAssignment).where(
            models.MissionAssignment.mission_id == mission_id)).all()
        dispositions = [
            {"assignment_id": str(a.id), "disposition": "missed"}
            for a in assignments
            if a.validation_state != "validated" and a.campaign_slug != "career-ship"
        ]
    finally:
        db.close()

    rec = client.post(f"/reconciliation/{mission_id}",
                      json={"dispositions": dispositions}, headers=MUT)
    assert rec.status_code == 200, rec.text

    db = db_of(client)
    try:
        mission = db.get(models.Mission, mission_id)
        report = db.get(models.DailyReport, mission.current_report_id)
        # 22:00 IST -> IST midnight = 120 minutes (not until reconciliation time).
        assert report.payload["elapsed_minutes_actual"] == 120
        assert report.payload["close_trigger"] == "reconciliation"
    finally:
        db.close()
