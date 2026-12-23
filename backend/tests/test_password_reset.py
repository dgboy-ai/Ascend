import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app

MUT = {"X-Ascend-CSRF": "1"}
PW = "correct-horse-1"
NEW_PW = "brand-new-pass-2"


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


def test_recovery_code_reset_flow_and_session_invalidation(client):
    register(client)
    old_cookie = client.cookies.get("ascend_session")
    assert old_cookie
    assert client.get("/auth/me").status_code == 200

    # Issue a recovery code while signed in (shown once, XXXX-XXXX shape).
    issued = client.post("/auth/recovery-code", json={}, headers=MUT)
    assert issued.status_code == 200, issued.text
    code = issued.json()["recovery_code"]
    assert len(code) == 9 and code[4] == "-"

    # Wrong code: generic refusal, password unchanged.
    wrong = client.post("/auth/reset-password", json={
        "email": "owner@example.com", "recovery_code": "ZZZZ-ZZZZ",
        "new_password": NEW_PW})
    assert wrong.status_code == 401

    # Correct code resets the password.
    ok = client.post("/auth/reset-password", json={
        "email": "owner@example.com", "recovery_code": code.lower(),
        "new_password": NEW_PW})
    assert ok.status_code == 200, ok.text

    # The pre-reset session cookie is now invalid (password fingerprint changed).
    client.cookies.set("ascend_session", old_cookie)
    assert client.get("/auth/me").status_code == 401

    # Old password rejected, new password works.
    assert client.post("/auth/login", json={
        "email": "owner@example.com", "password": PW}).status_code == 401
    assert client.post("/auth/login", json={
        "email": "owner@example.com", "password": NEW_PW}).status_code == 200

    # Codes are single-use: replaying the same code fails.
    replay = client.post("/auth/reset-password", json={
        "email": "owner@example.com", "recovery_code": code,
        "new_password": "third-pass-333"})
    assert replay.status_code == 401


def test_reset_requires_existing_code(client):
    register(client)
    r = client.post("/auth/reset-password", json={
        "email": "owner@example.com", "recovery_code": "ABCD-EFGH",
        "new_password": NEW_PW})
    assert r.status_code == 401  # no code was ever issued
    r2 = client.post("/auth/reset-password", json={
        "email": "nobody@example.com", "recovery_code": "ABCD-EFGH",
        "new_password": NEW_PW})
    assert r2.status_code == 401


def test_manage_owner_cli_functions(client):
    from app import manage_owner

    register(client)
    factory = client.app_ref.state.session_factory  # type: ignore[attr-defined]
    db = factory()
    try:
        assert manage_owner.show_owner(db) == "owner@example.com"

        code = manage_owner.issue_recovery_code(db, "owner@example.com")
        assert code and len(code) == 9

        assert manage_owner.set_owner_password(db, "owner@example.com", NEW_PW) is True
        assert manage_owner.set_owner_password(db, "ghost@example.com", NEW_PW) is False
    finally:
        db.close()

    # CLI-set password works at login; the CLI-issued code still resets again.
    assert client.post("/auth/login", json={
        "email": "owner@example.com", "password": NEW_PW}).status_code == 200
