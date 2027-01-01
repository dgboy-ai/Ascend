from __future__ import annotations

import uuid
from datetime import date, datetime, timezone

from sqlalchemy import (
    JSON,
    Boolean,
    Date,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
from sqlalchemy.types import TypeDecorator, CHAR
from sqlalchemy.dialects import postgresql


class UUIDType(TypeDecorator):
    """Portable UUID: native on PostgreSQL, CHAR(36) elsewhere (SQLite tests)."""

    impl = CHAR(36)
    cache_ok = True

    def load_dialect_impl(self, dialect):
        if dialect.name == "postgresql":
            return dialect.type_descriptor(PG_UUID(as_uuid=True))
        return dialect.type_descriptor(CHAR(36))

    def process_bind_param(self, value, dialect):
        if value is None:
            return None
        if dialect.name == "postgresql":
            return value if isinstance(value, uuid.UUID) else uuid.UUID(str(value))
        return str(value)

    def process_result_value(self, value, dialect):
        if value is None:
            return None
        return value if isinstance(value, uuid.UUID) else uuid.UUID(str(value))


def new_uuid() -> uuid.UUID:
    return uuid.uuid4()


class Base(DeclarativeBase):
    pass


def id_col() -> Mapped[uuid.UUID]:
    return mapped_column(UUIDType, primary_key=True, default=new_uuid)


def ts_col(**kw) -> Mapped[datetime]:
    from datetime import timezone

    return mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
        **kw,
    )


class User(Base):
    __tablename__ = "users"
    id = id_col()
    email: Mapped[str] = mapped_column(String(320), unique=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(Text, nullable=False)
    created_at = ts_col()


class OwnerRecoveryCode(Base):
    """Single active hashed recovery code for owner password reset (forgot-password flow)."""

    __tablename__ = "owner_recovery_codes"
    id = id_col()
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUIDType, ForeignKey("users.id"), unique=True, nullable=False
    )
    code_hash: Mapped[str] = mapped_column(Text, nullable=False)
    created_at = ts_col()
    used_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class UserProfile(Base):
    __tablename__ = "user_profiles"
    id = id_col()
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUIDType, ForeignKey("users.id"), unique=True, nullable=False
    )
    display_name: Mapped[str] = mapped_column(String(120), default="", nullable=False)
    headline: Mapped[str] = mapped_column(Text, default="", nullable=False)
    program_name: Mapped[str] = mapped_column(String(200), default="", nullable=False)
    institution: Mapped[str] = mapped_column(String(200), default="", nullable=False)
    cgpa: Mapped[str | None] = mapped_column(String(32), nullable=True)
    graduation_year: Mapped[int | None] = mapped_column(Integer, nullable=True)
    semester: Mapped[str] = mapped_column(String(120), default="", nullable=False)
    primary_language: Mapped[str] = mapped_column(String(120), default="", nullable=False)
    career_targets: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    about: Mapped[str] = mapped_column(Text, default="", nullable=False)
    links: Mapped[dict] = mapped_column(JSON, default=dict, nullable=False)
    avatar_color: Mapped[str] = mapped_column(String(64), default="cyan", nullable=False)


class UserSettings(Base):
    __tablename__ = "user_settings"
    id = id_col()
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUIDType, ForeignKey("users.id"), unique=True, nullable=False
    )
    timezone_name: Mapped[str] = mapped_column(String(64), default="Asia/Kolkata", nullable=False)
    quiet_start: Mapped[str] = mapped_column(String(5), default="22:00", nullable=False)
    quiet_end: Mapped[str] = mapped_column(String(5), default="08:00", nullable=False)
    notify_unstarted: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    notify_unfinished: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    notify_next_day: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    onboarding_completed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    onboarding_step: Mapped[str] = mapped_column(String(32), default="welcome", nullable=False)
    dsa_current_task_num: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    resolution_text: Mapped[str] = mapped_column(Text, default="", nullable=False)


class CurriculumVersion(Base):
    __tablename__ = "curriculum_versions"
    id = id_col()
    version_no: Mapped[int] = mapped_column(Integer, unique=True, nullable=False)
    content_hash: Mapped[str] = mapped_column(String(128), nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="approved", nullable=False)
    created_at = ts_col()


