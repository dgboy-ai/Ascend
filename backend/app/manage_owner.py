"""Owner administration CLI — the server-access fallback for account recovery.

Usage (from the backend/ directory, uses DATABASE_URL / backend/.env):
    python -m app.manage_owner --show-owner
    python -m app.manage_owner --reset-password          # interactive prompt
    python -m app.manage_owner --new-recovery-code       # prints a fresh code once

Resetting the password here (physical/server access = ownership proof)
invalidates every existing session cookie, because session tokens carry a
fingerprint of the current password hash.
"""

from __future__ import annotations

import argparse
import getpass
import sys

from sqlalchemy import create_engine, select
from sqlalchemy.orm import sessionmaker

from . import models, services
from .config import get_settings
from .security import generate_recovery_code, hash_password, normalize_recovery_code


def _session_factory():
    settings = get_settings()
    engine = create_engine(settings.database_url, pool_pre_ping=True)
    return sessionmaker(bind=engine, expire_on_commit=False)


def show_owner(db) -> str | None:
    user = db.scalar(select(models.User).limit(1))
    return user.email if user else None


def set_owner_password(db, email: str, new_password: str) -> bool:
    user = db.scalar(select(models.User).where(models.User.email == email.strip().lower()))
    if user is None:
        return False
    user.password_hash = hash_password(new_password)
    db.add(models.AuditEvent(user_id=user.id, actor="admin", action="password_reset_cli",
                             entity_type="user", entity_id=str(user.id), payload={}))
    db.commit()
    return True


def issue_recovery_code(db, email: str) -> str | None:
    """Generate and store a fresh recovery code; returns the plaintext once."""
    user = db.scalar(select(models.User).where(models.User.email == email.strip().lower()))
    if user is None:
        return None
    plain = generate_recovery_code()
    code_hash = hash_password(normalize_recovery_code(plain))
    row = db.scalar(select(models.OwnerRecoveryCode).where(
        models.OwnerRecoveryCode.user_id == user.id))
    if row is None:
        db.add(models.OwnerRecoveryCode(user_id=user.id, code_hash=code_hash))
    else:
        row.code_hash = code_hash
        row.used_at = None
        row.created_at = services.now_utc()
    db.commit()
    return plain


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Ascend account administration")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--show-owner", action="store_true", help="List account emails")
    group.add_argument("--reset-password", action="store_true",
                       help="Interactively set a new account password")
    group.add_argument("--new-recovery-code", action="store_true",
                       help="Generate a fresh one-time recovery code (printed once)")
    parser.add_argument("--email", default=None,
                        help="Target account email (default: first account)")
    args = parser.parse_args(argv)

    factory = _session_factory()
    db = factory()
    try:
        if args.show_owner:
            emails = [u.email for u in db.scalars(select(models.User)).all()]
            if emails:
                for addr in emails:
                    print(f"Account: {addr}")
            else:
                print("No account yet. Register one at /login (New account).")
            return 0

        email = args.email.strip().lower() if args.email else show_owner(db)
        if not email:
            print("No account yet. Register one at /login (New account).", file=sys.stderr)
            return 1
        exists = db.scalar(select(models.User).where(models.User.email == email)) is not None
        if not exists:
            print(f"No account with email {email}.", file=sys.stderr)
            return 1

        if args.reset_password:
            new_password = getpass.getpass(f"New password for {email}: ")
            if len(new_password) < 10:
                print("Password must be at least 10 characters.", file=sys.stderr)
                return 1
            confirm = getpass.getpass("Confirm new password: ")
            if new_password != confirm:
                print("Passwords do not match.", file=sys.stderr)
                return 1
            if set_owner_password(db, email, new_password):
                print("Password changed. All existing sessions are signed out.")
            return 0

        if args.new_recovery_code:
            plain = issue_recovery_code(db, email)
            if plain:
                print(f"Recovery code for {email}: {plain}")
                print("Save it somewhere safe — it is shown only once.")
            return 0
        return 0
    finally:
        db.close()


if __name__ == "__main__":
    raise SystemExit(main())
