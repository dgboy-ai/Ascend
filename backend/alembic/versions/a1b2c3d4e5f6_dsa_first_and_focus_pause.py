"""dsa first lock, task tracker, and focus pause

Revision ID: a1b2c3d4e5f6
Revises: d7e6f5a4b3c2
Create Date: 2026-12-28 09:30:00.000000
"""
from alembic import op
import sqlalchemy as sa


revision = "a1b2c3d4e5f6"
down_revision = "d7e6f5a4b3c2"
branch_labels = None
depends_on = None


def _columns(bind, table: str) -> set:
    return {c["name"] for c in sa.inspect(bind).get_columns(table)}


def upgrade() -> None:
    # Idempotent (same pattern as d7e6f5a4b3c2): the initial revision
    # create_all()s from current models metadata on fresh installs, so
    # these columns may already exist; on production they are added here.
    bind = op.get_bind()
    user_cols = _columns(bind, "user_settings")
    if "dsa_first_lock" not in user_cols:
        op.add_column(
            "user_settings",
            sa.Column("dsa_first_lock", sa.Boolean(), nullable=False, server_default=sa.false()),
        )
    if "dsa_current_task_num" not in user_cols:
        op.add_column(
            "user_settings",
            sa.Column("dsa_current_task_num", sa.Integer(), nullable=False, server_default="1"),
        )
    assignment_cols = _columns(bind, "mission_assignments")
    if "focus_paused_at" not in assignment_cols:
        op.add_column(
            "mission_assignments",
            sa.Column("focus_paused_at", sa.DateTime(timezone=True), nullable=True),
        )
    if "focus_accumulated_seconds" not in assignment_cols:
        op.add_column(
            "mission_assignments",
            sa.Column("focus_accumulated_seconds", sa.Integer(), nullable=False, server_default="0"),
        )


def downgrade() -> None:
    bind = op.get_bind()
    assignment_cols = _columns(bind, "mission_assignments")
    if "focus_accumulated_seconds" in assignment_cols:
        op.drop_column("mission_assignments", "focus_accumulated_seconds")
    if "focus_paused_at" in assignment_cols:
        op.drop_column("mission_assignments", "focus_paused_at")
    user_cols = _columns(bind, "user_settings")
    if "dsa_current_task_num" in user_cols:
        op.drop_column("user_settings", "dsa_current_task_num")
    if "dsa_first_lock" in user_cols:
        op.drop_column("user_settings", "dsa_first_lock")