class Campaign(Base):
    __tablename__ = "campaigns"
    __table_args__ = (UniqueConstraint("curriculum_version_id", "slug"),)
    id = id_col()
    curriculum_version_id: Mapped[uuid.UUID] = mapped_column(
        UUIDType, ForeignKey("curriculum_versions.id"), nullable=False
    )
    slug: Mapped[str] = mapped_column(String(80), nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    subtitle: Mapped[str] = mapped_column(Text, default="", nullable=False)
    detail: Mapped[str] = mapped_column(Text, default="", nullable=False)
    color: Mapped[str] = mapped_column(String(64), default="", nullable=False)
    areas: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    topics: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    original_start_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    original_end_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    historical_window_label: Mapped[str | None] = mapped_column(String(200), nullable=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)


class Season(Base):
    __tablename__ = "seasons"
    id = id_col()
    user_id: Mapped[uuid.UUID] = mapped_column(UUIDType, ForeignKey("users.id"), nullable=False)
    curriculum_version_id: Mapped[uuid.UUID] = mapped_column(
        UUIDType, ForeignKey("curriculum_versions.id"), nullable=False
    )
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    objectives: Mapped[str] = mapped_column(Text, default="", nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="draft", nullable=False)
    activation_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    original_start_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    original_end_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    completion_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    planned_eligible_days: Mapped[int | None] = mapped_column(Integer, nullable=True)
    created_at = ts_col()


class SeasonCampaign(Base):
    __tablename__ = "season_campaigns"
    __table_args__ = (UniqueConstraint("season_id", "campaign_id", "position_kind"),)
    id = id_col()
    season_id: Mapped[uuid.UUID] = mapped_column(UUIDType, ForeignKey("seasons.id"), nullable=False)
    campaign_id: Mapped[uuid.UUID] = mapped_column(UUIDType, ForeignKey("campaigns.id"), nullable=False)
    mode: Mapped[str] = mapped_column(String(32), nullable=False)  # primary|continuous|accountability
    position_kind: Mapped[str] = mapped_column(String(32), default="core", nullable=False)
    planned_minutes: Mapped[int | None] = mapped_column(Integer, nullable=True)
    is_compulsory: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    # Weekday mask (bit 0 = Monday ... bit 6 = Sunday); 127 = every day.
    scheduled_days: Mapped[int] = mapped_column(Integer, default=127, nullable=False)
    # Optional per-weekday planned-minutes overrides {"5": 150} (Sat) etc.
    weekday_minutes: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    source_assignment_id: Mapped[uuid.UUID | None] = mapped_column(UUIDType, nullable=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)


class OperationalDay(Base):
    __tablename__ = "operational_days"
    __table_args__ = (UniqueConstraint("user_id", "operational_date", "season_id"),)
    id = id_col()
    user_id: Mapped[uuid.UUID] = mapped_column(UUIDType, ForeignKey("users.id"), nullable=False)
    operational_date: Mapped[date] = mapped_column(Date, nullable=False)
    season_id: Mapped[uuid.UUID | None] = mapped_column(UUIDType, ForeignKey("seasons.id"), nullable=True)
    day_kind: Mapped[str] = mapped_column(String(32), default="eligible", nullable=False)
    eligibility_reason: Mapped[str | None] = mapped_column(String(200), nullable=True)
    classification_status: Mapped[str] = mapped_column(String(32), default="eligible", nullable=False)
    covered_by_protection: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    revision: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    created_at = ts_col()
    updated_at = ts_col()


class Mission(Base):
    __tablename__ = "missions"
    __table_args__ = (Index("ix_missions_user_state", "user_id", "state"),)
    id = id_col()
    operational_day_id: Mapped[uuid.UUID] = mapped_column(
        UUIDType, ForeignKey("operational_days.id"), unique=True, nullable=False
    )
    user_id: Mapped[uuid.UUID] = mapped_column(UUIDType, ForeignKey("users.id"), nullable=False)
    season_id: Mapped[uuid.UUID | None] = mapped_column(UUIDType, ForeignKey("seasons.id"), nullable=True)
    state: Mapped[str] = mapped_column(String(32), default="unstarted", nullable=False)
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    finished_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    extra_work_status: Mapped[str] = mapped_column(String(32), default="not_indicated", nullable=False)
    close_source: Mapped[str] = mapped_column(String(32), default="user", nullable=False)
    current_report_id: Mapped[uuid.UUID | None] = mapped_column(
        UUIDType, ForeignKey("daily_reports.id"), nullable=True
    )
    covered_by_protection: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    reconciled_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    revision: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    created_at = ts_col()
    updated_at = ts_col()


class MissionAssignment(Base):
    __tablename__ = "mission_assignments"
    __table_args__ = (UniqueConstraint("mission_id", "season_campaign_id"),)
    id = id_col()
    mission_id: Mapped[uuid.UUID] = mapped_column(UUIDType, ForeignKey("missions.id"), nullable=False)
    season_campaign_id: Mapped[uuid.UUID] = mapped_column(
        UUIDType, ForeignKey("season_campaigns.id"), nullable=False
    )
    campaign_slug: Mapped[str] = mapped_column(String(80), nullable=False)
    campaign_title: Mapped[str] = mapped_column(String(200), nullable=False)
    assignment_kind: Mapped[str] = mapped_column(String(32), default="core", nullable=False)
    area_label: Mapped[str | None] = mapped_column(String(200), nullable=True)
    planned_minutes: Mapped[int | None] = mapped_column(Integer, nullable=True)
    is_compulsory: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    current_validated_attempt_id: Mapped[uuid.UUID | None] = mapped_column(
        UUIDType, ForeignKey("validation_attempts.id"), nullable=True
    )
    backlog_item_id: Mapped[uuid.UUID | None] = mapped_column(
        UUIDType, ForeignKey("backlog_items.id"), nullable=True
    )
    validation_state: Mapped[str] = mapped_column(String(32), default="pending", nullable=False)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    # Per-task effort tracking (owner decision 2026-12-24): focus tap starts
    # the clock; effort is recorded at validation. Source is "focus" or
    # "sequential" (mission start / previous validation -> this validation).
    focus_started_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True)
    focus_paused_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True)
    focus_accumulated_seconds: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    effort_minutes: Mapped[int | None] = mapped_column(Integer, nullable=True)
    effort_source: Mapped[str | None] = mapped_column(String(32), nullable=True)


