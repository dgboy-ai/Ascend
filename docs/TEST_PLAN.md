# Test Plan

Acceptance scenarios mapped to canonical rule/metric IDs. **Nothing here has been executed** — implementation is not authorized. Tests use synthetic data only, an injected/fake clock, and (when built) real PostgreSQL transaction/race tests plus frontend component and mobile-viewport end-to-end tests. This plan records *what must be true*, mapped to the [Rulebook](RULEBOOK.md); it finalizes no test framework or CI choices (`OD-ARC-06`).

## Lifecycle and validation (`LIFE-*`)

- First/second/hundredth opening restores exact state; network outage on load shows error/retry — never onboarding or a fresh mission (`LIFE-01/02`).
- Start twice (double-tap and concurrent requests) records one start; refresh/resume preserves start and elapsed.
- Validation before Start impossible; modal abort mid-sequence persists no attempt; 1-Yes attempt fails and is retryable; 2-Yes and 3-Yes attempts pass and lock; accepted Yes count preserved (`LIFE-04/05`).
- Unlimited failed retries create no missed-commitment penalty and no fulfilment change (`M-04`).
- All-validated still `In progress` until explicit closure; zero/partial/early closures succeed with confirmation naming incomplete commitments (`LIFE-06/07`).
- Close → report generated exactly once under duplicate Confirm requests; no validation accepted after closure (`REP-01`).
- Correction flow: mandatory reason; originals/attempts/report snapshot retained; 3→2 and failed→validated factual corrections re-evaluate both directions; later learning cannot be credited to a closed day; correction submissions do not inflate failed-attempt counts (`LIFE-09`).

## Time (`TIME-*`)

- IST midnight attribution: Start at 23:59 IST belongs to that date; a Start request processed after 00:00 for yesterday is rejected as stale and current state reloads (`TIME-02`).
- Elapsed floors to whole minutes (9:30:00→17:00:59 displays 7h 30m); negative/finish-before-start payloads and corrections are rejected (`TIME-08`, `M-03`).
- Backlog/reconciliation: four supplied days absent → catch-up enumerates each IST date once, no invented timestamps; scheduled-job failure/outage followed by access or backend restart converges to identical state (`TIME-03`).
- Display clock advances locally per minute and on resume without API writes; greeting flips at 05:00/12:00/17:00 IST boundaries using profile name, omitted when absent (`TIME-05`).
- Late closure spanning midnight shows actual timestamps, late indication, and wall-clock disclaimer (`ACCT-02`).

## Reporting (`REP-*`, `M-01…06`)

- Planned effort and percentage derive from assignments (including an assigned recovery): 1/3=33.3%, 2/3=66.7%, 3/4 with recovery incomplete = `Partially fulfilled` (`M-01/02/06`, `ACCT-05`).
- Report contents: snapshot allocations, accepted Yes fractions, aggregate failed count, extra-work tri-state incl. untouched default `Not indicated` (`REP-01`).
- Fresh-close “Report saved” is temporary; Back targets differ for fresh vs history-opened reports; amended reports show `Amended` + View Original with original content intact (`REP-02/03`).
- Filters: newest-first, inclusive operational-date windows, honest empty states, paging accumulates without deleting older reports (`REP-04`, `M-11` boundaries once defined).

## Protection (`PROT-*`)

- Activate 16:00 → date eligible, intervals/timestamps honest (nothing before 16:00 fabricated); default expiry 00:00 IST; expiry while app closed is effective on next access without relying on any job (`PROT-02/03`, `TIME-03`).
- Activate after Start → attempts preserved, voluntary validation/closure still work, report keeps actual outcome, streaks/season unaffected (`PROT-06`).
- Activate before Start → Start unavailable that date; activation after finish refused with next-day guidance and zero alteration of outcome/credits (`PROT-04/07`).
- Early deactivation: interval duration recorded, date remains protected, no mandatory resumption that date (`PROT-08`).
- Renewal before expiry seamless for next date with reason; after expiry creates fresh activation with no gap coverage; switch writes end/start at one instant; two intervals same date = one protected day; no auto-extension ever (`PROT-02/03`).
- Unclosed protected mission at midnight: archived evidence, no closure timestamp, no report, no backlog, no validation afterwards; factual corrections still possible (`PROT-06`).

## Accountability and recovery (`ACCT-*`)

- Midnight alone creates no failure/backlog for unresolved or never-started days; both block the next normal Start until finalised (`ACCT-01/02`).
- Per-commitment reconciliation: partial progress persists across app close while Start remains blocked; attested late validation records actual submission time + reason, credits original date only via attestation, and cannot credit next-day work; acknowledged missed finalises without evidence invention (`ACCT-02`).
- Never-started bulk acknowledgement: `Missed` and `Unrecorded` outcomes both unblock and generate backlog from the historical core plan; `Unrecorded` preserves origin/reason and is not a confirmed avoidable failure; no fabricated recovery assignments (`ACCT-03/04`).
- Backlog idempotence: repeated catch-up/finalisation creates each entry once; protected dates add none; voluntary protected closures add none; failed recovery adds none (`ACCT-04/05`, `PROT-05/06`).
- Recovery selection: previous-five-operational-dates pool oldest-first, oldest overall fallback, DSA→AI→Communication same-date tie-break, max one per day; deferral before Start with reason leaves entry outstanding; after Start the assignment is locked into the denominator (`ACCT-05`).
- Recovery success clears exactly one entry via its own validated attempt, historical missed date unchanged; correction-driven outcome changes adjust backlog only via audited amendments (`ACCT-05`, item 8).

