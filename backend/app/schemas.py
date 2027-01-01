from __future__ import annotations

import re
from datetime import date
from typing import Literal

from pydantic import BaseModel, Field, field_validator, model_validator


class RegisterIn(BaseModel):
    email: str
    password: str
    display_name: str = ""

    @field_validator("email")
    @classmethod
    def valid_email(cls, v: str) -> str:
        v = v.strip().lower()
        if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", v):
            raise ValueError("invalid email")
        return v

    @field_validator("password")
    @classmethod
    def strong_enough(cls, v: str) -> str:
        if len(v) < 10:
            raise ValueError("password must be at least 10 characters")
        return v


class LoginIn(BaseModel):
    email: str
    password: str

    @field_validator("email")
    @classmethod
    def norm_email(cls, v: str) -> str:
        return v.strip().lower()


class OnboardingStepIn(BaseModel):
    step: Literal["welcome", "roadmap", "season_review", "future_seasons"]


class DraftCampaignIn(BaseModel):
    slug: str
    mode: Literal["primary", "continuous", "accountability"] | None = None
    planned_minutes: int | None = None
    is_compulsory: bool | None = None
    scheduled_days: int | None = Field(default=None, ge=0, le=127)


class SeasonPlanIn(BaseModel):
    """Editable season-plan fields. Valid only before acceptance (draft);
    once the season is active these are locked."""

    name: str | None = None
    objectives: str | None = None
    original_start_date: str | None = None
    original_end_date: str | None = None
    planned_eligible_days: int | None = None
    campaigns: list[DraftCampaignIn] | None = None
    remove_campaign_slugs: list[str] | None = None

    @field_validator("original_start_date", "original_end_date")
    @classmethod
    def valid_dates(cls, v: str | None) -> str | None:
        if v:
            try:
                from datetime import date as _date

                _date.fromisoformat(v)
            except ValueError:
                raise ValueError("dates must be YYYY-MM-DD")
        return v


class PlanSeasonIn(SeasonPlanIn):
    """One future planned season in a planner save (id required)."""

    id: str


class PlanSaveIn(BaseModel):
    seasons: list[PlanSeasonIn]


class ResetPasswordIn(BaseModel):
    email: str
    recovery_code: str
    new_password: str

    @field_validator("email")
    @classmethod
    def norm_email(cls, v: str) -> str:
        return v.strip().lower()

    @field_validator("new_password")
    @classmethod
    def strong_enough(cls, v: str) -> str:
        if len(v) < 10:
            raise ValueError("password must be at least 10 characters")
        return v


class AttemptIn(BaseModel):
    answers: list[bool]
    # Optional honest-effort override at validation: minutes actually studied
    # when the timer kept counting through a break the user forgot to pause.
    effort_override_minutes: int | None = Field(default=None, ge=0, le=1440)

    @field_validator("answers")
    @classmethod
    def three_answers(cls, v: list[bool]) -> list[bool]:
        if len(v) != 3:
            raise ValueError("exactly three answers required")
        return v


ExtraWork = Literal[
    "not_indicated", "additional_practice", "revision", "research", "other"
]


class FinishIn(BaseModel):
    extra_work_status: ExtraWork = "not_indicated"
    incomplete_confirmed: bool = False

    @model_validator(mode="after")
    def confirm_incomplete(self) -> "FinishIn":
        return self


class ProfilePatch(BaseModel):
    display_name: str | None = None
    headline: str | None = None
    program_name: str | None = None
    institution: str | None = None
    cgpa: str | None = None
    graduation_year: int | None = None
    semester: str | None = None
    primary_language: str | None = None
    career_targets: list[str] | None = None
    about: str | None = None
    links: dict | None = None
    avatar_color: str | None = None


HHMM = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")


