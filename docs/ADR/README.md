# Architecture Decision Records (ADR index)

**Accepted:** [ADR-0001](0001-accepted-stack-and-postgresql.md) — technology stack direction, incl. PostgreSQL from the start (design still Open). Product behaviour is canonical in the [Rulebook](../RULEBOOK.md); this directory holds only *architecture* decisions, each recorded after explicit owner approval of alternatives and consequences.

## Process

1. Proposal drafted here as `ADR-NNNN-<slug>.md` with status **Proposed**.
2. Owner reviews trade-offs and failure modes; approval moves status to **Accepted** (with date) — rejected/superseded ADRs stay for history.
3. Implementation follows accepted ADRs only. Product-rule changes go in the Rulebook + [Decision Log](../DECISION_LOG.md), not ADRs.

## Candidate decisions awaiting ADRs (all Open/Proposed — see [Open Decisions](../OPEN_DECISIONS.md))

- Deployment shape and hosting — `OD-ARC-02` (database technology resolved in ADR-0001)
- Authentication/session mechanism for the single owner — `OD-ARC-02`
- Offline scope and sync/reconciliation mechanism — `OD-ARC-01`
- Worker/job mechanism and durability guarantees — `OD-ARC-03`
- Push delivery stack and device verification — `OD-NOT-01`, `OD-ARC-02`
- Backup/restore, export/deletion/reset approach — `OD-ARC-04`
- Observability stack and alerting — `OD-ARC-05`
- Framework/library versions and CI/delivery pipeline — `OD-ARC-06`

The proposed stack in [Architecture](../ARCHITECTURE.md) is input to these ADRs, not a substitute for them.
