"""Drop dormant dsa_first_lock column (lock removed 2026-12-31, field unused)

Revision ID: a7b8c9d0e1f2
Revises: f6a7b8c9d0e1
Create Date: 2027-01-02

The DSA-first lock logic was removed in Dec 2026; the column and settings
field lingered dormant. This drops the column. Push code before applying.
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "a7b8c9d0e1f2"
down_revision: Union[str, None] = "f6a7b8c9d0e1"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _columns(bind, table: str) -> set:
    return {c["name"] for c in sa.inspect(bind).get_columns(table)}


def upgrade() -> None:
    bind = op.get_bind()
    if "dsa_first_lock" in _columns(bind, "user_settings"):
        op.drop_column("user_settings", "dsa_first_lock")


def downgrade() -> None:
    bind = op.get_bind()
    if "dsa_first_lock" not in _columns(bind, "user_settings"):
        op.add_column("user_settings", sa.Column(
            "dsa_first_lock", sa.Boolean(), nullable=False, server_default=sa.false()))
