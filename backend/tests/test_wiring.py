from datetime import timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select

from app import models, services, worker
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


def register(client):
    r = client.post("/auth/register-owner",
                    json={"email": "owner@example.com", "password": PW,
                          "display_name": "Test Owner"}, headers=MUT)
    assert r.status_code == 201, r.text
    accepted = client.post("/onboarding/accept-season", json={}, headers=MUT)
    assert accepted.status_code == 200, accepted.text


def finish_fully(client):
    today = client.get("/today").json()
    if today["state"] == "unstarted":
        client.post("/today/start", json={}, headers=MUT)
    for a in client.get("/today").json()["assignments"]:
        if a["status"] != "validated":
            r = client.post(f"/today/campaigns/{a['id']}/validation-attempts",
                            json={"answers": [True, True, True]}, headers=MUT)
            assert r.status_code == 201, r.text
    fin = client.post("/today/finish", json={}, headers=MUT)
    assert fin.status_code == 201 and fin.json()["outcome"] == "fully_fulfilled"


def test_streaks_across_two_fully_fulfilled_days(client):
    register(client)
    finish_fully(client)

    # Move today's finished mission to yesterday, then fully finish today again.
    factory = client.app_ref.state.session_factory  # type: ignore[attr-defined]
    db = factory()
    try:
        from app.services import today_ist

        mission = db.scalars(select(models.Mission)).first()
        od = db.get(models.OperationalDay, mission.operational_day_id)
        od.operational_date = today_ist() - timedelta(days=1)
        # Season activation must cover yesterday for eligibility.
        season = db.get(models.Season, mission.season_id)
        season.activation_date = od.operational_date
        db.commit()
    finally:
        db.close()

    finish_fully(client)
    metrics = client.get("/metrics/overview")
    assert metrics.status_code == 200, metrics.text
    body = metrics.json()
    assert body["commitment_streak"]["current"] == 2
    assert body["communication_streak"]["current"] == 2
    assert body["season_day"] == 2
    # Count-up year tracker: validated days inside the current calendar year
    # (on Jan 1 the moved-to-yesterday day falls in the prior year, count = 1).
    from app.services import today_ist as _today_ist

    _t = _today_ist()
    _expected = sum(1 for d in (_t - timedelta(days=1), _t) if d.year == _t.year)
    assert body["showup_year"]["count"] == _expected
    assert body["showup_year"]["goal"] in (365, 366)
    assert body["showup_year"]["last_date"] == _today_ist().isoformat()

    history = client.get("/history/missions").json()["missions"]
    assert len(history) == 2
    assert all(m["outcome"] == "fully_fulfilled" for m in history)


def test_notifications_list_and_read(client):
    register(client)
    factory = client.app_ref.state.session_factory  # type: ignore[attr-defined]
    db = factory()
    try:
        user = db.scalars(select(models.User)).first()
        worker.materialize_user_day(db, user, services.today_ist())
        db.commit()
    finally:
        db.close()

    listed = client.get("/notifications").json()
    assert listed["unread_count"] >= 2
    first = listed["notifications"][0]

    read = client.patch(f"/notifications/{first['id']}/read", json={}, headers=MUT)
    assert read.status_code == 200 and read.json()["read_at"] is not None
    after = client.get("/notifications").json()
    assert after["unread_count"] == listed["unread_count"] - 1

    client.post("/notifications/read-all", json={}, headers=MUT)
    assert client.get("/notifications").json()["unread_count"] == 0


def test_amendment_revalidates_and_can_unvalidate(client):
    register(client)
    today = client.get("/today").json()
    client.post("/today/start", json={}, headers=MUT)
    dsa = today["assignments"][0]["id"]
    ok = client.post(f"/today/campaigns/{dsa}/validation-attempts",
                     json={"answers": [True, True, False]}, headers=MUT)
    assert ok.json()["passed"] is True

    amended = client.post(f"/today/campaigns/{dsa}/amendments",
                          json={"answers": [False, False, True],
                                "reason": "marked Yes in error"}, headers=MUT)
    assert amended.status_code == 201, amended.text
    assert amended.json()["passed"] is False
    assert amended.json()["status"] == "not_validated"

    again = client.post(f"/today/campaigns/{dsa}/amendments",
                        json={"answers": [True, True, True], "reason": "try again"},
                        headers=MUT)
    assert again.status_code == 409  # no longer validated: use normal attempt

    now = client.get("/today").json()
    assert now["assignments"][0]["status"] == "not_validated"
    assert now["assignments"][0]["attempts"] == 2


def test_reset_fresh_clears_everything_but_keeps_account(client):
    register(client)
    finish_fully(client)
    entry = client.post("/journal", json={"title": "test", "body": "hello"}, headers=MUT)
    assert entry.status_code == 201

    wrong = client.post("/account/reset-fresh",
                        json={"password": "wrong-password", "confirm": "RESET"}, headers=MUT)
    assert wrong.status_code == 401

    done = client.post("/account/reset-fresh",
                       json={"password": PW, "confirm": "RESET"}, headers=MUT)
    assert done.status_code == 200, done.text
    assert done.json()["onboarding"] == {"completed": False, "step": "welcome"}

    assert client.get("/auth/me").status_code == 200  # same account/session still valid
    boot = client.get("/bootstrap").json()
    assert boot["onboarding"]["completed"] is False
    assert boot["today"] is None
    assert client.get("/journal").json()["entries"] == []
    assert client.get("/history/missions").json()["missions"] == []
