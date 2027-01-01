import copy
from datetime import timedelta

import pytest
from fastapi.testclient import TestClient

from app import services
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
        yield c


def register(client):
    r = client.post("/auth/register-owner",
                    json={"email": "owner@example.com", "password": PW,
                          "display_name": "Divyansh Gupta"}, headers=MUT)
    assert r.status_code == 201, r.text
    return r.json()


def accept(client):
    r = client.post("/onboarding/accept-season", json={}, headers=MUT)
    assert r.status_code == 200, r.text
    return r.json()


def get_plan(client):
    r = client.get("/onboarding/plan")
    assert r.status_code == 200, r.text
    return r.json()["seasons"]


def put_plan(client, seasons):
    return client.put("/onboarding/plan", json={"seasons": seasons}, headers=MUT)


def finish_today(client):
    started = client.post("/today/start", json={}, headers=MUT).json()
    for a in started["assignments"]:
        client.post(f"/today/campaigns/{a['id']}/validation-attempts",
                    json={"answers": [True, True, True]}, headers=MUT)
    fin = client.post("/today/finish", json={}, headers=MUT)
    assert fin.status_code == 201, fin.text


def test_plan_materializes_presets_idempotently(client):
    register(client)
    seasons = get_plan(client)
    assert [s["name"][:9] for s in seasons] == [
        "Season 02", "Season 03", "Season 04", "Season 05", "Season 06", "Season 07",
    ]
    assert all(s["status"] == "planned" for s in seasons)
    s02 = seasons[0]
    assert [c["slug"] for c in s02["campaigns"]] == [
        "dsa", "ai-engineering", "communication-leadership", "core-cs-aptitude", "career-ship", "project-inventory"]
    assert [c["mode"] for c in s02["campaigns"]] == [
        "primary", "continuous", "continuous", "continuous", "continuous", "continuous"]
    assert [c["scheduled_days"] for c in s02["campaigns"]] == [63, 21, 127, 63, 8, 6]
    s07 = seasons[-1]
    comm = next(c for c in s07["campaigns"] if c["slug"] == "communication-leadership")
    assert comm["mode"] == "primary" and comm["is_compulsory"] is True

    again = get_plan(client)
    assert [s["id"] for s in again] == [s["id"] for s in seasons]


def test_plan_save_edits_fields_and_campaigns(client):
    register(client)
    seasons = get_plan(client)
    entry = copy.deepcopy(seasons[0])
    entry["name"] = "Season 02 — Builder (revised)"
    _start = services.today_ist() + timedelta(days=1)
    _end = _start + timedelta(days=89)
    entry["original_start_date"] = _start.isoformat()
    entry["original_end_date"] = _end.isoformat()
    entry["campaigns"][0]["planned_minutes"] = 150
    r = put_plan(client, [entry])
    assert r.status_code == 200, r.text
    saved = get_plan(client)[0]
    assert saved["name"] == "Season 02 — Builder (revised)"
    assert saved["original_start_date"] == _start.isoformat()
    assert saved["original_end_date"] == _end.isoformat()
    assert saved["campaigns"][0]["planned_minutes"] == 150


def test_plan_save_rejects_overlap_and_third_primary(client):
    register(client)
    seasons = get_plan(client)

    s02 = copy.deepcopy(seasons[0])
    s02["original_start_date"] = "2027-01-01"
    s02["original_end_date"] = "2027-03-31"
    s03 = copy.deepcopy(seasons[1])
    s03["original_start_date"] = "2027-03-01"  # overlaps S02 end
    r = put_plan(client, [s02, s03])
    assert r.status_code == 422, r.text
    assert r.json()["detail"].startswith("validation_failed:")

    # Atomicity: the rejected save changed nothing.
    after = get_plan(client)
    assert after[0]["original_start_date"] is None

    bad_primary = copy.deepcopy(seasons[1])  # Season 03 preset
    ai = next(c for c in bad_primary["campaigns"] if c["slug"] == "ai-engineering")
    ai["mode"] = "primary"  # dsa + amazon-level already primary -> 3
    r2 = put_plan(client, [bad_primary])
    assert r2.status_code == 422, r2.text
    assert "at most two primary" in r2.json()["detail"]


