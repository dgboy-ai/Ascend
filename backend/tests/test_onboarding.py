import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app

MUT = {"X-Ascend-CSRF": "1"}
PW = "correct-horse-1"

# v5 weekday-rotation default season (draft seed order).
V5_DEFAULT_SLUGS = ["dsa", "ai-engineering", "communication-leadership",
                    "core-cs-aptitude", "career-ship", "project-inventory"]
V5_MASKS = {"dsa": 63, "ai-engineering": 21, "communication-leadership": 127,
            "core-cs-aptitude": 63, "career-ship": 8, "project-inventory": 6}
V5_PLANNED = {"dsa": 120, "ai-engineering": 90, "communication-leadership": 30,
              "core-cs-aptitude": 30, "career-ship": 60, "project-inventory": 90}


def _force_all_days(client):
    """Make every draft campaign daily (deterministic mission shape)."""
    from sqlalchemy import select

    from app import models, services

    db = client.app_ref.state.session_factory()  # type: ignore[attr-defined]
    try:
        user = db.scalars(select(models.User)).first()
        season = services.ensure_draft_season(db, user)
        for sc in db.scalars(select(models.SeasonCampaign).where(
                models.SeasonCampaign.season_id == season.id)).all():
            sc.scheduled_days = 127
        db.commit()
    finally:
        db.close()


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
    return r.json()


def test_first_opening_onboarding_state_and_no_season_activation(client):
    body = register(client)
    assert body["onboarding"] == {"completed": False, "step": "welcome"}

    boot = client.get("/bootstrap")
    assert boot.status_code == 200, boot.text
    payload = boot.json()
    assert payload["today"] is None
    assert payload["onboarding"]["completed"] is False
    assert payload["onboarding"]["step"] == "welcome"
    draft = payload["onboarding"]["season"]
    assert draft["status"] == "draft"
    assert draft["activation_date"] is None
    assert draft["original_start_date"] is None
    assert draft["planned_eligible_days"] is None  # dates not invented
    assert [c["slug"] for c in draft["campaigns"]] == V5_DEFAULT_SLUGS
    assert [c["title"] for c in draft["campaigns"]] == ["DSA Mastery", "AI Engineering", "Communication & Leadership", "Core CS & Aptitude", "Career & Ship", "Project Inventory"]
    assert [c["mode"] for c in draft["campaigns"]] == ["primary", "continuous", "continuous", "continuous", "continuous", "continuous"]
    assert sum(c["planned_minutes"] for c in draft["campaigns"]) == 420

    # Today is unreachable before acceptance.
    assert client.get("/today").status_code == 409


def test_onboarding_step_persists_and_resumes(client):
    register(client)
    saved = client.put("/onboarding/step", json={"step": "roadmap"}, headers=MUT)
    assert saved.status_code == 200
    assert saved.json()["step"] == "roadmap"

    # "Interrupted onboarding": bootstrap resumes at the saved step, still no season.
    boot = client.get("/bootstrap").json()
    assert boot["onboarding"]["step"] == "roadmap"
    assert boot["onboarding"]["completed"] is False
    assert boot["today"] is None

    saved2 = client.put("/onboarding/step", json={"step": "season_review"}, headers=MUT)
    assert saved2.json()["step"] == "season_review"
    assert client.get("/onboarding").json()["step"] == "season_review"


def test_accept_season_prepares_but_does_not_start_mission(client):
    register(client)
    accepted = client.post("/onboarding/accept-season", json={}, headers=MUT)
    assert accepted.status_code == 200, accepted.text
    body = accepted.json()
    assert body["completed"] is True
    assert body["season"]["status"] == "active"
    assert body["season"]["activation_date"] is not None
    assert body["today"]["state"] == "unstarted"  # activation != mission start
    assert body["today"]["started_at"] is None
    from app.services import today_ist

    wd = today_ist().weekday()
    assert body["today"]["assignment_count"] == sum(
        1 for m in V5_MASKS.values() if (m >> wd) & 1)

    # Bootstrap now routes to Today with the same mission.
    boot = client.get("/bootstrap").json()
    assert boot["onboarding"]["completed"] is True
    assert boot["today"]["mission_id"] == body["today"]["mission_id"]
    assert boot["today"]["state"] == "unstarted"

    # Re-accepting is idempotent (same season, same activation date).
    again = client.post("/onboarding/accept-season", json={}, headers=MUT)
    assert again.json()["season"]["id"] == body["season"]["id"]
    assert again.json()["season"]["activation_date"] == body["season"]["activation_date"]


