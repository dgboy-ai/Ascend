# UI/UX Specification

Owns screen/state presentation and interactions. Behavioural rules are canonical in the [Rulebook](RULEBOOK.md); metric definitions in [Metrics](METRICS.md); reference images in the [design manifest](design/README.md). **Latest confirmed rules override any screenshot**; screenshots are never data.

## 1. Unified shell — Confirmed

One application header, left sidebar, bottom navigation (Today / Campaigns / Monitor / Journal), Monitor tab bar (Overview / Activity / Discipline), typography, and component styles across all pages. Visual direction: light white/off-white surfaces, bold navy headings, cobalt actions/active states, campaign accents (blue DSA, violet AI, green Communication), amber for incomplete/warning states, subtle borders. Phone-first responsive with safe areas; laptop-responsive; control hit targets at least ~44px; visible focus and screen-reader semantics; scroll position preserved when overlays/sidebar open; reduced-motion respected.

Older mock shells (e.g. Home/Missions/Profile bottom bars, divergent headers) are superseded illustrations only.

## 2. Today page states — Confirmed (display rules; rules in Rulebook)

Common elements: app bar (menu, Ascend, bell); compact IST date/time (`Wed, 23 Dec 2026 · 10:00 AM IST`, local per-minute refresh — `TIME-05`); greeting with profile display name (omitted if absent); season + Day N; mission-state pill (`Not started / In progress / Finished / Unresolved`); planned effort; validated/assigned count; progress percentage (`M-02`); commitment cards.

| State | Presentation |
|---|---|
| Not started | Checkboxes **hidden until the session starts** (owner ruling 2026-12-19, superseding the earlier disabled-checkbox presentation) with hint “Start your mission to validate commitments.”; **Start mission** primary button. |
| In progress | Layout otherwise unchanged; Start slot replaced by non-clickable “🔥 Keep going, hero!” plus `Started HH:MM IST · Elapsed Hh Mm` (wall-clock, `M-03`). Checkboxes enabled. **Finish mission** secondary beneath; becomes primary when all assigned validated. |
| Validating | One Yes/No question at a time in the three-step modal (`LIFE-04`). Failed attempt returns to the card unchecked (`Not validated`). |
| Validated | Card locked/checked (`Validated`); no further normal attempts (`LIFE-05`). |
| Finish review | Summary of statuses, planned effort, elapsed wall-clock; warning naming *all* incomplete commitments when applicable; extra-work radio `Not indicated` (default) / `Yes` / `No`; **Confirm & finish** primary, **Continue mission**/Back cancel without persisting the selection (`LIFE-06`). |
| Finished | Outcome (`Fully fulfilled / Partially fulfilled / Zero validated`) displayed separately from state; **View Report** in the primary slot; elapsed frozen at closure. |
| Unresolved previous day(s) | Reconciliation gate shown before Start is enabled (`ACCT-02/03`); late-closure indication where applicable. Exact screen reference still **Open** (`OD-UX-02`). |
| Protected (active) | Protected status + expiry shown; no normal Start; already-started mission remains usable per `PROT-06/07`. Activation-state reference **Open** (`OD-UX-02`). |
| Loading / error | Skeleton/loading, then truthful error + retry. Errors never render onboarding or a fabricated mission. |

Commitment cards (V1): **DSA Mastery** — `2h`, subtitle `2–3 questions`; **AI Engineering** — `2h`, no subtitle; **Communication** — `30m`, `Compulsory` badge. An assigned recovery card additionally appears when one is assigned (`ACCT-05`), labelled as recovery with its original date. No question names, subtopics, revisions, or streaks on Today.

## 3. Daily Report flow — Confirmed

Flow: Today (In progress) → Finish review → Daily report → Monitor → Activity → Daily Reports list → report. Fresh closure lands on the saved report with a temporary “Report saved” banner; Back returns to Finished Today. Reports opened from history return Back to history (`REP-02`). Report rows show status with accepted Yes fraction when validated (`Validated · 2/3 Yes`), `Incomplete` otherwise, aggregate failed-attempt count, extra-work value, elapsed wall-clock disclaimer, and — when amended — `Amended` + **View Original** with a subtle **Correct a detail** action (`REP-01/03`, `LIFE-09`). Amendment-flow screens: **Open** (`OD-UX-03`).

Daily Reports list: segmented `All / 7 days / 30 days`, newest first, honest empty state, paging without deletion (`REP-04`; exact window boundaries `M-11`).

## 4. Monitor — presentation frozen, calculations open

Layout per the reviewed references (see [design manifest](design/README.md)): segmented Overview/Activity/Discipline tabs; section cards as in the [Product Spec](PRODUCT_SPEC.md). Presentation rulings: Recent Activity **View All → Mission History**; commitment statuses use `Validated / Not validated / Pending` while open and `Incomplete` at closure (`LIFE-05`) — never “Completed”; mission state and fulfilment outcome always displayed separately; elapsed labelled wall-clock; Next Milestone opens current-season details inside Campaigns (no separate page).

### Detail modals — Confirmed pattern

Each Discipline card (both streak cards, Daily Involvement, Accountability, Protected Time) opens a compact white modal over the dimmed Discipline page: rounded corners, internal vertical scrolling, smooth open/close, close via X / outside-tap / device Back, underlying page state and scroll preserved, loading/empty/error states, no additional primary navigation pages. Modal contents display persisted-record data only; **all counts/formulas await [Metrics](METRICS.md)**.

