from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path


def _load_dotenv() -> None:
    """Load backend/.env (KEY=VALUE lines) without overriding real env vars."""
    env_path = Path(__file__).resolve().parents[1] / ".env"
    try:
        lines = env_path.read_text(encoding="utf-8").splitlines()
    except OSError:
        return
    for line in lines:
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


def _normalize_database_url(url: str) -> str:
    """Providers (Neon etc.) hand out plain postgresql:// URLs; this app's
    SQLAlchemy driver is psycopg3, so rewrite the scheme. Whitespace is
    stripped (paste-safe). SQLite/test URLs pass through unchanged."""
    cleaned = "".join(url.split()).strip().strip('"').strip("'")
    for prefix in ("postgresql://", "postgres://"):
        if cleaned.startswith(prefix):
            return "postgresql+psycopg://" + cleaned[len(prefix):]
    return cleaned


@dataclass(frozen=True)
class Settings:
    database_url: str = "postgresql+psycopg://ascend:ascend@localhost:5432/ascend"
    secret_key: str = "dev-insecure-change-me"
    cookie_secure: bool = False
    session_days: int = 30
    # Dev slice creates tables on startup. Production must move to Alembic
    # migrations (set ASCEND_CREATE_TABLES=false) once that slice lands.
    create_tables: bool = True
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"
    enable_docs: bool = False
    # Invite-only registration cap (owner + friend by default). Raise via
    # ASCEND_MAX_USERS if the circle ever grows; never public signup.
    max_users: int = 2
    vapid_subject: str = ""
    vapid_public_key: str = ""
    vapid_private_key: str = ""

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @classmethod
    def from_env(cls) -> "Settings":
        _load_dotenv()
        return cls(
            database_url=_normalize_database_url(os.environ.get(
                "DATABASE_URL",
                "postgresql+psycopg://ascend:ascend@localhost:5432/ascend",
            )),
            secret_key=os.environ.get("ASCEND_SECRET_KEY", "dev-insecure-change-me"),
            cookie_secure=os.environ.get("ASCEND_COOKIE_SECURE", "").lower()
            in {"1", "true", "yes"},
            session_days=int(os.environ.get("ASCEND_SESSION_DAYS", "30")),
            create_tables=os.environ.get(
                "ASCEND_CREATE_TABLES", "false"
            ).lower()
            in {"1", "true", "yes"},
            cors_origins=os.environ.get(
                "ASCEND_CORS_ORIGINS",
                "http://localhost:3000,http://127.0.0.1:3000",
            ),
            enable_docs=os.environ.get(
                "ASCEND_ENABLE_DOCS", "false"
            ).lower()
            in {"1", "true", "yes"},
            max_users=max(1, int(os.environ.get("ASCEND_MAX_USERS", "2") or 2)),
            vapid_subject=os.environ.get("VAPID_SUBJECT", ""),
            vapid_public_key=os.environ.get("VAPID_PUBLIC_KEY", ""),
            vapid_private_key=os.environ.get("VAPID_PRIVATE_KEY", ""),
        )


def get_settings() -> Settings:
    return Settings.from_env()
