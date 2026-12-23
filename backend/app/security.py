from __future__ import annotations

import base64
import hashlib
import hmac
import json
import secrets
import string
import time

from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError

_hasher = PasswordHasher()


def hash_password(password: str) -> str:
    return _hasher.hash(password)


def verify_password(password_hash: str, password: str) -> bool:
    try:
        return _hasher.verify(password_hash, password)
    except VerifyMismatchError:
        return False
    except Exception:
        return False


def _b64e(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


def _b64d(text: str) -> bytes:
    return base64.urlsafe_b64decode(text + "=" * (-len(text) % 4))


def password_fingerprint(password_hash: str) -> str:
    """Short fingerprint of the current password hash, embedded in session
    tokens so changing/resetting the password invalidates old sessions."""
    return hashlib.sha256(password_hash.encode()).hexdigest()[:16]


def make_session_token(user_id: str, secret: str, max_age_days: int,
                       password_hash: str | None = None) -> str:
    payload = {"sub": user_id, "exp": int(time.time()) + max_age_days * 86400}
    if password_hash:
        payload["pwf"] = password_fingerprint(password_hash)
    body = _b64e(json.dumps(payload, separators=(",", ":")).encode())
    sig = hmac.new(secret.encode(), body.encode(), hashlib.sha256).digest()
    return f"{body}.{_b64e(sig)}"


def read_session_token(token: str, secret: str) -> tuple[str, str | None] | None:
    """Returns (user_id, password_fingerprint_or_None) or None if invalid."""
    try:
        body, sig_text = token.split(".", 1)
        expected = hmac.new(secret.encode(), body.encode(), hashlib.sha256).digest()
        given = _b64d(sig_text)
        if not hmac.compare_digest(expected, given):
            return None
        payload = json.loads(_b64d(body))
        if int(payload.get("exp", 0)) < int(time.time()):
            return None
        sub = payload.get("sub")
        if not sub:
            return None
        pwf = payload.get("pwf")
        return str(sub), (str(pwf) if pwf else None)
    except Exception:
        return None


_RECOVERY_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"


def generate_recovery_code() -> str:
    raw = "".join(secrets.choice(_RECOVERY_ALPHABET) for _ in range(8))
    return f"{raw[:4]}-{raw[4:]}"


def normalize_recovery_code(code: str) -> str:
    return "".join(ch for ch in code.upper() if ch in _RECOVERY_ALPHABET)
