"""push subscriptions table

Revision ID: b2c3d4e5f6a7
Revises: a1b2c3d4e5f6
Create Date: 2027-01-02 01:50:00.000000
"""
from alembic import op
import sqlalchemy as sa


revision = "f8a9b0c1d2e3"
down_revision = "a7b8c9d0e1f2"
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Guarded: the table may already exist if a previous boot stamped past
    # this revision after a failed run. Never crash-loop on re-run.
    bind = op.get_bind()
    if "push_subscriptions" not in sa.inspect(bind).get_table_names():
        op.create_table(
            "push_subscriptions",
            sa.Column("id", sa.Uuid(), nullable=False),
            sa.Column("user_id", sa.Uuid(), nullable=False),
            sa.Column("endpoint", sa.Text(), nullable=False),
            sa.Column("p256dh", sa.Text(), nullable=False),
            sa.Column("auth", sa.Text(), nullable=False),
            sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
            sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
            sa.PrimaryKeyConstraint("id"),
            sa.UniqueConstraint("endpoint"),
        )
    indexes = {ix["name"] for ix in sa.inspect(bind).get_indexes("push_subscriptions")}
    if "ix_push_subscriptions_user_id" not in indexes:
        op.create_index("ix_push_subscriptions_user_id", "push_subscriptions", ["user_id"])


def downgrade() -> None:
    bind = op.get_bind()
    if "push_subscriptions" in sa.inspect(bind).get_table_names():
        op.drop_index("ix_push_subscriptions_user_id", table_name="push_subscriptions")
        op.drop_table("push_subscriptions")