class ValidationAttempt(Base):
    __tablename__ = "validation_attempts"
    __table_args__ = (UniqueConstraint("assignment_id", "attempt_number"),)
    id = id_col()
    assignment_id: Mapped[uuid.UUID] = mapped_column(
        UUIDType, ForeignKey("mission_assignments.id"), nullable=False
    )
    attempt_number: Mapped[int] = mapped_column(Integer, nullable=False)
    answers: Mapped[list] = mapped_column(JSON, nullable=False)
    pass_count: Mapped[int] = mapped_column(Integer, nullable=False)
    passed: Mapped[bool] = mapped_column(Boolean, nullable=False)
    source: Mapped[str] = mapped_column(String(32), default="normal", nullable=False)
    submitted_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    amendment_reason: Mapped[str | None] = mapped_column(Text, nullable=True)


class DailyReport(Base):
    __tablename__ = "daily_reports"
    __table_args__ = (
        UniqueConstraint("mission_id", "version_no"),
        Index("ix_daily_reports_generated", "generated_at"),
    )
    id = id_col()
    mission_id: Mapped[uuid.UUID] = mapped_column(UUIDType, ForeignKey("missions.id"), nullable=False)
    version_no: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    close_trigger: Mapped[str] = mapped_column(String(32), default="user", nullable=False)
    outcome: Mapped[str] = mapped_column(String(32), nullable=False)
    extra_work_status: Mapped[str] = mapped_column(String(32), nullable=False)
    elapsed_minutes: Mapped[int] = mapped_column(Integer, nullable=False)
    failed_attempt_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    payload: Mapped[dict] = mapped_column(JSON, nullable=False)
    generated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)


class AppVisit(Base):
    __tablename__ = "app_visits"
    __table_args__ = (UniqueConstraint("user_id", "operational_date"),)
    id = id_col()
    user_id: Mapped[uuid.UUID] = mapped_column(UUIDType, ForeignKey("users.id"), nullable=False)
    operational_date: Mapped[date] = mapped_column(Date, nullable=False)
    first_seen_at = ts_col()


class ProtectionInterval(Base):
    __tablename__ = "protection_intervals"
    id = id_col()
    user_id: Mapped[uuid.UUID] = mapped_column(UUIDType, ForeignKey("users.id"), nullable=False)
    reason_category: Mapped[str] = mapped_column(String(64), nullable=False)
    activated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    deactivated_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    deactivated_by: Mapped[str | None] = mapped_column(String(32), nullable=True)
    superseded_by_id: Mapped[uuid.UUID | None] = mapped_column(UUIDType, nullable=True)


