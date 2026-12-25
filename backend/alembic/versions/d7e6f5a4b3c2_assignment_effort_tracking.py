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


def _columns(bind) -> set:
    return {c["name"] for c in sa.inspect(bind).get_columns("mission_assignments")}


def upgrade() -> None:
    # Idempotent: a pooled-connection retry mid-migration can re-enter this
    # revision after a partial apply (observed on Neon pooler 2026-12-24).
    bind = op.get_bind()
    cols = _columns(bind)
    if "focus_started_at" not in cols:
        op.add_column("mission_assignments",
                      sa.Column("focus_started_at", sa.DateTime(timezone=True), nullable=True))
    if "effort_minutes" not in cols:
        op.add_column("mission_assignments",
                      sa.Column("effort_minutes", sa.Integer(), nullable=True))
    if "effort_source" not in cols:
        op.add_column("mission_assignments",
                      sa.Column("effort_source", sa.String(length=32), nullable=True))


def downgrade() -> None:
    bind = op.get_bind()
    cols = _columns(bind)
    if "effort_source" in cols:
        op.drop_column("mission_assignments", "effort_source")
    if "effort_minutes" in cols:
        op.drop_column("mission_assignments", "effort_minutes")
    if "focus_started_at" in cols:
        op.drop_column("mission_assignments", "focus_started_at")
