# Project Ascend — Master Plan

- **Status:** Product discovery and engineering design. **Implementation is not authorized.**
- **Documentation baseline:** 19 December 2026 (IST), reconciling owner-supplied `plan.txt` v0.4 with design rulings made in conversation through the E1/E2 accountability definitions.
- **Owner:** Divyansh Gupta (see [Curriculum](docs/CURRICULUM.md)).
- **Source snapshot:** `plan.txt` at the repository root is retained unchanged for provenance. This file and `docs/` are the working canonical documentation set. Where `plan.txt` and later conversation rulings differ, the later ruling is recorded as canonical and the discrepancy is listed in [Decision Log](docs/DECISION_LOG.md#reconciliation-discrepancies-plan-v04-vs-conversation) instead of being silently merged.

## Status vocabulary (used in every document)

| Status | Meaning |
|---|---|
| **Confirmed** | Owner decision recorded in discussion; preserve unless explicitly revised. |
| **Proposed** | Recommendation in `plan.txt` or by an agent; awaiting explicit owner approval. Not an implementation contract. |
| **Open** | Unresolved question or missing input. Recorded in [Open Decisions](docs/OPEN_DECISIONS.md); do not invent an answer. |
| **Future** | Explicitly excluded from V1 unless deliberately promoted later. |

## Canonical documents — read these, do not duplicate their rules elsewhere

| Document | Owns (single source of truth) |
|---|---|
| [Product Spec](docs/PRODUCT_SPEC.md) | Scope, page inventory, user workflows, state visibility |
| [UI/UX](docs/UI_UX.md) | Screen/state references, interactions, shell and visual system, screenshot discrepancies |
| [Rulebook](docs/RULEBOOK.md) | All behavioural rules with stable IDs: lifecycle, time, protection, accountability, reporting |
| [Curriculum](docs/CURRICULUM.md) | Owner roadmap, campaigns, seasons, learning content boundaries |
| [Metrics](docs/METRICS.md) | Metric dictionary: confirmed definitions only; formulas still open where marked |
| [Open Decisions](docs/OPEN_DECISIONS.md) | Every unresolved question, proposal, dependency and gate |
| [Decision Log](docs/DECISION_LOG.md) | Dated rulings, rationale, and plan-vs-conversation reconciliation |
| [Test Plan](docs/TEST_PLAN.md) | Acceptance scenarios mapped to rule/metric IDs (not yet executed) |
| [Architecture](docs/ARCHITECTURE.md) | Stack direction **accepted** (ADR-0001); detailed design **not frozen**; see gate below |
| [ADR index](docs/ADR/README.md) | No accepted ADRs yet; process for recording future architecture decisions |
| [Design assets](docs/design/README.md) | Manifest associating owner-placed UI images to page/interaction state |

Database schemas, API contracts, restoration/export details, and unresolved metric formulas are deliberately **not** finalized in this baseline.

## Product in one paragraph

Ascend is a private, single-owner, mobile-first operating system for executing Project Ascend (roadmap to May 2028): Build → Learn → Practise → Validate → Reflect → Improve → Repeat. It is time-aware and rule-based: campaign-level daily commitments, one mission clock, honest three-question validation, closure reports, protected modes, reconciliation, bounded recovery, and Monitor metrics derived only from persisted records. Full scope and non-goals: [Product Spec §1–2](docs/PRODUCT_SPEC.md).

## Current confirmed core (detail lives in the Rulebook)

- Daily mission lifecycle (start → validate → close → report) with outcomes `Fully fulfilled / Partially fulfilled / Zero validated` — `LIFE-*` in [Rulebook](docs/RULEBOOK.md).
- Frozen IST midnight operational day; UTC instants displayed in IST; hybrid catch-up processing — `TIME-*`.
- Manual Protected Time (Holiday / Examination / Assignment / College), one engine, date-level eligibility — `PROT-*`.
- Provisional day classifications, mandatory reconciliation before the next normal Start, idempotent backlog, capacity-capped distinct recovery — `ACCT-*`.
- Accountability failure/absence **definitions** E1/E2 are confirmed; thresholds and consequences are still open — `ACCT-06`, `ACCT-07`, [Open Decisions](docs/OPEN_DECISIONS.md).
- Monitor presentation layer (Overview / Activity incl. Mission History + Daily Reports / Discipline modals) is frozen as layout; its numbers await [Metrics](docs/METRICS.md).

## Delivery gates (implementation sequence, pending owner go-ahead)

0. **This documentation baseline** — reconcile and review.
1. Escalation thresholds/consequences (E3–E5) and metrics formulas.
2. Season planning approval (dates, weekly eligibility, capacity, transitions).
3. Architecture freeze: ADRs, data model, API/read-model contracts, offline/auth/deployment decisions.
4. Vertical slice: season activation → Today → start → validate → close/report → reload.
5. Reconciliation/recovery/protection, worker, Monitor completion, Journal and settings completion.
6. Deployment verification: backups/restore drills, device install/push, security checks — only after explicit approval.

## Outstanding gates at this baseline

Escalation thresholds and consequences, metric formulas, season dates/weekly eligibility, Journal scope (J1–J6), remaining UI references, notifications detail, and all architecture/data/API decisions remain **Open** or **Proposed**. The authoritative list is [Open Decisions](docs/OPEN_DECISIONS.md); nothing there may be silently decided during implementation.

## Maintenance rule

When a design discussion concludes, update the canonical owning document (above) in the same session, add the ruling to the [Decision Log](docs/DECISION_LOG.md), and move affected items in [Open Decisions](docs/OPEN_DECISIONS.md). Other documents link to the owning document instead of restating its rules.