class ProtectionCoveredDate(Base):
    __tablename__ = "protection_covered_dates"
    __table_args__ = (
        UniqueConstraint("protection_interval_id", "covered_date"),
        UniqueConstraint("user_id", "covered_date"),
    )
    id = id_col()
    protection_interval_id: Mapped[uuid.UUID] = mapped_column(
        UUIDType, ForeignKey("protection_intervals.id"), nullable=False
    )
    user_id: Mapped[uuid.UUID] = mapped_column(UUIDType, ForeignKey("users.id"), nullable=False)
    covered_date: Mapped[date] = mapped_column(Date, nullable=False)


class BacklogItem(Base):
    __tablename__ = "backlog_items"
    __table_args__ = (
        Index("ix_backlog_state_created", "state", "created_at"),
        Index("ix_backlog_source_mission", "source_mission_id"),
    )
    id = id_col()
    source_mission_id: Mapped[uuid.UUID | None] = mapped_column(UUIDType, ForeignKey("missions.id"), nullable=True)
    source_assignment_id: Mapped[uuid.UUID | None] = mapped_column(
        UUIDType, ForeignKey("mission_assignments.id"), nullable=True
    )
    campaign_slug: Mapped[str] = mapped_column(String(80), nullable=False)
    campaign_title: Mapped[str] = mapped_column(String(200), nullable=False)
    planned_minutes: Mapped[int | None] = mapped_column(Integer, nullable=True)
    state: Mapped[str] = mapped_column(String(32), default="outstanding", nullable=False)
    source_disposition: Mapped[str | None] = mapped_column(String(32), nullable=True)
    created_operational_day_id: Mapped[uuid.UUID | None] = mapped_column(
        UUIDType, ForeignKey("operational_days.id"), nullable=True
    )
    cleared_by_assignment_id: Mapped[uuid.UUID | None] = mapped_column(UUIDType, nullable=True)
    deferrals: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    created_at = ts_col()


class FailureEvent(Base):
    __tablename__ = "failure_events"
    __table_args__ = (
        Index("ix_failure_mission", "mission_id"),
        Index("ix_failure_occurred_status", "occurred_date", "status"),
    )
    id = id_col()
    mission_id: Mapped[uuid.UUID] = mapped_column(UUIDType, ForeignKey("missions.id"), nullable=False)
    assignment_id: Mapped[uuid.UUID | None] = mapped_column(
        UUIDType, ForeignKey("mission_assignments.id"), nullable=True
    )
    cause_classification: Mapped[str | None] = mapped_column(String(32), nullable=True)
    status: Mapped[str] = mapped_column(String(32), default="provisional", nullable=False)
    occurred_date: Mapped[date] = mapped_column(Date, nullable=False)
    detected_at = ts_col()


class AccountabilityEpisode(Base):
    __tablename__ = "accountability_episodes"
    __table_args__ = (Index("ix_episodes_user_status", "user_id", "status"),)
    id = id_col()
    user_id: Mapped[uuid.UUID] = mapped_column(UUIDType, ForeignKey("users.id"), nullable=False)
    trigger_type: Mapped[str] = mapped_column(String(64), nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="active", nullable=False)
    started_at = ts_col()
    resolved_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class AccountabilityEvent(Base):
    __tablename__ = "accountability_events"
    id = id_col()
    episode_id: Mapped[uuid.UUID] = mapped_column(
        UUIDType, ForeignKey("accountability_episodes.id"), nullable=False
    )
    event_type: Mapped[str] = mapped_column(String(64), nullable=False)
    payload: Mapped[dict] = mapped_column(JSON, default=dict, nullable=False)
    created_at = ts_col()


class JournalEntry(Base):
    __tablename__ = "journal_entries"
    __table_args__ = (Index("ix_journal_user_updated", "user_id", "updated_at"),)
    id = id_col()
    user_id: Mapped[uuid.UUID] = mapped_column(UUIDType, ForeignKey("users.id"), nullable=False)
    title: Mapped[str] = mapped_column(String(500), default="", nullable=False)
    body: Mapped[str] = mapped_column(Text, default="", nullable=False)
    entry_date: Mapped[date] = mapped_column(Date, nullable=False)
    tags: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    bookmarked: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at = ts_col()
    updated_at = ts_col()
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class JournalDraft(Base):
    __tablename__ = "journal_drafts"
    id = id_col()
    user_id: Mapped[uuid.UUID] = mapped_column(UUIDType, ForeignKey("users.id"), unique=True, nullable=False)
    entry_id: Mapped[uuid.UUID | None] = mapped_column(UUIDType, ForeignKey("journal_entries.id"), nullable=True)
    content: Mapped[dict] = mapped_column(JSON, default=dict, nullable=False)
    updated_at = ts_col()


