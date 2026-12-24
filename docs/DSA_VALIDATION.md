# DSA Array Hybrid — Validation Report

Validation of the owner-shared Infosys SE & DSE **Array & Hybrid Mastery**
curriculum (Vol. 1 Master Curriculum, tasks 001–100; Vol. 2 Questions
101–200) against three questions: (1) Are the questions beginner-friendly?
(2) Where are the gaps/cliffs between beginner → medium → advanced?
(3) Do the hybrid/transfer tasks actually bridge the levels?

Full extracted text: [DSA_ROADMAP.md](DSA_ROADMAP.md). Original PDFs are kept
locally under `dsa-source/` (gitignored); extracted text is committed.

## Sources

| File | SHA-256 | Pages | Tasks |
|---|---|---|---|
| `Infosys_SE_DSE_Array_Hybrid_Master_Curriculum.pdf` (Vol. 1) | `07CF262C…712FEB` | 104 | 001–100 |
| `Infosys_SE_DSE_Array_Hybrid_Volume_2_Questions_101-200.pdf` (Vol. 2) | `66C4F743…DC4F1` | 104 | 101–200 |

Method: text extraction (pypdf), full task parse (number, source, difficulty
label, tag, title), difficulty-distribution statistics, and spot reads at
every module boundary. Counts below are computed, not quoted from the books
(they match the books’ own claims: Vol. 1 = 50 CORE / 20 TRANSFER / 15 GAP /
15 BLIND; Vol. 2 = 25 TRANSFER / 50 EXPANSION / 25 BLIND).

## Structure inventory

**Vol. 1 (Master Curriculum)** — 12 modules, 8-week block, mastery gates
(reattempt after 1/3/7 days; “mastered” = derive + implement independently):

| # | Module | Tasks |
|---|---|---|
| 01 | Array fundamentals and state | 001–007 |
| 02 | Hashing, sorting and counting | 008–014 |
| 03 | Prefix sums and range updates | 015–023 |
| 04 | Two pointers and windows | 024–032 |
| 05 | Subarray reasoning and optimization | 033–040 |
| 06 | Greedy, intervals and scheduling | 041–047 |
| 07 | Binary search and feasibility | 048–053 |
| 08 | Stacks, heaps and resource allocation | 054–060 |
| 09 | Recursion and combinations | 061–062 |
| 10 | Dynamic programming and partitioning | 063–075 |
| 11 | Bitwise, mathematics and matrices | 076–085 |
| 12 | Blind mock sets A–E | 086–100 |

**Vol. 2 (Questions 101–200)** — second 8-week block (weeks 9–16), every week
declares its Vol. 1 prerequisite range: state/sorting 101–110 · counting/
prefix/range 111–124 · windows/subarrays 125–137 · greedy/intervals/search
138–148 · stacks/deques/heaps 149–162 · combinations/advanced DP/bits/matrices
163–175 · blind assessments F–J 176–200.

## Difficulty distribution (computed)

Guided tasks only (blind mocks carry no labels by design):

| Band | Vol. 1 (85 guided) | Vol. 2 (75 guided) |
|---|---|---|
| EASY | 16 | 5 |
| MEDIUM | 56 | 53 |
| HARD | 11 | 7 |
| No label in header | 2 | 10 |

Per-10 curve (Vol. 1): 001–010 **E8 M2** → 011–020 E2 M7 → 021–030 E1 M9 →
031–040 M6 H3 → 041–050 E2 M7 H1 → 051–060 E1 M4 **H5** → 061–070 E1 M9 →
071–080 M7 H2 → 081–090 M5. Vol. 2 is a near-flat Medium wall (121–170:
zero Easy in 121–160) with Hard clusters at 141–150 and 161–175.

Reading: the *overall* curve is a genuine ramp — easy entry, medium
consolidation, hard peaks at binary-search-on-answer (048–053) and stacks/
heaps (054–060), a deliberate reset into recursion/DP fundamentals
(061–070), then bits/matrices. Tag labels are LeetCode’s own difficulty
ratings, **not recalibrated for freshers** (see gaps).

## Beginner-friendliness audit

**Strengths (real):**

- Every task is self-contained: statement, explicit stdin/stdout format,
  constraints, and **two worked examples with explanations** — no dependence
  on opening LeetCode.
- Conventions are defined up front (p. 2 of both vols): zero-based indices,
  subarray (contiguous) vs subsequence (order-preserving), one test case.
- Mastery machinery: dry-run box per task, Attempted/Independent/Revisit
  checkboxes, 1/3/7-day spaced reattempts, “restate → dry-run → baseline →
  optimize → justify → edge cases” protocol (p. 2).
- Vol. 2 weeks declare Vol. 1 prerequisite ranges; Vol. 1 orders modules by
  prerequisite. Transfer tasks always follow the CORE pattern task they vary.
- Entry is gentle: 001–003 are LC 414 / 26 / 283 (Easy), and 8 of the first
  10 tasks are Easy.

**Frictions (honest):**

- **Assumes stdin/stdout + indexing fluency from page 3.** There is no arrays/
  indexing/loops primer. An absolute beginner trips on the *format* before
  the *idea*. Needs a 1–2 hour orientation (indexing, dry-run method, IO
  conventions) — after that, the book is genuinely beginner-accessible.