def test_draft_edits_before_accept_lock_after_and_future_start(client):
    from datetime import timedelta

    from app.services import today_ist

    register(client)
    start = today_ist() + timedelta(days=7)
    deadline = start + timedelta(days=23)

    patched = client.patch("/onboarding/draft", json={
        "name": "Season 01 — Independent Programmer",
        "objectives": "Edited objective.",
        "original_start_date": start.isoformat(),
        "original_end_date": deadline.isoformat(),
        "campaigns": [{"slug": "dsa", "planned_minutes": 90}],
    }, headers=MUT)
    assert patched.status_code == 200, patched.text
    season = patched.json()["season"]
    assert season["original_start_date"] == start.isoformat()
    assert season["campaigns"][0]["planned_minutes"] == 90

    accepted = client.post("/onboarding/accept-season", json={}, headers=MUT)
    assert accepted.status_code == 200, accepted.text
    assert accepted.json()["season"]["activation_date"] == start.isoformat()
    assert accepted.json()["today"] is None  # future start: no mission yet

    boot = client.get("/bootstrap").json()
    assert boot["onboarding"]["completed"] is True
    assert boot["today"] is None
    assert client.get("/today").status_code == 409

    locked = client.patch("/onboarding/draft", json={"name": "Too late"}, headers=MUT)
    assert locked.status_code == 409  # no edits once begun


def test_accept_with_inline_edits(client):
    register(client)
    accepted = client.post("/onboarding/accept-season", json={
        "campaigns": [{"slug": "dsa", "planned_minutes": 60}],
    }, headers=MUT)
    assert accepted.status_code == 200, accepted.text
    from app.services import today_ist

    wd = today_ist().weekday()
    planned = {**V5_PLANNED, "dsa": 60}
    assert accepted.json()["today"]["planned_total_minutes"] == sum(
        planned[s] for s, m in V5_MASKS.items() if (m >> wd) & 1)
    assert accepted.json()["today"]["state"] == "unstarted"


def test_season_auto_completes_after_deadline_and_next_draft(client):
    from datetime import timedelta

    from sqlalchemy import select

    from app import models
    from app.services import today_ist

    register(client)
    today = today_ist()
    accepted = client.post("/onboarding/accept-season",
                           json={"original_end_date": today.isoformat()}, headers=MUT)
    assert accepted.status_code == 200, accepted.text
    assert accepted.json()["today"]["state"] == "unstarted"  # deadline day itself still runs

    db = client.app_ref.state.session_factory()  # type: ignore[attr-defined]
    try:
        season = db.scalars(select(models.Season)).first()
        season.original_end_date = today - timedelta(days=1)  # deadline passed overnight
        db.commit()
    finally:
        db.close()

    boot = client.get("/bootstrap").json()
    assert boot["today"] is None
    assert boot["completed_season"]["name"].startswith("Season 01")
    assert boot["completed_season"]["completion_date"] == (today - timedelta(days=1)).isoformat()
    assert boot["onboarding"]["completed"] is True
    draft = boot["onboarding"]["season"]
    assert draft["status"] == "draft"
    assert draft["name"].startswith("Season 02")
    assert [c["slug"] for c in draft["campaigns"]] == V5_DEFAULT_SLUGS

    again = client.post("/onboarding/accept-season", json={}, headers=MUT)
    assert again.status_code == 200, again.text
    assert again.json()["season"]["name"].startswith("Season 02")
    assert again.json()["today"]["state"] == "unstarted"
    assert again.json()["today"]["season_day"] == 1


