from __future__ import annotations

import hashlib
import json
import time
import uuid
from collections.abc import Callable, Iterator

from fastapi import Depends, FastAPI, Header, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import create_engine, or_, select, text
from sqlalchemy.engine import Engine
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, sessionmaker

from . import models, services, worker
from .config import Settings, get_settings
from .schemas import (
    AiTopicCheckPatch,
    AmendmentIn,
    AttemptIn,
    Commit45Patch,
    DeferIn,
    DraftPut,
    FinishIn,
    JournalIn,
    JournalPatch,
    LoginIn,
    OnboardingStepIn,
    PlanSaveIn,
    ProfilePatch,
    ProtectionActivateIn,
    ProtectionRenewIn,
    PushSubscriptionIn,
    ReconcileIn,
    RegisterIn,
    ResetFreshIn,
    ResetPasswordIn,
    SeasonPlanIn,
    SettingsPatch,
)
from .security import (
    generate_recovery_code,
    hash_password,
    make_session_token,
    normalize_recovery_code,
    password_fingerprint,
    read_session_token,
    verify_password,
)

COOKIE = "ascend_session"


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or get_settings()
    connect_args = {"check_same_thread": False} if settings.database_url.startswith("sqlite") else {}
    engine: Engine = create_engine(settings.database_url, pool_pre_ping=True, connect_args=connect_args)
    if settings.create_tables:
        models.Base.metadata.create_all(engine)
    factory = sessionmaker(bind=engine, expire_on_commit=False)
    app = FastAPI(
        title="Ascend API",
        version="0.1.0",
        docs_url="/docs" if settings.enable_docs else None,
        redoc_url="/redoc" if settings.enable_docs else None,
        openapi_url="/openapi.json" if settings.enable_docs else None,
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PATCH", "PUT", "DELETE"],
        allow_headers=["Content-Type", "X-Ascend-CSRF", "Idempotency-Key"],
    )

    @app.middleware("http")
    async def security_headers(request: Request, call_next):
        response = await call_next(request)
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("Referrer-Policy", "same-origin")
        response.headers.setdefault(
            "Permissions-Policy", "camera=(), microphone=(), geolocation=()")
        response.headers.setdefault("Cache-Control", "no-store")
        return response
    app.state.settings = settings
    app.state.engine = engine
    app.state.session_factory = factory

    def get_db() -> Iterator[Session]:
        db = factory()
        try:
            yield db
        finally:
            db.close()

    def notification_tick(db: Session, user: models.User) -> None:
        """Lazy worker: prod runs web-only (render.yaml has no worker service),
        so reminder scheduling + delivery rides on app-open requests.
        Idempotent: scheduling dedupes per day+kind, delivery only touches
        due pending rows for this user. Nested/savepoint so a tick failure
        can never poison the host request."""
        try:
            with db.begin_nested():
                worker.materialize_user_day(db, user, services.today_ist())
                worker.process_due_notifications(
                    db, services.now_utc(), worker.in_app_deliver, user_id=user.id)
        except Exception as exc:
            # Never poison the host request, but never fail silently either:
            # notification bugs must be visible in prod logs.
            print(f"[notification_tick] failed for user {user.id}: {exc!r}")

    def current_user(request: Request, db: Session = Depends(get_db)) -> models.User:
        token = request.cookies.get(COOKIE)
        if not token:
            raise HTTPException(status_code=401, detail="Not authenticated")
        parsed = read_session_token(token, settings.secret_key)
        if parsed is None:
            raise HTTPException(status_code=401, detail="Invalid or expired session")
        user_id, pwf = parsed
        try:
            uid = uuid.UUID(user_id)
        except ValueError:
            raise HTTPException(status_code=401, detail="Invalid session")
        user = db.get(models.User, uid)
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        if pwf != password_fingerprint(user.password_hash):
            raise HTTPException(status_code=401, detail="Session invalidated; sign in again")
        return user

    def require_mutation_header(x_ascend_csrf: str | None = Header(default=None)) -> None:
        if x_ascend_csrf != "1":
            raise HTTPException(status_code=403, detail="Missing required header X-Ascend-CSRF")

    def set_cookie(response: JSONResponse, user: models.User) -> None:
        token = make_session_token(str(user.id), settings.secret_key,
                                   settings.session_days, user.password_hash)
        response.set_cookie(
            COOKIE, token, httponly=True, secure=settings.cookie_secure,
            samesite="lax", max_age=settings.session_days * 86400, path="/",
        )

    # In-process auth throttling: 10 failures per email+action per 15 minutes.
    # Resets on restart; per-instance only (single free-tier instance today).
    _auth_failures: dict[str, list[float]] = {}
    _THROTTLE_LIMIT = 10
    _THROTTLE_WINDOW = 900.0

    def _throttled(key: str) -> bool:
        now = time.monotonic()
        recent = [t for t in _auth_failures.get(key, []) if now - t < _THROTTLE_WINDOW]
        _auth_failures[key] = recent
        return len(recent) >= _THROTTLE_LIMIT

    def _record_auth_failure(key: str) -> None:
        if len(_auth_failures) > 1000:
            # Opportunistic prune so attacker-chosen emails can't grow the
            # in-memory map without bound.
            now = time.monotonic()
            for stale in [k for k, ts in _auth_failures.items()
                          if not ts or now - max(ts) >= _THROTTLE_WINDOW]:
                _auth_failures.pop(stale, None)
        _auth_failures.setdefault(key, []).append(time.monotonic())

    def _clear_auth_failures(key: str) -> None:
        _auth_failures.pop(key, None)

    def _throttle_gate(key: str) -> HTTPException | None:
        if _throttled(key):
            return HTTPException(
                status_code=429,
                detail="Too many attempts. Wait a few minutes and try again.",
            )
        return None

    def idempotent(db: Session, user: models.User, operation: str,
                   key: str | None, body: dict, fn: Callable[[], tuple[int, dict]]) -> JSONResponse:
        if not key:
            status, payload = fn()
            return JSONResponse(status_code=status, content=payload)
        req_hash = hashlib.sha256(json.dumps(body, sort_keys=True).encode()).hexdigest()
        existing = db.scalar(select(models.IdempotencyKey).where(
            models.IdempotencyKey.user_id == user.id,
            models.IdempotencyKey.operation == operation,
            models.IdempotencyKey.idempotency_key == key,
        ))
        if existing is not None:
            if existing.request_hash != req_hash:
                raise HTTPException(status_code=409, detail="Idempotency-Key reused with different body")
            return JSONResponse(status_code=existing.status_code, content=existing.response_json)
        status, payload = fn()
        db.add(models.IdempotencyKey(
            user_id=user.id, operation=operation, idempotency_key=key,
            request_hash=req_hash, status_code=status, response_json=payload,
        ))
        try:
            db.flush()
        except IntegrityError:
            # Concurrent duplicate submit won the race: replay its stored
            # response (or 409 if the body differed) instead of a bare 500.
            db.rollback()
            winner = db.scalar(select(models.IdempotencyKey).where(
                models.IdempotencyKey.user_id == user.id,
                models.IdempotencyKey.operation == operation,
                models.IdempotencyKey.idempotency_key == key,
            ))
            if winner is None:
                raise
            if winner.request_hash != req_hash:
                raise HTTPException(status_code=409, detail="Idempotency-Key reused with different body")
            return JSONResponse(status_code=winner.status_code, content=winner.response_json)
        return JSONResponse(status_code=status, content=payload)

    def api_error(exc: services.ApiError) -> HTTPException:
        return HTTPException(status_code=exc.status, detail=f"{exc.code}: {exc.message}")

    # ---------------------------------------------------------------- health
    @app.get("/health")
    def health():
        try:
            with engine.connect() as conn:
                conn.execute(text("SELECT 1"))
        except Exception:
            return JSONResponse(
                status_code=503,
                content={"status": "error", "database": "unreachable"},
            )
        return {"status": "ok", "database": engine.dialect.name}

    # ---------------------------------------------------------------- auth
    @app.post("/auth/register-owner", status_code=201)
    def register_owner(body: RegisterIn, db: Session = Depends(get_db)) -> JSONResponse:
        # Invite-only: registration closes once ASCEND_MAX_USERS accounts
        # exist (default 2: owner + one friend). No public signup.
        user_count = len(db.scalars(select(models.User.id)).all())
        if user_count >= settings.max_users:
            raise HTTPException(status_code=409, detail="Registration closed")
        user = models.User(email=body.email, password_hash=hash_password(body.password))
        db.add(user)
        try:
            db.flush()
        except IntegrityError:
            db.rollback()
            raise HTTPException(status_code=409, detail="Email already registered")
        db.add(models.UserProfile(user_id=user.id, display_name=body.display_name))
        db.add(models.UserSettings(user_id=user.id))
        # Registration prepares the draft season proposal only. Activation
        # requires explicit acceptance during onboarding.
        draft = services.ensure_draft_season(db, user)
        db.add(models.AuditEvent(user_id=user.id, actor="user", action="owner_registered",
                                 entity_type="user", entity_id=str(user.id), payload={}))
        try:
            db.commit()
        except IntegrityError:
            db.rollback()
            raise HTTPException(status_code=409, detail="Email already registered")
        resp = JSONResponse(status_code=201, content={
            "id": str(user.id), "email": user.email,
            "onboarding": {"completed": False, "step": "welcome"},
            "season": services.season_payload(db, draft),
        })
        set_cookie(resp, user)
        return resp

    @app.post("/auth/login")
    def login(body: LoginIn, db: Session = Depends(get_db)) -> JSONResponse:
        throttle_key = f"login:{body.email.strip().lower()}"
        gate = _throttle_gate(throttle_key)
        if gate is not None:
            raise gate
        user = db.scalar(select(models.User).where(models.User.email == body.email))
        if user is None or not verify_password(user.password_hash, body.password):
            _record_auth_failure(throttle_key)
            raise HTTPException(status_code=401, detail="Invalid email or password")
        _clear_auth_failures(throttle_key)
        resp = JSONResponse(content={"id": str(user.id), "email": user.email})
        set_cookie(resp, user)
        return resp

    @app.post("/auth/logout", status_code=204)
    def logout() -> JSONResponse:
        resp = JSONResponse(status_code=204, content=None)
        resp.delete_cookie(COOKIE, path="/")
        return resp

    @app.get("/auth/me")
    def me(user: models.User = Depends(current_user)) -> dict:
        return {"id": str(user.id), "email": user.email}

    @app.post("/auth/recovery-code")
    def issue_recovery_code(user: models.User = Depends(current_user),
                            db: Session = Depends(get_db),
                            _: None = Depends(require_mutation_header)) -> dict:
        """Generate a fresh one-time recovery code (shown once). Replaces any old code."""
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
        return {
            "recovery_code": plain,
            "message": "Save this recovery code somewhere safe. It is shown only once "
                       "and can be used at /login (Forgot password) if you forget your password.",
        }

    @app.post("/auth/reset-password")
    def reset_password(body: ResetPasswordIn, db: Session = Depends(get_db)) -> dict:
        """Forgot-password reset using the one-time recovery code.
        Generic error either way; success invalidates all existing sessions."""
        generic = HTTPException(status_code=401, detail="Invalid email or recovery code")
        throttle_key = f"reset:{body.email.strip().lower()}"
        gate = _throttle_gate(throttle_key)
        if gate is not None:
            raise gate

        def fail() -> HTTPException:
            _record_auth_failure(throttle_key)
            return generic

        user = db.scalar(select(models.User).where(models.User.email == body.email))
        if user is None:
            raise fail()
        row = db.scalar(select(models.OwnerRecoveryCode).where(
            models.OwnerRecoveryCode.user_id == user.id))
        if row is None or row.used_at is not None:
            raise fail()
        candidate = normalize_recovery_code(body.recovery_code)
        if not candidate or not verify_password(row.code_hash, candidate):
            raise fail()
        _clear_auth_failures(throttle_key)
        user.password_hash = hash_password(body.new_password)
        row.used_at = services.now_utc()
        db.add(models.AuditEvent(user_id=user.id, actor="user", action="password_reset",
                                 entity_type="user", entity_id=str(user.id), payload={}))
        db.commit()
        return {"ok": True, "message": "Password changed. Sign in with your new password."}

    # ---------------------------------------------------------------- bootstrap / today
    @app.get("/bootstrap")
    def bootstrap(user: models.User = Depends(current_user),
                  db: Session = Depends(get_db)) -> dict:
        """Startup router (backend source of truth): returns onboarding state
        always; today is null until onboarding completes. API failure/401 must
        never be interpreted by clients as first-ever opening."""
        day = services.today_ist()
        first_visit = services.record_visit(db, user.id, day)
        profile = db.scalar(select(models.UserProfile).where(models.UserProfile.user_id == user.id))
        settings_row = db.scalar(select(models.UserSettings).where(models.UserSettings.user_id == user.id))
        onboarding = services.onboarding_status(db, user)
        active_now = services.get_active_season(db, user.id)
        completed_season_row = (
            None if active_now is not None
            else services.latest_completed_season(db, user.id)
        )
        completed_season = (
            services.season_summary(db, completed_season_row)
            if completed_season_row is not None else None
        )
        base = {
            "user": {"id": str(user.id), "email": user.email,
                     "display_name": profile.display_name if profile else ""},
            "settings": ({"timezone": settings_row.timezone_name,
                          "quiet_start": settings_row.quiet_start,
                          "quiet_end": settings_row.quiet_end} if settings_row else None),
            "visit": {"operational_date": day.isoformat(), "first_today": first_visit},
            "onboarding": onboarding,
            "completed_season": completed_season,
        }
        if not onboarding["completed"] or active_now is None:
            # First-ever user, or previous season completed (next draft awaits
            # review): no today payload either way. Future-start seasons have
            # an active season and flow through ensure_today below.
            db.commit()
            return {**base, "today": None}
        notification_tick(db, user)
        try:
            mission, od, season, _ = services.ensure_today(db, user)
        except services.ApiError as exc:
            db.rollback()
            if exc.code == "season_not_started":
                return {**base, "today": None}
            raise api_error(exc)
        payload = services.today_payload(
            db, mission, od, season, services.is_protected(db, user.id, day))
        db.commit()
        return {**base, "today": payload}

    @app.get("/onboarding")
    def onboarding_get(user: models.User = Depends(current_user),
                       db: Session = Depends(get_db)) -> dict:
        result = services.onboarding_status(db, user)
        db.commit()
        return result

    @app.put("/onboarding/step")
    def onboarding_step(body: OnboardingStepIn,
                        user: models.User = Depends(current_user),
                        db: Session = Depends(get_db),
                        _: None = Depends(require_mutation_header)) -> dict:
        try:
            result = services.set_onboarding_step(db, user, body.step)
            db.commit()
            return result
        except services.ApiError as exc:
            db.rollback()
            raise api_error(exc)

    @app.patch("/onboarding/draft")
    def onboarding_patch_draft(body: SeasonPlanIn,
                               user: models.User = Depends(current_user),
                               db: Session = Depends(get_db),
                               _: None = Depends(require_mutation_header)) -> dict:
        """Save season-plan edits while still in draft. Locked (409) after acceptance."""
        try:
            draft = services.ensure_draft_season(db, user)
            services.apply_season_patch(db, draft, body.model_dump(exclude_unset=True))
            result = services.onboarding_status(db, user)
            db.commit()
            return result
        except services.ApiError as exc:
            db.rollback()
            raise api_error(exc)

    @app.post("/onboarding/accept-season")
    def onboarding_accept(body: SeasonPlanIn | None = None,
                          user: models.User = Depends(current_user),
                          db: Session = Depends(get_db),
                          _: None = Depends(require_mutation_header)) -> dict:
        """Explicit acceptance: applies final edits, activates the draft season
        and prepares the first eligible mission (unstarted). Idempotent —
        re-accepting returns the active season; edits after this are locked."""
        try:
            patch = body.model_dump(exclude_unset=True) if body is not None else None
            result = services.accept_season_onboarding(db, user, patch)
            db.commit()
            return result
        except services.ApiError as exc:
            db.rollback()
            raise api_error(exc)

    @app.get("/onboarding/plan")
    def onboarding_plan_get(user: models.User = Depends(current_user),
                            db: Session = Depends(get_db)) -> dict:
        """Future planned seasons (Seasons 02-07 presets, materialized once)."""
        result = services.planned_seasons_payload(db, user)
        db.commit()
        return result

    @app.put("/onboarding/plan")
    def onboarding_plan_put(body: PlanSaveIn,
                            user: models.User = Depends(current_user),
                            db: Session = Depends(get_db),
                            _: None = Depends(require_mutation_header)) -> dict:
        """Atomically save planned-season edits. Dates must be sequential and
        non-overlapping across the current and planned seasons."""
        try:
            result = services.save_planned_seasons(
                db, user, [s.model_dump(exclude_unset=True) for s in body.seasons])
            db.commit()
            return result
        except services.ApiError as exc:
            db.rollback()
            raise api_error(exc)

    @app.post("/seasons/complete")
    def complete_season(user: models.User = Depends(current_user),
                        db: Session = Depends(get_db),
                        _: None = Depends(require_mutation_header)) -> dict:
        """Owner ends the active season now (auto-completion also happens
        after the effective deadline). Creates the next-season draft."""
        try:
            result = services.complete_season_manually(db, user)
            db.commit()
            return result
        except services.ApiError as exc:
            db.rollback()
            raise api_error(exc)

    @app.get("/today")
    def get_today(user: models.User = Depends(current_user),
                  db: Session = Depends(get_db)) -> dict:
        try:
            services.record_visit(db, user.id, services.today_ist())
            mission, od, season, day = services.ensure_today(db, user)
        except services.ApiError as exc:
            db.rollback()
            raise api_error(exc)
        payload = services.today_payload(db, mission, od, season, services.is_protected(db, user.id, day))
        db.commit()
        return payload

    @app.post("/today/start")
    def start_today(user: models.User = Depends(current_user),
                    db: Session = Depends(get_db),
                    _: None = Depends(require_mutation_header),
                    idempotency_key: str | None = Header(default=None)) -> JSONResponse:
        try:
            def fn():  # noqa: E306
                return 200, services.start_mission(db, user)
            resp = idempotent(db, user, "today.start", idempotency_key, {}, fn)
            db.commit()
            return resp
        except services.ApiError as exc:
            db.rollback()
            raise api_error(exc)
        except HTTPException:
            db.rollback()
            raise

    @app.post("/today/campaigns/{assignment_id}/focus-start")
    def start_focus(assignment_id: uuid.UUID,
                    user: models.User = Depends(current_user),
                    db: Session = Depends(get_db),
                    _: None = Depends(require_mutation_header)) -> dict:
        try:
            result = services.start_focus(db, user, assignment_id)
            db.commit()
            return result
        except services.ApiError as exc:
            db.rollback()
            raise api_error(exc)
        except HTTPException:
            db.rollback()
            raise

    @app.post("/today/campaigns/{assignment_id}/focus-pause")
    def pause_focus(assignment_id: uuid.UUID,
                    user: models.User = Depends(current_user),
                    db: Session = Depends(get_db),
                    _: None = Depends(require_mutation_header)) -> dict:
        try:
            result = services.pause_assignment_focus(db, user, assignment_id)
            db.commit()
            return result
        except services.ApiError as exc:
            db.rollback()
            raise api_error(exc)
        except HTTPException:
            db.rollback()
            raise

    @app.post("/today/campaigns/{assignment_id}/focus-resume")
    def resume_focus(assignment_id: uuid.UUID,
                     user: models.User = Depends(current_user),
                     db: Session = Depends(get_db),
                     _: None = Depends(require_mutation_header)) -> dict:
        try:
            result = services.resume_assignment_focus(db, user, assignment_id)
            db.commit()
            return result
        except services.ApiError as exc:
            db.rollback()
            raise api_error(exc)
        except HTTPException:
            db.rollback()
            raise

    @app.post("/today/campaigns/{assignment_id}/validation-attempts")
    def submit_attempt(assignment_id: uuid.UUID, body: AttemptIn,
                       user: models.User = Depends(current_user),
                       db: Session = Depends(get_db),
                       _: None = Depends(require_mutation_header),
                       idempotency_key: str | None = Header(default=None)) -> JSONResponse:
        try:
            def fn():  # noqa: E306
                return 201, services.submit_attempt(db, user, assignment_id, body.answers,
                                                   effort_override_minutes=body.effort_override_minutes)
            resp = idempotent(db, user, "today.attempt", idempotency_key,
                              {"assignment_id": str(assignment_id), "answers": body.answers,
                               "effort_override_minutes": body.effort_override_minutes}, fn)
            db.commit()
            return resp
        except services.ApiError as exc:
            db.rollback()
            raise api_error(exc)
        except HTTPException:
            db.rollback()
            raise

    @app.post("/today/finish")
    def finish_today(body: FinishIn,
                     user: models.User = Depends(current_user),
                     db: Session = Depends(get_db),
                     _: None = Depends(require_mutation_header),
                     idempotency_key: str | None = Header(default=None)) -> JSONResponse:
        try:
            def fn():  # noqa: E306
                return 201, services.finish_mission(
                    db, user, body.extra_work_status, body.incomplete_confirmed)
            resp = idempotent(db, user, "today.finish", idempotency_key,
                              body.model_dump(), fn)
            db.commit()
            return resp
        except services.ApiError as exc:
            db.rollback()
            raise api_error(exc)
        except HTTPException:
            db.rollback()
            raise

    # ---------------------------------------------------------------- profile / settings
    @app.get("/profile")
    def get_profile(user: models.User = Depends(current_user),
                    db: Session = Depends(get_db)) -> dict:
        return services.profile_payload(services.get_profile(db, user.id))

    @app.patch("/profile")
    def patch_profile(body: ProfilePatch, user: models.User = Depends(current_user),
                      db: Session = Depends(get_db),
                      _: None = Depends(require_mutation_header)) -> dict:
        try:
            result = services.update_profile(db, user.id, body.model_dump(exclude_unset=True))
            db.commit()
            return result
        except services.ApiError as exc:
            db.rollback()
            raise api_error(exc)

    @app.get("/settings")
    def get_settings_route(user: models.User = Depends(current_user),
                           db: Session = Depends(get_db)) -> dict:
        return services.settings_payload(services.get_settings_row(db, user.id))

    @app.patch("/settings")
    def patch_settings(body: SettingsPatch, user: models.User = Depends(current_user),
                       db: Session = Depends(get_db),
                       _: None = Depends(require_mutation_header)) -> dict:
        try:
            result = services.update_settings(db, user.id, body.model_dump(exclude_unset=True))
            db.commit()
            return result
        except services.ApiError as exc:
            db.rollback()
            raise api_error(exc)

    # ---------------------------------------------------------------- protection
    @app.get("/protection/current")
    def protection_current(user: models.User = Depends(current_user),
                           db: Session = Depends(get_db)) -> dict:
        return {"current": services.current_protection(db, user.id)}

    @app.get("/protection/history")
    def protection_hist(user: models.User = Depends(current_user),
                        db: Session = Depends(get_db),
                        limit: int = Query(default=50, ge=1, le=200)) -> dict:
        return {"history": services.protection_history(db, user.id, limit)}

    @app.post("/protection/activate", status_code=201)
    def protection_activate(body: ProtectionActivateIn,
                            user: models.User = Depends(current_user),
                            db: Session = Depends(get_db),
                            _: None = Depends(require_mutation_header)) -> dict:
        try:
            result = services.activate_protection(db, user, body.reason_category, body.reason_text)
            db.commit()
            return result
        except services.ApiError as exc:
            db.rollback()
            raise api_error(exc)

    @app.post("/protection/deactivate")
    def protection_deactivate(user: models.User = Depends(current_user),
                              db: Session = Depends(get_db),
                              _: None = Depends(require_mutation_header)) -> dict:
        try:
            result = services.deactivate_protection(db, user)
            db.commit()
            return result
        except services.ApiError as exc:
            db.rollback()
            raise api_error(exc)

    @app.post("/protection/renew", status_code=201)
    def protection_renew(body: ProtectionRenewIn,
                         user: models.User = Depends(current_user),
                         db: Session = Depends(get_db),
                         _: None = Depends(require_mutation_header)) -> dict:
        try:
            result = services.renew_protection(db, user, body.reason_category, body.reason_text)
            db.commit()
            return result
        except services.ApiError as exc:
            db.rollback()
            raise api_error(exc)

    # ---------------------------------------------------------------- reconciliation / accountability
    @app.get("/reconciliation/pending")
    def reconciliation_pending(user: models.User = Depends(current_user),
                               db: Session = Depends(get_db)) -> dict:
        pending = services.unresolved_past_missions(db, user.id, services.today_ist())
        return {"pending": [services.pending_payload(db, m) for m in pending]}

    @app.post("/reconciliation/{mission_id}")
    def reconcile(mission_id: uuid.UUID, body: ReconcileIn,
                  user: models.User = Depends(current_user),
                  db: Session = Depends(get_db),
                  _: None = Depends(require_mutation_header)) -> dict:
        try:
            result = services.reconcile_mission(
                db, user, mission_id, [d.model_dump() for d in body.dispositions])
            db.commit()
            return result
        except services.ApiError as exc:
            db.rollback()
            raise api_error(exc)

    @app.get("/accountability/status")
    def accountability(user: models.User = Depends(current_user),
                       db: Session = Depends(get_db)) -> dict:
        return services.accountability_status(db, user.id)

    @app.post("/today/recovery/defer")
    def recovery_defer(body: DeferIn, user: models.User = Depends(current_user),
                       db: Session = Depends(get_db),
                       _: None = Depends(require_mutation_header)) -> dict:
        try:
            result = services.defer_recovery(db, user, body.reason)
            db.commit()
            return result
        except services.ApiError as exc:
            db.rollback()
            raise api_error(exc)

    # ---------------------------------------------------------------- journal
    def journal_payload(entry: models.JournalEntry) -> dict:
        return {
            "id": str(entry.id),
            "title": entry.title,
            "body": entry.body,
            "entry_date": entry.entry_date.isoformat(),
            "tags": list(entry.tags or []),
            "bookmarked": entry.bookmarked,
            "created_at": entry.created_at.isoformat(),
            "updated_at": entry.updated_at.isoformat(),
        }

    def owned_entry(db: Session, user: models.User, entry_id: uuid.UUID) -> models.JournalEntry:
        entry = db.scalar(select(models.JournalEntry).where(
            models.JournalEntry.id == entry_id,
            models.JournalEntry.user_id == user.id,
            models.JournalEntry.deleted_at.is_(None)))
        if entry is None:
            raise HTTPException(status_code=404, detail="Journal entry not found")
        return entry

    def parse_entry_date(value: str | None):
        if value is None:
            return services.today_ist()
        try:
            from datetime import date as _date

            return _date.fromisoformat(value)
        except ValueError:
            raise HTTPException(status_code=422, detail="entry_date must be YYYY-MM-DD")

    @app.get("/journal")
    def journal_list(user: models.User = Depends(current_user),
                     db: Session = Depends(get_db),
                     search: str | None = Query(default=None),
                     tag: str | None = Query(default=None),
                     bookmarked: bool | None = Query(default=None),
                     limit: int = Query(default=100, ge=1, le=500)) -> dict:
        # SQL-side filtering (bounded range/index-friendly) instead of loading
        # every entry and filtering in Python.
        stmt = select(models.JournalEntry).where(
            models.JournalEntry.user_id == user.id,
            models.JournalEntry.deleted_at.is_(None),
        )
        if bookmarked is not None:
            stmt = stmt.where(models.JournalEntry.bookmarked.is_(bookmarked))
        if search:
            pattern = "%" + search.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%"
            stmt = stmt.where(or_(
                models.JournalEntry.title.ilike(pattern, escape="\\"),
                models.JournalEntry.body.ilike(pattern, escape="\\"),
            ))
        stmt = stmt.order_by(models.JournalEntry.updated_at.desc())
        dialect = db.bind.dialect.name if db.bind is not None else ""
        if tag and dialect == "postgresql":
            stmt = stmt.where(models.JournalEntry.tags.contains([tag])).limit(limit)
            rows = db.scalars(stmt).all()
        elif tag:
            # SQLite (tests): JSON containment in Python over the SQL-filtered set.
            rows = [r for r in db.scalars(stmt.limit(1000)).all() if tag in (r.tags or [])]
        else:
            rows = db.scalars(stmt.limit(limit)).all()
        return {"entries": [journal_payload(entry) for entry in rows[:limit]]}

    @app.post("/journal", status_code=201)
    def journal_create(body: JournalIn, user: models.User = Depends(current_user),
                       db: Session = Depends(get_db),
                       _: None = Depends(require_mutation_header)) -> dict:
        entry = models.JournalEntry(
            user_id=user.id, title=body.title, body=body.body,
            entry_date=parse_entry_date(body.entry_date), tags=list(body.tags),
            bookmarked=body.bookmarked)
        db.add(entry)
        db.commit()
        db.refresh(entry)
        return journal_payload(entry)

    @app.get("/journal/{entry_id:uuid}")
    def journal_get(entry_id: uuid.UUID, user: models.User = Depends(current_user),
                    db: Session = Depends(get_db)) -> dict:
        return journal_payload(owned_entry(db, user, entry_id))

    @app.patch("/journal/{entry_id:uuid}")
    def journal_patch(entry_id: uuid.UUID, body: JournalPatch,
                      user: models.User = Depends(current_user),
                      db: Session = Depends(get_db),
                      _: None = Depends(require_mutation_header)) -> dict:
        entry = owned_entry(db, user, entry_id)
        data = body.model_dump(exclude_unset=True)
        if "title" in data and data["title"] is not None:
            entry.title = data["title"]
        if "body" in data and data["body"] is not None:
            entry.body = data["body"]
        if "entry_date" in data and data["entry_date"] is not None:
            entry.entry_date = parse_entry_date(data["entry_date"])
        if "tags" in data and data["tags"] is not None:
            entry.tags = list(data["tags"])
        if "bookmarked" in data and data["bookmarked"] is not None:
            entry.bookmarked = data["bookmarked"]
        entry.updated_at = services.now_utc()
        db.commit()
        db.refresh(entry)
        return journal_payload(entry)

    @app.delete("/journal/{entry_id:uuid}", status_code=204)
    def journal_delete(entry_id: uuid.UUID, user: models.User = Depends(current_user),
                       db: Session = Depends(get_db),
                       _: None = Depends(require_mutation_header)) -> JSONResponse:
        entry = owned_entry(db, user, entry_id)
        entry.deleted_at = services.now_utc()
        db.commit()
        return JSONResponse(status_code=204, content=None)

    @app.get("/journal/draft")
    def journal_draft_get(user: models.User = Depends(current_user),
                          db: Session = Depends(get_db)) -> dict:
        draft = db.scalar(select(models.JournalDraft).where(
            models.JournalDraft.user_id == user.id))
        if draft is None:
            return {"content": {}, "entry_id": None}
        return {"content": dict(draft.content or {}),
                "entry_id": str(draft.entry_id) if draft.entry_id else None,
                "updated_at": draft.updated_at.isoformat()}

    @app.put("/journal/draft")
    def journal_draft_put(body: DraftPut, user: models.User = Depends(current_user),
                          db: Session = Depends(get_db),
                          _: None = Depends(require_mutation_header)) -> dict:
        draft = db.scalar(select(models.JournalDraft).where(
            models.JournalDraft.user_id == user.id))
        if draft is None:
            draft = models.JournalDraft(user_id=user.id, content=dict(body.content))
            db.add(draft)
        else:
            draft.content = dict(body.content)
            draft.updated_at = services.now_utc()
        db.commit()
        return {"content": dict(body.content)}

    @app.delete("/journal/draft", status_code=204)
    def journal_draft_delete(user: models.User = Depends(current_user),
                             db: Session = Depends(get_db),
                             _: None = Depends(require_mutation_header)) -> JSONResponse:
        draft = db.scalar(select(models.JournalDraft).where(
            models.JournalDraft.user_id == user.id))
        if draft is not None:
            db.delete(draft)
            db.commit()
        return JSONResponse(status_code=204, content=None)

    # ---------------------------------------------------------------- metrics / history / backlog
    @app.get("/metrics/overview")
    def metrics(user: models.User = Depends(current_user),
                db: Session = Depends(get_db)) -> dict:
        result = services.metrics_overview(db, user)
        db.commit()
        return result

    @app.get("/history/missions")
    def history(user: models.User = Depends(current_user),
                db: Session = Depends(get_db),
                limit: int = Query(default=50, ge=1, le=200),
                before: str | None = Query(default=None)) -> dict:
        before_date = None
        if before:
            try:
                from datetime import date as _date

                before_date = _date.fromisoformat(before)
            except ValueError:
                raise HTTPException(status_code=422, detail="before must be YYYY-MM-DD")
        return {"missions": services.mission_history(db, user.id, limit, before_date)}

    @app.get("/backlog")
    def backlog(user: models.User = Depends(current_user),
                db: Session = Depends(get_db),
                state: str | None = Query(default=None),
                limit: int = Query(default=100, ge=1, le=500)) -> dict:
        return {"backlog": services.backlog_list(db, user.id, state, limit)}

    # ---------------------------------------------------------------- notifications
    def notification_payload(note: models.Notification) -> dict:
        return {
            "id": str(note.id),
            "kind": note.kind,
            "state": note.state,
            "title": note.title,
            "body": note.body,
            "operational_date": note.operational_date.isoformat(),
            "scheduled_for": note.scheduled_for.isoformat() if note.scheduled_for else None,
            "delivered_at": note.delivered_at.isoformat() if note.delivered_at else None,
            "read_at": note.read_at.isoformat() if note.read_at else None,
            "created_at": note.created_at.isoformat(),
        }

    def unread_count(db: Session, user_id) -> int:
        return len(db.scalars(select(models.Notification).where(
            models.Notification.user_id == user_id,
            models.Notification.read_at.is_(None),
            models.Notification.state.in_(["pending", "delivered"]))).all())

    @app.get("/notifications")
    def notifications_list(user: models.User = Depends(current_user),
                           db: Session = Depends(get_db),
                           limit: int = Query(default=50, ge=1, le=200)) -> dict:
        notification_tick(db, user)
        db.commit()
        rows = db.scalars(select(models.Notification).where(
            models.Notification.user_id == user.id,
        ).order_by(models.Notification.created_at.desc()).limit(limit)).all()
        return {"notifications": [notification_payload(n) for n in rows],
                "unread_count": unread_count(db, user.id)}

    @app.patch("/notifications/{notification_id}/read")
    def notification_read(notification_id: uuid.UUID,
                          user: models.User = Depends(current_user),
                          db: Session = Depends(get_db),
                          _: None = Depends(require_mutation_header)) -> dict:
        note = db.scalar(select(models.Notification).where(
            models.Notification.id == notification_id,
            models.Notification.user_id == user.id))
        if note is None:
            raise HTTPException(status_code=404, detail="Notification not found")
        if note.read_at is None:
            note.read_at = services.now_utc()
            if note.state == "delivered":
                note.state = "read"
            db.commit()
        return notification_payload(note)

    @app.post("/notifications/read-all")
    def notifications_read_all(user: models.User = Depends(current_user),
                               db: Session = Depends(get_db),
                               _: None = Depends(require_mutation_header)) -> dict:
        rows = db.scalars(select(models.Notification).where(
            models.Notification.user_id == user.id,
            models.Notification.read_at.is_(None),
            models.Notification.state.in_(["pending", "delivered"]))).all()
        now = services.now_utc()
        for note in rows:
            note.read_at = now
            if note.state == "delivered":
                note.state = "read"
        db.commit()
        return {"ok": True, "unread_count": 0}

    @app.get("/push/vapid-public-key")
    def push_vapid_key(user: models.User = Depends(current_user)) -> dict:
        return {"public_key": settings.vapid_public_key}

    @app.post("/push/subscriptions")
    def push_subscribe(body: PushSubscriptionIn,
                       user: models.User = Depends(current_user),
                       db: Session = Depends(get_db),
                       _: None = Depends(require_mutation_header)) -> dict:
        existing = db.scalar(select(models.PushSubscription).where(
            models.PushSubscription.endpoint == body.endpoint))
        if existing is not None:
            existing.user_id = user.id
            existing.p256dh = body.p256dh
            existing.auth = body.auth
        else:
            db.add(models.PushSubscription(
                user_id=user.id,
                endpoint=body.endpoint,
                p256dh=body.p256dh,
                auth=body.auth,
            ))
        db.commit()
        return {"ok": True}

    @app.delete("/push/subscriptions")
    def push_unsubscribe(user: models.User = Depends(current_user),
                         db: Session = Depends(get_db),
                         _: None = Depends(require_mutation_header)) -> dict:
        rows = db.scalars(select(models.PushSubscription).where(
            models.PushSubscription.user_id == user.id)).all()
        for r in rows:
            db.delete(r)
        db.commit()
        return {"ok": True}

    # ---------------------------------------------------------------- Commit45 self-report
    @app.get("/commit45/progress")
    def commit45_progress_route(user: models.User = Depends(current_user),
                                db: Session = Depends(get_db)) -> dict:
        return services.commit45_progress(db, user.id)

    @app.patch("/commit45/day")
    def commit45_day_patch(body: Commit45Patch,
                           user: models.User = Depends(current_user),
                           db: Session = Depends(get_db),
                           _: None = Depends(require_mutation_header)) -> dict:
        try:
            result = services.upsert_commit45_day(
                db, user.id, body.day, body.self_count, body.learned_count)
            db.commit()
            return result
        except services.ApiError as exc:
            db.rollback()
            raise api_error(exc)

    # ---------------------------------------------------------------- AI topic checks
    @app.get("/ai/topics/progress")
    def ai_topics_progress_route(user: models.User = Depends(current_user),
                                 db: Session = Depends(get_db)) -> dict:
        return services.ai_topics_progress(db, user.id)

    @app.patch("/ai/topics/check")
    def ai_topic_check_patch(body: AiTopicCheckPatch,
                             user: models.User = Depends(current_user),
                             db: Session = Depends(get_db),
                             _: None = Depends(require_mutation_header)) -> dict:
        try:
            result = services.set_ai_topic_check(
                db, user.id, body.topic_key, body.check_key, body.done)
            db.commit()
            return result
        except services.ApiError as exc:
            db.rollback()
            raise api_error(exc)

    # ---------------------------------------------------------------- amendments + reset
    @app.post("/today/campaigns/{assignment_id}/amendments")
    def amend(assignment_id: uuid.UUID, body: AmendmentIn,
              user: models.User = Depends(current_user),
              db: Session = Depends(get_db),
              _: None = Depends(require_mutation_header),
              idempotency_key: str | None = Header(default=None)) -> JSONResponse:
        try:
            def fn():  # noqa: E306
                return 201, services.amend_attempt(db, user, assignment_id, body.answers, body.reason)
            resp = idempotent(db, user, "today.amend", idempotency_key,
                              {"assignment_id": str(assignment_id),
                               "answers": body.answers, "reason": body.reason}, fn)
            db.commit()
            return resp
        except services.ApiError as exc:
            db.rollback()
            raise api_error(exc)
        except HTTPException:
            db.rollback()
            raise

    @app.post("/account/reset-fresh")
    def reset_fresh(body: ResetFreshIn, user: models.User = Depends(current_user),
                    db: Session = Depends(get_db),
                    _: None = Depends(require_mutation_header)) -> dict:
        """Fresh start (e.g. begin real progress on 23 Dec): deletes all
        progress/journal/protection data, keeps account+profile+preferences,
        returns onboarding to welcome. Password confirmation required."""
        try:
            result = services.reset_fresh(db, user, body.password)
            db.commit()
            return result
        except services.ApiError as exc:
            db.rollback()
            raise api_error(exc)

    # ---------------------------------------------------------------- reports
    @app.get("/reports")
    def list_reports(user: models.User = Depends(current_user),
                     db: Session = Depends(get_db),
                     limit: int = Query(default=50, ge=1, le=200)) -> dict:
        rows = db.scalars(select(models.DailyReport)
                          .join(models.Mission, models.DailyReport.mission_id == models.Mission.id)
                          .where(models.Mission.user_id == user.id)
                          .order_by(models.DailyReport.generated_at.desc())
                          .limit(limit)).all()
        return {"reports": [services.report_payload(r) for r in rows]}

    @app.get("/reports/{report_id}")
    def get_report(report_id: uuid.UUID, user: models.User = Depends(current_user),
                   db: Session = Depends(get_db)) -> dict:
        report = db.scalar(select(models.DailyReport)
                           .join(models.Mission, models.DailyReport.mission_id == models.Mission.id)
                           .where(models.DailyReport.id == report_id,
                                  models.Mission.user_id == user.id))
        if report is None:
            raise HTTPException(status_code=404, detail="Report not found")
        return services.report_payload(report)

    return app


# Default ASGI app for `uvicorn app.main:app`. Engine creation is lazy (no
# connection) and table creation defaults off, so building this at import is
# safe; tests build their own app via create_app with a temp database.
app = create_app()
