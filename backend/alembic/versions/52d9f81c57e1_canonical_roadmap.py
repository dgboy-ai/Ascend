"""canonical roadmap campaigns

Revision ID: 52d9f81c57e1
Revises: c7d8e9f0a1b2
Create Date: 2026-12-20

Corrects the seeded campaign catalogue to the exact ten Project Ascend
campaigns from docs/CURRICULUM.md (The Foundation, DSA Mastery, AI
Engineering, Amazon-Level Engineering, AWS Cloud, Core CS & Aptitude,
Communication & Leadership, AI-Assisted Development, Project Inventory,
Side Quests). The previously seeded list (C++ & REST APIs, Web Development,
Personal Brand, ...) was never approved. Python is primary; backend/REST
lives in AI Engineering (FastAPI). Season-referenced rows (DSA, AI,
Communication) are remapped semantically so season_campaigns links stay
correct. Presence-aware for fresh installs (runtime seeding owns fresh DBs).
"""
from typing import Sequence, Union
import uuid as _uuid

from alembic import op
import sqlalchemy as sa

import app.models  # noqa: F401

revision: str = "52d9f81c57e1"
down_revision: Union[str, None] = "c7d8e9f0a1b2"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

CANONICAL = [{'slug': 'foundation', 'title': 'The Foundation', 'color': 'amber', 'subtitle': 'Exams protected, fundamentals clear, tools in place.', 'detail': 'Strong roots first: protect academics and CGPA during exams, build rock-solid Python fundamentals, and get organised with Git, Linux, and a clean workspace.', 'areas': ['Protect academics: examinations and CGPA first', 'Python fundamentals and clean coding habits', 'Time & space complexity thinking', 'Arrays, sorting & hashing foundations', 'Git & Linux essentials', 'Organised workspace: VS Code, notes, revision habits']}, {'slug': 'dsa', 'title': 'DSA Mastery', 'color': 'amber', 'subtitle': 'Independent problem-solving, from Bronze to Legendary.', 'detail': 'Solve independently, recognise patterns, defend correctness and complexity, and revisit until the technique transfers. Existing 200-question resource first; ~375 is a flexible long-term target, not a quota.', 'areas': ['Bronze: arrays, sorting, hashing', 'Silver: prefix sums, sliding windows, two pointers', 'Gold: greedy, binary search, stacks, heaps', 'Platinum: array DP, hybrid patterns, PYQs', 'Diamond: strings, linked lists, trees, graphs, broader DP', 'Master: backtracking, tries, number theory, DSU, range structures', 'Legendary: Amazon-style mixed unseen questions']}, {'slug': 'ai-engineering', 'title': 'AI Engineering', 'color': 'violet', 'subtitle': 'Python to production AI: RAG, agents, evaluation, security.', 'detail': 'Build strong Python + backend + AI engineering skills to design, build, evaluate, and deploy real-world AI systems. HeroRAG is an immediate project-learning reference. Ascend itself stays LLM-free in V1.', 'areas': ['Python engineering: typing, decorators, async, logging, pytest', 'Backend: FastAPI, Pydantic, PostgreSQL, Redis, auth', 'ML foundations: NumPy, pandas, sklearn, probability, overfitting', 'Deep learning & LLMs: embeddings, attention, transformers, fine-tuning', 'Production RAG: chunking, hybrid search, reranking, citations', 'Agentic AI: tool calling, MCP, memory, retries', 'Evaluation: golden datasets, precision/recall, tracing, latency, cost', 'AI security: prompt injection, jailbreaks, PII, red-teaming', 'Production deployment: Docker, cloud, monitoring, scalable inference']}, {'slug': 'amazon-level-engineering', 'title': 'Amazon-Level Engineering', 'color': 'blue', 'subtitle': 'Clean code, OOP/SOLID, LLD and system design at Amazon level.', 'detail': 'Engineer like a professional: clean code, testing, object-oriented design, design patterns, low-level design, and systems that scale and tolerate failure.', 'areas': ['Git, Linux, testing, clean code', 'OOP: encapsulation, inheritance, abstraction, polymorphism', 'SOLID, DRY, KISS; patterns: Factory, Strategy, Observer, Builder, Singleton, Adapter', 'LLD: classes, interfaces, extensibility', 'System design: load balancing, caching, queues, replication, sharding', 'Consistency, idempotency, retries, fault tolerance', 'Challenges: parking lot, library, cart, notifications, URL shortener, rate limiter, job queue, AI inference API']}, {'slug': 'aws-cloud', 'title': 'AWS Cloud', 'color': 'sky', 'subtitle': 'Practical cloud skill: secure, cost-aware, hands-on.', 'detail': "Use AWS Skill Builder practically (not certificates alone): build, secure, and operate cloud infrastructure with least privilege and billing alerts, and delete what you don't use.", 'areas': ['Console/CLI, IAM, billing', 'EC2/SSH, S3, VPC', 'RDS, DynamoDB', 'Lambda / API Gateway, ECS', 'SQS/SNS, CloudWatch', 'KMS / Secrets Manager, infrastructure as code']}, {'slug': 'core-cs-aptitude', 'title': 'Core CS & Aptitude', 'color': 'slate', 'subtitle': 'DBMS, OS, networks and aptitude: the interview core.', 'detail': 'Master the computer-science fundamentals and aptitude that service-based and product interviews depend on, while independent coding stays central.', 'areas': ['DBMS: keys, normalisation, ACID, indexes', 'SQL: joins, grouping, subqueries, CTEs, window functions', 'OS: processes, threads, scheduling, deadlocks', 'Networks: TCP/UDP, HTTP, DNS, OSI, REST', 'Quantitative aptitude: percentages, ratios, time-work, probability', 'Reasoning, verbal, pseudocode and written English']}, {'slug': 'communication-leadership', 'title': 'Communication & Leadership', 'color': 'emerald', 'subtitle': 'Speak clearly, explain simply, defend decisions.', 'detail': "Fluency, clarity, and controlled delivery: concise explanations, strategic pauses, and confident project storytelling. Repetition over variety. Amazon's Leadership Principles are study content here. Never invent metrics.", 'areas': ['60-second introduction', 'Explain a concept simply', 'Explain a project without notes', 'Think aloud on DSA', 'Defend engineering decisions', 'Realistic mock interviews', '8-12 genuine STAR stories (later 20-30)']}, {'slug': 'ai-assisted-development', 'title': 'AI-Assisted Development', 'color': 'violet', 'subtitle': 'generate selectively, review, test, debug, deploy.', 'detail': 'A working method, not a tracked campaign: use AI tools for speed without surrendering understanding. DSA hints only after an independent attempt; verification is mandatory on everything.', 'areas': ['Requirements to design to generate selectively', 'Review every generated change', 'Test, debug, then deploy', 'Agents for review, refactoring and testing', 'Agent output never substitutes for understanding']}, {'slug': 'project-inventory', 'title': 'Project Inventory', 'color': 'orange', 'subtitle': 'Upgrade what exists. No unnecessary new projects.', 'detail': 'Demonstrate software engineering, AI, cloud, system design, testing, teamwork, and ownership through three real projects, deepened rather than multiplied.', 'areas': ['Bastion Shield: mechanisms, automated tests, MCP, threat model', 'HeroRAG: hybrid retrieval, golden dataset, regression tests, quality/latency/cost', 'SwasthAI: architecture, safety, API tests, deployment docs and defence']}, {'slug': 'side-quests', 'title': 'Side Quests', 'color': 'rose', 'subtitle': 'Opportunities around the mission: never at its expense.', 'detail': 'Fetch the opportunities that appear: hackathons, internships, open source, college life. Protect sleep, health, friendships, and guilt-free rest.', 'areas': ['Hackathons roughly every 4 to 6 weeks when appropriate (AI eval, security, backend, cloud)', 'Internships: twice-weekly search (AI, backend, SDE)', 'Open source: docs and bug fixes first, then meaningful contributions', 'College, clubs, IEEE, networking', 'Gaming, movies, friends: enjoyed without guilt', 'Sleep, exercise, meals, flexible recovery days']}]