def test_plan_save_rejects_editing_active_season(client):
    register(client)
    accepted = accept(client)
    active_id = accepted["season"]["id"]
    entry = {"id": active_id, "name": "Hacked season name"}
    r = put_plan(client, [entry])
    assert r.status_code == 409, r.text
    assert r.json()["detail"].startswith("season_locked:")


def test_planned_season_autoactivates_when_due(client):
    register(client)
    accept(client)
    today = services.today_ist()
    seasons = get_plan(client)
    s02 = copy.deepcopy(seasons[0])
    s02["original_start_date"] = today.isoformat()  # due now
    r = put_plan(client, [s02])
    assert r.status_code == 200, r.text

    finish_today(client)
    done = client.post("/seasons/complete", json={}, headers=MUT)
    assert done.status_code == 200, done.text
    nxt = done.json()["next_draft"]
    assert nxt["name"].startswith("Season 02")
    assert nxt["status"] == "active"

    boot = client.get("/bootstrap").json()
    assert boot["onboarding"]["season"]["status"] == "active"
    assert boot["onboarding"]["season"]["name"].startswith("Season 02")
    assert boot["today"] is not None


def test_planned_future_start_stays_planned_after_completion(client):
    register(client)
    accept(client)
    start = services.today_ist() + timedelta(days=30)
    seasons = get_plan(client)
    s02 = copy.deepcopy(seasons[0])
    s02["original_start_date"] = start.isoformat()
    assert put_plan(client, [s02]).status_code == 200

    finish_today(client)
    done = client.post("/seasons/complete", json={}, headers=MUT)
    assert done.status_code == 200, done.text
    nxt = done.json()["next_draft"]
    assert nxt["status"] == "planned"  # not activated early, no copied draft

    boot = client.get("/bootstrap").json()
    assert boot["today"] is None
    assert boot["completed_season"] is not None
    assert boot["onboarding"]["season"]["status"] == "planned"
    # Still exactly the six presets; no duplicate draft was invented.
    assert len(get_plan(client)) == 6


def test_plan_payload_carryover_and_colon_names(client):
    register(client)
    raw = client.get("/onboarding/plan")
    assert raw.status_code == 200, raw.text
    payload = raw.json()
    # Season 01 (draft) campaigns seed the Follow-up badges for Season 02.
    assert [c["slug"] for c in payload["carryover_from"]] == [
        "dsa", "ai-engineering", "communication-leadership", "core-cs-aptitude", "career-ship", "project-inventory"]
    assert all("\u2014" not in s["name"] for s in payload["seasons"])
    assert payload["seasons"][0]["name"] == "Season 02: Builder"


def test_planner_add_and_remove_campaigns(client):
    register(client)
    seasons = get_plan(client)
    s02 = copy.deepcopy(seasons[0])
    assert "career-ship" in [c["slug"] for c in s02["campaigns"]]

    # Remove Career & Ship from Season 02 via remove_campaign_slugs.
    s02["campaigns"] = [c for c in s02["campaigns"] if c["slug"] != "career-ship"]
    s02["remove_campaign_slugs"] = ["career-ship"]
    assert put_plan(client, [s02]).status_code == 200
    after = get_plan(client)[0]
    assert "career-ship" not in [c["slug"] for c in after["campaigns"]]

    # Add The Foundation to Season 02 (new slug in the campaigns patch).
    again = copy.deepcopy(after)
    again["campaigns"].append({
        "slug": "foundation", "mode": "continuous",
        "planned_minutes": 30, "is_compulsory": False})
    r = put_plan(client, [again])
    assert r.status_code == 200, r.text
    final = get_plan(client)[0]
    foundation = next(c for c in final["campaigns"] if c["slug"] == "foundation")
    assert foundation["mode"] == "continuous"
    assert foundation["planned_minutes"] == 30
