"""Aptitude as a daily compulsory track (owner decision 2026-12-28)

Revision ID: b2c3d4e5f6a7
Revises: a1b2c3d4e5f6
Create Date: 2026-12-28

Owner decision: reuse the existing Core CS & Aptitude campaign as a
daily compulsory continuous 30m block (timed set + error review) beside
Communication, because the TCS Digital foundation aptitude section is a
pass/fail gate before coding counts. Retrofit onto existing active,
draft, and planned seasons that lack it (effective from the next
mission generated; already-generated missions are snapshots and stay
unchanged). Existing continuous aptitude rows (Season 06 preset) are
standardised to 30m/compulsory; Season 07's primary aptitude block is
left as designed. Fresh installs get the campaign from the runtime seed.
"""
from typing import Sequence, Union
import uuid

from alembic import op
import sqlalchemy as sa


revision: str = "b2c3d4e5f6a7"
down_revision: Union[str, None] = "a1b2c3d4e5f6"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

SLUG = "core-cs-aptitude"
TITLE = "Core CS & Aptitude"
SUBTITLE = "DBMS, OS, networks and aptitude: the interview core."
DETAIL = (
    "Master the computer-science fundamentals and aptitude that "
    "service-based and product interviews depend on, while independent "
    "coding stays central."
)
AREAS = [
    "DBMS: keys, normalisation, ACID, indexes",
    "SQL: joins, grouping, subqueries, CTEs, window functions",
    "OS: processes, threads, scheduling, deadlocks",
    "Networks: TCP/UDP, HTTP, DNS, OSI, REST",
    "Quantitative aptitude: percentages, ratios, time-work, probability",
    "Reasoning, verbal, pseudocode and written English",
]


def upgrade() -> None:
    bind = op.get_bind()
    insp = sa.inspect(bind)
    if "campaigns" not in insp.get_table_names():
        return
    meta = sa.MetaData()
    campaigns = sa.Table("campaigns", meta, autoload_with=bind)
    seasons = sa.Table("seasons", meta, autoload_with=bind)
    season_campaigns = sa.Table("season_campaigns", meta, autoload_with=bind)

    existing = bind.execute(
        sa.select(campaigns.c.id, campaigns.c.curriculum_version_id)
        .where(campaigns.c.slug == SLUG)).first()
    if existing is None:
        anchor = bind.execute(
            sa.select(campaigns.c.curriculum_version_id, campaigns.c.sort_order)
            .order_by(campaigns.c.sort_order.desc())).first()
        if anchor is None:
            return  # empty DB: runtime seed creates everything
        campaign_id = uuid.uuid4()
        bind.execute(campaigns.insert().values(
            id=campaign_id,
            curriculum_version_id=anchor[0],
            slug=SLUG, title=TITLE, subtitle=SUBTITLE, detail=DETAIL,
            color="slate", areas=AREAS, topics=AREAS,
            sort_order=(anchor[1] or 0) + 1))
    else:
        campaign_id = existing[0]

    # Standardise existing continuous rows (e.g. Season 06 preset 60m)
    # to the daily compulsory 30m block; primary blocks stay as designed.
    bind.execute(
        season_campaigns.update()
        .where(sa.and_(season_campaigns.c.campaign_id == campaign_id,
                       season_campaigns.c.mode == "continuous"))
        .values(planned_minutes=30, is_compulsory=True))

    # Retrofit onto open seasons missing the campaign.
    rows = bind.execute(
        sa.select(seasons.c.id).where(
            seasons.c.status.in_(["active", "draft", "planned"]))).all()
    for (season_id,) in rows:
        present = bind.execute(
            sa.select(season_campaigns.c.id).where(
                season_campaigns.c.season_id == season_id,
                season_campaigns.c.campaign_id == campaign_id)).first()
        if present is not None:
            continue
        max_order = bind.execute(
            sa.select(sa.func.max(season_campaigns.c.sort_order)).where(
                season_campaigns.c.season_id == season_id)).scalar()
        bind.execute(season_campaigns.insert().values(
            id=uuid.uuid4(), season_id=season_id, campaign_id=campaign_id,
            mode="continuous", position_kind="core", planned_minutes=30,
            is_compulsory=True, sort_order=(max_order or -1) + 1))


def downgrade() -> None:
    bind = op.get_bind()
    insp = sa.inspect(bind)
    if "campaigns" not in insp.get_table_names():
        return
    meta = sa.MetaData()
    campaigns = sa.Table("campaigns", meta, autoload_with=bind)
    season_campaigns = sa.Table("season_campaigns", meta, autoload_with=bind)
    row = bind.execute(
        sa.select(campaigns.c.id).where(campaigns.c.slug == SLUG)).first()
    if row is None:
        return
    bind.execute(season_campaigns.delete().where(
        season_campaigns.c.campaign_id == row[0]))
    bind.execute(campaigns.delete().where(campaigns.c.id == row[0]))
