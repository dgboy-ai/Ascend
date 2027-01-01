"""Weekday rotation v5 (owner decision 2026-12-29): scheduled_days masks,
mission generation filtering, Side Quests out of the default season,
Project Inventory (HeroRAG) slot Tue/Wed, Career Thu only."""
from datetime import date, timedelta

import pytest
from sqlalchemy import select
from fastapi.testclient import TestClient

from app import models, services
from app.config import Settings
from app.main import create_app

MUT = {"X-Ascend-CSRF": "1"}
PW = "correct-horse-1"
MON, TUE, WED, THU, FRI, SAT, SUN = range(7)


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


def season_campaigns_by_slug(client):
    db = db_of(client)
    try:
        season = db.scalars(select(models.Season).where(
            models.Season.status == "active")).first()
        assert season is not None
        camps = {c.id: c for c in db.scalars(select(models.Campaign)).all()}
        rows = db.scalars(select(models.SeasonCampaign).where(
            models.SeasonCampaign.season_id == season.id)).all()
        return {camps[r.campaign_id].slug: r for r in rows if r.campaign_id in camps}
    finally:
        db.close()


def test_schedule_helper_masks():
    monday, tuesday, wednesday = date(2026, 12, 28), date(2026, 12, 29), date(2026, 12, 30)
    sunday = date(2027, 1, 3)
    assert (monday.weekday(), tuesday.weekday(), wednesday.weekday(), sunday.weekday()) == (0, 1, 2, 6)
    assert services._is_scheduled(21, monday) is True   # AI Mon/Wed/Fri
    assert services._is_scheduled(21, tuesday) is False
    assert services._is_scheduled(21, wednesday) is True
    assert services._is_scheduled(6, tuesday) is True   # Project Tue/Wed
    assert services._is_scheduled(6, monday) is False
    assert services._is_scheduled(8, date(2026, 12, 31)) is True   # Career Thu
    assert services._is_scheduled(63, sunday) is False  # DSA Mon-Sat
    assert services._is_scheduled(127, sunday) is True  # Communication daily
    assert services._is_scheduled(None, sunday) is True


def test_default_season_matches_v5(client):
    register(client)
    accepted = client.post("/onboarding/accept-season", json={}, headers=MUT)
    assert accepted.status_code == 200, accepted.text
    by_slug = season_campaigns_by_slug(client)

    assert "side-quests" not in by_slug
    ai = by_slug["ai-engineering"]
    assert (ai.mode, ai.planned_minutes, ai.is_compulsory, ai.scheduled_days) == \
        ("continuous", 90, False, 21)
    proj = by_slug["project-inventory"]
    assert (proj.mode, proj.planned_minutes, proj.scheduled_days) == ("continuous", 90, 6)
    career = by_slug["career-ship"]
    assert (career.planned_minutes, career.scheduled_days) == (60, 8)
    assert by_slug["dsa"].scheduled_days == 63
    assert by_slug["core-cs-aptitude"].scheduled_days == 63
    assert by_slug["core-cs-aptitude"].is_compulsory is True
    assert by_slug["communication-leadership"].scheduled_days == 127


def test_today_mission_only_includes_scheduled_campaigns(client):
    register(client)
    accepted = client.post("/onboarding/accept-season", json={}, headers=MUT)
    assert accepted.status_code == 200, accepted.text
    today = services.today_ist()
    by_slug = season_campaigns_by_slug(client)
    expected = {slug for slug, sc in by_slug.items()
                if services._is_scheduled(sc.scheduled_days, today)}
    actual = {a["campaign_slug"] for a in accepted.json()["today"]["assignments"]}
    assert actual == expected


def test_weekday_minutes_override_saturday_and_sunday(client):
    register(client)
    db = db_of(client)
    try:
        user = db.scalars(select(models.User)).first()
        season = services.ensure_draft_season(db, user)
        camps = {c.id: c for c in db.scalars(select(models.Campaign)).all()}
        for sc in db.scalars(select(models.SeasonCampaign).where(
                models.SeasonCampaign.season_id == season.id)).all():
            slug = camps[sc.campaign_id].slug if sc.campaign_id in camps else None
            if slug == "dsa":
                sc.scheduled_days = 127
                sc.weekday_minutes = {"5": 150, "6": 45}  # Sat mock, Sun revision
        db.commit()
    finally:
        db.close()

    accepted = client.post("/onboarding/accept-season", json={}, headers=MUT)
    assert accepted.status_code == 200, accepted.text

    db = db_of(client)
    try:
        user = db.scalars(select(models.User)).first()
        season = services.get_active_season(db, user.id)
        # Next Saturday/Sunday relative to today (date-proof).
        _today = services.today_ist()
        _sat = _today + timedelta(days=(5 - _today.weekday()) % 7)
        _sun = _today + timedelta(days=(6 - _today.weekday()) % 7)
        for day, expected_minutes in ((_sat, 150), (_sun, 45)):
            od = services.get_or_create_day(db, user.id, season, day)
            mission = services.get_or_create_mission(db, user.id, season, od)
            dsa = db.scalar(select(models.MissionAssignment).where(
                models.MissionAssignment.mission_id == mission.id,
                models.MissionAssignment.campaign_slug == "dsa"))
            assert dsa is not None, day
            assert dsa.planned_minutes == expected_minutes, day
        db.commit()
    finally:
        db.close()


def test_planner_save_roundtrips_scheduled_days(client):
    register(client)
    plan = client.get("/onboarding/plan").json()
    assert plan["seasons"], plan
    entry = plan["seasons"][0]
    entry["campaigns"][0]["scheduled_days"] = 21
    saved = client.put("/onboarding/plan", json={"seasons": [entry]}, headers=MUT)
    assert saved.status_code == 200, saved.text
    again = client.get("/onboarding/plan").json()
    first = again["seasons"][0]["campaigns"][0]
    assert first["slug"] == entry["campaigns"][0]["slug"]
    assert first["scheduled_days"] == 21


def test_scheduled_days_validation_bounds(client):
    register(client)
    plan = client.get("/onboarding/plan").json()
    entry = plan["seasons"][0]
    for bad in (-1, 128):
        entry["campaigns"][0]["scheduled_days"] = bad
        r = client.put("/onboarding/plan", json={"seasons": [entry]}, headers=MUT)
        assert r.status_code == 422, (bad, r.text)
