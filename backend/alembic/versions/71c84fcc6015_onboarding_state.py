"""onboarding state

Revision ID: 71c84fcc6015
Revises: 3b630e6e6c3b
Create Date: 2026-12-20

Adds persisted onboarding state (user_settings.onboarding_completed/step),
season objectives, and makes seasons.activation_date nullable (draft seasons
have no activation date until explicitly accepted). Presence-aware so fresh
installs (initial revision create_all already includes these) upgrade cleanly.
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

import app.models  # noqa: F401

revision: str = "71c84fcc6015"
down_revision: Union[str, None] = "3b630e6e6c3b"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _columns(table: str) -> dict:
    insp = sa.inspect(op.get_bind())
    if table not in insp.get_table_names():
        return {}
    return {c["name"]: c for c in insp.get_columns(table)}


def upgrade() -> None:
    season_cols = _columns("seasons")
    if "objectives" not in season_cols:
        op.add_column("seasons", sa.Column("objectives", sa.Text(),
                                           nullable=False, server_default=""))
    if season_cols.get("activation_date", {}).get("nullable") is False:
        op.alter_column("seasons", "activation_date", existing_type=sa.DATE(), nullable=True)
    settings_cols = _columns("user_settings")
    if "onboarding_completed" not in settings_cols:
        op.add_column("user_settings", sa.Column(
            "onboarding_completed", sa.Boolean(), nullable=False, server_default=sa.false()))
    if "onboarding_step" not in settings_cols:
        op.add_column("user_settings", sa.Column(
            "onboarding_step", sa.String(length=32), nullable=False, server_default="welcome"))


def downgrade() -> None:
    settings_cols = _columns("user_settings")
    if "onboarding_step" in settings_cols:
        op.drop_column("user_settings", "onboarding_step")
    if "onboarding_completed" in settings_cols:
        op.drop_column("user_settings", "onboarding_completed")
    season_cols = _columns("seasons")
    if season_cols.get("activation_date", {}).get("nullable") is True:
        # Drafts have no activation date; backfill before restoring NOT NULL.
        op.execute("UPDATE seasons SET activation_date = CURRENT_DATE WHERE activation_date IS NULL")
        op.alter_column("seasons", "activation_date", existing_type=sa.DATE(), nullable=False)
    if "objectives" in _columns("seasons"):
        op.drop_column("seasons", "objectives")