class Notification(Base):
    __tablename__ = "notifications"
    __table_args__ = (
        UniqueConstraint("user_id", "operational_date", "kind"),
        Index("ix_notifications_due", "state", "scheduled_for"),
    )
    id = id_col()
    user_id: Mapped[uuid.UUID] = mapped_column(UUIDType, ForeignKey("users.id"), nullable=False)
    operational_date: Mapped[date] = mapped_column(Date, nullable=False)
    kind: Mapped[str] = mapped_column(String(64), nullable=False)
    state: Mapped[str] = mapped_column(String(32), default="pending", nullable=False)
    title: Mapped[str] = mapped_column(String(200), default="", nullable=False)
    body: Mapped[str] = mapped_column(Text, default="", nullable=False)
    payload: Mapped[dict] = mapped_column(JSON, default=dict, nullable=False)
    scheduled_for: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    delivered_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    read_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at = ts_col()


class Commit45Day(Base):
    """Self-reported Commit45 progress per day (4 problems unlock daily):
    self_count solved independently, learned_count via video + blank rewrite."""
    __tablename__ = "commit45_days"
    __table_args__ = (UniqueConstraint("user_id", "day"),)
    id = id_col()
    user_id: Mapped[uuid.UUID] = mapped_column(UUIDType, ForeignKey("users.id"), nullable=False)
    day: Mapped[date] = mapped_column(Date, nullable=False)
    self_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    learned_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    created_at = ts_col()
    updated_at = ts_col(onupdate=lambda: datetime.now(timezone.utc))


class AiTopicCheck(Base):
    """One ticked subcheck of an AI/HeroRAG topic (topic queue lives in the
    frontend; this table only stores which checks are done, real-time)."""
    __tablename__ = "ai_topic_checks"
    __table_args__ = (UniqueConstraint("user_id", "topic_key", "check_key"),)
    id = id_col()
    user_id: Mapped[uuid.UUID] = mapped_column(UUIDType, ForeignKey("users.id"), nullable=False)
    topic_key: Mapped[str] = mapped_column(String(32), nullable=False)
    check_key: Mapped[str] = mapped_column(String(32), nullable=False)
    created_at = ts_col()


class IdempotencyKey(Base):
    __tablename__ = "idempotency_keys"
    __table_args__ = (UniqueConstraint("user_id", "operation", "idempotency_key"),)
    id = id_col()
    user_id: Mapped[uuid.UUID] = mapped_column(UUIDType, ForeignKey("users.id"), nullable=False)
    operation: Mapped[str] = mapped_column(String(64), nullable=False)
    idempotency_key: Mapped[str] = mapped_column(String(200), nullable=False)
    request_hash: Mapped[str] = mapped_column(String(128), nullable=False)
    status_code: Mapped[int] = mapped_column(Integer, nullable=False)
    response_json: Mapped[dict] = mapped_column(JSON, nullable=False)
    created_at = ts_col()


class AuditEvent(Base):
    __tablename__ = "audit_events"
    __table_args__ = (Index("ix_audit_user_created", "user_id", "created_at"),)
    id = id_col()
    user_id: Mapped[uuid.UUID | None] = mapped_column(UUIDType, ForeignKey("users.id"), nullable=True)
    actor: Mapped[str] = mapped_column(String(32), default="user", nullable=False)
    action: Mapped[str] = mapped_column(String(64), nullable=False)
    entity_type: Mapped[str] = mapped_column(String(64), nullable=False)
    entity_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    payload: Mapped[dict] = mapped_column(JSON, default=dict, nullable=False)
    created_at = ts_col()


class PushSubscription(Base):
    __tablename__ = "push_subscriptions"
    id = id_col()
    user_id: Mapped[uuid.UUID] = mapped_column(UUIDType, ForeignKey("users.id"), nullable=False, index=True)
    endpoint: Mapped[str] = mapped_column(Text, unique=True, nullable=False)
    p256dh: Mapped[str] = mapped_column(Text, nullable=False)
    auth: Mapped[str] = mapped_column(Text, nullable=False)
    created_at = ts_col()
