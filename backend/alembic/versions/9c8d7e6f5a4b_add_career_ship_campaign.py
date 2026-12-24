"""Add Career & Ship campaign (non-compulsory daily hunt-and-ship slot)

Revision ID: 9c8d7e6f5a4b
Revises: f7a8b9c0d1e2
Create Date: 2026-12-24

Owner decision 2026-12-24: a fourth daily commitment, Career & Ship
(45m, continuous, NOT compulsory so it never gates streaks/fulfilment),
for internship research/applications, Sunday news scan, tracker upkeep,
and the daily Git-evidence habit (>=5 meaningful commits/day target).
Inserts the campaign row (presence-aware) and retrofits it onto existing
DRAFT seasons that lack it; fresh installs get it from the runtime seed.
"""
from typing import Sequence, Union
import uuid

from alembic import op
import sqlalchemy as sa

revision: str = "9c8d7e6f5a4b"
down_revision: Union[str, None] = "f7a8b9c0d1e2"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

SLUG = "career-ship"
TITLE = "Career & Ship"
SUBTITLE = "Internship hunt, applications, and daily shipping evidence."
DETAIL = (
    "Daily 45-minute hunt-and-ship block (non-compulsory and streak-safe by "
    "owner decision 2026-12-24): research openings, tailor and send "
    "applications, keep the application tracker current, and deep-scan tech "
    "news on Sundays. Git evidence rule: DSA/AI days end with meaningful "
    "commits pushed - target at least 5/day (DSA solutions + project "
    "chunks), floor 1/day so no calendar day is blank - logged in the "
    "Journal. Never empty commits."
)
AREAS = [
    "Opening research: startups/product first, contests and programs by calendar",
    "Applications: tailored resume, referral notes, follow-ups",
    "Sunday news scan: AI and industry shifts in about 15 minutes",
    "Tracker upkeep: every application logged the same day",
    "Ship evidence: at least 5 meaningful commits/day (DSA + project), Journal-logged",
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
            color="teal", areas=AREAS, topics=AREAS,
            sort_order=(anchor[1] or 0) + 1))
    else:
        campaign_id = existing[0]

    # Retrofit onto existing draft seasons missing the campaign.
    drafts = bind.execute(
        sa.select(seasons.c.id).where(seasons.c.status == "draft")).all()
    for (season_id,) in drafts:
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
            mode="continuous", position_kind="core", planned_minutes=45,
            is_compulsory=False, sort_order=(max_order or -1) + 1))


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