class SettingsPatch(BaseModel):
    timezone_name: str | None = None
    quiet_start: str | None = None
    quiet_end: str | None = None
    notify_unstarted: bool | None = None
    notify_unfinished: bool | None = None
    notify_next_day: bool | None = None
    dsa_current_task_num: int | None = Field(default=None, ge=1, le=200)
    resolution_text: str | None = Field(default=None, max_length=500)

    @field_validator("quiet_start", "quiet_end")
    @classmethod
    def valid_hhmm(cls, v: str | None) -> str | None:
        if v is not None and not HHMM.fullmatch(v):
            raise ValueError("expected HH:MM 24h")
        return v


class Commit45Patch(BaseModel):
    day: date
    self_count: int = Field(default=0, ge=0, le=4)
    learned_count: int = Field(default=0, ge=0, le=4)

    @model_validator(mode="after")
    def counts_within_daily_unlock(self):
        if self.self_count + self.learned_count > 4:
            raise ValueError("self_count + learned_count cannot exceed 4 problems/day")
        return self


class AiTopicCheckPatch(BaseModel):
    topic_key: str = Field(max_length=32)
    check_key: str = Field(max_length=32)
    done: bool


ReasonCategory = Literal["holiday", "examination", "assignment", "college"]


class ProtectionActivateIn(BaseModel):
    reason_category: ReasonCategory
    reason_text: str | None = None


class ProtectionRenewIn(BaseModel):
    reason_category: ReasonCategory | None = None
    reason_text: str

    @field_validator("reason_text")
    @classmethod
    def reason_required(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("renewal requires a short reason")
        return v.strip()


class DispositionIn(BaseModel):
    assignment_id: str
    disposition: Literal["missed", "unrecorded", "excused"]


class ReconcileIn(BaseModel):
    dispositions: list[DispositionIn]


class DeferIn(BaseModel):
    reason: str

    @field_validator("reason")
    @classmethod
    def reason_required(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("deferral requires a reason")
        return v.strip()


class AmendmentIn(BaseModel):
    answers: list[bool]
    reason: str

    @field_validator("answers")
    @classmethod
    def three_answers(cls, v: list[bool]) -> list[bool]:
        if len(v) != 3:
            raise ValueError("exactly three answers required")
        return v

    @field_validator("reason")
    @classmethod
    def reason_required(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("amendment requires a reason")
        return v.strip()


class ResetFreshIn(BaseModel):
    password: str
    confirm: str

    @field_validator("confirm")
    @classmethod
    def confirm_reset(cls, v: str) -> str:
        if v != "RESET":
            raise ValueError("type RESET to confirm")
        return v


class JournalIn(BaseModel):
    title: str = Field(default="", max_length=200)
    body: str = Field(default="", max_length=20000)
    entry_date: str | None = None
    tags: list[str] = Field(default_factory=list, max_length=20)
    bookmarked: bool = False

    @field_validator("tags")
    @classmethod
    def sane_tags(cls, v: list[str]) -> list[str]:
        if any(len(t) > 50 for t in v):
            raise ValueError("each tag must be at most 50 characters")
        return v


class JournalPatch(BaseModel):
    title: str | None = Field(default=None, max_length=200)
    body: str | None = Field(default=None, max_length=20000)
    entry_date: str | None = None
    tags: list[str] | None = Field(default=None, max_length=20)
    bookmarked: bool | None = None

    @field_validator("tags")
    @classmethod
    def sane_tags(cls, v: list[str] | None) -> list[str] | None:
        if v is not None and any(len(t) > 50 for t in v):
            raise ValueError("each tag must be at most 50 characters")
        return v


class DraftPut(BaseModel):
    content: dict

    @field_validator("content")
    @classmethod
    def bounded_content(cls, v: dict) -> dict:
        import json as _json

        if len(_json.dumps(v)) > 100_000:
            raise ValueError("draft content too large (max 100 KB)")
        return v


def outcome_for(validated: int, total: int) -> str:
    if total == 0:
        return "zero_validated"
    if validated == 0:
        return "zero_validated"
    if validated == total:
        return "fully_fulfilled"
    return "partially_fulfilled"


class PushSubscriptionIn(BaseModel):
    endpoint: str
    p256dh: str
    auth: str
