"""owner recovery codes

Revision ID: 3b630e6e6c3b
Revises: 57dc8740c81f
Create Date: 2026-12-20

Adds owner_recovery_codes (forgot-password recovery codes). Also adds
backlog_items.planned_minutes and mission_assignments.backlog_item_id/
FK for databases created before those columns existed (the initial
revision's create_all already includes them on fresh installs), so every
step here is presence-aware.
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

import app.models  # noqa: F401

revision: str = "3b630e6e6c3b"
down_revision: Union[str, None] = "57dc8740c81f"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _inspector():
    return sa.inspect(op.get_bind())


def _has_column(table: str, column: str) -> bool:
    insp = _inspector()
    if table not in insp.get_table_names():
        return False
    return column in {c["name"] for c in insp.get_columns(table)}


def _has_fk(table: str, column: str) -> bool:
    insp = _inspector()
    if table not in insp.get_table_names():
        return False
    return any(column in fk.get("constrained_columns", [])
               for fk in insp.get_foreign_keys(table))


def upgrade() -> None:
    insp = _inspector()
    if "owner_recovery_codes" not in insp.get_table_names():
        op.create_table(
            "owner_recovery_codes",
            sa.Column("id", app.models.UUIDType(length=36), nullable=False),
            sa.Column("user_id", app.models.UUIDType(length=36), nullable=False),
            sa.Column("code_hash", sa.Text(), nullable=False),
            sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
            sa.Column("used_at", sa.DateTime(timezone=True), nullable=True),
            sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
            sa.PrimaryKeyConstraint("id"),
            sa.UniqueConstraint("user_id"),
        )
    if not _has_column("backlog_items", "planned_minutes"):
        op.add_column("backlog_items", sa.Column("planned_minutes", sa.Integer(), nullable=True))
    if not _has_column("mission_assignments", "backlog_item_id"):
        op.add_column("mission_assignments",
                      sa.Column("backlog_item_id", app.models.UUIDType(length=36), nullable=True))
    if not _has_fk("mission_assignments", "backlog_item_id"):
        op.create_foreign_key(None, "mission_assignments", "backlog_items",
                              ["backlog_item_id"], ["id"])


def downgrade() -> None:
    insp = _inspector()
    if "mission_assignments" in insp.get_table_names():
        for fk in insp.get_foreign_keys("mission_assignments"):
            if "backlog_item_id" in fk.get("constrained_columns", []):
                op.drop_constraint(fk["name"], "mission_assignments", type_="foreignkey")
                break
    if _has_column("mission_assignments", "backlog_item_id"):
        op.drop_column("mission_assignments", "backlog_item_id")
    if _has_column("backlog_items", "planned_minutes"):
        op.drop_column("backlog_items", "planned_minutes")
    if "owner_recovery_codes" in insp.get_table_names():
        op.drop_table("owner_recovery_codes")
