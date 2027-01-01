"""Weekend rebalance (owner decision 2027-01-02): Saturday heaviest, Sunday minimum 2h

Revision ID: e5f6a7b8c9d0
Revises: d8e9f0a1b2c3
Create Date: 2027-01-02

Adds season_campaigns.weekday_minutes (JSON per-weekday planned-minutes
overrides, keyed by python weekday() as string). Data for active/planned
seasons:
- project-inventory (HeroRAG): add Saturday bit (32); Sat override 60m.
- dsa: add Sunday bit (64) -> daily; Sat override 150m (mock), Sun 45m (revision).
- communication-leadership: Sat override 60m (mock speaking).
- ai-engineering: add Sunday bit (64) -> 85; Sun override 30m (backlog learn).
Saturday total = 150+60+60+30(aptitude, unchanged) = 300m = 5h (heaviest).
Sunday total = 45+30+30 = 105m cards (+15m journal review) = 2h minimum.
Weekday durations unchanged. Already-generated missions are snapshots.
Push code before applying this migration to the live DB.
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "e5f6a7b8c9d0"
down_revision: Union[str, None] = "d8e9f0a1b2c3"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _columns(bind, table: str) -> set:
    return {c["name"] for c in sa.inspect(bind).get_columns(table)}


def upgrade() -> None:
    bind = op.get_bind()
    if "weekday_minutes" not in _columns(bind, "season_campaigns"):
        op.add_column("season_campaigns",
                      sa.Column("weekday_minutes", sa.JSON(), nullable=True))
    # Data updates scoped by campaign slug via campaigns/seasons joins.
    base = (
        "FROM season_campaigns sc "
        "JOIN campaigns c ON c.id = sc.campaign_id "
        "JOIN seasons s ON s.id = sc.season_id "
        "WHERE s.status IN ('active', 'planned') AND c.slug = "
    )
    op.execute(
        "UPDATE season_campaigns sc SET scheduled_days = sc.scheduled_days | 32, "
        "weekday_minutes = '{\"5\": 60}'::json " + base + "'project-inventory'")
    op.execute(
        "UPDATE season_campaigns sc SET scheduled_days = sc.scheduled_days | 64, "
        "weekday_minutes = '{\"5\": 150, \"6\": 45}'::json " + base + "'dsa'")
    op.execute(
        "UPDATE season_campaigns sc SET weekday_minutes = '{\"5\": 60}'::json "
        + base + "'communication-leadership'")
    op.execute(
        "UPDATE season_campaigns sc SET scheduled_days = sc.scheduled_days | 64, "
        "weekday_minutes = '{\"6\": 30}'::json " + base + "'ai-engineering'")


def downgrade() -> None:
    bind = op.get_bind()
    base = (
        "FROM season_campaigns sc "
        "JOIN campaigns c ON c.id = sc.campaign_id "
        "JOIN seasons s ON s.id = sc.season_id "
        "WHERE s.status IN ('active', 'planned') AND c.slug = "
    )
    op.execute("UPDATE season_campaigns sc SET scheduled_days = sc.scheduled_days & ~32 "
               + base + "'project-inventory'")
    op.execute("UPDATE season_campaigns sc SET scheduled_days = sc.scheduled_days & ~64 "
               + base + "'dsa'")
    op.execute("UPDATE season_campaigns sc SET scheduled_days = sc.scheduled_days & ~64 "
               + base + "'ai-engineering'")
    if "weekday_minutes" in _columns(bind, "season_campaigns"):
        op.drop_column("season_campaigns", "weekday_minutes")