OLD_TO_NEW = {'foundations-ai-ml': 'foundation', 'dsa': 'dsa', 'ai-engineering': 'ai-engineering', 'web-development': 'amazon-level-engineering', 'cpp-rest': 'aws-cloud', 'communication': 'communication-leadership', 'computer-science': 'core-cs-aptitude', 'system-design': 'ai-assisted-development', 'placement-core': 'project-inventory', 'personal-brand': 'side-quests'}
OLD_TITLES = {'foundations-ai-ml': 'AI/ML Foundations', 'dsa': 'Data Structures & Algorithms', 'ai-engineering': 'AI Engineering', 'web-development': 'Web Development', 'cpp-rest': 'C++ & REST APIs', 'communication': 'Communication', 'computer-science': 'Computer Science Core', 'system-design': 'System Design', 'placement-core': 'Placement Core', 'personal-brand': 'Personal Brand'}
NEW_TO_OLD = {v: k for k, v in OLD_TO_NEW.items()}


def _campaigns_table(bind):
    return sa.Table("campaigns", sa.MetaData(), autoload_with=bind)


def upgrade() -> None:
    bind = op.get_bind()
    insp = sa.inspect(bind)
    if "campaigns" not in insp.get_table_names():
        return
    version_id = bind.execute(
        sa.text("SELECT id FROM curriculum_versions WHERE version_no = 1")
    ).scalar()
    if version_id is None:
        return
    table = _campaigns_table(bind)
    existing = {row.slug for row in bind.execute(sa.select(table.c.slug)).all()}
    for i, c in enumerate(CANONICAL):
        values = dict(
            title=c["title"], subtitle=c.get("subtitle", ""), detail=c["detail"],
            color=c["color"], areas=c["areas"], topics=c.get("topics", c["areas"]),
            sort_order=i,
        )
        target = c["slug"]
        source_old = NEW_TO_OLD.get(target)
        if target in existing:
            bind.execute(table.update().where(table.c.slug == target).values(**values))
        elif source_old in existing:
            bind.execute(table.update().where(table.c.slug == source_old).values(slug=target, **values))
            existing.discard(source_old)
            existing.add(target)
        else:
            bind.execute(table.insert().values(
                id=_uuid.uuid4(), curriculum_version_id=version_id,
                slug=target, **values))
            existing.add(target)


def downgrade() -> None:
    bind = op.get_bind()
    insp = sa.inspect(bind)
    if "campaigns" not in insp.get_table_names():
        return
    table = _campaigns_table(bind)
    existing = {row.slug for row in bind.execute(sa.select(table.c.slug)).all()}
    for i, (old_slug, new_slug) in enumerate(OLD_TO_NEW.items()):
        if new_slug in existing and old_slug != new_slug:
            bind.execute(table.update().where(table.c.slug == new_slug).values(
                slug=old_slug, title=OLD_TITLES[old_slug], sort_order=i))
