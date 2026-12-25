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
        yield c


def register(client):
    r = client.post("/auth/register-owner",
                    json={"email": "owner@example.com", "password": PW,
                          "display_name": "Divyansh Gupta"}, headers=MUT)
    assert r.status_code == 201, r.text


def test_health_ok_and_docs_disabled_by_default(client):
    r = client.get("/health")
    assert r.status_code == 200, r.text
    assert r.json() == {"status": "ok", "database": "sqlite"}
    assert r.headers["x-content-type-options"] == "nosniff"
    assert r.headers["x-frame-options"] == "DENY"
    assert r.headers["referrer-policy"] == "same-origin"
    assert "camera=()" in r.headers["permissions-policy"]
    assert r.headers["cache-control"] == "no-store"
    assert client.get("/docs").status_code == 404
    assert client.get("/redoc").status_code == 404
    assert client.get("/openapi.json").status_code == 404


def test_docs_served_when_explicitly_enabled(tmp_path):
    url = f"sqlite:///{tmp_path / 'test.db'}"
    settings = Settings(database_url=url, secret_key="test-secret",
                        cookie_secure=False, enable_docs=True)
    with TestClient(create_app(settings)) as c:
        assert c.get("/docs").status_code == 200
        assert c.get("/openapi.json").status_code == 200


def test_health_503_when_database_unreachable(tmp_path):
    settings = Settings(
        database_url=f"sqlite:///{tmp_path / 'missing-dir' / 'test.db'}",
        secret_key="test-secret", cookie_secure=False, create_tables=False,
    )
    with TestClient(create_app(settings)) as c:
        r = c.get("/health")
        assert r.status_code == 503, r.text
        assert r.json() == {"status": "error", "database": "unreachable"}


def test_login_throttled_after_ten_failures(client):
    register(client)
    for _ in range(10):
        r = client.post("/auth/login",
                        json={"email": "owner@example.com", "password": "wrong-password-1"})
        assert r.status_code == 401, r.text
    r = client.post("/auth/login",
                    json={"email": "owner@example.com", "password": "wrong-password-1"})
    assert r.status_code == 429, r.text
    # Even the correct password is refused while throttled.
    r = client.post("/auth/login", json={"email": "owner@example.com", "password": PW})
    assert r.status_code == 429, r.text


def test_journal_payload_limits(client):
    register(client)
    ok = client.post("/journal", json={"title": "Day 1", "body": "ok", "tags": ["a"]},
                     headers=MUT)
    assert ok.status_code == 201, ok.text

    long_title = client.post("/journal", json={"title": "x" * 201, "body": "ok"},
                             headers=MUT)
    assert long_title.status_code == 422, long_title.text

    many_tags = client.post("/journal",
                            json={"title": "ok", "body": "ok",
                                  "tags": [f"t{i}" for i in range(21)]}, headers=MUT)
    assert many_tags.status_code == 422, many_tags.text

    long_tag = client.post("/journal",
                           json={"title": "ok", "body": "ok", "tags": ["x" * 51]},
                           headers=MUT)
    assert long_tag.status_code == 422, long_tag.text

    huge_draft = client.put("/journal/draft",
                            json={"content": {"body": "x" * 100_001}}, headers=MUT)
    assert huge_draft.status_code == 422, huge_draft.text


def test_password_reset_throttled_after_ten_failures(client):
    register(client)
    for _ in range(10):
        r = client.post("/auth/reset-password",
                        json={"email": "owner@example.com",
                              "recovery_code": "AAAA-BBBB",
                              "new_password": "brand-new-password-1"})
        assert r.status_code == 401, r.text
    r = client.post("/auth/reset-password",
                    json={"email": "owner@example.com",
                          "recovery_code": "AAAA-BBBB",
                          "new_password": "brand-new-password-1"})
    assert r.status_code == 429, r.text


def test_database_url_normalization_for_provider_strings():
    # Neon-style plain postgresql:// must become psycopg3 dialect; paste
    # whitespace/quotes are stripped; sqlite and already-normalized pass through.
    from app.config import _normalize_database_url

    assert _normalize_database_url(
        "postgresql://u:p@ep-x.ap-southeast-1.aws.neon.tech/db?sslmode=require"
    ).startswith("postgresql+psycopg://u:p@ep-x.")
    assert _normalize_database_url("postgres://u:p@h/db") == "postgresql+psycopg://u:p@h/db"
    assert _normalize_database_url("  postgresql://u:p@h/db\n") == "postgresql+psycopg://u:p@h/db"
    assert _normalize_database_url('"sqlite:///tmp/x.db"') == "sqlite:///tmp/x.db"
    assert _normalize_database_url("postgresql+psycopg://u:p@h/db") == "postgresql+psycopg://u:p@h/db"
