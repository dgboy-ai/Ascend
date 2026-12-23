"""performance indexes

Revision ID: d4e5f6a7b8c9
Revises: 52d9f81c57e1
Create Date: 2026-12-20

Adds B-tree indexes for hot foreign-key / filter / ordering paths
(Postgres does not auto-index FK columns). Presence-aware: fresh installs
already carry these indexes via the initial revision's create_all.
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

import app.models  # noqa: F401

revision: str = "d4e5f6a7b8c9"
down_revision: Union[str, None] = "52d9f81c57e1"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

INDEXES = [
    ("ix_missions_user_state", "missions", ["user_id", "state"]),
    ("ix_daily_reports_generated", "daily_reports", ["generated_at"]),
    ("ix_backlog_state_created", "backlog_items", ["state", "created_at"]),
    ("ix_backlog_source_mission", "backlog_items", ["source_mission_id"]),
    ("ix_failure_mission", "failure_events", ["mission_id"]),
    ("ix_failure_occurred_status", "failure_events", ["occurred_date", "status"]),
    ("ix_episodes_user_status", "accountability_episodes", ["user_id", "status"]),
    ("ix_journal_user_updated", "journal_entries", ["user_id", "updated_at"]),
    ("ix_notifications_due", "notifications", ["state", "scheduled_for"]),
    ("ix_audit_user_created", "audit_events", ["user_id", "created_at"]),
]


def upgrade() -> None:
    insp = sa.inspect(op.get_bind())
    tables = set(insp.get_table_names())
    for name, table, columns in INDEXES:
        if table not in tables:
            continue
        existing = {ix["name"] for ix in insp.get_indexes(table)}
        if name not in existing:
            op.create_index(name, table, columns)


def downgrade() -> None:
    insp = sa.inspect(op.get_bind())
    tables = set(insp.get_table_names())
    for name, table, _columns in INDEXES:
        if table in tables and name in {ix["name"] for ix in insp.get_indexes(table)}:
            op.drop_index(name, table_name=table)
