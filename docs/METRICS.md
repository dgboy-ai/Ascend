# Metrics — dictionary and definition status

Every displayed number must derive from persisted records by a deterministic definition. This document is the canonical metric dictionary: source, formula, denominator, scope, exclusions, freshness, edge cases, and tests. Definitions marked **Confirmed** were frozen by owner ruling on 2026-12-19 (Part 1 accountability/metrics); items still marked **Open** must not be implemented from examples, screenshots, or intuition. Corrections recompute derived values from amended facts while originals remain accessible (`LIFE-09`); there are no independently incremented client counters.

## Confirmed definitions

| ID | Metric | Definition | Source / scope / exclusions |
|---|---|---|---|
| M-01 | Daily planned effort | Sum of assigned planned-effort minutes for the operational date; displayed as duration | Assignment snapshot for that date (core + assigned recovery `ACCT-05`). Estimate only — never measured study time. |
| M-02 | Daily fulfilment % | `100 × validated assigned ÷ assigned`, one decimal, trailing `.0` trimmed (`0%`, `33.3%`, `66.7%`, `100%`). **Zero assigned ⇒ display “Not applicable”, never `0%` or a division error** | Assigned commitments for the operational date (recovery included when assigned). Measures daily fulfilment, never curriculum mastery. |
| M-03 | Elapsed wall-clock (“Time taken”) | Floor to whole minutes of (closure instant, or now if ongoing) − (start instant) | Persisted UTC instants (`TIME-08`). Late closure includes overnight gaps and is labelled late (`ACCT-02`). Display label is the plain-language “Time taken” with “clock time from start to finish — not study time” (owner ruling 2026-12-19; concept unchanged). Never presented as productive/study time. |
| M-04 | Normal failed attempts | Count of normal validation attempts scoring <2 Yes; report shows the closure-time aggregate | Mission History keeps per-commitment attempts. Excludes correction submissions. Never reduces fulfilment (`LIFE-04`). |
| M-05 | Missions Finished | Count of distinct missions with a recorded closure event in the active season | Regardless of fulfilment outcome (`LIFE-06/07`). Must never be read as fully-fulfilled count. Duplicate closures impossible (`REP-01`). |
| M-06 | Fulfilment outcome | `Fully fulfilled` / `Partially fulfilled` / `Zero validated` per `LIFE-07` | Over assigned commitments at closure. Open/unresolved dates have no outcome. |
| M-07 | Commitment streak | Length of the current run of **consecutive eligible dates with fully fulfilled, closed missions** (assigned recovery included in “fully” per `LIFE-07`). Protected and approved non-working dates are excluded from the eligible sequence — they neither increase nor break the run. Unresolved dates stay **pending** (neither counted nor breaking) until reconciliation finalises them; evaluation is then deterministic by original date. A legitimately excused incomplete eligible day earns no credit and therefore does not continue the run (but is not a failure, `ACCT-06`) | Eligible dates only (`ACCT-07`). Corrections re-evaluate (`LIFE-09`). |
| M-08 | Communication streak | Length of the current run of **consecutive eligible dates with a validated compulsory Communication commitment**, finalised (closed or reconciled) for that date. Protected/non-working pause as in `M-07`; unresolved Communication evidence stays pending until reconciliation | Communication is compulsory core (`LIFE-07`). A day can extend M-08 while breaking M-07 (Communication validated, another core incomplete). |
| M-09 | Daily Involvement heatmap | Per IST operational date, intensity from recorded evidence: **None** = no recorded involvement; **Low** = recorded visit (`VISIT-01`), mission start, or closure, but no validated commitment; **Medium** = ≥1 validated commitment without full fulfilment; **Full** = fully fulfilled closed mission. `Protected` and `Unresolved` are **distinct additional states shown alongside intensity** (owner-approved 2026-12-19: a protected day with voluntary validation shows its evidence intensity under a Protected marker). Future dates and pre-activation dates are out of scope (never intensity None-as-failure). Missing facts are never invented (§3) | Evidence: first visit, start, validations, closure timestamps. App visit alone is Low, never learning progress (`ACCT-07`). Calendar weeks run Monday–Sunday. |
| M-10 | Season Day N / Days Left / adjusted end | **Season Day N** = count of eligible scheduled learning dates from the effective activation date through today inclusive. Protected dates pause the count (today protected ⇒ Day stays at the last eligible count). **Days Left** = total planned eligible scheduled dates in the season − eligible dates elapsed through today (remaining *after* today). **Effective deadline** shifts later by the required eligible learning dates lost to protection; the original roadmap deadline is preserved for comparison. External fixed deadlines never move (`TIME-06`) | Total-days/weekly source comes from the approved season plan (**Open**, `OD-SEA-01/02`) — arithmetic here is frozen, inputs are not. |
| M-11 | Report-list windows | `7 days` = today + previous 6 IST operational dates; `30 days` = today + previous 29; `All` = unbounded. Windows are by mission operational date, inclusive both ends | `REP-04`. Calendar weeks (where used in analytics) run Monday–Sunday. |

