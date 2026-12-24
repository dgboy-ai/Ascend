"""Colon season names (em dashes removed) + Career & Ship in planned seasons

Revision ID: c6d5b4a39281
Revises: 9c8d7e6f5a4b
Create Date: 2026-12-24

Owner ruling 2026-12-24: remove em dashes from season names/objectives
("Season 02 — Builder" -> "Season 02: Builder"). Also retrofits the
Career & Ship campaign (added for drafts by 9c8d7e6f5a4b and for the
owner's active Season 01 by hand) into existing PLANNED seasons that
lack it, matching the updated presets. Downgrade deletes those planned
rows and reverts names matching the "Season NN: ..." pattern (objectives
text is not reverted).
"""
from typing import Sequence, Union
import uuid

from alembic import op
import sqlalchemy as sa

revision: str = "c6d5b4a39281"
down_revision: Union[str, None] = "9c8d7e6f5a4b"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

EM = " — "
COLON = ": "


def upgrade() -> None:
    bind = op.get_bind()
    insp = sa.inspect(bind)
    if "seasons" not in insp.get_table_names():
        return
    meta = sa.MetaData()
    seasons = sa.Table("seasons", meta, autoload_with=bind)
    bind.execute(
        seasons.update().where(sa.or_(
            seasons.c.name.like(f"%{EM}%"),
            seasons.c.objectives.like(f"%{EM}%"),
        )).values(
            name=sa.func.replace(seasons.c.name, EM, COLON),
            objectives=sa.func.replace(seasons.c.objectives, EM, COLON)))

    campaigns = sa.Table("campaigns", meta, autoload_with=bind)
    season_campaigns = sa.Table("season_campaigns", meta, autoload_with=bind)
    row = bind.execute(
        sa.select(campaigns.c.id).where(campaigns.c.slug == "career-ship")).first()
    if row is None:
        return
    campaign_id = row[0]
    planned = bind.execute(
        sa.select(seasons.c.id).where(seasons.c.status == "planned")).all()
    for (season_id,) in planned:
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
    if "seasons" not in insp.get_table_names():
        return
    meta = sa.MetaData()
    seasons = sa.Table("seasons", meta, autoload_with=bind)
    campaigns = sa.Table("campaigns", meta, autoload_with=bind)
    season_campaigns = sa.Table("season_campaigns", meta, autoload_with=bind)

    bind.execute(
        seasons.update().where(seasons.c.name.like("Season %:%")
        ).values(name=sa.func.replace(seasons.c.name, COLON, EM)))

    row = bind.execute(
        sa.select(campaigns.c.id).where(campaigns.c.slug == "career-ship")).first()
    if row is None:
        return
    planned_ids = sa.select(seasons.c.id).where(seasons.c.status == "planned")
    bind.execute(season_campaigns.delete().where(sa.and_(
        season_campaigns.c.campaign_id == row[0],
        season_campaigns.c.season_id.in_(planned_ids))))
