"""CampusX AI Engineering curriculum (from L1 LLM 101)

Revision ID: 64b3107f9e49
Revises: d4e5f6a7b8c9
Create Date: 2026-12-20

Replaces the ai-engineering campaign row content with the owner-adopted
CampusX roadmap starting at L1 LLM 101 (L0 Software Engineering
Fundamentals excluded from this campaign by owner decision). Updates the
existing row in place so season_campaigns links are preserved. Presence-
aware: fresh installs get this content from the runtime seed instead.
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

import app.models  # noqa: F401

revision: str = "64b3107f9e49"
down_revision: Union[str, None] = "d4e5f6a7b8c9"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

NEW = {'subtitle': 'LLM 101 to production AI in 15 levels: RAG, agents, evals, security, LLMOps, interview prep.', 'detail': 'CampusX AI Engineering Roadmap starting at L1 LLM 101 — L0 Software Engineering Fundamentals is out of scope for this campaign (foundations live in The Foundation campaign). Mental models first, then LLM APIs and orchestration, prompt engineering, RAG, agents, context engineering, evaluations, AI security, system design, LLMOps on AWS, managed platforms, multimodal, fine-tuning, portfolio projects, and interview prep. Every level ends by building. HeroRAG is an immediate project-learning reference.', 'areas': ['L1 · LLM 101 — tokenization, embeddings/attention/transformers, how LLMs learn, inference, sampling, reasoning models, context window, capabilities & failure modes, model landscape, choosing the right model', 'L2 · Working with LLM APIs — conversation state, streaming, LangChain fundamentals, structured outputs, tool calling, designing tools, multi-step workflows, async/concurrency, retries/timeouts/fallbacks, cost & observability', 'L3 · Prompt Engineering — anatomy, zero/few-shot, reasoning & decomposition, system prompts, controlling output, reliability & debugging, versioning/cost/caching, injection basics', 'L4 · RAG — ingestion, chunking, embeddings, similarity & semantic search, vector databases/ANN, sparse & hybrid retrieval, reranking, query transformation/RAG-Fusion, grounding/citations/abstention, deployed RAG application', 'L5 · AI Agents — ReAct/planning/reflection, tools, MCP, memory, multi-agent architectures, LangGraph, sandboxed execution, reliability & failure recovery', 'L6 · Context Engineering — context as a resource, selection & assembly, compression/compaction, memory & state offloading, long-context strategies, tool context, caching, harness engineering', 'L7 · LLM Evaluations — methods & paradigms, offline vs online, benchmarking, custom evals, eval suites & regression testing, RAG evals, agent evals', 'L8 · AI Security — threat model, prompt injection & exfiltration, jailbreaks/guardrails, agent & tool security, RAG knowledge security, PII/secrets, red teaming, governance', 'L9 · AI System Design — design framework, context/knowledge architecture, model routing, latency optimization, caching, reliability & graceful degradation, pipeline orchestration, monitoring/feedback, design document', 'L10 · LLMOps — experiment tracking, prompt versioning, eval release gates, runtime guardrails, serving/containerization, CI/CD, AWS deployment, monitoring/observability, incidents & rollbacks', 'L11 · Managed AI Platforms — Bedrock/Vertex/Azure anatomy, identity/networking/tenancy, regions/compliance, capacity/quota/cost, open-weight platforms, routers & gateways, build-vs-buy, portability/lock-in', 'L12 · Multimodal 101 — vision tokens/documents/generation, audio tokens/STT-TTS/realtime voice, cross-modal retrieval, choosing multimodal models, deep research, on-device/edge', 'L13 · Fine-Tuning — should you fine-tune, data curation, SFT, LoRA/QLoRA, preference tuning/DPO, RFT, distillation, evaluating fine-tunes, serving the adapter', 'L14 · Projects — document Q&A platform, resume to JD screening agent, multi-agent research system, MCP server for a real tool, monitored production API, voice/multimodal build, portfolio & positioning', 'L15 · GenAI Interview Prep — positioning, RAG & agentic scenarios, fine-tuning interviews, LLMOps debugging, system-design interviews, project defense, behavioral communication, full mock loop']}
OLD = {'subtitle': 'Python to production AI: RAG, agents, evaluation, security.', 'detail': 'Build strong Python + backend + AI engineering skills to design, build, evaluate, and deploy real-world AI systems. HeroRAG is an immediate project-learning reference. Ascend itself stays LLM-free in V1.', 'areas': ['Python engineering: typing, decorators, async, logging, pytest', 'Backend: FastAPI, Pydantic, PostgreSQL, Redis, auth', 'ML foundations: NumPy, pandas, sklearn, probability, overfitting', 'Deep learning & LLMs: embeddings, attention, transformers, fine-tuning', 'Production RAG: chunking, hybrid search, reranking, citations', 'Agentic AI: tool calling, MCP, memory, retries', 'Evaluation: golden datasets, precision/recall, tracing, latency, cost', 'AI security: prompt injection, jailbreaks, PII, red-teaming', 'Production deployment: Docker, cloud, monitoring, scalable inference']}


def _apply(values: dict) -> None:
    bind = op.get_bind()
    insp = sa.inspect(bind)
    if "campaigns" not in insp.get_table_names():
        return
    table = sa.Table("campaigns", sa.MetaData(), autoload_with=bind)
    bind.execute(
        table.update().where(table.c.slug == "ai-engineering").values(
            subtitle=values["subtitle"], detail=values["detail"],
            areas=values["areas"], topics=values["areas"]))


def upgrade() -> None:
    _apply(NEW)


def downgrade() -> None:
    _apply(OLD)
