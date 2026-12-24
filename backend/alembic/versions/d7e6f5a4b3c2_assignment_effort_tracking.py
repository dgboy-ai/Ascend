"""Per-task effort tracking on mission assignments

Revision ID: d7e6f5a4b3c2
Revises: c6d5b4a39281
Create Date: 2026-12-24

Owner decision 2026-12-24: record when focused work on a task starts
(focus_started_at, first tap wins) and the effort minutes at validation
(effort_minutes + effort_source "focus"|"sequential"), so reports can
flag tasks finished in less than their planned minutes. Visibility only:
effort never changes mission outcome. Existing validated rows keep NULL
effort (reported as "untracked").
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "d7e6f5a4b3c2"
down_revision: Union[str, None] = "c6d5b4a39281"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("mission_assignments",
                  sa.Column("focus_started_at", sa.DateTime(timezone=True), nullable=True))
    op.add_column("mission_assignments",
                  sa.Column("effort_minutes", sa.Integer(), nullable=True))
    op.add_column("mission_assignments",
                  sa.Column("effort_source", sa.String(length=32), nullable=True))


def downgrade() -> None:
    op.drop_column("mission_assignments", "effort_source")
    op.drop_column("mission_assignments", "effort_minutes")
    op.drop_column("mission_assignments", "focus_started_at")