- **Daily Involvement:** vertical Mon–Sun heatmap; tapping a date reveals recorded activity beneath (first visit if recorded `VISIT-01`, mission start, validations, closure) with protected/unresolved visually distinguishable (intensity + state marker + text labels). Missing facts read as not recorded. Pre-activation dates are out of scope, not failures.
- **Accountability:** review-only Backlog / Missed / Recovery tabs with campaign-level dated rows — **no** Mark All Done, checkboxes, or direct completion (recovery happens through today's validated flow, `ACCT-05`). Row destination (Mission History evidence) to confirm in `OD-UX-04`.
- **Protected Time:** filterable (All + Holiday/Examination/Assignment/College) newest-first interval list inside the modal — no separate full-history page or month filter in V1 (per `plan.txt` §10; owner acknowledgement tracked in `OD-MON-02`). Each row: category, reason, activation, planned expiry, actual end/duration when known, status. Active rows never fabricate an end/duration. Honest empty state when no protection was ever activated.

## 5. Other pages

- **Campaigns:** active season, primary/continuous indicators, daily allocations, upcoming/locked seasons, read-only curriculum detail entry. No chapter/mastery percentages in V1. Season mapping and unlock behaviour: **Open**.
- **Journal:** list (title, IST date, preview, bookmark flag) + editor (title/body) per the reviewed reference. Formatting/search/calendar/bookmark/edit/delete scope: **Open** (`OD-JRN-01…06`); `plan.txt` recommends minimal plain text — **Proposed**, not ruled.
- **Profile:** gradient cover with glowing Class pill, avatar (initials by gradient or uploaded photo, resized locally), highlight stat tiles (CGPA/Graduation/Semester), and bold-bordered detail/targets/about/links cards. **Edit profile** toggles inline editing for every field (name, headline, program, institution, CGPA, graduation, semester, primary language, comma-separated targets, about, GitHub/LinkedIn/Portfolio) with Cancel/Save (a “View portfolio” button appears in view mode when a portfolio URL is set); saved values persist locally as a stand-in and sync into the sidebar preview name/initials and Today greeting name source. Empty optional fields read “Not added yet” — never invented values.
- **Project Ascend:** motivational gradient hero (“One punch. A thousand times.”, Target · May 2028 pill, campaign chips), roadmap≠schedule notice, then ten expandable campaign cards (roman numeral, icon tile, one-line summary; expanded panel = objective + curriculum checklist + note). Original stage windows appear only inside a collapsed “historical reference” details card — never as primary dates. No percentages, deadlines, or unlock thresholds are shown.
- **Settings:** functional controls, not placeholders — Protected Time activation (category + required short reason, one operational day to next IST midnight), renewal with reason, category switch (recorded end + start), early deactivation, expiry materialisation on load/access; notification toggles (mission/expiry/milestone) and quiet hours with time inputs; routine rows (Profile link, fixed midnight operational day, normal daily plan); Privacy/Export with local-record counts and a working JSON download of all local stores. No casual reset/deletion (semantics **Open**, `OD-ARC-04`). Active protection surfaces on Today (banner; Start suppressed only when activated before Start, `PROT-06/07`) and in Monitor → Discipline → Protected Time history (real intervals: category counts by covered dates, filter, activation/planned expiry/actual end/duration/status).
- **Sidebar:** left drawer via hamburger and/or left-to-right swipe; close via swipe-back/outside/X/Back; destinations Project Ascend, Profile, Notifications, Settings. Reference board `IMG-SID-01` (design manifest) specifies 82% width (max 360px), ~280ms finger-following animation, 40% drag threshold, frosted/solid-fallback background, and preserved page state — these values remain **Proposed** (`OD-UX-05`) until explicitly acknowledged; any notification count shown may only ever be a real derived count, never a fabricated badge.
- **First launch:** roadmap presentation + explicit acceptance (`PRODUCT_SPEC` §4). Interrupted-onboarding resume: **Proposed** (`OD-UX-01`).

## 6. Screenshot-to-rule discrepancies (superseded visuals — do not implement)

Recorded so future agents do not resurrect them: “Validate Subtopic” titles/questions and “Subtopic Completed” outcomes in `IMG-VAL-01` (its three-step pattern is accepted; wording/titles are superseded by campaign-level `LIFE-04` templates and `Validated` labels); specific DSA questions/subtopics and “due today” revisions on Today; 0/5-objectives denominators; streaks on Today; chapter-progress percentages and campaign deadlines/remaining-work on Campaigns; four-streak Discipline variants; `Completed` commitment labels; `Mission Completed/Incomplete` conflating state with outcome; bare `Duration` labels; Accountability `Mark All Done`, direct checkboxes, and non-Ascend tasks; Protected summary/filter sets missing Assignment; modal-mock bottom-navigation shells. Where a newer reviewed reference conflicts with the Rulebook, the Rulebook wins.

## 7. Accessibility / robustness requirements

State is never communicated by colour alone (labels/icons accompany fills); heatmap cells are focusable controls with date+state names; progress exposes its labelled percentage; hidden-until-start checkboxes are explained by adjacent hint text; modals manage focus and keyboard dismissal; touch targets ≥ ~44px; loading/empty/error announced truthfully. Targets are requirements to verify in the test phase ([Test Plan](TEST_PLAN.md)), not claims of current compliance.
