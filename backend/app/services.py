from __future__ import annotations

import hashlib
import json
import re
import uuid
from datetime import date, datetime, timedelta, timezone
from zoneinfo import ZoneInfo

from sqlalchemy import case, func, or_, select
from sqlalchemy.orm import Session

from . import models
from .security import verify_password

IST = ZoneInfo("Asia/Kolkata")

DSA_SLUG = "dsa"  # canonical campaign slug (title is "DSA Mastery")


class ApiError(Exception):
    def __init__(self, status: int, code: str, message: str):
        super().__init__(message)
        self.status = status
        self.code = code
        self.message = message


def now_utc() -> datetime:
    return datetime.now(timezone.utc)


def today_ist(now: datetime | None = None) -> date:
    return (now or now_utc()).astimezone(IST).date()


def _aware_utc(value: datetime) -> datetime:
    # SQLite round-trips timezone-aware columns as naive UTC; normalise.
    return value if value.tzinfo is not None else value.replace(tzinfo=timezone.utc)


def elapsed_minutes(start: datetime, end: datetime) -> int:
    seconds = (_aware_utc(end) - _aware_utc(start)).total_seconds()
    if seconds < 0:
        seconds = 0
    return int(seconds // 60)


def lock(stmt, db: Session):
    """SELECT ... FOR UPDATE on PostgreSQL; plain select on SQLite (tests)."""
    try:
        if db.bind is not None and db.bind.dialect.name != "sqlite":
            return stmt.with_for_update()
    except Exception:
        pass
    return stmt


# ---------------------------------------------------------------- curriculum seeds

_CAMPAIGNS: list[dict] = [
    # Canonical Project Ascend roadmap (docs/CURRICULUM.md; mirrors
    # frontend/lib/roadmap.ts). Python is primary; no compulsory C++/Java/MERN.
    dict(slug="foundation", title="The Foundation", color="amber",
         subtitle="Exams protected, fundamentals clear, tools in place.",
         detail="Strong roots first: protect academics and CGPA during exams, build rock-solid Python fundamentals, and get organised with Git, Linux, and a clean workspace.",
         areas=["Protect academics: examinations and CGPA first",
                "Python fundamentals and clean coding habits",
                "Time & space complexity thinking",
                "Arrays, sorting & hashing foundations",
                "Git & Linux essentials",
                "Organised workspace: VS Code, notes, revision habits"]),
    dict(slug="dsa", title="DSA Mastery", color="amber",
         subtitle="Independent problem-solving, from Bronze to Legendary.",
         detail="Validated Infosys SE & DSE Array Hybrid curriculum (200 tasks — Vol.1 Master Curriculum 001-100 + Vol.2 Questions 101-200): prerequisite-ordered modules from array fundamentals to blind mocks, CORE to TRANSFER to GAP to BLIND with 1/3/7-day revisits. Arrays are the deep track; strings, trees, graphs and wider DP continue on the Bronze-to-Legendary ladder. Full text: docs/DSA_ROADMAP.md; validation: docs/DSA_VALIDATION.md.",
         areas=["Array Fundamentals & State — in-place transforms, duplicates, state tracking (Vol.1 001-014)",
                "Hashing, Sorting & Counting (Vol.1 008-014)",
                "Prefix Sums, Range Updates & Windows (Vol.1 015-032)",
                "Subarray Reasoning, Greedy & Intervals (Vol.1 033-047)",
                "Binary Search & Feasibility (Vol.1 048-053)",
                "Stacks, Heaps & Resource Allocation (Vol.1 054-060)",
                "Recursion, Combinations & DP — hybrid partition bridge (Vol.1 061-075)",
                "Bits, Mathematics & Matrices (Vol.1 076-085)",
                "Array Hybrid Transfer Vol.2 — state/prefix/windows/greedy/stacks/DP-bits (101-175)",
                "Blind Mocks A-J — timed, no hints (086-100 · 176-200)",
                "Beyond Arrays: strings, trees, graphs & wider DP (Bronze-to-Legendary ladder continues)"]),
    dict(slug="ai-engineering", title="AI Engineering", color="violet",
         subtitle='LLM 101 to production AI in 15 levels: RAG, agents, evals, security, LLMOps, interview prep.',
         detail='CampusX AI Engineering Roadmap starting at L1 LLM 101 — L0 Software Engineering Fundamentals is out of scope for this campaign (foundations live in The Foundation campaign). Mental models first, then LLM APIs and orchestration, prompt engineering, RAG, agents, context engineering, evaluations, AI security, system design, LLMOps on AWS, managed platforms, multimodal, fine-tuning, portfolio projects, and interview prep. Every level ends by building. HeroRAG is an immediate project-learning reference.',
         areas=['L1 · LLM 101 — tokenization, embeddings/attention/transformers, how LLMs learn, inference, sampling, reasoning models, context window, capabilities & failure modes, model landscape, choosing the right model', 'L2 · Working with LLM APIs — conversation state, streaming, LangChain fundamentals, structured outputs, tool calling, designing tools, multi-step workflows, async/concurrency, retries/timeouts/fallbacks, cost & observability', 'L3 · Prompt Engineering — anatomy, zero/few-shot, reasoning & decomposition, system prompts, controlling output, reliability & debugging, versioning/cost/caching, injection basics', 'L4 · RAG — ingestion, chunking, embeddings, similarity & semantic search, vector databases/ANN, sparse & hybrid retrieval, reranking, query transformation/RAG-Fusion, grounding/citations/abstention, deployed RAG application', 'L5 · AI Agents — ReAct/planning/reflection, tools, MCP, memory, multi-agent architectures, LangGraph, sandboxed execution, reliability & failure recovery', 'L6 · Context Engineering — context as a resource, selection & assembly, compression/compaction, memory & state offloading, long-context strategies, tool context, caching, harness engineering', 'L7 · LLM Evaluations — methods & paradigms, offline vs online, benchmarking, custom evals, eval suites & regression testing, RAG evals, agent evals', 'L8 · AI Security — threat model, prompt injection & exfiltration, jailbreaks/guardrails, agent & tool security, RAG knowledge security, PII/secrets, red teaming, governance', 'L9 · AI System Design — design framework, context/knowledge architecture, model routing, latency optimization, caching, reliability & graceful degradation, pipeline orchestration, monitoring/feedback, design document', 'L10 · LLMOps — experiment tracking, prompt versioning, eval release gates, runtime guardrails, serving/containerization, CI/CD, AWS deployment, monitoring/observability, incidents & rollbacks', 'L11 · Managed AI Platforms — Bedrock/Vertex/Azure anatomy, identity/networking/tenancy, regions/compliance, capacity/quota/cost, open-weight platforms, routers & gateways, build-vs-buy, portability/lock-in', 'L12 · Multimodal 101 — vision tokens/documents/generation, audio tokens/STT-TTS/realtime voice, cross-modal retrieval, choosing multimodal models, deep research, on-device/edge', 'L13 · Fine-Tuning — should you fine-tune, data curation, SFT, LoRA/QLoRA, preference tuning/DPO, RFT, distillation, evaluating fine-tunes, serving the adapter', 'L14 · Projects — document Q&A platform, resume to JD screening agent, multi-agent research system, MCP server for a real tool, monitored production API, voice/multimodal build, portfolio & positioning', 'L15 · GenAI Interview Prep — positioning, RAG & agentic scenarios, fine-tuning interviews, LLMOps debugging, system-design interviews, project defense, behavioral communication, full mock loop']),
    dict(slug="amazon-level-engineering", title="Amazon-Level Engineering", color="blue",
         subtitle="Clean code, OOP/SOLID, LLD and system design at Amazon level.",
         detail="Engineer like a professional: clean code, testing, object-oriented design, design patterns, low-level design, and systems that scale and tolerate failure.",
         areas=["Git, Linux, testing, clean code",
                "OOP: encapsulation, inheritance, abstraction, polymorphism",
                "SOLID, DRY, KISS; patterns: Factory, Strategy, Observer, Builder, Singleton, Adapter",
                "LLD: classes, interfaces, extensibility",
                "System design: load balancing, caching, queues, replication, sharding",
                "Consistency, idempotency, retries, fault tolerance",
                "Challenges: parking lot, library, cart, notifications, URL shortener, rate limiter, job queue, AI inference API"]),
    dict(slug="aws-cloud", title="AWS Cloud", color="sky",
         subtitle="Practical cloud skill: secure, cost-aware, hands-on.",
         detail="Use AWS Skill Builder practically (not certificates alone): build, secure, and operate cloud infrastructure with least privilege and billing alerts, and delete what you don't use.",
         areas=["Console/CLI, IAM, billing", "EC2/SSH, S3, VPC", "RDS, DynamoDB",
                "Lambda / API Gateway, ECS", "SQS/SNS, CloudWatch",
                "KMS / Secrets Manager, infrastructure as code"]),
    dict(slug="core-cs-aptitude", title="Core CS & Aptitude", color="slate",
         subtitle="DBMS, OS, networks and aptitude: the interview core.",
         detail="Master the computer-science fundamentals and aptitude that service-based and product interviews depend on, while independent coding stays central.",
         areas=["DBMS: keys, normalisation, ACID, indexes",
                "SQL: joins, grouping, subqueries, CTEs, window functions",
                "OS: processes, threads, scheduling, deadlocks",
                "Networks: TCP/UDP, HTTP, DNS, OSI, REST",
                "Quantitative aptitude: percentages, ratios, time-work, probability",
                "Reasoning, verbal, pseudocode and written English"]),
    dict(slug="communication-leadership", title="Communication & Leadership", color="emerald",
         subtitle="Speak clearly, explain simply, defend decisions.",
         detail="Fluency, clarity, and controlled delivery: concise explanations, strategic pauses, and confident project storytelling. Repetition over variety. Amazon's Leadership Principles are study content here. Never invent metrics.",
         areas=["60-second introduction", "Explain a concept simply",
                "Explain a project without notes", "Think aloud on DSA",
                "Defend engineering decisions", "Realistic mock interviews",
                "8-12 genuine STAR stories (later 20-30)"]),
    dict(slug="ai-assisted-development", title="AI-Assisted Development", color="violet",
         subtitle="generate selectively, review, test, debug, deploy.",
         detail="A working method, not a tracked campaign: use AI tools for speed without surrendering understanding. DSA hints only after an independent attempt; verification is mandatory on everything.",
         areas=["Requirements to design to generate selectively",
                "Review every generated change", "Test, debug, then deploy",
                "Agents for review, refactoring and testing",
                "Agent output never substitutes for understanding"]),
    dict(slug="project-inventory", title="Project Inventory", color="orange",
         subtitle="Upgrade what exists. No unnecessary new projects.",
         detail="Demonstrate software engineering, AI, cloud, system design, testing, teamwork, and ownership through three real projects, deepened rather than multiplied.",
         areas=["Bastion Shield: mechanisms, automated tests, MCP, threat model",
                "HeroRAG: hybrid retrieval, golden dataset, regression tests, quality/latency/cost",
                "SwasthAI: architecture, safety, API tests, deployment docs and defence"]),
    dict(slug="side-quests", title="Side Quests", color="rose",
         subtitle="Opportunities around the mission: never at its expense.",
         detail="Fetch the opportunities that appear: hackathons, internships, open source, college life. Protect sleep, health, friendships, and guilt-free rest.",
         areas=["Hackathons roughly every 4 to 6 weeks when appropriate (AI eval, security, backend, cloud)",
                "Internships: twice-weekly search (AI, backend, SDE)",
                "Open source: docs and bug fixes first, then meaningful contributions",
                "College, clubs, IEEE, networking",
                "Gaming, movies, friends: enjoyed without guilt",
                "Sleep, exercise, meals, flexible recovery days"]),
    dict(slug="career-ship", title="Career & Ship", color="teal",
         subtitle="Internship hunt, applications, and daily shipping evidence.",
         detail="Daily 45-minute hunt-and-ship block (non-compulsory and streak-safe by owner decision 2026-12-24): research openings, tailor and send applications, keep the application tracker current, and deep-scan tech news on Sundays. Git evidence rule: DSA/AI days end with meaningful commits pushed - target at least 5/day (DSA solutions + project chunks), floor 1/day so no calendar day is blank - logged in the Journal. Never empty commits.",
         areas=["Opening research: startups/product first, contests and programs by calendar",
                "Applications: tailored resume, referral notes, follow-ups",
                "Sunday news scan: AI and industry shifts in about 15 minutes",
                "Tracker upkeep: every application logged the same day",
                "Ship evidence: at least 5 meaningful commits/day (DSA + project), Journal-logged"]),
]


def ensure_curriculum(db: Session) -> models.CurriculumVersion:
    version = db.scalar(select(models.CurriculumVersion).where(
        models.CurriculumVersion.version_no == 1))
    if version is not None:
        return version
    digest_src = json.dumps(_CAMPAIGNS, sort_keys=True)
    version = models.CurriculumVersion(
        version_no=1,
        content_hash=hashlib.sha256(digest_src.encode()).hexdigest(),
        status="approved",
    )
    db.add(version)
    db.flush()
    for i, c in enumerate(_CAMPAIGNS):
        db.add(models.Campaign(
            curriculum_version_id=version.id,
            slug=c["slug"], title=c["title"], subtitle=c.get("subtitle", ""),
            detail=c["detail"], color=c["color"], areas=c["areas"],
            topics=c.get("topics", c["areas"]), sort_order=i,
        ))
    db.flush()
    return version


SEASON_OBJECTIVES = (
    "Build strong DSA and AI engineering foundations through daily deliberate "
    "practice, shipping and revision — while keeping daily speaking practice compulsory."
)


def _seed_season_campaigns(db: Session, season: models.Season, plan=None) -> None:
    campaigns = db.scalars(select(models.Campaign).where(
        models.Campaign.curriculum_version_id == season.curriculum_version_id)).all()

    def by_slug(slug: str) -> models.Campaign:
        return next(c for c in campaigns if c.slug == slug)

    if plan is None:
        # v5 weekday rotation default (owner decision 2026-12-29): masks are
        # Mon=1 Tue=2 Wed=4 Thu=8 Fri=16 Sat=32 Sun=64; 127 = every day.
        plan = [
            ("dsa", "primary", 120, False, 0, 63),
            ("ai-engineering", "continuous", 90, False, 1, 21),
            ("communication-leadership", "continuous", 30, True, 2, 127),
            ("core-cs-aptitude", "continuous", 30, True, 3, 63),
            ("career-ship", "continuous", 60, False, 4, 8),
            ("project-inventory", "continuous", 90, False, 5, 6),
        ]
    for entry in plan:
        slug, mode, minutes, compulsory, order = entry[:5]
        mask = entry[5] if len(entry) > 5 else 127
        db.add(models.SeasonCampaign(
            season_id=season.id,
            campaign_id=by_slug(slug).id,
            mode=mode,
            position_kind="core",
            planned_minutes=minutes,
            is_compulsory=compulsory,
            scheduled_days=mask,
            sort_order=order,
        ))
    db.flush()


def get_active_season(db: Session, user_id: uuid.UUID) -> models.Season | None:
    return db.scalar(select(models.Season).where(
        models.Season.user_id == user_id,
        models.Season.status == "active",
    ))


def ensure_draft_season(db: Session, user: models.User) -> models.Season:
    """The persisted season proposal shown during onboarding. Creating the
    draft never activates it — activation requires explicit acceptance."""
    active = get_active_season(db, user.id)
    if active is not None:
        return active
    draft = db.scalars(select(models.Season).where(
        models.Season.user_id == user.id,
        models.Season.status == "draft",
    ).order_by(models.Season.created_at, models.Season.id)).first()
    if draft is not None:
        return draft
    version = ensure_curriculum(db)
    draft = models.Season(
        user_id=user.id,
        curriculum_version_id=version.id,
        name="Season 01: Independent Programmer",
        objectives=SEASON_OBJECTIVES,
        status="draft",
        activation_date=None,
    )
    db.add(draft)
    if not _flush_new(db):
        db.expire_all()
        return ensure_draft_season(db, user)
    _seed_season_campaigns(db, draft)
    return draft


def apply_season_patch(db: Session, season: models.Season, patch: dict) -> models.Season:
    """Apply editable season-plan fields to a DRAFT season. Locked forever
    once the season is active (no edits after beginning)."""
    if season.status not in ("draft", "planned"):
        raise ApiError(409, "season_locked", "Season plan can only be edited before acceptance")
    patch = {k: v for k, v in patch.items() if v is not None or k in {
        "original_start_date", "original_end_date", "planned_eligible_days"}}
    if "name" in patch:
        name = str(patch["name"]).strip()
        if not name or len(name) > 200:
            raise ApiError(422, "validation_failed", "Season name must be 1-200 characters")
        season.name = name
    if "objectives" in patch:
        objectives = str(patch["objectives"]).strip()
        if len(objectives) > 2000:
            raise ApiError(422, "validation_failed", "Objectives too long")
        season.objectives = objectives
    new_start = season.original_start_date
    new_end = season.original_end_date
    if "original_start_date" in patch:
        raw = patch["original_start_date"]
        new_start = date.fromisoformat(raw) if raw else None
        if new_start is not None and new_start < today_ist():
            raise ApiError(422, "validation_failed", "Start date cannot be in the past")
    if "original_end_date" in patch:
        raw = patch["original_end_date"]
        new_end = date.fromisoformat(raw) if raw else None
    if new_start is not None and new_end is not None and new_end < new_start:
        raise ApiError(422, "validation_failed", "Deadline cannot be before start date")
    if "original_start_date" in patch:
        season.original_start_date = new_start
    if "original_end_date" in patch:
        season.original_end_date = new_end
    if "planned_eligible_days" in patch:
        planned = patch["planned_eligible_days"]
        if planned is not None and (not isinstance(planned, int) or planned < 1):
            raise ApiError(422, "validation_failed", "Planned eligible days must be a positive integer")
        season.planned_eligible_days = planned
    campaigns_patch = patch.get("campaigns") or []
    remove_slugs = patch.get("remove_campaign_slugs") or []
    if campaigns_patch or remove_slugs:
        campaigns = {c.id: c for c in db.scalars(select(models.Campaign).where(
            models.Campaign.curriculum_version_id == season.curriculum_version_id)).all()}
        by_slug = {c.slug: c for c in campaigns.values()}
        rows = {campaigns[sc.campaign_id].slug: sc for sc in db.scalars(
            select(models.SeasonCampaign).where(
                models.SeasonCampaign.season_id == season.id,
                models.SeasonCampaign.position_kind == "core")).all()
            if sc.campaign_id in campaigns}
        updates = {}
        for item in campaigns_patch:
            slug = item.get("slug")
            if slug not in by_slug:
                raise ApiError(422, "validation_failed", f"Unknown season campaign: {slug}")
            updates[slug] = item
        for slug in remove_slugs:
            if slug not in rows:
                raise ApiError(422, "validation_failed", f"Unknown season campaign: {slug}")
        # Validate the final set (existing - removals + additions) before mutating.
        final_modes = {}
        for slug, sc in rows.items():
            if slug not in remove_slugs:
                final_modes[slug] = updates.get(slug, {}).get("mode", sc.mode)
        for slug, item in updates.items():
            if slug not in final_modes and slug not in remove_slugs:
                final_modes[slug] = item.get("mode") or "continuous"
        if not final_modes:
            raise ApiError(422, "validation_failed", "A season needs at least one daily commitment")
        if sum(1 for m in final_modes.values() if m == "primary") > 2:
            raise ApiError(422, "validation_failed", "A season has at most two primary campaigns")
        for item in updates.values():
            if item.get("mode") is not None and item["mode"] not in ("primary", "continuous", "accountability"):
                raise ApiError(422, "validation_failed", f"Unknown campaign mode: {item['mode']}")
            if item.get("planned_minutes") is not None:
                minutes = item["planned_minutes"]
                if not isinstance(minutes, int) or minutes < 15 or minutes > 480:
                    raise ApiError(422, "validation_failed", "Planned minutes must be between 15 and 480")
        next_order = max((sc.sort_order for sc in rows.values()), default=-1)
        for slug in remove_slugs:
            db.delete(rows.pop(slug))
        for slug, item in updates.items():
            if slug in remove_slugs:
                continue
            if slug in rows:
                sc = rows[slug]
                if item.get("mode") is not None:
                    sc.mode = item["mode"]
                if item.get("planned_minutes") is not None:
                    sc.planned_minutes = item["planned_minutes"]
                if item.get("is_compulsory") is not None:
                    sc.is_compulsory = bool(item["is_compulsory"])
                if item.get("scheduled_days") is not None:
                    sc.scheduled_days = item["scheduled_days"]
            else:
                next_order += 1
                db.add(models.SeasonCampaign(
                    season_id=season.id,
                    campaign_id=by_slug[slug].id,
                    mode=item.get("mode") or "continuous",
                    position_kind="core",
                    planned_minutes=item.get("planned_minutes") or 30,
                    is_compulsory=bool(item.get("is_compulsory")),
                    scheduled_days=item["scheduled_days"] if item.get("scheduled_days") is not None else 127,
                    sort_order=next_order,
                ))
    db.flush()
    return season


def activate_season(db: Session, user: models.User, today: date) -> models.Season:
    """Explicit acceptance: activate the draft season (activation date =
    chosen start date, or acceptance day) and mark onboarding complete.
    Does NOT start a mission."""
    active = get_active_season(db, user.id)
    if active is not None:
        return active
    season = ensure_draft_season(db, user)
    season.status = "active"
    season.activation_date = season.original_start_date or today
    settings_row = get_settings_row(db, user.id)
    settings_row.onboarding_completed = True
    settings_row.onboarding_step = "completed"
    db.flush()
    return season


def ensure_active_season(db: Session, user: models.User, today: date) -> models.Season:
    # Back-compat helper (tests/seeding): activating via here also completes onboarding.
    return activate_season(db, user, today)


def season_payload(db: Session, season: models.Season | None) -> dict | None:
    if season is None:
        return None
    campaigns = {c.id: c for c in db.scalars(select(models.Campaign).where(
        models.Campaign.curriculum_version_id == season.curriculum_version_id)).all()}
    rows = db.scalars(select(models.SeasonCampaign).where(
        models.SeasonCampaign.season_id == season.id,
        models.SeasonCampaign.position_kind == "core",
    ).order_by(models.SeasonCampaign.sort_order)).all()
    return {
        "id": str(season.id),
        "name": season.name,
        "objectives": season.objectives,
        "status": season.status,
        "activation_date": season.activation_date.isoformat() if season.activation_date else None,
        "original_start_date": (season.original_start_date.isoformat()
                                if season.original_start_date else None),
        "original_end_date": (season.original_end_date.isoformat()
                              if season.original_end_date else None),
        "planned_eligible_days": season.planned_eligible_days,
        "campaigns": [
            {
                "slug": campaigns[sc.campaign_id].slug,
                "title": campaigns[sc.campaign_id].title,
                "mode": sc.mode,
                "planned_minutes": sc.planned_minutes,
                "is_compulsory": sc.is_compulsory,
                "scheduled_days": getattr(sc, "scheduled_days", 127),
            }
            for sc in rows if sc.campaign_id in campaigns
            and getattr(sc, "scheduled_days", 127) != 0
        ],
    }


# ---------------------------------------------------------------------------
# Multi-season planning: future seasons pre-created as editable `planned`
# rows (Seasons 02-07 presets). A planned season auto-activates on its start
# date once the previous season has completed; undated planned seasons
# activate immediately after the previous season completes.

PLANNED_SEASON_PRESETS: list[dict] = [
    dict(
        number=2, name="Season 02: Builder",
        objectives="Deepen DSA patterns and reach AI Engineering RAG/agents (L4-L6) while keeping daily speaking and aptitude practice compulsory.",
        campaigns=[("dsa", "primary", 120, False), ("ai-engineering", "continuous", 90, False),
                   ("communication-leadership", "continuous", 30, True),
                   ("core-cs-aptitude", "continuous", 30, True),
                   ("career-ship", "continuous", 60, False),
                   ("project-inventory", "continuous", 90, False)],
        masks={"dsa": 63, "ai-engineering": 21, "communication-leadership": 127,
               "core-cs-aptitude": 63, "career-ship": 8, "project-inventory": 6},
    ),
    dict(
        number=3, name="Season 03: Engineer",
        objectives="Raise engineering standard: Amazon-level design and LLD alongside DSA, with AI Engineering continuous.",
        campaigns=[("dsa", "primary", 120, False), ("amazon-level-engineering", "primary", 120, False),
                   ("ai-engineering", "continuous", 60, False),
                   ("communication-leadership", "continuous", 30, True),
                   ("career-ship", "continuous", 45, False)],
    ),
    dict(
        number=4, name="Season 04: Cloud",
        objectives="Ship on AWS: cloud fundamentals plus AI LLMOps/deployment, DSA kept continuous.",
        campaigns=[("aws-cloud", "primary", 120, False), ("ai-engineering", "primary", 120, False),
                   ("dsa", "continuous", 60, False),
                   ("communication-leadership", "continuous", 30, True),
                   ("career-ship", "continuous", 45, False)],
    ),
    dict(
        number=5, name="Season 05: Frontier",
        objectives="Frontier depth: advanced AI and a hardened project inventory, DSA continuous.",
        campaigns=[("ai-engineering", "primary", 120, False), ("project-inventory", "primary", 120, False),
                   ("dsa", "continuous", 60, False),
                   ("communication-leadership", "continuous", 30, True),
                   ("career-ship", "continuous", 45, False)],
    ),
    dict(
        number=6, name="Season 06: Proof",
        objectives="Proof of work: deepen the three inventory projects with AI-assisted development discipline.",
        campaigns=[("project-inventory", "primary", 120, False), ("ai-assisted-development", "primary", 120, False),
                   ("core-cs-aptitude", "continuous", 30, True),
                   ("communication-leadership", "continuous", 30, True),
                   ("career-ship", "continuous", 45, False)],
    ),
    dict(
        number=7, name="Season 07: Challenger",
        objectives="Interview core season: Core CS & aptitude primary, communication primary, DSA continuous.",
        campaigns=[("core-cs-aptitude", "primary", 120, False),
                   ("communication-leadership", "primary", 60, True),
                   ("dsa", "continuous", 60, False),
                   ("career-ship", "continuous", 45, False)],
    ),
]


def _season_number(name: str) -> int:
    match = re.match(r"^Season\s+(\d+)", name.strip())
    return int(match.group(1)) if match else 99


def planned_seasons(db: Session, user_id: uuid.UUID) -> list[models.Season]:
    rows = db.scalars(select(models.Season).where(
        models.Season.user_id == user_id,
        models.Season.status == "planned",
    )).all()
    return sorted(rows, key=lambda s: (_season_number(s.name), s.created_at, s.id))


def ensure_planned_seasons(db: Session, user: models.User) -> list[models.Season]:
    """Materialize preset future seasons (02-07) once, idempotently. Only
    numbers above the highest existing planned number are created, so a
    renamed planned season is never duplicated."""
    existing_planned = planned_seasons(db, user.id)
    max_number = max((_season_number(s.name) for s in existing_planned), default=1)
    version = ensure_curriculum(db)
    for preset in PLANNED_SEASON_PRESETS:
        if preset["number"] <= max_number:
            continue
        season = models.Season(
            user_id=user.id,
            curriculum_version_id=version.id,
            name=preset["name"],
            objectives=preset["objectives"],
            status="planned",
            activation_date=None,
        )
        db.add(season)
        db.flush()
        masks = preset.get("masks", {})
        plan = [
            (slug, mode, minutes, compulsory, order, masks.get(slug, 127))
            for order, (slug, mode, minutes, compulsory) in enumerate(preset["campaigns"])
        ]
        _seed_season_campaigns(db, season, plan=plan)
    return planned_seasons(db, user.id)


def planned_seasons_payload(db: Session, user: models.User) -> dict:
    ensure_draft_season(db, user)
    ensure_planned_seasons(db, user)
    rows = planned_seasons(db, user.id)
    # Campaigns of the season preceding the planned set (Season 01): the
    # planner uses these to label Follow-up / Returns / New per campaign.
    current = get_active_season(db, user.id)
    if current is None:
        current = db.scalars(select(models.Season).where(
            models.Season.user_id == user.id,
            models.Season.status == "draft",
        ).order_by(models.Season.created_at, models.Season.id)).first()
    carryover: list[dict] = []
    if current is not None:
        payload = season_payload(db, current)
        if payload:
            carryover = [{"slug": c["slug"], "title": c["title"]}
                         for c in payload["campaigns"]]
    return {"seasons": [season_payload(db, s) for s in rows],
            "carryover_from": carryover}


def save_planned_seasons(db: Session, user: models.User, entries: list[dict]) -> dict:
    """Atomically save edits to planned seasons (in display order). Per-season
    rules reuse apply_season_patch; cross-season dates must be sequential and
    non-overlapping, including against the current draft/active season."""
    by_id = {s.id: s for s in db.scalars(select(models.Season).where(
        models.Season.user_id == user.id)).all()}
    targets: list[models.Season] = []
    for entry in entries:
        raw_id = entry.get("id")
        try:
            season_id = uuid.UUID(str(raw_id))
        except (ValueError, TypeError):
            raise ApiError(422, "validation_failed", f"Unknown planned season: {raw_id}")
        season = by_id.get(season_id)
        if season is None:
            raise ApiError(422, "validation_failed", f"Unknown planned season: {raw_id}")
        if season.status != "planned":
            raise ApiError(409, "season_locked",
                           "Only future planned seasons can be edited here")
        patch = {k: v for k, v in entry.items() if k != "id"}
        apply_season_patch(db, season, patch)
        targets.append(season)
    # Sequential / non-overlapping check across the current season (if it has
    # dates) followed by the planned seasons in submitted order.
    timeline: list[models.Season] = []
    current = get_active_season(db, user.id)
    if current is None:
        current = db.scalars(select(models.Season).where(
            models.Season.user_id == user.id,
            models.Season.status == "draft",
        ).order_by(models.Season.created_at, models.Season.id)).first()
    if current is not None and current.id not in {s.id for s in targets}:
        timeline.append(current)
    timeline.extend(targets)
    for previous, nxt in zip(timeline, timeline[1:]):
        if (previous.original_end_date is not None and nxt.original_start_date is not None
                and nxt.original_start_date <= previous.original_end_date):
            raise ApiError(
                422, "validation_failed",
                "Season dates must be sequential and non-overlapping",
            )
    db.flush()
    return {"seasons": [season_payload(db, s) for s in planned_seasons(db, user.id)]}


def _activate_due_planned(db: Session, user: models.User, today: date,
                          after_completion: bool = False) -> models.Season | None:
    """Earliest planned season, activated when due. With after_completion the
    earliest planned season is returned even if its start date is future
    (it replaces the copied-draft fallback). Standalone activation only
    fires when a previous season has completed and no draft blocks it."""
    if get_active_season(db, user.id) is not None:
        return None
    rows = planned_seasons(db, user.id)
    if not rows:
        return None
    if not after_completion:
        if latest_completed_season(db, user.id) is None:
            return None
        draft = db.scalars(select(models.Season).where(
            models.Season.user_id == user.id,
            models.Season.status == "draft",
        )).first()
        if draft is not None:
            return None
    season = rows[0]
    if season.original_start_date is not None and season.original_start_date > today:
        return season if after_completion else None
    season.status = "active"
    season.activation_date = season.original_start_date or today
    settings_row = get_settings_row(db, user.id)
    settings_row.onboarding_completed = True
    settings_row.onboarding_step = "completed"
    db.flush()
    return season


def _next_planned_or_draft(db: Session, user: models.User,
                           completed: models.Season, today: date) -> models.Season:
    """After a completion: prefer the earliest planned season (activated if
    due, otherwise kept planned for its start date); fall back to the copied
    next-season draft only when no planned seasons exist."""
    nxt = _activate_due_planned(db, user, today, after_completion=True)
    if nxt is not None:
        return nxt
    return _ensure_next_draft(db, user, completed)


def onboarding_status(db: Session, user: models.User) -> dict:
    materialize_season_lifecycle(db, user)
    row = get_settings_row(db, user.id)
    active = get_active_season(db, user.id)
    # Onboarding counts complete once accepted (persisted flag), including
    # after that season ends; an active season also implies acceptance
    # (incl. legacy accounts created before onboarding state existed).
    completed = bool(row.onboarding_completed or active is not None)
    if active is not None:
        season = active
    elif latest_completed_season(db, user.id) is not None and planned_seasons(db, user.id):
        # Between seasons: the earliest planned season is the review target;
        # never invent a fresh draft in the gap.
        season = planned_seasons(db, user.id)[0]
    else:
        season = ensure_draft_season(db, user)
    return {
        "completed": completed,
        "step": "completed" if completed else row.onboarding_step,
        "season": season_payload(db, season),
    }


def set_onboarding_step(db: Session, user: models.User, step: str) -> dict:
    if step not in {"welcome", "roadmap", "season_review", "future_seasons"}:
        raise ApiError(422, "validation_failed", f"Unknown onboarding step: {step}")
    status = onboarding_status(db, user)
    if not status["completed"]:
        row = get_settings_row(db, user.id)
        row.onboarding_step = step
        db.flush()
        status = onboarding_status(db, user)
    return status


def accept_season_onboarding(db: Session, user: models.User, patch: dict | None = None) -> dict:
    """Accept Season 01: apply final edits, activate it, and prepare the
    first eligible day's mission (unstarted; None if start date is future)."""
    today = today_ist()
    active = get_active_season(db, user.id)
    if active is None:
        draft = ensure_draft_season(db, user)
        if patch:
            apply_season_patch(db, draft, patch)
    season = activate_season(db, user, today)
    today_payload_value = None
    if season.activation_date is None or today >= season.activation_date:
        mission, od, active_row, day = ensure_today(db, user)
        today_payload_value = today_payload(
            db, mission, od, active_row, is_protected(db, user.id, day))
    return {
        "completed": True,
        "step": "completed",
        "season": season_payload(db, season),
        "today": today_payload_value,
    }


# ---------------------------------------------------------------- season lifecycle (end + next season)

def _protected_dates_set(db: Session, user_id: uuid.UUID,
                         start: date | None = None, end: date | None = None) -> set[date]:
    stmt = select(models.ProtectionCoveredDate.covered_date).where(
        models.ProtectionCoveredDate.user_id == user_id)
    if start is not None:
        stmt = stmt.where(models.ProtectionCoveredDate.covered_date >= start)
    if end is not None:
        stmt = stmt.where(models.ProtectionCoveredDate.covered_date <= end)
    return {d for (d,) in db.execute(stmt).all()}


def _nonworking_dates_set(db: Session, user_id: uuid.UUID,
                          start: date | None = None, end: date | None = None) -> set[date]:
    stmt = select(models.OperationalDay.operational_date).where(
        models.OperationalDay.user_id == user_id,
        models.OperationalDay.day_kind == "non_working")
    if start is not None:
        stmt = stmt.where(models.OperationalDay.operational_date >= start)
    if end is not None:
        stmt = stmt.where(models.OperationalDay.operational_date <= end)
    return {d for (d,) in db.execute(stmt).all()}


def season_effective_end(db: Session, season: models.Season) -> date | None:
    """Last eligible date of a season, honoring protection shifts.
    planned_eligible_days counts eligible dates from activation (protected /
    non-working dates don't count). Otherwise the approved deadline shifts
    later by the protected dates inside the window. None = not finalized."""
    if season.activation_date is None:
        return None
    horizon = season.activation_date + _one_day() * 3700
    protected = _protected_dates_set(db, season.user_id, season.activation_date, horizon)
    non_working = _nonworking_dates_set(db, season.user_id, season.activation_date, horizon)
    if season.planned_eligible_days:
        counted = 0
        day = season.activation_date
        for _ in range(10000):
            if day not in protected and day not in non_working:
                counted += 1
                if counted >= season.planned_eligible_days:
                    return day
            day = day + _one_day()
        return None
    if season.original_end_date is not None:
        effective = season.original_end_date
        for _ in range(10):
            extra = sum(1 for d in protected if season.activation_date <= d <= effective)
            shifted = season.original_end_date + _one_day() * extra
            if shifted == effective:
                break
            effective = shifted
        return effective
    return None


def _next_season_name(name: str) -> str:
    match = re.match(r"^Season\s+(\d+)(.*)$", name.strip())
    if match:
        number = str(int(match.group(1)) + 1)
        if match.group(1).startswith("0"):
            number = number.zfill(len(match.group(1)))
        return f"Season {number}{match.group(2)}".strip()
    return f"{name} — Next"


def _ensure_next_draft(db: Session, user: models.User,
                         completed: models.Season) -> models.Season:
    existing = db.scalars(select(models.Season).where(
        models.Season.user_id == user.id,
        models.Season.status == "draft",
    ).order_by(models.Season.created_at, models.Season.id)).first()
    if existing is not None:
        return existing
    draft = models.Season(
        user_id=user.id,
        curriculum_version_id=completed.curriculum_version_id,
        name=_next_season_name(completed.name),
        objectives=completed.objectives,
        status="draft",
        activation_date=None,
    )
    db.add(draft)
    db.flush()
    rows = db.scalars(select(models.SeasonCampaign).where(
        models.SeasonCampaign.season_id == completed.id,
        models.SeasonCampaign.position_kind == "core",
    ).order_by(models.SeasonCampaign.sort_order)).all()
    for sc in rows:
        db.add(models.SeasonCampaign(
            season_id=draft.id, campaign_id=sc.campaign_id, mode=sc.mode,
            position_kind="core", planned_minutes=sc.planned_minutes,
            is_compulsory=sc.is_compulsory, sort_order=sc.sort_order,
            scheduled_days=sc.scheduled_days, weekday_minutes=sc.weekday_minutes,
        ))
    db.flush()
    return draft


def materialize_season_lifecycle(db: Session, user: models.User,
                                 today: date | None = None) -> models.Season | None:
    """Auto-complete the active season once today passes its effective end,
    and prepare the next-season draft. Returns the completed season if this
    call completed it. Seasons without finalized dates never auto-end."""
    today = today or today_ist()
    season = get_active_season(db, user.id)
    if season is None:
        _activate_due_planned(db, user, today)
        return None
    effective_end = season_effective_end(db, season)
    if effective_end is None or today <= effective_end:
        return None
    season.status = "completed"
    season.completion_date = effective_end
    db.flush()
    _next_planned_or_draft(db, user, season, today)
    return season


def latest_completed_season(db: Session, user_id: uuid.UUID) -> models.Season | None:
    return db.scalars(select(models.Season).where(
        models.Season.user_id == user_id,
        models.Season.status == "completed",
    ).order_by(models.Season.completion_date.desc(), models.Season.created_at.desc())).first()


def season_summary(db: Session, season: models.Season) -> dict:
    end = season.completion_date or season_effective_end(db, season) or today_ist()
    protected = _protected_dates_set(db, season.user_id, season.activation_date, end)
    non_working = _nonworking_dates_set(db, season.user_id, season.activation_date, end)
    eligible = 0
    if season.activation_date is not None:
        day = season.activation_date
        while day <= end:
            if day not in protected and day not in non_working:
                eligible += 1
            day = day + _one_day()
    missions_finished = db.scalar(select(func.count()).select_from(models.Mission).where(
        models.Mission.season_id == season.id,
        models.Mission.state == "finished")) or 0
    outcome_rows = db.execute(
        select(models.DailyReport.outcome, func.count())
        .join(models.Mission, models.Mission.current_report_id == models.DailyReport.id)
        .where(models.Mission.season_id == season.id,
               models.Mission.state == "finished")
        .group_by(models.DailyReport.outcome)
    ).all()
    outcomes = {"fully_fulfilled": 0, "partially_fulfilled": 0, "zero_validated": 0}
    for outcome, count in outcome_rows:
        if outcome in outcomes:
            outcomes[outcome] = int(count)
    validated = db.scalar(select(func.count()).select_from(models.MissionAssignment)
                          .join(models.Mission, models.MissionAssignment.mission_id == models.Mission.id)
                          .where(models.Mission.season_id == season.id,
                                 models.MissionAssignment.validation_state == "validated")) or 0
    return {
        "id": str(season.id),
        "name": season.name,
        "activation_date": season.activation_date.isoformat() if season.activation_date else None,
        "completion_date": season.completion_date.isoformat() if season.completion_date else None,
        "eligible_days": eligible,
        "missions_finished": int(missions_finished),
        "fully_fulfilled": outcomes["fully_fulfilled"],
        "partially_fulfilled": outcomes["partially_fulfilled"],
        "zero_validated": outcomes["zero_validated"],
        "validated_commitments": int(validated),
    }


def complete_season_manually(db: Session, user: models.User) -> dict:
    """Owner ends the active season early. Blocked while reconciliation is
    pending or today's mission is still open — finish/reconcile today first."""
    today = today_ist()
    materialize_season_lifecycle(db, user, today)
    season = get_active_season(db, user.id)
    if season is None:
        raise ApiError(409, "no_active_season", "No active season to complete")
    if unresolved_past_missions(db, user.id, today):
        raise ApiError(409, "reconciliation_required",
                       "Reconcile previous days before completing the season")
    mission, od, _active, _day = ensure_today(db, user)
    if mission.state != "finished":
        raise ApiError(409, "today_mission_open",
                       "Today's mission must be finished before completing the season")
    season.status = "completed"
    season.completion_date = od.operational_date
    db.flush()
    draft = _next_planned_or_draft(db, user, season, today)
    return {"completed_season": season_summary(db, season),
            "next_draft": season_payload(db, draft)}


# ---------------------------------------------------------------- visits / days

def _flush_new(db: Session) -> bool:
    """Flush pending inserts inside a savepoint; False if a concurrent
    transaction won the unique-constraint race (caller re-queries)."""
    from sqlalchemy.exc import IntegrityError

    try:
        with db.begin_nested():
            db.flush()
        return True
    except IntegrityError:
        db.expire_all()
        return False


def record_visit(db: Session, user_id: uuid.UUID, day: date) -> bool:
    """True if this call created the first foreground visit for the IST date.
    Race-safe: concurrent double-loads (e.g. React StrictMode in dev) use
    ON CONFLICT DO NOTHING instead of check-then-insert."""
    existing = db.scalar(select(models.AppVisit).where(
        models.AppVisit.user_id == user_id,
        models.AppVisit.operational_date == day,
    ))
    if existing is not None:
        return False
    dialect = db.bind.dialect.name if db.bind is not None else ""
    stmt = None
    if dialect == "postgresql":
        from sqlalchemy.dialects.postgresql import insert as pg_insert

        stmt = pg_insert(models.AppVisit).values(
            id=uuid.uuid4(), user_id=user_id, operational_date=day,
            first_seen_at=now_utc(),
        ).on_conflict_do_nothing(index_elements=["user_id", "operational_date"])
    elif dialect == "sqlite":
        from sqlalchemy.dialects.sqlite import insert as sqlite_insert

        stmt = sqlite_insert(models.AppVisit).values(
            id=uuid.uuid4(), user_id=user_id, operational_date=day,
            first_seen_at=now_utc(),
        ).on_conflict_do_nothing(index_elements=["user_id", "operational_date"])
    if stmt is not None:
        result = db.execute(stmt)
        db.flush()
        return result.rowcount == 1
    # Fallback for other dialects.
    db.add(models.AppVisit(user_id=user_id, operational_date=day, first_seen_at=now_utc()))
    return _flush_new(db)


def get_or_create_day(
    db: Session, user_id: uuid.UUID, season: models.Season, day: date
) -> models.OperationalDay:
    od = db.scalar(select(models.OperationalDay).where(
        models.OperationalDay.user_id == user_id,
        models.OperationalDay.operational_date == day,
        models.OperationalDay.season_id == season.id,
    ))
    if od is not None:
        return od
    od = models.OperationalDay(
        user_id=user_id, operational_date=day, season_id=season.id,
        day_kind="eligible", classification_status="eligible",
    )
    db.add(od)
    if _flush_new(db):
        return od
    db.expire_all()
    return db.scalar(select(models.OperationalDay).where(
        models.OperationalDay.user_id == user_id,
        models.OperationalDay.operational_date == day,
        models.OperationalDay.season_id == season.id,
    ))


def is_protected(db: Session, user_id: uuid.UUID, day: date) -> bool:
    row = db.scalar(select(models.ProtectionCoveredDate).where(
        models.ProtectionCoveredDate.user_id == user_id,
        models.ProtectionCoveredDate.covered_date == day,
    ))
    return row is not None


def _is_scheduled(scheduled_days: int | None, day: date) -> bool:
    """Weekday-mask check (bit 0 = Monday ... bit 6 = Sunday); None = daily."""
    mask = 127 if scheduled_days is None else scheduled_days
    return bool((mask >> day.weekday()) & 1)


def _planned_minutes_for(sc: models.SeasonCampaign, day: date) -> int | None:
    """Weekday override ({"5": 150} = Saturday) else the campaign default."""
    overrides = getattr(sc, "weekday_minutes", None) or {}
    value = overrides.get(str(day.weekday()))
    if isinstance(value, int) and value > 0:
        return value
    return sc.planned_minutes


def get_or_create_mission(
    db: Session, user_id: uuid.UUID, season: models.Season, od: models.OperationalDay
) -> models.Mission:
    mission = db.scalar(select(models.Mission).where(
        models.Mission.operational_day_id == od.id))
    if mission is not None:
        return mission
    mission = models.Mission(
        operational_day_id=od.id, user_id=user_id, season_id=season.id,
        state="unstarted",
    )
    db.add(mission)
    if not _flush_new(db):
        # Concurrent request created today's mission first.
        db.expire_all()
        return db.scalar(select(models.Mission).where(
            models.Mission.operational_day_id == od.id))
    scs = db.scalars(select(models.SeasonCampaign).where(
        models.SeasonCampaign.season_id == season.id,
        models.SeasonCampaign.position_kind == "core",
    ).order_by(models.SeasonCampaign.sort_order)).all()
    campaigns = {c.id: c for c in db.scalars(
        select(models.Campaign).where(
            models.Campaign.curriculum_version_id == season.curriculum_version_id)).all()}
    for sc in scs:
        if not _is_scheduled(getattr(sc, "scheduled_days", 127), od.operational_date):
            continue
        camp = campaigns[sc.campaign_id]
        db.add(models.MissionAssignment(
            mission_id=mission.id,
            season_campaign_id=sc.id,
            campaign_slug=camp.slug,
            campaign_title=camp.title,
            assignment_kind="core",
            planned_minutes=_planned_minutes_for(sc, od.operational_date),
            is_compulsory=sc.is_compulsory,
            sort_order=sc.sort_order,
        ))
    _flush_new(db)
    return mission


def _assignments(db: Session, mission_id: uuid.UUID) -> list[models.MissionAssignment]:
    return list(db.scalars(select(models.MissionAssignment).where(
        models.MissionAssignment.mission_id == mission_id,
    ).order_by(models.MissionAssignment.sort_order)).all())


def _attempt_stats_map(
    db: Session, assignments: list[models.MissionAssignment]
) -> dict[uuid.UUID, tuple[int, int, int, int]]:
    """One grouped query for all assignments: id -> (total, failed, passed_rows, validated_pass_count)."""
    if not assignments:
        return {}
    ids = [a.id for a in assignments]
    rows = db.scalars(select(models.ValidationAttempt).where(
        models.ValidationAttempt.assignment_id.in_(ids))).all()
    grouped: dict[uuid.UUID, list[models.ValidationAttempt]] = {}
    for row in rows:
        grouped.setdefault(row.assignment_id, []).append(row)
    result: dict[uuid.UUID, tuple[int, int, int, int]] = {}
    for a in assignments:
        attempts = grouped.get(a.id, [])
        pass_count = 0
        if a.current_validated_attempt_id is not None:
            match = next((r for r in attempts if r.id == a.current_validated_attempt_id), None)
            if match is not None:
                pass_count = match.pass_count
        result[a.id] = (
            len(attempts),
            sum(1 for r in attempts if not r.passed),
            sum(1 for r in attempts if r.passed),
            pass_count,
        )
    return result


def _attempt_counts(db: Session, assignment_id: uuid.UUID) -> tuple[int, int, int]:
    rows = db.scalars(select(models.ValidationAttempt).where(
        models.ValidationAttempt.assignment_id == assignment_id)).all()
    failed = sum(1 for r in rows if not r.passed)
    passed_rows = sum(1 for r in rows if r.passed)
    return len(rows), failed, passed_rows


def assignment_payload(db: Session, a: models.MissionAssignment,
                       stats: tuple[int, int, int, int] | None = None) -> dict:
    if stats is None:
        stats = _attempt_stats_map(db, [a]).get(a.id, (0, 0, 0, 0))
    total, failed, _, pass_count = stats
    return {
        "id": str(a.id),
        "campaign_slug": a.campaign_slug,
        "campaign_title": a.campaign_title,
        "assignment_kind": a.assignment_kind,
        "planned_minutes": a.planned_minutes,
        "is_compulsory": a.is_compulsory,
        "status": "validated" if a.validation_state == "validated" else "not_validated",
        "pass_count": pass_count,
        "attempts": total,
        "failed_attempts": failed,
        "backlog_item_id": str(a.backlog_item_id) if a.backlog_item_id else None,
        "focus_started_at": a.focus_started_at.isoformat() if a.focus_started_at else None,
        "focus_paused_at": a.focus_paused_at.isoformat() if a.focus_paused_at else None,
        "focus_accumulated_seconds": a.focus_accumulated_seconds,
        "effort_minutes": a.effort_minutes,
        "effort_source": a.effort_source,
    }


def today_payload(db: Session, mission: models.Mission, od: models.OperationalDay,
                  season: models.Season | None, protected: bool) -> dict:
    mission_assignments = _assignments(db, mission.id)
    stats_map = _attempt_stats_map(db, mission_assignments)
    assigns = [assignment_payload(db, a, stats_map.get(a.id)) for a in mission_assignments]
    validated = sum(1 for a in assigns if a["status"] == "validated")
    payload = {
        "mission_id": str(mission.id),
        "operational_date": od.operational_date.isoformat(),
        "state": mission.state,
        "covered_by_protection": bool(protected or mission.covered_by_protection),
        "season": ({"id": str(season.id), "name": season.name} if season else None),
        "season_day": (
            len(_eligible_dates(db, mission.user_id, season.activation_date,
                                od.operational_date))
            if season else None
        ),
        "assignments": assigns,
        "validated_count": validated,
        "assignment_count": len(assigns),
        "planned_total_minutes": sum(a["planned_minutes"] or 0 for a in assigns),
        "started_at": mission.started_at.isoformat() if mission.started_at else None,
        "finished_at": mission.finished_at.isoformat() if mission.finished_at else None,
        "elapsed_minutes": (
            elapsed_minutes(mission.started_at, mission.finished_at)
            if mission.started_at and mission.finished_at else None
        ),
        "extra_work_status": mission.extra_work_status,
        "report_id": str(mission.current_report_id) if mission.current_report_id else None,
    }
    return payload


def _assignment_safe(db: Session, a: models.MissionAssignment) -> dict:
    return assignment_payload(db, a)


def ensure_today(db: Session, user: models.User, now: datetime | None = None):
    now = now or now_utc()
    day = today_ist(now)
    materialize_season_lifecycle(db, user, day)
    season = get_active_season(db, user.id)
    if season is None:
        raise ApiError(409, "onboarding_required",
                       "Complete onboarding and accept a season first")
    if season.activation_date is not None and day < season.activation_date:
        raise ApiError(409, "season_not_started",
                       f"Season starts on {season.activation_date.isoformat()}")
    od = get_or_create_day(db, user.id, season, day)
    mission = get_or_create_mission(db, user.id, season, od)
    return mission, od, season, day


# ---------------------------------------------------------------- mutations

def _validated_at_map(db: Session, assigns) -> dict:
    ids = [a.current_validated_attempt_id for a in assigns if a.current_validated_attempt_id]
    if not ids:
        return {}
    rows = db.scalars(select(models.ValidationAttempt).where(
        models.ValidationAttempt.id.in_(ids))).all()
    return {r.assignment_id: r.submitted_at for r in rows}


def _record_effort(db: Session, mission: models.Mission,
                   a: models.MissionAssignment, completed_at: datetime,
                   effort_override_minutes: int | None = None) -> None:
    """Record per-task effort at validation (owner decision 2026-12-24).
    Priority: explicit actual-effort override (manual) > focus timer
    (accumulated paused segments + current running segment) > sequential
    attribution (previous validated task or mission start -> validation).
    Visibility only: effort never changes mission outcome. A focus-sourced
    recording freezes the timer (segment folded into accumulated, start
    cleared) so a later amendment cannot re-count time since validation."""
    focus_total_sec: int | None = None
    if a.focus_started_at is not None:
        focus_total_sec = a.focus_accumulated_seconds or 0
        if a.focus_paused_at is None:
            focus_total_sec += max(0, int((_aware_utc(completed_at) - _aware_utc(a.focus_started_at)).total_seconds()))
    if effort_override_minutes is not None:
        a.effort_minutes = effort_override_minutes
        a.effort_source = "manual"
    elif focus_total_sec is not None:
        a.effort_minutes = focus_total_sec // 60
        a.effort_source = "focus"
    else:
        prev = db.scalar(
            select(func.max(models.ValidationAttempt.submitted_at))
            .join(models.MissionAssignment,
                  models.MissionAssignment.id == models.ValidationAttempt.assignment_id)
            .where(models.MissionAssignment.mission_id == mission.id,
                   models.MissionAssignment.id != a.id,
                   models.ValidationAttempt.passed.is_(True),
                   models.ValidationAttempt.submitted_at <= completed_at))
        candidates = [t for t in (mission.started_at, prev) if t is not None]
        start = max(candidates, key=_aware_utc) if candidates else completed_at
        a.effort_minutes = elapsed_minutes(start, completed_at)
        a.effort_source = "sequential"
    if focus_total_sec is not None:
        a.focus_accumulated_seconds = focus_total_sec
        a.focus_started_at = None
        a.focus_paused_at = None


def _effort_status(a: models.MissionAssignment, done: bool) -> str:
    if not done:
        return "not_validated"
    if a.effort_minutes is None:
        return "untracked"
    return "met" if a.effort_minutes >= (a.planned_minutes or 0) else "under"


def start_mission(db: Session, user: models.User) -> dict:
    mission, od, season, day = ensure_today(db, user)
    mission = db.scalar(lock(select(models.Mission).where(
        models.Mission.id == mission.id), db))
    if mission is None:
        raise ApiError(404, "mission_not_found", "Mission not found")
    materialize_protection_expiry(db, user.id)
    if is_protected(db, user.id, day) and mission.state == "unstarted":
        raise ApiError(409, "protected_date", "Today is protected; mission cannot start")
    if mission.state == "finished":
        raise ApiError(409, "already_finished", "Mission already finished")
    if mission.state == "in_progress":
        return today_payload(db, mission, od, season, is_protected(db, user.id, day))
    pending = unresolved_past_missions(db, user.id, day)
    if pending:
        ids = ", ".join(str(m.id) for m in pending)
        raise ApiError(409, "reconciliation_required",
                       f"Previous mission(s) require reconciliation first: {ids}")
    attach_recovery_assignment(db, user, mission, od, season, day)
    mission.state = "in_progress"
    mission.started_at = now_utc()
    mission.revision += 1
    db.flush()
    return today_payload(db, mission, od, season, is_protected(db, user.id, day))


def submit_attempt(db: Session, user: models.User, assignment_id: uuid.UUID,
                   answers: list[bool],
                   effort_override_minutes: int | None = None) -> dict:
    mission, od, season, day = ensure_today(db, user)
    mission = db.scalar(lock(select(models.Mission).where(
        models.Mission.id == mission.id), db))
    if mission is None:
        raise ApiError(404, "mission_not_found", "Mission not found")
    if od.operational_date != today_ist():
        raise ApiError(409, "stale_day", "Mission date is no longer today (IST)")
    if mission.state == "finished":
        raise ApiError(409, "already_finished", "Mission already finished")
    if mission.state != "in_progress":
        raise ApiError(409, "not_started", "Mission must be started before validation")
    a = db.scalar(lock(select(models.MissionAssignment).where(
        models.MissionAssignment.id == assignment_id,
        models.MissionAssignment.mission_id == mission.id), db))
    if a is None:
        raise ApiError(404, "assignment_not_found", "Assignment not found for today's mission")
    if a.validation_state == "validated":
        raise ApiError(409, "already_validated", "Assignment already validated")
    pass_count = sum(1 for x in answers if x)
    passed = pass_count >= 2
    max_num = db.scalar(select(func.max(models.ValidationAttempt.attempt_number)).where(
        models.ValidationAttempt.assignment_id == a.id)) or 0
    attempt = models.ValidationAttempt(
        assignment_id=a.id,
        attempt_number=int(max_num) + 1,
        answers=list(answers),
        pass_count=pass_count,
        passed=passed,
        source="normal",
        submitted_at=now_utc(),
    )
    db.add(attempt)
    db.flush()
    if passed:
        a.current_validated_attempt_id = attempt.id
        a.validation_state = "validated"
        _record_effort(db, mission, a, attempt.submitted_at,
                       effort_override_minutes=effort_override_minutes)
        db.flush()
    total, failed, _, _ = _attempt_stats_map(db, [a]).get(a.id, (0, 0, 0, 0))
    return {
        "assignment_id": str(a.id),
        "attempt_number": attempt.attempt_number,
        "pass_count": pass_count,
        "passed": passed,
        "status": "validated" if passed else "not_validated",
        "attempts": total,
        "failed_attempts": failed,
        "effort_minutes": a.effort_minutes if passed else None,
        "effort_source": a.effort_source if passed else None,
    }


def start_focus(db: Session, user: models.User, assignment_id: uuid.UUID) -> dict:
    """Record when focused work on one task began. First tap wins; later
    taps are idempotent no-ops reporting the original timestamp."""
    mission, od, season, day = ensure_today(db, user)
    mission = db.scalar(lock(select(models.Mission).where(
        models.Mission.id == mission.id), db))
    if mission is None:
        raise ApiError(404, "mission_not_found", "Mission not found")
    if od.operational_date != today_ist():
        raise ApiError(409, "stale_day", "Mission date is no longer today (IST)")
    if mission.state == "finished":
        raise ApiError(409, "already_finished", "Mission already finished")
    if mission.state != "in_progress":
        raise ApiError(409, "not_started", "Mission must be started before focus tracking")
    a = db.scalar(lock(select(models.MissionAssignment).where(
        models.MissionAssignment.id == assignment_id,
        models.MissionAssignment.mission_id == mission.id), db))
    if a is None:
        raise ApiError(404, "assignment_not_found", "Assignment not found for today's mission")
    if a.validation_state == "validated":
        raise ApiError(409, "already_validated", "Assignment already validated")
    already_started = a.focus_started_at is not None
    if not already_started:
        a.focus_started_at = now_utc()
        a.focus_paused_at = None
        a.focus_accumulated_seconds = 0
        db.flush()
    return {"assignment_id": str(a.id),
            "focus_started_at": a.focus_started_at.isoformat(),
            "focus_paused_at": a.focus_paused_at.isoformat() if a.focus_paused_at else None,
            "focus_accumulated_seconds": a.focus_accumulated_seconds,
            "already_started": already_started}


def pause_assignment_focus(db: Session, user: models.User, assignment_id: uuid.UUID) -> dict:
    mission, od, _, _ = ensure_today(db, user)
    if od.operational_date != today_ist():
        raise ApiError(409, "stale_day", "Mission date is no longer today (IST)")
    if mission.state != "in_progress":
        raise ApiError(409, "not_started", "Mission must be in progress")
    a = db.scalar(lock(select(models.MissionAssignment).where(
        models.MissionAssignment.id == assignment_id,
        models.MissionAssignment.mission_id == mission.id), db))
    if a is None:
        raise ApiError(404, "assignment_not_found", "Assignment not found for today's mission")
    if a.validation_state == "validated":
        raise ApiError(409, "already_validated", "Assignment already validated")
    if a.focus_started_at is None:
        raise ApiError(409, "focus_not_started", "Focus timer has not been started")
    if a.focus_paused_at is None:
        now = now_utc()
        elapsed = max(0, int((_aware_utc(now) - _aware_utc(a.focus_started_at)).total_seconds()))
        a.focus_accumulated_seconds = (a.focus_accumulated_seconds or 0) + elapsed
        a.focus_paused_at = now
        db.flush()
    return {"assignment_id": str(a.id),
            "focus_started_at": a.focus_started_at.isoformat(),
            "focus_paused_at": a.focus_paused_at.isoformat(),
            "focus_accumulated_seconds": a.focus_accumulated_seconds}


def resume_assignment_focus(db: Session, user: models.User, assignment_id: uuid.UUID) -> dict:
    mission, od, _, _ = ensure_today(db, user)
    if od.operational_date != today_ist():
        raise ApiError(409, "stale_day", "Mission date is no longer today (IST)")
    if mission.state != "in_progress":
        raise ApiError(409, "not_started", "Mission must be in progress")
    a = db.scalar(lock(select(models.MissionAssignment).where(
        models.MissionAssignment.id == assignment_id,
        models.MissionAssignment.mission_id == mission.id), db))
    if a is None:
        raise ApiError(404, "assignment_not_found", "Assignment not found for today's mission")
    if a.validation_state == "validated":
        raise ApiError(409, "already_validated", "Assignment already validated")
    if a.focus_started_at is None:
        raise ApiError(409, "focus_not_started", "Focus timer has not been started")
    if a.focus_paused_at is not None:
        a.focus_started_at = now_utc()
        a.focus_paused_at = None
        db.flush()
    return {"assignment_id": str(a.id),
            "focus_started_at": a.focus_started_at.isoformat(),
            "focus_paused_at": None,
            "focus_accumulated_seconds": a.focus_accumulated_seconds}


# Streak-safe tracked-only campaigns (owner decision 2026-12-24): their
# assignments are created, displayed, and validated like others, but they
# never gate mission outcome, backlog, reconciliation, recovery, or
# escalation. Career & Ship is the daily internship-hunt block.
TRACKED_ONLY_SLUGS = {"career-ship"}


def _is_tracked_only(assignment: models.MissionAssignment) -> bool:
    return assignment.campaign_slug in TRACKED_ONLY_SLUGS


def _mission_outcome(assigns: list[models.MissionAssignment]) -> str:
    gating = [a for a in assigns if not _is_tracked_only(a)]
    pool = gating or list(assigns)
    validated = sum(1 for a in pool if a.validation_state == "validated")
    if pool and validated == len(pool):
        return "fully_fulfilled"
    if validated == 0:
        return "zero_validated"
    return "partially_fulfilled"


def notify_event(db: Session, user_id: uuid.UUID, day: date, kind: str,
                 title: str, body: str) -> models.Notification | None:
    """Immediate (already-delivered) in-app event notice, deduped per day+kind.
    Used for real events: fully-fulfilled finish, protection activation."""
    existing = db.scalar(select(models.Notification).where(
        models.Notification.user_id == user_id,
        models.Notification.operational_date == day,
        models.Notification.kind == kind))
    if existing is not None:
        return None
    now = now_utc()
    note = models.Notification(
        user_id=user_id, operational_date=day, kind=kind, state="delivered",
        title=title, body=body, payload={}, scheduled_for=now, delivered_at=now)
    db.add(note)
    db.flush()
    # Event notices are born delivered; also push them to phones (lazy import
    # avoids the services<->worker cycle; no-ops when VAPID is unconfigured).
    try:
        from .worker import _send_web_push

        _send_web_push(db, user_id, {"title": title, "body": body, "kind": kind})
    except Exception as exc:  # push must never break the host mutation
        print(f"[notify_event] web push failed for user {user_id}: {exc!r}")
    return note


def finish_mission(db: Session, user: models.User, extra_work_status: str,
                   incomplete_confirmed: bool) -> dict:
    mission, od, season, day = ensure_today(db, user)
    mission = db.scalar(lock(select(models.Mission).where(
        models.Mission.id == mission.id), db))
    if mission is None:
        raise ApiError(404, "mission_not_found", "Mission not found")
    if mission.state == "finished" and mission.current_report_id is not None:
        report = db.get(models.DailyReport, mission.current_report_id)
        if report is not None:
            return {"report_id": str(report.id), "outcome": report.outcome,
                    "already_finished": True, "report": report.payload}
    if mission.state != "in_progress":
        raise ApiError(409, "not_started", "Mission must be started before finishing")
    assigns = _assignments(db, mission.id)
    validated = sum(1 for a in assigns if a.validation_state == "validated")
    gating_unvalidated = any(
        a.validation_state != "validated" and not _is_tracked_only(a) for a in assigns)
    if gating_unvalidated and not incomplete_confirmed:
        raise ApiError(422, "incomplete_not_confirmed",
                       "Finishing with incomplete assignments requires explicit confirmation")
    now = now_utc()
    mission.state = "finished"
    mission.finished_at = now
    mission.extra_work_status = extra_work_status
    mission.close_source = "user"
    mission.revision += 1
    db.flush()
    outcome = _mission_outcome(assigns)
    failed_total = 0
    snapshots = []
    finish_stats = _attempt_stats_map(db, assigns)
    finish_validated_at = _validated_at_map(db, assigns)
    for a in assigns:
        total, failed, _, _ = finish_stats.get(a.id, (0, 0, 0, 0))
        failed_total += failed
        done = a.validation_state == "validated"
        v_at = finish_validated_at.get(a.id)
        snapshots.append({
            "campaign_slug": a.campaign_slug,
            "campaign_title": a.campaign_title,
            "assignment_kind": a.assignment_kind,
            "planned_minutes": a.planned_minutes,
            "status": "validated" if done else "not_validated",
            "attempts": total,
            "failed_attempts": failed,
            "focus_started_at": a.focus_started_at.isoformat() if a.focus_started_at else None,
            "validated_at": v_at.isoformat() if v_at else None,
            "effort_minutes": a.effort_minutes,
            "effort_source": a.effort_source,
            "effort_status": _effort_status(a, done),
        })
        if not done and a.assignment_kind == "core" and not _is_tracked_only(a):
            db.add(models.BacklogItem(
                source_mission_id=mission.id,
                source_assignment_id=a.id,
                campaign_slug=a.campaign_slug,
                campaign_title=a.campaign_title,
                planned_minutes=a.planned_minutes,
                state="outstanding",
                source_disposition=None,
                created_operational_day_id=od.id,
            ))
            db.add(models.FailureEvent(
                mission_id=mission.id,
                assignment_id=a.id,
                cause_classification=None,
                status="provisional",
                occurred_date=od.operational_date,
            ))
        if done and a.assignment_kind == "recovery" and a.backlog_item_id is not None:
            item = db.get(models.BacklogItem, a.backlog_item_id)
            if item is not None and item.state == "outstanding":
                item.state = "cleared"
                item.cleared_by_assignment_id = a.id
                db.flush()
    minutes = elapsed_minutes(mission.started_at, now) if mission.started_at else 0
    report_payload = {
        "operational_date": od.operational_date.isoformat(),
        "season_name": season.name if season else None,
        "assignments": snapshots,
        "validated_count": validated,
        "assignment_count": len(assigns),
        "planned_total_minutes": sum(a.planned_minutes or 0 for a in assigns),
        "elapsed_minutes_actual": minutes,
        "extra_work_status": extra_work_status,
        "outcome": outcome,
        "failed_attempt_count": failed_total,
        "under_effort_count": sum(1 for sn in snapshots if sn["effort_status"] == "under"),
    }
    report = models.DailyReport(
        mission_id=mission.id,
        version_no=1,
        close_trigger="user",
        outcome=outcome,
        extra_work_status=extra_work_status,
        elapsed_minutes=minutes,
        failed_attempt_count=failed_total,
        payload=report_payload,
        generated_at=now,
    )
    db.add(report)
    db.flush()
    mission.current_report_id = report.id
    db.flush()
    if outcome == "fully_fulfilled":
        evaluate_restoration(db, user.id, od.operational_date)
        notify_event(db, user.id, od.operational_date, "day_fully_fulfilled",
                     "🎉 Day fully fulfilled",
                     f"All {len(assigns)} commitments validated — show-up count +1 today.")
    return {"report_id": str(report.id), "outcome": outcome,
            "already_finished": False, "report": report_payload}


def amend_attempt(db: Session, user: models.User, assignment_id: uuid.UUID,
                  answers: list[bool], reason: str) -> dict:
    """Audited correction of a validated assignment today (before closure):
    full 3-answer resubmission with mandatory reason; original attempt stays."""
    mission, od, season, day = ensure_today(db, user)
    mission = db.scalar(lock(select(models.Mission).where(
        models.Mission.id == mission.id), db))
    if mission is None:
        raise ApiError(404, "mission_not_found", "Mission not found")
    if od.operational_date != today_ist():
        raise ApiError(409, "stale_day", "Amendments are only possible on the mission day")
    if mission.state == "finished":
        raise ApiError(409, "already_finished", "Mission already finished; amendments closed")
    if mission.state != "in_progress":
        raise ApiError(409, "not_started", "Mission must be started first")
    a = db.scalar(lock(select(models.MissionAssignment).where(
        models.MissionAssignment.id == assignment_id,
        models.MissionAssignment.mission_id == mission.id), db))
    if a is None:
        raise ApiError(404, "assignment_not_found", "Assignment not found for today's mission")
    if a.validation_state != "validated":
        raise ApiError(409, "not_validated", "Amendments apply only to validated assignments")
    pass_count = sum(1 for x in answers if x)
    passed = pass_count >= 2
    max_num = db.scalar(select(func.max(models.ValidationAttempt.attempt_number)).where(
        models.ValidationAttempt.assignment_id == a.id)) or 0
    attempt = models.ValidationAttempt(
        assignment_id=a.id, attempt_number=int(max_num) + 1, answers=list(answers),
        pass_count=pass_count, passed=passed, source="amendment",
        submitted_at=now_utc(), amendment_reason=reason)
    db.add(attempt)
    db.flush()
    if passed:
        a.current_validated_attempt_id = attempt.id
        a.validation_state = "validated"
        # Keep the effort recorded at first validation; only fill it in for
        # legacy rows validated before effort tracking existed.
        if a.effort_minutes is None:
            _record_effort(db, mission, a, attempt.submitted_at)
    else:
        a.current_validated_attempt_id = None
        a.validation_state = "pending"
        a.effort_minutes = None
        a.effort_source = None
        a.focus_started_at = None
        a.focus_paused_at = None
        a.focus_accumulated_seconds = 0
    db.flush()
    return {"assignment_id": str(a.id), "attempt_number": attempt.attempt_number,
            "pass_count": pass_count, "passed": passed,
            "status": "validated" if passed else "not_validated", "amendment": True,
            "effort_minutes": a.effort_minutes if passed else None,
            "effort_source": a.effort_source if passed else None}


# ---------------------------------------------------------------- metrics / history / backlog

def _streak_walk(eligible: list[date], predicate, today: date,
                 finished_dates: set[date]) -> dict:
    current = 0
    last_date = None
    for day in reversed(eligible):
        if day == today and day not in finished_dates:
            continue  # today still pending: doesn't break the streak yet
        if predicate(day):
            current += 1
            if last_date is None:
                last_date = day
        else:
            break
    return {"current": current, "last_date": last_date.isoformat() if last_date else None}


def _showup_year(db: Session, user_id: uuid.UUID, today: date) -> dict:
    """Count-up year tracker (owner decision 2027-01-01): distinct days in the
    current calendar year with at least one validated assignment. Never resets;
    a missed/holiday day simply does not increment."""
    leap = today.year % 4 == 0 and (today.year % 100 != 0 or today.year % 400 == 0)
    goal = 366 if leap else 365
    rows = db.execute(
        select(models.OperationalDay.operational_date)
        .join(models.Mission, models.Mission.operational_day_id == models.OperationalDay.id)
        .join(models.MissionAssignment, models.MissionAssignment.mission_id == models.Mission.id)
        .where(models.Mission.user_id == user_id,
               models.OperationalDay.operational_date >= date(today.year, 1, 1),
               models.OperationalDay.operational_date <= today,
               models.MissionAssignment.validation_state == "validated")
    ).all()
    days = {d for (d,) in rows}
    return {"year": today.year, "count": len(days), "goal": goal,
            "last_date": max(days).isoformat() if days else None}


def metrics_overview(db: Session, user: models.User) -> dict:
    today = today_ist()
    materialize_season_lifecycle(db, user, today)
    showup = _showup_year(db, user.id, today)
    season = get_active_season(db, user.id) or latest_completed_season(db, user.id)
    if season is None or season.activation_date is None:
        return {"season": None, "season_day": 0, "commitment_streak": {"current": 0, "last_date": None},
                "communication_streak": {"current": 0, "last_date": None},
                "pending_reconciliations": 0, "active_episodes": [],
                "showup_year": showup}
    end = season.completion_date or season_effective_end(db, season) or today
    window_end = min(today, end) if season.status == "completed" else today
    eligible = _eligible_dates(db, user.id, season.activation_date, window_end) \
        if window_end >= season.activation_date else []
    rows = db.execute(
        select(models.Mission, models.OperationalDay, models.DailyReport)
        .join(models.OperationalDay, models.Mission.operational_day_id == models.OperationalDay.id)
        .outerjoin(models.DailyReport, models.DailyReport.id == models.Mission.current_report_id)
        .where(models.Mission.season_id == season.id)
    ).all()
    by_date: dict[date, models.Mission] = {}
    finished_dates: set[date] = set()
    fully_dates: set[date] = set()
    for mission, od, report in rows:
        if od is None:
            continue
        by_date[od.operational_date] = mission
        if mission.state == "finished":
            finished_dates.add(od.operational_date)
            if report is not None and report.outcome == "fully_fulfilled":
                fully_dates.add(od.operational_date)
    comm_rows = db.execute(
        select(models.OperationalDay.operational_date)
        .join(models.Mission, models.Mission.operational_day_id == models.OperationalDay.id)
        .join(models.MissionAssignment, models.MissionAssignment.mission_id == models.Mission.id)
        .where(models.Mission.season_id == season.id,
               models.MissionAssignment.campaign_slug.in_(
                   ["communication-leadership", "communication"]),
               models.MissionAssignment.validation_state == "validated")
    ).all()
    comm_dates = {d for (d,) in comm_rows}
    status = accountability_status(db, user.id)
    return {
        "season": season_payload(db, season),
        "season_day": len(eligible),
        "commitment_streak": _streak_walk(eligible, lambda d: d in fully_dates, today, finished_dates),
        "communication_streak": _streak_walk(eligible, lambda d: d in comm_dates, today, finished_dates),
        "pending_reconciliations": status["pending_reconciliations"],
        "active_episodes": status["active_episodes"],
        "confirmed_avoidable_dates": status["confirmed_avoidable_dates"],
        "showup_year": showup,
    }


def mission_history(db: Session, user_id: uuid.UUID, limit: int = 50,
                    before: date | None = None) -> list[dict]:
    stmt = (
        select(models.Mission, models.OperationalDay, models.DailyReport)
        .join(models.OperationalDay, models.Mission.operational_day_id == models.OperationalDay.id)
        .outerjoin(models.DailyReport, models.DailyReport.id == models.Mission.current_report_id)
        .where(models.Mission.user_id == user_id)
        .order_by(models.OperationalDay.operational_date.desc())
        .limit(limit)
    )
    if before is not None:
        stmt = stmt.where(models.OperationalDay.operational_date < before)
    rows = db.execute(stmt).all()
    mission_ids = [mission.id for mission, _od, _report in rows]
    agg_map: dict[uuid.UUID, tuple[int, int, int]] = {}
    if mission_ids:
        agg_rows = db.execute(
            select(
                models.MissionAssignment.mission_id,
                func.count(),
                func.coalesce(func.sum(case(
                    (models.MissionAssignment.validation_state == "validated", 1),
                    else_=0)), 0),
                func.coalesce(func.sum(models.MissionAssignment.planned_minutes), 0),
            )
            .where(models.MissionAssignment.mission_id.in_(mission_ids))
            .group_by(models.MissionAssignment.mission_id)
        ).all()
        agg_map = {mid: (int(total), int(validated), int(planned))
                   for mid, total, validated, planned in agg_rows}
    result = []
    for mission, od, report in rows:
        assignment_count, validated, planned_total = agg_map.get(mission.id, (0, 0, 0))
        result.append({
            "mission_id": str(mission.id),
            "operational_date": od.operational_date.isoformat(),
            "state": mission.state,
            "outcome": report.outcome if report is not None else None,
            "validated_count": validated,
            "assignment_count": assignment_count,
            "planned_total_minutes": planned_total,
            "elapsed_minutes": (elapsed_minutes(mission.started_at, mission.finished_at)
                                if mission.started_at and mission.finished_at else None),
            "started_at": mission.started_at.isoformat() if mission.started_at else None,
            "finished_at": mission.finished_at.isoformat() if mission.finished_at else None,
            "report_id": str(mission.current_report_id) if mission.current_report_id else None,
            "reconciled": mission.reconciled_at is not None,
            "covered_by_protection": bool(mission.covered_by_protection or od.covered_by_protection),
        })
    return result


def backlog_list(db: Session, user_id: uuid.UUID, state: str | None = None,
                 limit: int = 100) -> list[dict]:
    stmt = (
        select(models.BacklogItem)
        .join(models.Mission, models.BacklogItem.source_mission_id == models.Mission.id)
        .where(models.Mission.user_id == user_id)
        .order_by(models.BacklogItem.created_at.asc())
        .limit(limit)
    )
    if state:
        stmt = stmt.where(models.BacklogItem.state == state)
    return [backlog_payload(item) for item in db.scalars(stmt).all()]


def reset_fresh(db: Session, user: models.User, password: str) -> dict:
    """Fresh-start reset (for beginning again on a chosen date such as 23 Dec):
    deletes all progress/journal/protection data and returns onboarding to
    welcome, keeping the account, profile, preferences, and curriculum."""
    from sqlalchemy import delete as _delete

    if not verify_password(user.password_hash, password):
        raise ApiError(401, "invalid_password", "Password incorrect")
    mission_q = select(models.Mission.id).where(models.Mission.user_id == user.id)
    assignment_q = select(models.MissionAssignment.id).where(
        models.MissionAssignment.mission_id.in_(mission_q))
    season_q = select(models.Season.id).where(models.Season.user_id == user.id)
    episode_q = select(models.AccountabilityEpisode.id).where(
        models.AccountabilityEpisode.user_id == user.id)
    db.execute(_delete(models.AccountabilityEvent).where(
        models.AccountabilityEvent.episode_id.in_(episode_q)))
    db.execute(_delete(models.AccountabilityEpisode).where(
        models.AccountabilityEpisode.user_id == user.id))
    db.execute(_delete(models.FailureEvent).where(
        models.FailureEvent.mission_id.in_(mission_q)))
    db.execute(_delete(models.BacklogItem).where(
        models.BacklogItem.source_mission_id.in_(mission_q)))
    db.execute(_delete(models.DailyReport).where(
        models.DailyReport.mission_id.in_(mission_q)))
    db.execute(_delete(models.ValidationAttempt).where(
        models.ValidationAttempt.assignment_id.in_(assignment_q)))
    db.execute(_delete(models.MissionAssignment).where(
        models.MissionAssignment.mission_id.in_(mission_q)))
    db.execute(_delete(models.Mission).where(models.Mission.user_id == user.id))
    db.execute(_delete(models.OperationalDay).where(
        models.OperationalDay.user_id == user.id))
    db.execute(_delete(models.ProtectionCoveredDate).where(
        models.ProtectionCoveredDate.user_id == user.id))
    db.execute(_delete(models.ProtectionInterval).where(
        models.ProtectionInterval.user_id == user.id))
    db.execute(_delete(models.SeasonCampaign).where(
        models.SeasonCampaign.season_id.in_(season_q)))
    db.execute(_delete(models.Season).where(models.Season.user_id == user.id))
    db.execute(_delete(models.AppVisit).where(models.AppVisit.user_id == user.id))
    db.execute(_delete(models.JournalDraft).where(models.JournalDraft.user_id == user.id))
    db.execute(_delete(models.JournalEntry).where(models.JournalEntry.user_id == user.id))
    db.execute(_delete(models.Notification).where(models.Notification.user_id == user.id))
    db.execute(_delete(models.IdempotencyKey).where(
        models.IdempotencyKey.user_id == user.id))
    db.execute(_delete(models.OwnerRecoveryCode).where(
        models.OwnerRecoveryCode.user_id == user.id))
    settings_row = get_settings_row(db, user.id)
    settings_row.onboarding_completed = False
    settings_row.onboarding_step = "welcome"
    db.add(models.AuditEvent(user_id=user.id, actor="user", action="reset_fresh",
                             entity_type="user", entity_id=str(user.id), payload={}))
    db.flush()
    return {"ok": True, "onboarding": {"completed": False, "step": "welcome"}}


def report_payload(report: models.DailyReport) -> dict:
    return {
        "id": str(report.id),
        "mission_id": str(report.mission_id),
        "version_no": report.version_no,
        "outcome": report.outcome,
        "extra_work_status": report.extra_work_status,
        "elapsed_minutes": report.elapsed_minutes,
        "failed_attempt_count": report.failed_attempt_count,
        "generated_at": report.generated_at.isoformat(),
        "payload": report.payload,
    }


# ---------------------------------------------------------------- profile / settings

PROFILE_FIELDS = {
    "display_name", "headline", "program_name", "institution", "cgpa",
    "graduation_year", "semester", "primary_language", "career_targets",
    "about", "links", "avatar_color",
}
SETTINGS_FIELDS = {
    "timezone_name", "quiet_start", "quiet_end",
    "notify_unstarted", "notify_unfinished", "notify_next_day",
    "dsa_current_task_num", "resolution_text",
}


def get_profile(db: Session, user_id: uuid.UUID) -> models.UserProfile:
    profile = db.scalar(select(models.UserProfile).where(
        models.UserProfile.user_id == user_id))
    if profile is None:
        profile = models.UserProfile(user_id=user_id)
        db.add(profile)
        if not _flush_new(db):
            db.expire_all()
            profile = db.scalar(select(models.UserProfile).where(
                models.UserProfile.user_id == user_id))
    return profile


def profile_payload(profile: models.UserProfile) -> dict:
    return {
        "display_name": profile.display_name,
        "headline": profile.headline,
        "program_name": profile.program_name,
        "institution": profile.institution,
        "cgpa": profile.cgpa,
        "graduation_year": profile.graduation_year,
        "semester": profile.semester,
        "primary_language": profile.primary_language,
        "career_targets": list(profile.career_targets or []),
        "about": profile.about,
        "links": dict(profile.links or {}),
        "avatar_color": profile.avatar_color,
    }


def update_profile(db: Session, user_id: uuid.UUID, patch: dict) -> dict:
    profile = get_profile(db, user_id)
    for field, value in patch.items():
        if field in PROFILE_FIELDS and value is not None:
            setattr(profile, field, value)
    db.flush()
    return profile_payload(profile)


def get_settings_row(db: Session, user_id: uuid.UUID) -> models.UserSettings:
    row = db.scalar(select(models.UserSettings).where(models.UserSettings.user_id == user_id))
    if row is None:
        row = models.UserSettings(user_id=user_id)
        db.add(row)
        if not _flush_new(db):
            db.expire_all()
            row = db.scalar(select(models.UserSettings).where(
                models.UserSettings.user_id == user_id))
    return row


def settings_payload(row: models.UserSettings) -> dict:
    return {
        "timezone_name": row.timezone_name,
        "quiet_start": row.quiet_start,
        "quiet_end": row.quiet_end,
        "notify_unstarted": row.notify_unstarted,
        "notify_unfinished": row.notify_unfinished,
        "notify_next_day": row.notify_next_day,
        "dsa_current_task_num": row.dsa_current_task_num,
        "resolution_text": row.resolution_text or "",
    }


def update_settings(db: Session, user_id: uuid.UUID, patch: dict) -> dict:
    if patch.get("timezone_name"):
        try:
            ZoneInfo(patch["timezone_name"])
        except Exception:
            raise ApiError(422, "validation_failed", "Unknown timezone_name")
    row = get_settings_row(db, user_id)
    for field, value in patch.items():
        if field in SETTINGS_FIELDS and value is not None:
            if field == "resolution_text":
                value = str(value).strip()[:500]
            setattr(row, field, value)
    db.flush()
    return settings_payload(row)


# ---------------------------------------------------------------- Commit45 self-report

COMMIT45_START = date(2027, 1, 1)
COMMIT45_END = date(2027, 2, 14)
COMMIT45_PER_DAY = 4
COMMIT45_TOTAL = 180  # 4/day x 45 days


def commit45_progress(db: Session, user_id: uuid.UUID) -> dict:
    rows = db.scalars(select(models.Commit45Day).where(
        models.Commit45Day.user_id == user_id,
        models.Commit45Day.day >= COMMIT45_START,
        models.Commit45Day.day <= COMMIT45_END,
    ).order_by(models.Commit45Day.day)).all()
    self_total = sum(r.self_count for r in rows)
    learned_total = sum(r.learned_count for r in rows)
    return {
        "start": COMMIT45_START.isoformat(), "end": COMMIT45_END.isoformat(),
        "total_goal": COMMIT45_TOTAL, "per_day": COMMIT45_PER_DAY,
        "solved_self": self_total, "learned": learned_total,
        "total_done": self_total + learned_total,
        "days": [{"day": r.day.isoformat(), "self_count": r.self_count,
                  "learned_count": r.learned_count} for r in rows],
    }


def upsert_commit45_day(db: Session, user_id: uuid.UUID, day: date,
                        self_count: int, learned_count: int) -> dict:
    if not (COMMIT45_START <= day <= COMMIT45_END):
        raise ApiError(422, "commit45_out_of_window",
                       "Commit45 runs 2027-01-01 to 2027-02-14")
    if day > today_ist():
        raise ApiError(422, "commit45_future_day", "Cannot tick a future day")
    if self_count + learned_count > COMMIT45_PER_DAY:
        raise ApiError(422, "commit45_over_daily_unlock",
                       "At most 4 problems unlock per day")
    row = db.scalar(select(models.Commit45Day).where(
        models.Commit45Day.user_id == user_id,
        models.Commit45Day.day == day))
    if row is None:
        row = models.Commit45Day(user_id=user_id, day=day)
        db.add(row)
        db.flush()
    row.self_count = self_count
    row.learned_count = learned_count
    db.flush()
    return commit45_progress(db, user_id)


# ---------------------------------------------------------------- AI topic checks

_AI_KEY_RE = re.compile(r"^[A-Za-z0-9-]{1,32}$")


def ai_topics_progress(db: Session, user_id: uuid.UUID) -> dict:
    rows = db.scalars(select(models.AiTopicCheck).where(
        models.AiTopicCheck.user_id == user_id)).all()
    return {"done": sorted(f"{r.topic_key}:{r.check_key}" for r in rows)}


def set_ai_topic_check(db: Session, user_id: uuid.UUID, topic_key: str,
                       check_key: str, done: bool) -> dict:
    if not _AI_KEY_RE.match(topic_key or "") or not _AI_KEY_RE.match(check_key or ""):
        raise ApiError(422, "invalid_topic_key", "topic_key/check_key must be 1-32 letters, numbers or dashes")
    row = db.scalar(select(models.AiTopicCheck).where(
        models.AiTopicCheck.user_id == user_id,
        models.AiTopicCheck.topic_key == topic_key,
        models.AiTopicCheck.check_key == check_key))
    if done and row is None:
        db.add(models.AiTopicCheck(user_id=user_id, topic_key=topic_key, check_key=check_key))
        db.flush()
    elif not done and row is not None:
        db.delete(row)
        db.flush()
    return ai_topics_progress(db, user_id)


# ---------------------------------------------------------------- protection

def _ist_midnight_utc(day: date) -> datetime:
    from datetime import datetime as _dt

    return _dt(day.year, day.month, day.day, tzinfo=IST).astimezone(timezone.utc)


def _active_interval(db: Session, user_id: uuid.UUID) -> models.ProtectionInterval | None:
    rows = db.scalars(select(models.ProtectionInterval).where(
        models.ProtectionInterval.user_id == user_id,
        models.ProtectionInterval.deactivated_at.is_(None),
        models.ProtectionInterval.superseded_by_id.is_(None),
    ).order_by(models.ProtectionInterval.activated_at.desc())).all()
    return rows[0] if rows else None


def _covered_dates(db: Session, interval_id: uuid.UUID) -> list[date]:
    rows = db.scalars(select(models.ProtectionCoveredDate).where(
        models.ProtectionCoveredDate.protection_interval_id == interval_id,
    ).order_by(models.ProtectionCoveredDate.covered_date)).all()
    return sorted(r.covered_date for r in rows)


def protection_payload(db: Session, interval: models.ProtectionInterval) -> dict:
    dates = _covered_dates(db, interval.id)
    return {
        "id": str(interval.id),
        "reason_category": interval.reason_category,
        "activated_at": interval.activated_at.isoformat() if interval.activated_at else None,
        "deactivated_at": interval.deactivated_at.isoformat() if interval.deactivated_at else None,
        "deactivated_by": interval.deactivated_by,
        "superseded_by_id": str(interval.superseded_by_id) if interval.superseded_by_id else None,
        "covered_dates": [d.isoformat() for d in dates],
        "planned_expiry": _ist_midnight_utc(dates[-1] + _one_day()).isoformat() if dates else None,
    }


def _one_day():
    from datetime import timedelta

    return timedelta(days=1)


def materialize_protection_expiry(db: Session, user_id: uuid.UUID,
                                  now: datetime | None = None) -> int:
    """Expire active protection intervals whose covered date has ended (IST)."""
    now = now or now_utc()
    expired = 0
    rows = db.scalars(select(models.ProtectionInterval).where(
        models.ProtectionInterval.user_id == user_id,
        models.ProtectionInterval.deactivated_at.is_(None),
        models.ProtectionInterval.superseded_by_id.is_(None),
    )).all()
    for interval in rows:
        dates = _covered_dates(db, interval.id)
        if not dates:
            continue
        boundary = _ist_midnight_utc(dates[-1] + _one_day())
        if _aware_utc(now) >= boundary:
            interval.deactivated_at = boundary
            interval.deactivated_by = "expiry"
            expired += 1
    if expired:
        db.flush()
    return expired


def activate_protection(db: Session, user: models.User, category: str,
                        reason_text: str | None = None) -> dict:
    materialize_protection_expiry(db, user.id)
    day = today_ist()
    if is_protected(db, user.id, day):
        raise ApiError(409, "already_covered", "Today is already covered by protection")
    if _active_interval(db, user.id) is not None:
        raise ApiError(409, "active_protection_exists",
                       "An active protection exists; renew or deactivate it first")
    interval = models.ProtectionInterval(
        user_id=user.id, reason_category=category, activated_at=now_utc())
    db.add(interval)
    db.flush()
    db.add(models.ProtectionCoveredDate(
        protection_interval_id=interval.id, user_id=user.id, covered_date=day))
    db.flush()
    notify_event(db, user.id, day, "protection_active", "⛨ Protected today",
                 f"{day.isoformat()} is covered ({category}) — mission paused, streak safe.")
    return protection_payload(db, interval)


def deactivate_protection(db: Session, user: models.User) -> dict:
    materialize_protection_expiry(db, user.id)
    interval = _active_interval(db, user.id)
    if interval is None:
        raise ApiError(404, "no_active_protection", "No active protection to deactivate")
    interval.deactivated_at = now_utc()
    interval.deactivated_by = "manual"
    db.flush()
    return protection_payload(db, interval)


def renew_protection(db: Session, user: models.User, category: str | None,
                     reason_text: str) -> dict:
    materialize_protection_expiry(db, user.id)
    current = _active_interval(db, user.id)
    if current is None:
        raise ApiError(404, "no_active_protection", "No active protection to renew")
    dates = _covered_dates(db, current.id)
    if not dates:
        raise ApiError(409, "no_covered_date", "Active protection has no covered date")
    new_date = dates[-1] + _one_day()
    if is_protected(db, user.id, new_date):
        raise ApiError(409, "already_covered", "Next date is already covered by protection")
    interval = models.ProtectionInterval(
        user_id=user.id,
        reason_category=category or current.reason_category,
        activated_at=now_utc(),
    )
    db.add(interval)
    db.flush()
    db.add(models.ProtectionCoveredDate(
        protection_interval_id=interval.id, user_id=user.id, covered_date=new_date))
    current.deactivated_at = now_utc()
    current.deactivated_by = "renewal"
    current.superseded_by_id = interval.id
    db.flush()
    notify_event(db, user.id, new_date, "protection_active", "⛨ Protection extended",
                 f"{new_date.isoformat()} is covered — mission paused, streak safe.")
    return protection_payload(db, interval)


def current_protection(db: Session, user_id: uuid.UUID) -> dict | None:
    materialize_protection_expiry(db, user_id)
    day = today_ist()
    row = db.scalar(select(models.ProtectionCoveredDate).where(
        models.ProtectionCoveredDate.user_id == user_id,
        models.ProtectionCoveredDate.covered_date == day,
    ))
    if row is None:
        return None
    interval = db.get(models.ProtectionInterval, row.protection_interval_id)
    return protection_payload(db, interval) if interval else None


def protection_history(db: Session, user_id: uuid.UUID, limit: int = 50) -> list[dict]:
    rows = db.scalars(select(models.ProtectionInterval).where(
        models.ProtectionInterval.user_id == user_id,
    ).order_by(models.ProtectionInterval.activated_at.desc()).limit(limit)).all()
    return [protection_payload(db, r) for r in rows]


# ---------------------------------------------------------------- reconciliation

def _mission_incomplete_assignments(db: Session, mission: models.Mission) -> list[models.MissionAssignment]:
    return [a for a in _assignments(db, mission.id)
            if a.validation_state != "validated" and not _is_tracked_only(a)]


def unresolved_past_missions(db: Session, user_id: uuid.UUID, today: date) -> list[models.Mission]:
    """Past missions still needing reconciliation, in one SQL pass:
    open missions always qualify; finished missions only with an incomplete
    assignment (EXISTS semi-join); protection-covered days never qualify."""
    incomplete_exists = select(models.MissionAssignment.id).where(
        models.MissionAssignment.mission_id == models.Mission.id,
        models.MissionAssignment.validation_state != "validated",
        ~models.MissionAssignment.campaign_slug.in_(TRACKED_ONLY_SLUGS),
    ).exists()
    protected_exists = select(models.ProtectionCoveredDate.id).where(
        models.ProtectionCoveredDate.user_id == user_id,
        models.ProtectionCoveredDate.covered_date == models.OperationalDay.operational_date,
    ).exists()
    rows = db.scalars(
        select(models.Mission)
        .join(models.OperationalDay, models.Mission.operational_day_id == models.OperationalDay.id)
        .where(models.Mission.user_id == user_id,
               models.OperationalDay.operational_date < today,
               models.Mission.reconciled_at.is_(None),
               models.Mission.covered_by_protection.is_(False),
               models.OperationalDay.covered_by_protection.is_(False),
               ~protected_exists,
               or_(models.Mission.state != "finished", incomplete_exists))
        .order_by(models.OperationalDay.operational_date)
    ).all()
    return list(rows)


def pending_payload(db: Session, mission: models.Mission) -> dict:
    od = db.get(models.OperationalDay, mission.operational_day_id)
    rows = _assignments(db, mission.id)
    stats_map = _attempt_stats_map(db, rows)
    return {
        "mission_id": str(mission.id),
        "operational_date": od.operational_date.isoformat() if od else None,
        "state": mission.state,
        "assignments": [assignment_payload(db, a, stats_map.get(a.id)) for a in rows],
    }


_CAUSE_BY_DISPOSITION = {
    "missed": "avoidable",
    "unrecorded": "unrecorded",
    "excused": "legitimate_excused",
}


def reconcile_mission(db: Session, user: models.User, mission_id: uuid.UUID,
                      dispositions: list[dict]) -> dict:
    mission = db.scalar(lock(select(models.Mission).where(
        models.Mission.id == mission_id, models.Mission.user_id == user.id), db))
    if mission is None:
        raise ApiError(404, "mission_not_found", "Mission not found")
    if mission.reconciled_at is not None:
        return {"mission_id": str(mission.id), "already_reconciled": True,
                "reconciled_at": mission.reconciled_at.isoformat()}
    od = db.get(models.OperationalDay, mission.operational_day_id)
    by_assignment = {d["assignment_id"]: d["disposition"] for d in dispositions}
    incomplete = _mission_incomplete_assignments(db, mission)
    missing = [a for a in incomplete if str(a.id) not in by_assignment]
    if missing:
        raise ApiError(422, "validation_failed",
                       "Every incomplete assignment needs a disposition "
                       f"(missing: {', '.join(str(a.id) for a in missing)})")
    now = now_utc()
    for assignment in incomplete:
        disposition = by_assignment[str(assignment.id)]
        cause = _CAUSE_BY_DISPOSITION[disposition]
        backlog = db.scalar(select(models.BacklogItem).where(
            models.BacklogItem.source_assignment_id == assignment.id))
        if backlog is None and assignment.assignment_kind == "core":
            backlog = models.BacklogItem(
                source_mission_id=mission.id,
                source_assignment_id=assignment.id,
                campaign_slug=assignment.campaign_slug,
                campaign_title=assignment.campaign_title,
                planned_minutes=assignment.planned_minutes,
                state="dismissed" if disposition == "excused" else "outstanding",
                source_disposition=disposition,
                created_operational_day_id=od.id if od else None,
            )
            db.add(backlog)
        elif backlog is not None:
            backlog.source_disposition = disposition
            if disposition == "excused":
                backlog.state = "dismissed"
            elif backlog.state == "dismissed":
                backlog.state = "outstanding"
        event = db.scalar(select(models.FailureEvent).where(
            models.FailureEvent.mission_id == mission.id,
            models.FailureEvent.assignment_id == assignment.id))
        if event is None and od is not None:
            event = models.FailureEvent(
                mission_id=mission.id, assignment_id=assignment.id,
                cause_classification=cause,
                status="dismissed" if cause == "legitimate_excused" else "confirmed",
                occurred_date=od.operational_date)
            db.add(event)
        elif event is not None:
            event.cause_classification = cause
            event.status = "dismissed" if cause == "legitimate_excused" else "confirmed"
    db.flush()
    if mission.state != "finished":
        _close_mission_for_reconciliation(db, mission, od, now)
    mission.reconciled_at = now
    db.flush()
    evaluate_episodes(db, user.id)
    return {
        "mission_id": str(mission.id),
        "already_reconciled": False,
        "reconciled_at": now.isoformat(),
        "dispositions": dispositions,
        "active_episodes": accountability_status(db, user.id)["active_episodes"],
    }


def _close_mission_for_reconciliation(db: Session, mission: models.Mission,
                                      od: models.OperationalDay | None,
                                      now: datetime) -> None:
    assigns = _assignments(db, mission.id)
    validated = sum(1 for a in assigns if a.validation_state == "validated")
    outcome = _mission_outcome(assigns)
    snapshots = []
    failed_total = 0
    close_stats = _attempt_stats_map(db, assigns)
    close_validated_at = _validated_at_map(db, assigns)
    for a in assigns:
        total, failed, _, _ = close_stats.get(a.id, (0, 0, 0, 0))
        failed_total += failed
        done = a.validation_state == "validated"
        v_at = close_validated_at.get(a.id)
        snapshots.append({
            "campaign_slug": a.campaign_slug,
            "campaign_title": a.campaign_title,
            "assignment_kind": a.assignment_kind,
            "planned_minutes": a.planned_minutes,
            "status": "validated" if done else "not_validated",
            "attempts": total,
            "failed_attempts": failed,
            "focus_started_at": a.focus_started_at.isoformat() if a.focus_started_at else None,
            "validated_at": v_at.isoformat() if v_at else None,
            "effort_minutes": a.effort_minutes,
            "effort_source": a.effort_source,
            "effort_status": _effort_status(a, done),
        })
    # Audit fix (2026-12-24): reconciliation may happen days later; elapsed
    # work time must not count wall-clock beyond the operational date.
    minutes_end = now
    if od is not None and mission.started_at is not None:
        day_end = datetime.combine(
            od.operational_date + timedelta(days=1), datetime.min.time(), tzinfo=IST)
        if _aware_utc(day_end) < _aware_utc(now):
            minutes_end = day_end
    minutes = elapsed_minutes(mission.started_at, minutes_end) if mission.started_at else 0
    season = db.get(models.Season, mission.season_id) if mission.season_id else None
    payload = {
        "operational_date": od.operational_date.isoformat() if od else None,
        "season_name": season.name if season else None,
        "assignments": snapshots,
        "validated_count": validated,
        "assignment_count": len(assigns),
        "planned_total_minutes": sum(a.planned_minutes or 0 for a in assigns),
        "elapsed_minutes_actual": minutes,
        "extra_work_status": mission.extra_work_status,
        "outcome": outcome,
        "failed_attempt_count": failed_total,
        "under_effort_count": sum(1 for sn in snapshots if sn["effort_status"] == "under"),
        "close_trigger": "reconciliation",
    }
    mission.state = "finished"
    mission.finished_at = now
    mission.close_source = "reconciliation"
    mission.revision += 1
    db.flush()
    if mission.current_report_id is None:
        report = models.DailyReport(
            mission_id=mission.id, version_no=1, close_trigger="reconciliation",
            outcome=outcome, extra_work_status=mission.extra_work_status,
            elapsed_minutes=minutes, failed_attempt_count=failed_total,
            payload=payload, generated_at=now)
        db.add(report)
        db.flush()
        mission.current_report_id = report.id
        db.flush()


# ---------------------------------------------------------------- recovery

_TIE_ORDER = {"dsa": 0, "ai-engineering": 1, "core-cs-aptitude": 2, "communication-leadership": 3, "communication": 3}


def oldest_outstanding_backlog(db: Session, user_id: uuid.UUID) -> models.BacklogItem | None:
    rows = db.scalars(
        select(models.BacklogItem)
        .join(models.Mission, models.BacklogItem.source_mission_id == models.Mission.id)
        .where(models.Mission.user_id == user_id, models.BacklogItem.state == "outstanding")
    ).all()
    if not rows:
        return None
    return sorted(rows, key=lambda b: (b.created_at or now_utc(),
                                       _TIE_ORDER.get(b.campaign_slug, 99)))[0]


def backlog_payload(item: models.BacklogItem) -> dict:
    return {
        "id": str(item.id),
        "campaign_slug": item.campaign_slug,
        "campaign_title": item.campaign_title,
        "planned_minutes": item.planned_minutes,
        "state": item.state,
        "source_disposition": item.source_disposition,
        "deferrals": list(item.deferrals or []),
        "created_at": item.created_at.isoformat() if item.created_at else None,
    }


def defer_recovery(db: Session, user: models.User, reason: str) -> dict:
    mission, od, season, day = ensure_today(db, user)
    if mission.state != "unstarted":
        raise ApiError(409, "already_started", "Recovery can only be deferred before Start")
    item = oldest_outstanding_backlog(db, user.id)
    if item is None:
        raise ApiError(404, "no_backlog", "No outstanding backlog item to defer")
    deferrals = list(item.deferrals or [])
    deferrals.append({"date": day.isoformat(), "reason": reason, "at": now_utc().isoformat()})
    item.deferrals = deferrals
    db.flush()
    return backlog_payload(item)


def attach_recovery_assignment(db: Session, user: models.User, mission: models.Mission,
                               od: models.OperationalDay, season: models.Season,
                               day: date) -> models.MissionAssignment | None:
    existing = [a for a in _assignments(db, mission.id) if a.assignment_kind == "recovery"]
    if existing:
        return existing[0]
    item = oldest_outstanding_backlog(db, user.id)
    if item is None:
        return None
    if any(d.get("date") == day.isoformat() for d in (item.deferrals or [])):
        return None  # deferred today
    campaigns = {c.id: c for c in db.scalars(select(models.Campaign).where(
        models.Campaign.curriculum_version_id == season.curriculum_version_id)).all()}
    campaign = next((c for c in campaigns.values() if c.slug == item.campaign_slug), None)
    if campaign is None:
        return None
    sc = db.scalar(select(models.SeasonCampaign).where(
        models.SeasonCampaign.season_id == season.id,
        models.SeasonCampaign.campaign_id == campaign.id,
        models.SeasonCampaign.position_kind == "recovery"))
    if sc is None:
        core_sc = db.scalar(select(models.SeasonCampaign).where(
            models.SeasonCampaign.season_id == season.id,
            models.SeasonCampaign.campaign_id == campaign.id,
            models.SeasonCampaign.position_kind == "core"))
        sc = models.SeasonCampaign(
            season_id=season.id, campaign_id=campaign.id,
            mode=core_sc.mode if core_sc else "primary",
            position_kind="recovery",
            planned_minutes=item.planned_minutes or (core_sc.planned_minutes if core_sc else None),
            is_compulsory=False,
            source_assignment_id=item.source_assignment_id,
            sort_order=99,
        )
        db.add(sc)
        db.flush()
    assignment = models.MissionAssignment(
        mission_id=mission.id,
        season_campaign_id=sc.id,
        campaign_slug=item.campaign_slug,
        campaign_title=item.campaign_title,
        assignment_kind="recovery",
        planned_minutes=item.planned_minutes or sc.planned_minutes,
        is_compulsory=False,
        backlog_item_id=item.id,
        sort_order=99,
    )
    db.add(assignment)
    db.flush()
    return assignment


# ---------------------------------------------------------------- escalation

REQUIRED_CONSECUTIVE = {"warning": 1, "accountability": 2, "checkpoint_recovery": 3}


def _eligible_dates(db: Session, user_id: uuid.UUID, start: date, end: date) -> list[date]:
    protected = {d for (d,) in db.execute(select(models.ProtectionCoveredDate.covered_date).where(
        models.ProtectionCoveredDate.user_id == user_id,
        models.ProtectionCoveredDate.covered_date >= start,
        models.ProtectionCoveredDate.covered_date <= end)).all()}
    non_working = {d for (d,) in db.execute(select(models.OperationalDay.operational_date).where(
        models.OperationalDay.user_id == user_id,
        models.OperationalDay.day_kind == "non_working")).all()}
    excluded = protected | non_working
    result = []
    current = start
    while current <= end:
        if current not in excluded:
            result.append(current)
        current = current + _one_day()
    return result


def _failure_events(db: Session, user_id: uuid.UUID, classifications: tuple[str, ...],
                    status: str = "confirmed") -> list[models.FailureEvent]:
    return list(db.scalars(
        select(models.FailureEvent)
        .join(models.Mission, models.FailureEvent.mission_id == models.Mission.id)
        .where(models.Mission.user_id == user_id,
               models.FailureEvent.status == status,
               models.FailureEvent.cause_classification.in_(classifications))
        .order_by(models.FailureEvent.occurred_date)
    ).all())


def _episodes(db: Session, user_id: uuid.UUID) -> list[models.AccountabilityEpisode]:
    return list(db.scalars(select(models.AccountabilityEpisode).where(
        models.AccountabilityEpisode.user_id == user_id)).all())


def _create_episode(db: Session, user_id: uuid.UUID, trigger_type: str,
                    trigger_date: date, evidence: dict) -> models.AccountabilityEpisode:
    episode = models.AccountabilityEpisode(
        user_id=user_id, trigger_type=trigger_type, status="active",
        started_at=_ist_midnight_utc(trigger_date))
    db.add(episode)
    db.flush()
    db.add(models.AccountabilityEvent(
        episode_id=episode.id, event_type="triggered", payload=evidence))
    db.flush()
    return episode


def _resolved_after(episodes: list[models.AccountabilityEpisode], trigger_type: str,
                    trigger_date: date) -> bool:
    for ep in episodes:
        if ep.trigger_type != trigger_type or ep.status != "resolved" or ep.resolved_at is None:
            continue
        if _aware_utc(ep.resolved_at).astimezone(IST).date() >= trigger_date:
            return True
    return False


def evaluate_episodes(db: Session, user_id: uuid.UUID) -> list[str]:
    """E3–E5 trigger evaluation from confirmed failure evidence. Returns created types."""
    created: list[str] = []
    episodes = _episodes(db, user_id)
    active_types = {ep.trigger_type for ep in episodes if ep.status == "active"}
    avoidable = _failure_events(db, user_id, ("avoidable",))
    if not avoidable:
        return created
    avoid_dates = sorted({e.occurred_date for e in avoidable})

    # E3 Warning: first confirmed avoidable failure.
    if "warning" not in active_types and not any(ep.trigger_type == "warning" for ep in episodes):
        _create_episode(db, user_id, "warning", avoid_dates[0],
                        {"confirmed_avoidable_dates": [d.isoformat() for d in avoid_dates]})
        created.append("warning")
        episodes = _episodes(db, user_id)
        active_types = {ep.trigger_type for ep in episodes if ep.status == "active"}

    # E4 Accountability: 2 same IST date, or 2 distinct dates within rolling 7 days.
    trigger_date: date | None = None
    counts: dict[date, int] = {}
    for e in avoidable:
        counts[e.occurred_date] = counts.get(e.occurred_date, 0) + 1
    for d in avoid_dates:
        if counts.get(d, 0) >= 2:
            trigger_date = d
        window = [x for x in avoid_dates if d - _one_day() * 6 <= x <= d]
        if len(window) >= 2:
            trigger_date = d
    if (trigger_date is not None and "accountability" not in active_types
            and not _resolved_after(episodes, "accountability", trigger_date)):
        _create_episode(db, user_id, "accountability", trigger_date,
                        {"confirmed_avoidable_dates": [d.isoformat() for d in avoid_dates]})
        created.append("accountability")
        episodes = _episodes(db, user_id)
        active_types = {ep.trigger_type for ep in episodes if ep.status == "active"}

    # E5 Checkpoint Recovery: 3 consecutive eligible unexplained days.
    unexplained_events = _failure_events(db, user_id, ("avoidable", "unrecorded"))
    unexplained_dates = sorted({e.occurred_date for e in unexplained_events})
    if unexplained_dates and "checkpoint_recovery" not in active_types:
        season = db.scalar(select(models.Season).where(
            models.Season.user_id == user_id, models.Season.status == "active"))
        start = season.activation_date if season else unexplained_dates[0]
        eligible = _eligible_dates(db, user_id, start, unexplained_dates[-1])
        run = 0
        for d in reversed(eligible):
            if d in unexplained_dates:
                run += 1
            else:
                break
        if run >= 3 and not _resolved_after(episodes, "checkpoint_recovery", unexplained_dates[-1]):
            _create_episode(db, user_id, "checkpoint_recovery", unexplained_dates[-1],
                            {"consecutive_unexplained_eligible_days": run})
            created.append("checkpoint_recovery")
    return created


def _fully_fulfilled_dates(db: Session, user_id: uuid.UUID) -> set[date]:
    rows = db.scalars(
        select(models.Mission)
        .join(models.OperationalDay, models.Mission.operational_day_id == models.OperationalDay.id)
        .where(models.Mission.user_id == user_id, models.Mission.state == "finished",
               models.Mission.current_report_id.isnot(None))
    ).all()
    result: set[date] = set()
    for mission in rows:
        if mission.covered_by_protection:
            continue
        report = db.get(models.DailyReport, mission.current_report_id)
        od = db.get(models.OperationalDay, mission.operational_day_id)
        if report is not None and report.outcome == "fully_fulfilled" and od is not None:
            result.add(od.operational_date)
    return result


def evaluate_restoration(db: Session, user_id: uuid.UUID, through_date: date) -> list[str]:
    """Resolve active episodes when the required consecutive fully-fulfilled
    eligible run ending at through_date is met (E3/E4/E5 restoration)."""
    resolved: list[str] = []
    season = db.scalar(select(models.Season).where(
        models.Season.user_id == user_id, models.Season.status == "active"))
    start = season.activation_date if season else through_date
    eligible = _eligible_dates(db, user_id, start, through_date)
    fulfilled = _fully_fulfilled_dates(db, user_id)
    run = 0
    for d in reversed(eligible):
        if d in fulfilled:
            run += 1
        else:
            break
    for ep in _episodes(db, user_id):
        if ep.status != "active":
            continue
        required = REQUIRED_CONSECUTIVE.get(ep.trigger_type, 1)
        started_date = _aware_utc(ep.started_at).astimezone(IST).date()
        if run >= required and started_date <= through_date:
            ep.status = "resolved"
            ep.resolved_at = now_utc()
            db.add(models.AccountabilityEvent(
                episode_id=ep.id, event_type="restored",
                payload={"consecutive_fully_fulfilled": run, "required": required}))
            resolved.append(ep.trigger_type)
    if resolved:
        db.flush()
    return resolved


def episode_payload(ep: models.AccountabilityEpisode) -> dict:
    return {
        "id": str(ep.id),
        "trigger_type": ep.trigger_type,
        "status": ep.status,
        "required_consecutive_fully_fulfilled": REQUIRED_CONSECUTIVE.get(ep.trigger_type),
        "started_at": ep.started_at.isoformat() if ep.started_at else None,
        "resolved_at": ep.resolved_at.isoformat() if ep.resolved_at else None,
    }


def accountability_status(db: Session, user_id: uuid.UUID) -> dict:
    episodes = _episodes(db, user_id)
    # SQL-side count + distinct dates: avoids hydrating every FailureEvent
    # row on each call (the count grows with history; _failure_events stays
    # for episode evaluation, which genuinely needs the rows).
    avoidable_where = (
        models.Mission.user_id == user_id,
        models.FailureEvent.status == "confirmed",
        models.FailureEvent.cause_classification == "avoidable",
    )
    avoidable_count = db.scalar(
        select(func.count())
        .select_from(models.FailureEvent)
        .join(models.Mission, models.FailureEvent.mission_id == models.Mission.id)
        .where(*avoidable_where)
    ) or 0
    avoidable_dates = db.scalars(
        select(models.FailureEvent.occurred_date)
        .distinct()
        .join(models.Mission, models.FailureEvent.mission_id == models.Mission.id)
        .where(*avoidable_where)
        .order_by(models.FailureEvent.occurred_date)
    ).all()
    pending = unresolved_past_missions(db, user_id, today_ist())
    return {
        "active_episodes": [episode_payload(e) for e in episodes if e.status == "active"],
        "episodes": [episode_payload(e) for e in episodes],
        "confirmed_avoidable_failures": avoidable_count,
        "confirmed_avoidable_dates": [d.isoformat() for d in avoidable_dates],
        "pending_reconciliations": len(pending),
    }