## Escalation (`ACCT-06…10`) — thresholds frozen 2026-12-19

- Commitment vs day tallies stay separate (3 incomplete core commitments = 3 commitments, 1 affected day; zero day enters one episode at Accountability severity, no duplicates).
- First avoidable core failure → Warning; sixth-day-apart second failure (rolling 7 IST dates inclusive) → Accountability; failures 7+ days apart (outside window) do not combine; two same-date failures → Accountability immediately.
- Segmentation: after an episode resolves, failures on/before the resolution date never re-trigger it, while 30-day analytics still count them historically.
- Acknowledged `Missed` with legitimate reason: non-fulfilment recorded, not counted as confirmed avoidable failure; deliberate-avoidance admission counts even with a reason supplied.
- `Unrecorded` with legitimate reason does not count as unexplained avoidance; with no legitimate explanation it feeds the absence run but never the confirmed-avoidable tally.
- Absence run: protected dates pause (run preserved across them); legitimately explained absence breaks/resets it; any validated core commitment resets; app-visit-only days do not reset; provisional dates never trigger escalation before reconciliation.
- Checkpoint requires 3 consecutive *eligible* unexplained dates — e.g. Mon unexplained, Tue protected, Wed+Thu unexplained triggers only after Thu is reconciled; a validated core commitment on Wed resets instead.
- Restoration: partial/zero days reset consecutive-fully counts; protected days pause them; Warning clears on the next fully fulfilled eligible mission; Accountability needs plan acknowledgement + 2; Checkpoint needs review acknowledgement + 3 (checkpoint = last fully fulfilled mission this season; none ⇒ foundational commitments).
- Season-end during escalation: season shows overdue with original + adjusted deadlines preserved; next season stays blocked; recovery continues; nothing auto-completes/unlocks.
- Recovery-only incompletion (core passed) never constitutes a missed core day and never feeds `ACCT-08`.

## Metrics edge cases (`M-02…M-11`)

- Zero assigned commitments ⇒ “Not applicable”, never `0%`/NaN (`M-02`).
- Commitment streak: fully, protected, fully ⇒ run of 2 (pause works); fully, excused-incomplete, fully ⇒ run restarts at 1 (no credit, not a failure); unresolved-then-reconciled-fully counts retroactively by original date after finalisation.
- Communication streak: Communication validated + DSA incomplete ⇒ M-08 increments, M-07 resets; recovery-only incomplete day still increments M-08.
- Heatmap: visit-only day = Low; start-only = Low; 1 validated + incomplete = Medium; fully fulfilled closed = Full; protected day with voluntary validation shows Protected marker with Medium/Full evidence underneath; future/pre-activation cells are out of scope.
- Season Day: protected date after Day 1 ⇒ Day stays 1 that date, Days Left unchanged; next eligible date ⇒ Day 2. Effective deadline shifts by protected eligible dates lost; original date unchanged.
- Report windows: today−6 inside `7 days`, today−7 outside; today−29 inside `30 days`, today−30 outside; weeks start Monday.

## Visits, Monitor, Journal, shells

- First foreground visit dedupes per IST operational date (`VISIT-01`); background/worker/push events create none; missing visit renders as unrecorded, never zero-learning.
- Monitor numbers recompute after corrections (e.g. outcome/backlog changes reflect amended facts, originals accessible); Missions Finished counts closures regardless of outcome (`M-05`).
- Modals: open/close via X, outside tap, device Back; underlying Discipline scroll/filter state preserved; loading/empty/error render honestly; read-only modals write nothing.
- Journal (plain text; multiple/day; drafts autosaved separately from saved entries; delete requires confirmation): entries never affect missions, streaks, backlog, or metrics; no fabricated seed entries; discarding a draft never alters saved entries.
- Notification caps: repeated loads/triggers within one IST date produce at most one unstarted and one unfinished reminder record (dedupe by date+kind); quiet-hours suppression holds; badge count always equals unread records (zero ⇒ no badge).
- Accessibility: ≥44px targets spot-check, colour-independent state labels, focusable heatmap cells with date+state names, progress semantics, reduced-motion behaviour.

## Platform/operations (when architecture is approved)

Real-PostgreSQL race tests (double Start/Finish/recovery), worker crash/retry and lease reclaim, notification denial/expiry delivery honesty, backup restore drill, dependency/secret scanning, device install + push verification on the target phone, clock-skew and (if approved) offline reconnect reconciliation. Performance figures in `plan.txt` are proposals to verify, not pass/fail commitments until `OD-ARC-05` closes.

## Explicitly not tested as facts

No scenario asserts productive study time, curriculum mastery, or screenshot sample values. AI/LLM behaviour has no tests because V1 has no such dependency.
