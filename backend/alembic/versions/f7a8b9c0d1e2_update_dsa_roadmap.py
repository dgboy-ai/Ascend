"""Validated Array Hybrid DSA curriculum (Vol.1 + Vol.2)

Revision ID: f7a8b9c0d1e2
Revises: 64b3107f9e49
Create Date: 2026-12-24

Replaces the dsa campaign row content with the owner-shared Infosys SE & DSE
Array Hybrid Mastery curriculum (200 tasks: Vol.1 Master Curriculum 001-100
+ Vol.2 Questions 101-200), validated for beginner->medium progression
(docs/DSA_VALIDATION.md). Updates the existing row in place so
season_campaigns links are preserved. Presence-aware: fresh installs get
this content from the runtime seed instead.
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

import app.models  # noqa: F401

revision: str = "f7a8b9c0d1e2"
down_revision: Union[str, None] = "64b3107f9e49"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

NEW = {'subtitle': 'Independent problem-solving, from Bronze to Legendary.', 'detail': 'Validated Infosys SE & DSE Array Hybrid curriculum (200 tasks — Vol.1 Master Curriculum 001-100 + Vol.2 Questions 101-200): prerequisite-ordered modules from array fundamentals to blind mocks, CORE to TRANSFER to GAP to BLIND with 1/3/7-day revisits. Arrays are the deep track; strings, trees, graphs and wider DP continue on the Bronze-to-Legendary ladder. Full text: docs/DSA_ROADMAP.md; validation: docs/DSA_VALIDATION.md.', 'areas': ['Array Fundamentals & State — in-place transforms, duplicates, state tracking (Vol.1 001-014)', 'Hashing, Sorting & Counting (Vol.1 008-014)', 'Prefix Sums, Range Updates & Windows (Vol.1 015-032)', 'Subarray Reasoning, Greedy & Intervals (Vol.1 033-047)', 'Binary Search & Feasibility (Vol.1 048-053)', 'Stacks, Heaps & Resource Allocation (Vol.1 054-060)', 'Recursion, Combinations & DP — hybrid partition bridge (Vol.1 061-075)', 'Bits, Mathematics & Matrices (Vol.1 076-085)', 'Array Hybrid Transfer Vol.2 — state/prefix/windows/greedy/stacks/DP-bits (101-175)', 'Blind Mocks A-J — timed, no hints (086-100 · 176-200)', 'Beyond Arrays: strings, trees, graphs & wider DP (Bronze-to-Legendary ladder continues)']}
OLD = {'subtitle': 'Independent problem-solving, from Bronze to Legendary.', 'detail': 'Solve independently, recognise patterns, defend correctness and complexity, and revisit until the technique transfers. Existing 200-question resource first; ~375 is a flexible long-term target, not a quota.', 'areas': ['Bronze: arrays, sorting, hashing', 'Silver: prefix sums, sliding windows, two pointers', 'Gold: greedy, binary search, stacks, heaps', 'Platinum: array DP, hybrid patterns, PYQs', 'Diamond: strings, linked lists, trees, graphs, broader DP', 'Master: backtracking, tries, number theory, DSU, range structures', 'Legendary: Amazon-style mixed unseen questions']}


def _apply(values: dict) -> None:
    bind = op.get_bind()
    insp = sa.inspect(bind)
    if "campaigns" not in insp.get_table_names():
        return
    table = sa.Table("campaigns", sa.MetaData(), autoload_with=bind)
    bind.execute(
        table.update().where(table.c.slug == "dsa").values(
            subtitle=values["subtitle"], detail=values["detail"],
            areas=values["areas"], topics=values["areas"]))


def upgrade() -> None:
    _apply(NEW)


def downgrade() -> None:
    _apply(OLD)
