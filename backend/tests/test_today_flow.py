import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app


@pytest.fixture()
def client(tmp_path):
    url = f"sqlite:///{tmp_path / 'test.db'}"
    settings = Settings(database_url=url, secret_key="test-secret", cookie_secure=False)
    app = create_app(settings)
    with TestClient(app) as c:
        c.app_ref = app  # type: ignore[attr-defined]
        yield c


MUT = {"X-Ascend-CSRF": "1"}


def _force_all_days(client, email="owner@example.com"):
    """Weekday rotation v5: make every draft campaign daily for deterministic tests."""
    from sqlalchemy import select

    from app import models, services

    db = client.app_ref.state.session_factory()  # type: ignore[attr-defined]
    try:
        user = db.scalar(select(models.User).where(models.User.email == email))
        season = services.ensure_draft_season(db, user)
        for sc in db.scalars(select(models.SeasonCampaign).where(
                models.SeasonCampaign.season_id == season.id)).all():
            sc.scheduled_days = 127
        db.commit()
    finally:
        db.close()


def register(client, email="owner@example.com", password="correct-horse-1"):
    r = client.post("/auth/register-owner",
                    json={"email": email, "password": password, "display_name": "Test Owner"},
                    headers=MUT)
    if r.status_code == 201:
        _force_all_days(client, email)
        accepted = client.post("/onboarding/accept-season", json={}, headers=MUT)
        assert accepted.status_code == 200, accepted.text
    return r


def test_register_two_users_and_login(client):
    r = register(client)
    assert r.status_code == 201, r.text
    assert r.json()["email"] == "owner@example.com"

    # Invite-only cap is 2 (owner ruling 2026-12-24): second account allowed.
    r2 = register(client, email="second@example.com")
    assert r2.status_code == 201, r2.text

    # At the cap, further registration (incl. duplicate email) is closed.
    dup = client.post("/auth/register-owner",
                      json={"email": "owner@example.com", "password": "correct-horse-1",
                            "display_name": "Copy"}, headers=MUT)
    assert dup.status_code == 409

    bad = client.post("/auth/login", json={"email": "owner@example.com", "password": "wrong-password"})
    assert bad.status_code == 401

    ok = client.post("/auth/login", json={"email": "owner@example.com", "password": "correct-horse-1"})
    assert ok.status_code == 200
    me = client.get("/auth/me")
    assert me.status_code == 200
    assert me.json()["email"] == "owner@example.com"


def test_unauthenticated_today_rejected(client):
    assert client.get("/today").status_code == 401


def test_today_flow(client):
    assert register(client).status_code == 201

    boot1 = client.get("/bootstrap")
    assert boot1.status_code == 200, boot1.text
    today = boot1.json()["today"]
    assert boot1.json()["visit"]["first_today"] is True
    assert len(today["assignments"]) == 6
    assert today["planned_total_minutes"] == 420
    assert today["state"] == "unstarted"

    boot2 = client.get("/bootstrap")
    assert boot2.json()["visit"]["first_today"] is False  # one visit per IST date (VISIT-01)

    # Mutation without CSRF header is refused.
    assert client.post("/today/start", json={}).status_code == 403

    # Attempt before start is refused.
    first_assignment = today["assignments"][0]["id"]
    early = client.post(f"/today/campaigns/{first_assignment}/validation-attempts",
                        json={"answers": [True, True, True]}, headers=MUT)
    assert early.status_code == 409

    started = client.post("/today/start", json={}, headers={**MUT, "Idempotency-Key": "start-1"})
    assert started.status_code == 200, started.text
    assert started.json()["state"] == "in_progress"
    started_at = started.json()["started_at"]

    replay = client.post("/today/start", json={}, headers={**MUT, "Idempotency-Key": "start-1"})
    assert replay.status_code == 200
    assert replay.json()["started_at"] == started_at  # idempotent replay, no double start

    # Failed attempt retained, assignment stays pending.
    fail = client.post(f"/today/campaigns/{first_assignment}/validation-attempts",
                       json={"answers": [False, False, True]}, headers=MUT)
    assert fail.status_code == 201, fail.text
    assert fail.json()["passed"] is False
    assert fail.json()["failed_attempts"] == 1

    # Passing attempt (2/3) validates.
    passed = client.post(f"/today/campaigns/{first_assignment}/validation-attempts",
                         json={"answers": [True, False, True]}, headers=MUT)
    assert passed.status_code == 201
    assert passed.json()["passed"] is True
    assert passed.json()["status"] == "validated"

    # Already-validated assignment refuses further normal attempts.
    dup = client.post(f"/today/campaigns/{first_assignment}/validation-attempts",
                      json={"answers": [True, True, True]}, headers=MUT)
    assert dup.status_code == 409

    # Finish with incomplete assignments requires confirmation.
    unconf = client.post("/today/finish", json={"incomplete_confirmed": False}, headers=MUT)
    assert unconf.status_code == 422

    fin = client.post("/today/finish", json={"incomplete_confirmed": True},
                      headers={**MUT, "Idempotency-Key": "finish-1"})
    assert fin.status_code == 201, fin.text
    body = fin.json()
    assert body["outcome"] == "partially_fulfilled"
    report_id = body["report_id"]

    # Second finish returns the same report (idempotent closure).
    again = client.post("/today/finish", json={"incomplete_confirmed": True}, headers=MUT)
    assert again.status_code == 201
    assert again.json()["report_id"] == report_id

    reports = client.get("/reports")
    assert reports.status_code == 200
    assert len(reports.json()["reports"]) == 1
    one = client.get(f"/reports/{report_id}")
    assert one.status_code == 200
    assert one.json()["payload"]["validated_count"] == 1

    # Backlog + provisional failure events created for the 4 incomplete core assignments.
    from sqlalchemy import select

    from app import models

    factory = client.app_ref.state.session_factory  # type: ignore[attr-defined]
    db = factory()
    try:
        backlog = db.scalars(select(models.BacklogItem)).all()
        failures = db.scalars(select(models.FailureEvent)).all()
        assert len(backlog) == 4
        assert {b.state for b in backlog} == {"outstanding"}
        assert len(failures) == 4
        assert {f.status for f in failures} == {"provisional"}
    finally:
        db.close()


def test_health(client):
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"
