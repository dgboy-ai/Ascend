"""Daily compulsory Aptitude (owner decision 2026-12-28): the existing
Core CS & Aptitude campaign as a continuous compulsory 30m block,
retrofitted onto the active season from the next generated mission."""
from datetime import timedelta

import pytest
from sqlalchemy import func, select
from fastapi.testclient import TestClient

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


def register(client):
    r = client.post("/auth/register-owner",
                    json={"email": "owner@example.com", "password": PW,
                          "display_name": "Divyansh Gupta"}, headers=MUT)
    assert r.status_code == 201, r.text


def db_of(client):
    return client.app_ref.state.session_factory()  # type: ignore[attr-defined]


def validate_all(client, assignments, skip_slug=None):
    for a in assignments:
        if a["status"] == "validated" or a["campaign_slug"] == skip_slug:
            continue
        r = client.post(f"/today/campaigns/{a['id']}/validation-attempts",
                        json={"answers": [True, True, True]}, headers=MUT)
        assert r.status_code == 201, r.text


def retrofit_aptitude_like_migration(client):
    """Mirror migration b2c3d4e5f6a7: add the campaign to the active season."""
    db = db_of(client)
    try:
        season = db.scalars(select(models.Season).where(
            models.Season.status == "active")).first()
        assert season is not None
        campaign = db.scalar(select(models.Campaign).where(
            models.Campaign.slug == "core-cs-aptitude"))
        assert campaign is not None
        row = db.scalar(select(models.SeasonCampaign).where(
            models.SeasonCampaign.season_id == season.id,
            models.SeasonCampaign.campaign_id == campaign.id))
        if row is None:
            max_order = db.scalar(select(func.max(models.SeasonCampaign.sort_order)).where(
                models.SeasonCampaign.season_id == season.id)) or -1
            db.add(models.SeasonCampaign(
                season_id=season.id, campaign_id=campaign.id, mode="continuous",
                position_kind="core", planned_minutes=30, is_compulsory=True,
                scheduled_days=127, sort_order=max_order + 1))
        else:
            # v5 default already seeds aptitude (Mon-Sat); force daily so the
            # next-generated mission includes it on any weekday.
            row.planned_minutes = 30
            row.is_compulsory = True
            row.scheduled_days = 127
        db.commit()
    finally:
        db.close()


def finish_today_fully_and_move_to_yesterday(client):
    today = client.get("/today").json()
    assert client.post("/today/start", json={}, headers=MUT).status_code == 200
    validate_all(client, today["assignments"])
    fin = client.post("/today/finish", json={}, headers=MUT)
    assert fin.status_code == 201 and fin.json()["outcome"] == "fully_fulfilled", fin.text

    db = db_of(client)
    try:
        mission = db.scalars(select(models.Mission)).first()
        od = db.get(models.OperationalDay, mission.operational_day_id)
        od.operational_date = services.today_ist() - timedelta(days=1)
        season = db.get(models.Season, mission.season_id)
        season.activation_date = od.operational_date
        db.commit()
    finally:
        db.close()


def tomorrow_with_aptitude(client):
    register(client)
    accepted = client.post("/onboarding/accept-season", json={}, headers=MUT)
    assert accepted.status_code == 200, accepted.text
    retrofit_aptitude_like_migration(client)
    finish_today_fully_and_move_to_yesterday(client)
    today = client.get("/today").json()
    return {a["campaign_slug"]: a for a in today["assignments"]}


def test_next_mission_includes_compulsory_aptitude_30m(client):
    by_slug = tomorrow_with_aptitude(client)
    apt = by_slug["core-cs-aptitude"]
    assert apt["planned_minutes"] == 30
    assert apt["is_compulsory"] is True
    assert apt["assignment_kind"] == "core"


def test_skipping_aptitude_blocks_fully_fulfilled(client):
    by_slug = tomorrow_with_aptitude(client)
    assert client.post("/today/start", json={}, headers=MUT).status_code == 200
    validate_all(client, list(by_slug.values()), skip_slug="core-cs-aptitude")
    fin = client.post("/today/finish", json={"incomplete_confirmed": True}, headers=MUT)
    assert fin.status_code == 201, fin.text
    assert fin.json()["outcome"] == "partially_fulfilled"


def test_validating_aptitude_allows_fully_fulfilled(client):
    by_slug = tomorrow_with_aptitude(client)
    assert client.post("/today/start", json={}, headers=MUT).status_code == 200
    validate_all(client, list(by_slug.values()))
    fin = client.post("/today/finish", json={}, headers=MUT)
    assert fin.status_code == 201, fin.text
    assert fin.json()["outcome"] == "fully_fulfilled"


def test_presets_and_backlog_order():
    by_number = {p["number"]: p for p in services.PLANNED_SEASON_PRESETS}
    s02 = {slug: (mode, mins, comp) for slug, mode, mins, comp in by_number[2]["campaigns"]}
    assert s02["core-cs-aptitude"] == ("continuous", 30, True)
    s06 = {slug: (mode, mins, comp) for slug, mode, mins, comp in by_number[6]["campaigns"]}
    assert s06["core-cs-aptitude"] == ("continuous", 30, True)
    s07 = {slug: (mode, mins, comp) for slug, mode, mins, comp in by_number[7]["campaigns"]}
    assert s07["core-cs-aptitude"] == ("primary", 120, False)
    order = services._TIE_ORDER
    assert order["dsa"] < order["ai-engineering"] < order["core-cs-aptitude"] < order["communication-leadership"]