def test_planned_days_effective_end_skips_protected(client):
    from datetime import timedelta, timezone

    from sqlalchemy import select

    from app import models, services

    register(client)
    client.post("/onboarding/accept-season", json={}, headers=MUT)
    db = client.app_ref.state.session_factory()  # type: ignore[attr-defined]
    try:
        season = db.scalars(select(models.Season)).first()
        today = services.today_ist()
        season.activation_date = today - timedelta(days=4)
        season.planned_eligible_days = 3
        season.original_end_date = None
        interval = models.ProtectionInterval(
            user_id=season.user_id, reason_category="holiday",
            activated_at=services.now_utc())
        db.add(interval)
        db.flush()
        db.add(models.ProtectionCoveredDate(
            protection_interval_id=interval.id, user_id=season.user_id,
            covered_date=today - timedelta(days=2)))
        db.commit()

        # Eligible: -4, -3, (-2 protected, skipped), -1  =>  ends yesterday.
        assert services.season_effective_end(db, season) == today - timedelta(days=1)
        user = db.get(models.User, season.user_id)
        completed = services.materialize_season_lifecycle(db, user, today)
        assert completed is not None
        assert completed.completion_date == today - timedelta(days=1)
        db.commit()
    finally:
        db.close()


def test_manual_complete_requires_finished_today(client):
    register(client)
    client.post("/onboarding/accept-season", json={}, headers=MUT)

    blocked = client.post("/seasons/complete", json={}, headers=MUT)
    assert blocked.status_code == 409  # today's mission still open

    started = client.post("/today/start", json={}, headers=MUT).json()
    for a in started["assignments"]:
        client.post(f"/today/campaigns/{a['id']}/validation-attempts",
                    json={"answers": [True, True, True]}, headers=MUT)
    fin = client.post("/today/finish", json={}, headers=MUT)
    assert fin.status_code == 201 and fin.json()["outcome"] == "fully_fulfilled"

    done = client.post("/seasons/complete", json={}, headers=MUT)
    assert done.status_code == 200, done.text
    assert done.json()["completed_season"]["missions_finished"] == 1
    assert done.json()["completed_season"]["fully_fulfilled"] == 1
    assert done.json()["next_draft"]["name"].startswith("Season 02")

    boot = client.get("/bootstrap").json()
    assert boot["today"] is None
    assert boot["completed_season"]["missions_finished"] == 1


def test_repeat_opening_restores_in_progress_mission(client):
    register(client)
    client.post("/onboarding/accept-season", json={}, headers=MUT)

    started = client.post("/today/start", json={}, headers=MUT)
    assert started.status_code == 200, started.text
    started_at = started.json()["started_at"]
    mission_id = started.json()["mission_id"]
    dsa = started.json()["assignments"][0]["id"]
    att = client.post(f"/today/campaigns/{dsa}/validation-attempts",
                      json={"answers": [True, True, False]}, headers=MUT)
    assert att.status_code == 201 and att.json()["passed"] is True

    # "Reopen" later: same mission, clock not restarted, validation locked.
    boot = client.get("/bootstrap").json()
    today = boot["today"]
    assert today["mission_id"] == mission_id
    assert today["state"] == "in_progress"

    def _instant(value: str):
        from datetime import datetime, timezone

        parsed = datetime.fromisoformat(value)
        return parsed if parsed.tzinfo else parsed.replace(tzinfo=timezone.utc)

    assert _instant(today["started_at"]) == _instant(started_at)  # clock never restarted
    assert today["validated_count"] == 1
    assert today["assignments"][0]["status"] == "validated"

    dup = client.post(f"/today/campaigns/{dsa}/validation-attempts",
                      json={"answers": [True, True, True]}, headers=MUT)
    assert dup.status_code == 409

    # Finish, then reopening shows the finished mission (no duplicate).
    fin = client.post("/today/finish", json={"incomplete_confirmed": True}, headers=MUT)
    assert fin.status_code == 201
    reopened = client.get("/bootstrap").json()["today"]
    assert reopened["mission_id"] == mission_id
    assert reopened["state"] == "finished"
    assert reopened["report_id"] == fin.json()["report_id"]