- **LeetCode labels mislead at the edges:** e.g. Vol. 2 opens with LC 31
  Next Permutation tagged MEDIUM — easy to *state*, hard to derive cold;
  LC 88 Merge Sorted Array tagged EASY still needs the backward-merge trick.
- **No solutions/editorials in-book (by design).** Explanations show *what*
  the answer is, not *how to derive* the optimization. A stuck beginner
  needs the linked GFG equivalents / a mentor; the appendix crosswalk covers
  premium-LC cases only partially.
- Vol. 2 has **10 guided tasks with no difficulty label** in their headers —
  minor labeling debt; treat them as Medium by placement.

**Verdict:** beginner-friendly *for a student with basic Python (loops,
lists, functions) plus a short IO/indexing orientation*. Not zero-prereq
friendly. The mastery-gate system (1/3/7 revisits) is the strongest
beginner protection in the book.

## Gap analysis: beginner → medium → advanced

Computed consecutive-difficulty jumps plus boundary reads found **no
Easy→Hard cliffs in Vol. 2**, and exactly one hard whiplash zone in Vol. 1 —
but four real gaps/cliffs by concept, not just labels:

1. **Module 08 entry cliff (Vol. 1, task 054→055).** Stacks/heaps opens with
   one Easy (LC 496 Next Greater) then immediately LC 84 Largest Rectangle
   in Histogram (HARD) and LC 239 Sliding Window Maximum (HARD). One on-ramp
   is not enough for monotonic-stack/deque thinking. *Insert before 055:*
   basic monotonic-stack variants (next-greater with index, daily
   temperatures-style) and a deque-basics task before 056.
2. **Module 07 exit is itself advanced (048–053, 5 HARDs in 051–060 band).**
   Binary-search-on-answer (LC 410 Split Array Largest Sum, task 053) is a
   hybrid of search + greedy feasibility + prefix sums — correct placement
   as a module *exit*, but there’s no feasibility-only on-ramp task before it.
   *Insert:* a pure “can we check X?” feasibility task before 053.
3. **Recursion → DP bridge is thin (module 09 = only 2 tasks, 061–062, both
   MEDIUM GAP), then DP starts at 063.** Subsets + Combination Sum → Climbing
   Stairs is a kind jump: backtracking templates (choose/explore/undo),
   permutations, and “recursion → memoization” rungs are missing.
   *Insert:* permutations generation + coin-change naive-recursion→memo
   bridge between 062 and 063.
4. **Vol. 2 entry cliff (task 101 = LC 31 Next Permutation).** Vol. 2 Week 9
   declares prerequisite “V1 1–14”, but lexicographic-permutation reasoning
   is never taught in V1 1–14. The volume’s *first* task is one of its
   hardest mediums. *Fix:* reorder — open Vol. 2 with 102/103-band tasks,
   place 101 after the state/sorting module’s mastery check.

Sustained-ramp watch (not a cliff, but the steepest stretch): Vol. 1
021–030 is 9/10 MEDIUM across the prefix-sums → windows boundary — the
1/3/7 revisit gates and TRANSFER-after-CORE structure are the safety valves.

## Hybrid bridge check (the “both sides” thesis)

**Verdict: the thesis holds.** TRANSFER tasks (Vol. 1: 20, Vol. 2: 25) are
systematically “CORE pattern, then a harder/modified variant” — e.g. Vol. 2
102 (Merge Sorted Array, backward in-place trick) after Vol. 1’s sorting
core. The explicit hybrid stage exists where it should: Vol. 1 Week 6
(070–075) is literally “combine sorting, search, counting and DP” inside
the partition-DP module, and Vol. 2 re-pairs every pattern with transfers
before blind mocks. Blind sets (86–100, 176–200) then test pattern
*recognition* with labels removed — the correct final rung.

Weakness: hybrids concentrate **late** (DP stage). Early modules
(fundamentals → hashing → prefix → windows) rely on within-module TRANSFERs
only. That’s acceptable — the 033–040 subarray-optimization module *is* the
early bridge (prefix + hashing + windows combined) — but a beginner who
stalls at 021–032 gets no explicit hybrid life-ring until 033. The inserts
in gaps 1–3 are the fix list.

## Recommended track (Foundation → Hybrid → split)

1. **Foundation track (beginner mastery):** Vol. 1 001–032 with 1/3/7
   revisits; exit when you can state each pattern’s invariant unaided.
2. **Hybrid bridge:** Vol. 1 033–085 (subarray optimization → greedy →
   search → stacks/heaps → recursion/DP hybrid → bits/matrices), inserting
   the four gap-fix tasks above; then Vol. 2 guided 101–175 in week order
   (with 101 moved after the Week-9 mastery check).
3. **Split:**
   - *Easy/speed track:* CORE re-attempts under time + blind mocks A–J
     (pick 4 of 5 per set, 180 min, per the books’ own rule).
   - *Hard track:* HARD-labeled tasks + Vol. 2 DP/bits (163–175) +
     blind-mock fifth-task reviews.
4. **Coverage limit (the books say it themselves, p. 2):** this is the
   *array block only*. Strings, trees, graphs, and wider DP are separate
   blocks — in Ascend they remain the Diamond/Master areas of the DSA
   campaign. Do not mistake 200/200 here for placement-ready DSA overall.
