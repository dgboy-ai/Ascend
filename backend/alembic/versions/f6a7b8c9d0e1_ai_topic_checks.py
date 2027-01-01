"""AI topic subchecks storage (owner decision 2027-01-02, topic-first planning)

Revision ID: f6a7b8c9d0e1
Revises: e5f6a7b8c9d0
Create Date: 2027-01-02

Creates ai_topic_checks (one row per ticked subcheck of a topic in the
frontend-defined CampusX queue). Push code before applying to live DB.
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "f6a7b8c9d0e1"
down_revision: Union[str, None] = "e5f6a7b8c9d0"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    if "ai_topic_checks" not in sa.inspect(bind).get_table_names():
        op.create_table(
            "ai_topic_checks",
            sa.Column("id", sa.Uuid(), primary_key=True),
            sa.Column("user_id", sa.Uuid(), sa.ForeignKey("users.id"), nullable=False),
            sa.Column("topic_key", sa.String(32), nullable=False),
            sa.Column("check_key", sa.String(32), nullable=False),
            sa.Column("created_at", sa.DateTime(timezone=True), nullable=False,
                      server_default=sa.func.now()),
            sa.UniqueConstraint("user_id", "topic_key", "check_key"),
        )


def downgrade() -> None:
    bind = op.get_bind()
    if "ai_topic_checks" in sa.inspect(bind).get_table_names():
        op.drop_table("ai_topic_checks")