def test_draft_patch_add_and_remove_campaigns(client):
    register(client)

    # Add a fourth daily commitment (valid slug not yet in the draft).
    added = client.patch("/onboarding/draft", headers=MUT, json={
        "campaigns": [{"slug": "foundation", "mode": "continuous",
                       "planned_minutes": 45, "is_compulsory": True}]})
    assert added.status_code == 200, added.text
    campaigns = added.json()["season"]["campaigns"]
    assert [c["slug"] for c in campaigns] == V5_DEFAULT_SLUGS + ["foundation"]
    foundation = campaigns[-1]
    assert foundation["mode"] == "continuous"
    assert foundation["planned_minutes"] == 45
    assert foundation["is_compulsory"] is True

    # Unknown slug is still rejected.
    bad = client.patch("/onboarding/draft", headers=MUT, json={
        "campaigns": [{"slug": "nope", "planned_minutes": 30}]})
    assert bad.status_code == 422

    # A second primary is allowed; a third is rejected over the final set.
    second = client.patch("/onboarding/draft", headers=MUT, json={
        "campaigns": [{"slug": "core-cs-aptitude", "mode": "primary",
                       "planned_minutes": 30}]})
    assert second.status_code == 200, second.text
    third = client.patch("/onboarding/draft", headers=MUT, json={
        "campaigns": [{"slug": "foundation", "mode": "primary",
                       "planned_minutes": 45}]})
    assert third.status_code == 422

    # Removing the added campaign restores the seeded four.
    removed = client.patch("/onboarding/draft", headers=MUT, json={
        "remove_campaign_slugs": ["foundation"]})
    assert removed.status_code == 200, removed.text
    assert [c["slug"] for c in removed.json()["season"]["campaigns"]] == V5_DEFAULT_SLUGS

    # Removing a slug that is not in the draft is rejected.
    missing = client.patch("/onboarding/draft", headers=MUT, json={
        "remove_campaign_slugs": ["foundation"]})
    assert missing.status_code == 422

    # The last remaining commitment cannot be removed.
    last = client.patch("/onboarding/draft", headers=MUT, json={
        "remove_campaign_slugs": V5_DEFAULT_SLUGS})
    assert last.status_code == 422


def test_career_ship_never_gates_fulfilment(client):
    register(client)
    _force_all_days(client)
    accepted = client.post("/onboarding/accept-season", json={}, headers=MUT)
    assert accepted.status_code == 200, accepted.text
    assignments = accepted.json()["today"]["assignments"]
    by_slug = {a.get("campaign_slug"): a["id"] for a in assignments}
    assert by_slug.get("career-ship")  # forced all-days: present today
    gating_ids = [a["id"] for a in assignments if a.get("campaign_slug") != "career-ship"]

    started = client.post("/today/start", json={}, headers=MUT)
    assert started.status_code == 200, started.text
    for assignment_id in gating_ids:
        r = client.post(f"/today/campaigns/{assignment_id}/validation-attempts",
                        json={"answers": [True, True, True]}, headers=MUT)
        assert r.status_code == 201, r.text

    # Career & Ship left unvalidated: no incomplete-confirmation needed,
    # the day is still fully fulfilled, and no backlog/failure is created.
    fin = client.post("/today/finish", json={}, headers=MUT)
    assert fin.status_code == 201, fin.text
    assert fin.json()["outcome"] == "fully_fulfilled"

    from sqlalchemy import select

    from app import models

    factory = client.app_ref.state.session_factory  # type: ignore[attr-defined]
    db = factory()
    try:
        assert db.scalars(select(models.BacklogItem)).all() == []
        assert db.scalars(select(models.FailureEvent)).all() == []
    finally:
        db.close()
