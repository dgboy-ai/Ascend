"""season created_at

Revision ID: c7d8e9f0a1b2
Revises: 71c84fcc6015
Create Date: 2026-12-20

Adds seasons.created_at (deterministic draft ordering during onboarding).
Presence-aware: fresh installs already carry the column via the initial
revision's create_all.
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

import app.models  # noqa: F401

revision: str = "c7d8e9f0a1b2"
down_revision: Union[str, None] = "71c84fcc6015"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _has_column(table: str, column: str) -> bool:
    insp = sa.inspect(op.get_bind())
    if table not in insp.get_table_names():
        return False
    return column in {c["name"] for c in insp.get_columns(table)}


def upgrade() -> None:
    if not _has_column("seasons", "created_at"):
        op.add_column("seasons", sa.Column(
            "created_at", sa.DateTime(timezone=True), nullable=False,
            server_default=sa.text("now()")))


def downgrade() -> None:
    if _has_column("seasons", "created_at"):
        op.drop_column("seasons", "created_at")