## Classification inputs (confirmed definitions; aggregation noted)

| ID | Input | Definition (canonical in Rulebook) |
|---|---|---|
| M-12 | Confirmed-failure events | Commitment-level and day-level tracked separately (`ACCT-06`): acknowledged `Missed` confirms non-fulfilment; legitimate reasons may excuse it for escalation without erasing the record; acknowledged `Unrecorded` earns no credit and is not a confirmed avoidable failure; failed attempts are not missed commitments; recovery-only incompletion is tracked separately and is not a missed core day. Avoidable subsets feed `ACCT-08`. |
| M-13 | Absence-run input | Unexplained missed eligible day per `ACCT-07` (eligible = scheduled in-season date excluding protected and approved non-working days — latter definition **Open**, `OD-ESC-01`; validated core progress resets; protected pauses; app visit alone is not progress; provisional dates reconcile first). Threshold/consequence: `ACCT-09`. |

## Still open — do not implement until ruled

| ID | Metric | What is known | What is open |
|---|---|---|---|
| M-14 | Backlog / Missed / Recovered headline counts | Units confirmed: backlog entries are per outstanding commitment instance (`ACCT-04`); recovery clears exactly one entry (`ACCT-05`); Missed/Unrecorded are distinct final states (`ACCT-03`). | Exact headline aggregation (e.g. Missed Days = distinct confirmed-missed dates) and correction/void effects on displayed counts. |
| M-15 | Protected summary counts | Multiple intervals on one date = one protected day (`PROT-03`); Season Day pauses per eligible protected date (`M-10`). | Whether category tiles count distinct covered dates (current front-end demo choice), intervals, or durations when categories switch mid-date. |
| M-16 | Accountability escalation status | Inputs `M-12`/`M-13`; thresholds/states/restoration in `ACCT-08…10`. | Display details only (where/how status surfaces beyond Today + Discipline requirement). |

## Edge cases that pin the definitions (test these)

- **Protected date between two fully-fulfilled days:** streak run continues across it (`M-07/M-08` pause, not break); Season Day does not advance that date (`M-10`).
- **Legitimately excused incomplete day:** no fulfilment/streak credit, not an avoidable failure, backlog still generated per `ACCT-04` where applicable.
- **Unresolved yesterday with Communication validated, reconciled today as missed for DSA/AI:** Communication streak counts the original date only after reconciliation finalises it; commitment streak breaks at that date (not fully fulfilled).
- **Recovery-only incomplete day (core all validated):** outcome `Partially fulfilled` (3/4, `LIFE-07`) so M-07 does not count the date; M-08 counts it if Communication validated; no missed core day (`M-12`).
- **Voluntary work on a protected date:** evidence is recorded (heatmap intensity may rise) but the date remains `Protected` as primary state and never increments streaks (`PROT-05/06`).
- **Zero assigned commitments** (e.g. protected day with no mandatory assignments): daily fulfilment displays **Not applicable** (`M-02`), heatmap state is Protected, not computed %.
- **Report window boundary:** a report dated today−6 is inside `7 days`; today−7 is outside. `30 days` analogously (today−29 in, today−30 out).
- **Correction flipping an outcome** (partial → fully): derived streaks/counts recompute from amended facts; original report + audit trail remain (§ Freshness).

## Explicitly not measurable in V1 (omit — never invent)

Curriculum mastery, active/productive study minutes, punctuality scores, learning/intelligence scores, XP/achievements. Future measurement requires actual evidence and an explicit definition decision first.

## Freshness and recomputation

Values are calculated from records on meaningful changes/reads (corrections included, `LIFE-09`). Any future cached projection requires documented invalidation and rebuild criteria (`OD-ARC-03`). Sample numbers in screenshots determine nothing.
