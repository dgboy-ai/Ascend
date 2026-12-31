"""2027 resolution text + Commit45 self-report (owner decision 2027-01-01)

Revision ID: d8e9f0a1b2c3
Revises: c3d4e5f6a7b8
Create Date: 2027-01-01

Adds user_settings.resolution_text and the commit45_days table
(per-day self-solved / learned-via-video counts, max 4/day).
Push code before applying this migration to the live DB.
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "d8e9f0a1b2c3"
down_revision: Union[str, None] = "c3d4e5f6a7b8"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _columns(bind, table: str) -> set:
    return {c["name"] for c in sa.inspect(bind).get_columns(table)}


def upgrade() -> None:
    bind = op.get_bind()
    if "resolution_text" not in _columns(bind, "user_settings"):
        op.add_column("user_settings", sa.Column(
            "resolution_text", sa.Text(), nullable=False, server_default=""))
    tables = sa.inspect(bind).get_table_names()
    if "commit45_days" not in tables:
        op.create_table(
            "commit45_days",
            sa.Column("id", sa.Uuid(), primary_key=True),
            sa.Column("user_id", sa.Uuid(), sa.ForeignKey("users.id"), nullable=False),
            sa.Column("day", sa.Date(), nullable=False),
            sa.Column("self_count", sa.Integer(), nullable=False, server_default="0"),
            sa.Column("learned_count", sa.Integer(), nullable=False, server_default="0"),
            sa.Column("created_at", sa.DateTime(timezone=True), nullable=False,
                      server_default=sa.func.now()),
            sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False,
                      server_default=sa.func.now()),
            sa.UniqueConstraint("user_id", "day"),
        )


def downgrade() -> None:
    bind = op.get_bind()
    tables = sa.inspect(bind).get_table_names()
    if "commit45_days" in tables:
        op.drop_table("commit45_days")
    if "resolution_text" in _columns(bind, "user_settings"):
        op.drop_column("user_settings", "resolution_text")
