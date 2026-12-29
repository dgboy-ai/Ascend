"""Weekday rotation v5 (owner decision 2026-12-29)

Revision ID: c3d4e5f6a7b8
Revises: b2c3d4e5f6a7
Create Date: 2026-12-30

Adds scheduled_days (weekday bitmask, Mon=1 ... Sun=64, 127 = daily) to
season_campaigns and applies the v5 rotation to the active season and
Season 02 (planned): DSA/Aptitude Mon-Sat, Communication daily, AI
continuous 90m Mon/Wed/Fri, Project Inventory (HeroRAG) Tue/Wed 90m,
Career & Ship Thu 60m, Side Quests unscheduled (mask 0) in the active season.
Already-generated missions are snapshots and stay unchanged; the new
rotation applies from the next generated mission. Other planned seasons
keep their designs (mask defaults to daily; planner checkboxes edit them).
"""
from typing import Sequence, Union
import uuid

from alembic import op
import sqlalchemy as sa


revision: str = "c3d4e5f6a7b8"
down_revision: Union[str, None] = "b2c3d4e5f6a7"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

MASKS = {
    "dsa": 63,                    # Mon-Sat
    "core-cs-aptitude": 63,       # Mon-Sat
    "communication-leadership": 127,
    "communication": 127,
    "ai-engineering": 21,         # Mon/Wed/Fri
    "career-ship": 8,             # Thu
    "project-inventory": 6,       # Tue/Wed
}


def _columns(bind, table: str) -> set:
    return {c["name"] for c in sa.inspect(bind).get_columns(table)}


def upgrade() -> None:
    bind = op.get_bind()
    insp = sa.inspect(bind)
    if "season_campaigns" not in insp.get_table_names():
        return
    if "scheduled_days" not in _columns(bind, "season_campaigns"):
        op.add_column(
            "season_campaigns",
            sa.Column("scheduled_days", sa.Integer(), nullable=False, server_default="127"),
        )

    meta = sa.MetaData()
    campaigns = sa.Table("campaigns", meta, autoload_with=bind)
    seasons = sa.Table("seasons", meta, autoload_with=bind)
    season_campaigns = sa.Table("season_campaigns", meta, autoload_with=bind)

    slug_to_id = {
        slug: cid for cid, slug in bind.execute(
            sa.select(campaigns.c.id, campaigns.c.slug)).all()
    }

    # Ensure the Project Inventory catalog row exists (fresh installs get
    # it from the runtime seed; production already has it).
    if "project-inventory" not in slug_to_id:
        anchor = bind.execute(
            sa.select(campaigns.c.curriculum_version_id, campaigns.c.sort_order)
            .order_by(campaigns.c.sort_order.desc())).first()
        if anchor is None:
            return
        pid = uuid.uuid4()
        bind.execute(campaigns.insert().values(
            id=pid,
            curriculum_version_id=anchor[0],
            slug="project-inventory",
            title="Project Inventory",
            subtitle="Upgrade what exists. No unnecessary new projects.",
            detail=("Demonstrate software engineering, AI, cloud, system design, "
                    "testing, teamwork, and ownership through three real projects, "
                    "deepened rather than multiplied."),
            color="orange",
            areas=["Bastion Shield: mechanisms, automated tests, MCP, threat model",
                   "HeroRAG: hybrid retrieval, golden dataset, regression tests, quality/latency/cost",
                   "SwasthAI: architecture, safety, API tests, deployment docs and defence"],
            topics=["Bastion Shield: mechanisms, automated tests, MCP, threat model",
                    "HeroRAG: hybrid retrieval, golden dataset, regression tests, quality/latency/cost",
                    "SwasthAI: architecture, safety, API tests, deployment docs and defence"],
            sort_order=(anchor[1] or 0) + 1))
        slug_to_id["project-inventory"] = pid

    season_rows = bind.execute(
        sa.select(seasons.c.id, seasons.c.name, seasons.c.status)).all()
    targets = [
        (sid, status) for sid, name, status in season_rows
        if status == "active" or (status == "planned" and name.startswith("Season 02"))
    ]

    for season_id, status in targets:
        rows = bind.execute(
            sa.select(season_campaigns.c.id, season_campaigns.c.campaign_id)
            .where(season_campaigns.c.season_id == season_id,
                   season_campaigns.c.position_kind == "core")).all()
        by_campaign = {cid: rid for rid, cid in rows}

        for slug, mask in MASKS.items():
            cid = slug_to_id.get(slug)
            if cid is None or cid not in by_campaign:
                continue
            values = {"scheduled_days": mask}
            if slug == "ai-engineering":
                values.update(mode="continuous", planned_minutes=90, is_compulsory=False)
            elif slug == "career-ship":
                values.update(mode="continuous", planned_minutes=60, is_compulsory=False)
            elif slug == "project-inventory":
                values.update(mode="continuous", planned_minutes=90, is_compulsory=False)
            bind.execute(
                season_campaigns.update()
                .where(season_campaigns.c.id == by_campaign[cid])
                .values(**values))

        # HeroRAG build slot: insert Project Inventory where missing.
        pid = slug_to_id.get("project-inventory")
        if pid is not None and pid not in by_campaign:
            max_order = bind.execute(
                sa.select(sa.func.max(season_campaigns.c.sort_order)).where(
                    season_campaigns.c.season_id == season_id)).scalar()
            bind.execute(season_campaigns.insert().values(
                id=uuid.uuid4(), season_id=season_id, campaign_id=pid,
                mode="continuous", position_kind="core", planned_minutes=90,
                is_compulsory=False, scheduled_days=6,
                sort_order=(max_order or -1) + 1))

        # Side Quests leaves the daily rotation (active season only). The
        # row cannot be deleted: historical mission_assignments reference
        # it (FK). Mask 0 = never scheduled, so it never generates again.
        if status == "active":
            sq = slug_to_id.get("side-quests")
            if sq is not None:
                bind.execute(
                    season_campaigns.update()
                    .where(sa.and_(season_campaigns.c.season_id == season_id,
                                   season_campaigns.c.campaign_id == sq))
                    .values(scheduled_days=0))


def downgrade() -> None:
    bind = op.get_bind()
    if "season_campaigns" in sa.inspect(bind).get_table_names():
        if "scheduled_days" in _columns(bind, "season_campaigns"):
            op.drop_column("season_campaigns", "scheduled_days")
