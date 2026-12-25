"""Invite-only two-user support (owner ruling 2026-12-24): a second account
can register and is fully data-isolated; registration closes at the cap."""
import pytest
from fastapi.testclient import TestClient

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


def register(client, email):
    r = client.post("/auth/register-owner",
                    json={"email": email, "password": PW,
                          "display_name": email.split("@")[0].title()}, headers=MUT)
    assert r.status_code == 201, r.text
    return r.json()


def test_second_user_registers_and_data_is_isolated(client):
    register(client, "owner@example.com")

    # Duplicate email while under the cap is a clean 409 (integrity path).
    dup = client.post("/auth/register-owner",
                      json={"email": "owner@example.com", "password": PW,
                            "display_name": "Copy"}, headers=MUT)
    assert dup.status_code == 409

    # Owner's private journal entry.
    entry = client.post("/journal", headers=MUT, json={
        "title": "Owner secret", "body": "private thoughts",
        "entry_date": "2026-12-24", "tags": ["diary"], "bookmarked": False})
    assert entry.status_code == 201, entry.text
    entry_id = entry.json()["id"]

    # Friend registers as the second account (cookie switches to friend).
    friend = register(client, "friend@example.com")
    assert friend["email"] == "friend@example.com"

    # Isolation: friend cannot read, patch, or delete the owner's entry,
    # and it does not appear in the friend's journal list.
    assert client.get(f"/journal/{entry_id}").status_code == 404
    assert client.patch(f"/journal/{entry_id}", headers=MUT,
                        json={"title": "hijacked"}).status_code == 404
    assert client.delete(f"/journal/{entry_id}", headers=MUT).status_code == 404
    listed = client.get("/journal").json()
    rows = listed["entries"] if isinstance(listed, dict) else listed
    assert all(r["id"] != entry_id for r in rows)

    # Friend has an independent onboarding/bootstrap world.
    boot = client.get("/bootstrap").json()
    assert boot["onboarding"]["completed"] is False
    assert boot["user"]["email"] == "friend@example.com"

    # Third registration is closed at the cap (default max 2).
    third = client.post("/auth/register-owner",
                        json={"email": "third@example.com", "password": PW,
                              "display_name": "Third"}, headers=MUT)
    assert third.status_code == 409
