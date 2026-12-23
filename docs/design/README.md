# Design assets — UI reference manifest

Reviewed UI images live in this directory. A file may be a single screen, a combined multi-panel image, or a spec board covering several states — the manifest maps each slot to its file (and panel, where relevant). **The owner places the files here directly** (per 2026-12-19 instruction, agents do not harvest screenshots from elsewhere). Until a file is placed, its slot below is the reservation for it. Filenames are the owner's as placed; update the File/Status columns in the same commit whenever a file is added or replaced so the manifest stays truthful.

All images are visual references only: sample dates, counts, streaks, and names in them are illustrative, never data. Where an image conflicts with the [Rulebook](../RULEBOOK.md), the Rulebook wins (discrepancies enumerated in [UI/UX §6](../UI_UX.md)). No secrets, tokens, or real private data in this directory.

## Manifest

| ID | File | Page / interaction state | Review outcome recorded in | File status |
|---|---|---|---|---|
| IMG-TODAY-01 | `today-not-started.png` (suggested) | Today — not started (Season 01 Day 1 mock) | UI/UX §2; Decision Log 2026-12-19 (Today display rulings) | Awaiting placement |
| IMG-TODAY-02 | `WhatsApp Image 2026-12-18 at 11.54.09 PM.jpeg` (panel 1) | Today — in progress, encouragement message, Finish secondary | Report-flow review panel 1; UI/UX §2 | Placed 2026-12-19 |
| IMG-TODAY-03 | `WhatsApp Image 2026-12-18 at 11.54.09 PM.jpeg` (panel 2) | Finish mission review/confirm (incomplete variant) | Report-flow panel 2; `LIFE-06`, `REP-*` | Placed 2026-12-19 |
| IMG-TODAY-04 | `WhatsApp Image 2026-12-18 at 11.54.09 PM.jpeg` (panel 3) | Saved Daily Report (partially fulfilled example) | Report-flow panel 3; `REP-01` | Placed 2026-12-19 |
| IMG-TODAY-05 | `WhatsApp Image 2026-12-18 at 11.54.09 PM.jpeg` (whole board) | Five-panel Daily Report flow board (routing illustration) | Decision Log F1–F10; UI/UX §3 | Placed 2026-12-19 |
| IMG-RPT-01 | `WhatsApp Image 2026-12-18 at 11.54.09 PM.jpeg` (panel 5) | Daily Reports browse (All / 7 days / 30 days) | `REP-04` | Placed 2026-12-19 |
| IMG-JRN-01 | `WhatsApp Image 2026-12-18 at 10.40.39 PM.jpeg` (left panel) | Journal — entry list | UI/UX §5; scope Open (`OD-JRN-*`) | Placed 2026-12-19 (combined image) |
| IMG-JRN-02 | `WhatsApp Image 2026-12-18 at 10.40.39 PM.jpeg` (right panel) | Journal — new-entry editor | UI/UX §5; scope Open (`OD-JRN-*`) | Placed 2026-12-19 (combined image) |
| IMG-MON-01 | `WhatsApp Image 2026-12-18 at 10.40.43 PM.jpeg` | Monitor — Overview tab | Monitor review; `M-05`, `M-10` Open | Placed 2026-12-19 |
| IMG-MON-02 | `WhatsApp Image 2026-12-18 at 10.40.44 PM.jpeg` | Monitor — Activity tab (today snapshot + recent activity) | Monitor review; Q1 routing | Placed 2026-12-19 |
| IMG-MON-03 | `monitor-discipline.png` (suggested) | Monitor — Discipline tab (streak cards + detail cards) | Monitor review; `M-07…09` Open | Awaiting placement |
| IMG-MOD-01 | `discipline-daily-involvement-modal.png` (suggested) | Discipline modal — Daily Involvement heatmap + day detail | UI/UX §4; `M-09` Open | Awaiting placement |
| IMG-MOD-02 | `discipline-accountability-modal.png` (suggested) | Discipline modal — Accountability tabs (mock affordances superseded) | UI/UX §4; `ACCT-*` | Awaiting placement |
| IMG-MOD-03 | `WhatsApp Image 2026-12-18 at 10.40.45 PM.jpeg` | Discipline modal — Protected Time history | UI/UX §4; `PROT-*`, `M-15` Open | Placed 2026-12-19 |
| IMG-CAMP-01 | `campaigns-overview.png` (suggested) | Campaigns — active season/campaigns | `plan.txt` §12; chapter-progress mocks superseded | Awaiting placement |
| IMG-CAMP-02 | `campaign-details.png` (suggested) | Project Ascend — campaign details overlay | `plan.txt` §12; progress/difficulty mocks superseded | Awaiting placement |
| IMG-SID-01 | `WhatsApp Image 2026-12-18 at 10.40.40 PM.jpeg` | Sidebar — final design & interaction spec board (closed/dragging/open, states, checklist) | UI/UX §5; values tracked in `OD-UX-05` | Placed 2026-12-19 |
| IMG-VAL-01 | `WhatsApp Image 2026-12-18 at 10.40.41 PM.jpeg` | Validation — three-step Yes/No flow + pass/fail outcomes | Interaction pattern accepted; wording/titles superseded by `LIFE-04` (campaign-level questions, `Validated` labels) | Placed 2026-12-19 |

## Slots for references not yet supplied

Reserve, do not fabricate: Today not-started standalone; Monitor Discipline main tab; Daily Involvement and Accountability modals; completed Today; unresolved/reconciliation Today; protected-active Today and activation controls; Mission History list/day detail; report amendment flow; streak detail modal contents; first-launch onboarding; Profile; Settings; Notifications list. Add rows here (next free `IMG-*` slot in sequence) when the owner places each file, and record the review outcome in [UI/UX](../UI_UX.md) / [Decision Log](../DECISION_LOG.md) in the same change.

## Naming convention (for future placements)

`<page>-<state-or-interaction>.png` (lowercase, hyphens), e.g. `today-unresolved-reconciliation.png`, `monitor-discipline-streak-modal.png`. Keep the manifest ID stable even if a file is replaced by a newer revision; note revision date in the Status column.
