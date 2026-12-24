# DSA Roadmap — Array & Hybrid Mastery (Infosys SE & DSE)

Owner-shared curriculum, extracted verbatim from the source PDFs. Analysis
and validation findings live in [DSA_VALIDATION.md](DSA_VALIDATION.md);
this file is the canonical text the app’s DSA campaign points to.

- **Vol. 1 — Master Curriculum** (`Infosys_SE_DSE_Array_Hybrid_Master_Curriculum.pdf`, SHA-256 `07CF262C…712FEB`, 104 pp.): tasks 001–100 — 50 CORE / 20 TRANSFER / 15 GAP / 15 BLIND. Eight-week prerequisite-ordered block: array fundamentals & state → hashing/sorting/counting → prefix sums & range updates → two pointers & windows → subarray optimization → greedy/intervals → binary search & feasibility → stacks/heaps → recursion (thin bridge, see validation) → DP & partitioning (hybrid stage) → bits/math/matrices → blind mocks A–E.
- **Vol. 2 — Questions 101–200** (`Infosys_SE_DSE_Array_Hybrid_Volume_2_Questions_101-200.pdf`, SHA-256 `66C4F743…DC4F1`, 104 pp.): 25 TRANSFER / 50 EXPANSION / 25 BLIND. Second eight-week block (weeks 9–16), each week declaring its Vol. 1 prerequisite range; blind assessments F–J.
- **Difficulty shape (computed):** Vol. 1 guided = E16/M56/H11 (+2 unlabeled); Vol. 2 guided = E5/M53/H7 (+10 unlabeled). Labels are LeetCode’s own — not recalibrated for freshers (see validation).
- **Validated bands (used in app):** Foundation (001–032) → Hybrid bridge (033–085 + Vol. 2 guided 101–175) → split into Easy/speed track vs Hard track via blind mocks A–J. Known cliffs + insert list: see DSA_VALIDATION.md.
- **Scope limit:** this is the **array block only**. Strings, trees, graphs, and wider DP remain the DSA campaign’s Diamond/Master areas.

**How to use:** follow module order (not tag order). For every task: restate
rules → dry-run on paper → correct baseline → optimize → justify correctness
→ test edge cases. Reattempt after 1, 3, 7 days; mark mastered only when
derivable independently. Blind tasks: no hints/editorial/AI, timed.

---

## Part I — Vol. 1 Master Curriculum (verbatim extraction)


===== PAGE 1 =====
CAMPUS PLACEMENT  /  CONSOLIDATED EDITION
Infosys SE & DSE
Array & Hybrid Mastery
A prerequisite-ordered practice curriculum. One route across LeetCode, GFG and
assessment-style problems.
50Core 20Transfer 15Gap-fillers 15Blind mocks
Contents
Study plan and mastery rules p. 2
01 Array fundamentals and state 01-07 p. 3
02 Hashing, sorting and counting 08-14 p. 10
03 Prefix sums and range updates 15-23 p. 17
04 Two pointers and windows 24-32 p. 26
05 Subarray reasoning and optimization 33-40 p. 35
06 Greedy, intervals and scheduling 41-47 p. 43
07 Binary search and feasibility 48-53 p. 50
08 Stacks, heaps and resource allocation 54-60 p. 56
09 Recursion and combinations 61-62 p. 63
10 Dynamic programming and partitioning 63-75 p. 65
11 Bitwise, mathematics and matrices 76-85 p. 78
12 Blind mock sets A-E 86-100 p. 88
PYQ and source crosswalk p. 103
Mock scoring and coverage limits p. 104
100 distinct tasks | 200 explained examples | 83 LeetCode problems, 2 GFG problems and 15 assessment-style tasks. Adapted
practice statements; not an official Infosys paper.
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 001
===== PAGE 2 =====
START HERE  /  STUDY ORDER
Eight-week training block
Begin after examinations on 22 December, if your schedule permits. Use the module order rather than solving
all CORE tags across the book in isolation. Aim for 2-3 hours of coding practice daily; extend the schedule if
mastery gates are not met. The dates below are targets, not deadlines.
WEEK TASKS FOCUS / EXIT CHECK
1 01-14 Fundamentals, hashing, sorting
State tracking; explain time and space complexity.
2 15-32 Prefix sums, range updates, windows
Distinguish subarray from subsequence; handle negatives.
3 33-47 Subarray optimization, greedy
Prove a greedy choice; handle overlapping intervals.
4 48-60 Search, stacks, heaps
Explain monotonic feasibility and resource reuse.
5 61-69 Recursion and core DP
Define state, base case and transition before coding.
6 70-75 Hybrid and partition DP
Combine sorting, search, counting and DP.
7 76-85 Bits, number theory and matrices
Track bitwise states; traverse grid components.
8 86-100 Five blind mock sets
Three problems per set; no hints or topic labels.
How to use each module
CORE: learn the pattern first. TRANSFER: solve a harder or modified problem. GAP: covers a missing technique;
complete it when encountered. BLIND: attempt without topic hints, editorial or AI.
For every task: restate the rules, dry-run on paper, write a correct baseline, derive an optimization, justify its
correctness, and test edge cases. Use standard input/output for mocks.
Reattempt after 1, 3 and 7 days. Mark a task mastered only when you can derive and implement it independently. If
a transfer task is too difficult, revisit its prerequisite module before continuing.
SE preparation remains separate: 45-60 minutes daily for aptitude, reasoning, English and pseudocode. For DSE,
this book is the array block; dedicated strings, graphs, trees and broader DP still follow.
Input convention: one test case per problem; indices are zero-based unless explicitly stated. A subarray is contiguous; a
subsequence preserves order and may skip entries. Bounds are workbook-specific practice limits. LC 252/253 may require
Premium; free GFG equivalents are linked in the appendix.
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 002
===== PAGE 3 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 001 / 100
Array fundamentals and state
001  /  LC 414 EASY  |  CORE
Third Maximum Number
You are given a nonempty array a of n integers. Find the third-largest distinct integer in a. Repeated
occurrences of a value count only once. If the array contains fewer than three distinct values, find its
largest integer instead.
INPUT FORMAT
Line 1: integer n. Line 2: n integers.
OUTPUT FORMAT
Print one integer.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
5
2 2 3 1 3
OUTPUT
1
Example 2
INPUT
3
7 7 4
OUTPUT
7
EXPLANATION 1 EXPLANATION 2
The distinct values in descending order are 3,2,1, so the
answer is 1.
Only two distinct values exist (7 and 4), so the largest
value is 7.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 003
===== PAGE 4 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 002 / 100
Array fundamentals and state
002  /  LC 26 EASY  |  CORE
Remove Duplicates from Sorted Array
You are given an array a sorted in nondecreasing order. Modify a in place so each distinct value
appears exactly once in its original order. Let k be the number of distinct values. The first k positions
must contain the resulting values; positions after k are ignored.
INPUT FORMAT
Line 1: integer n. Line 2: n sorted integers.
OUTPUT FORMAT
Line 1: k. Line 2: the k distinct values, in order.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^4 <= a[i] <= 10^4; a is nondecreasing.
Example 1
INPUT
6
0 0 1 1 2 3
OUTPUT
4
0 1 2 3
Example 2
INPUT
3
5 5 5
OUTPUT
1
5
EXPLANATION 1 EXPLANATION 2
The distinct values are 0,1,2,3, so k=4 and those four
values form the valid prefix.
All three entries are 5, so the valid prefix has length 1
and contains 5.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 004
===== PAGE 5 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 003 / 100
Array fundamentals and state
003  /  LC 283 EASY  |  CORE
Move Zeroes
You are given an array a of n integers. Move every zero to the end of the array, preserving the relative
order of all nonzero elements. Modify the original array in place rather than constructing a second
array.
INPUT FORMAT
Line 1: integer n. Line 2: n integers.
OUTPUT FORMAT
Print the resulting array on one line, with spaces between values.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
5
0 1 0 3 12
OUTPUT
1 3 12 0 0
Example 2
INPUT
4
0 0 -2 0
OUTPUT
-2 0 0 0
EXPLANATION 1 EXPLANATION 2
Nonzero values 1, 3 and 12 keep their order. The sole nonzero element is -2; the three zeros follow
it.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 005
===== PAGE 6 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 004 / 100
Array fundamentals and state
004  /  LC 189 MEDIUM  |  CORE
Rotate Array
Given an array a of length n and a nonnegative integer k, rotate a to the right k times. In one rotation
the last element moves to the front and all other elements move one position right. Output the
resulting array.
INPUT FORMAT
Line 1: integers n k. Line 2: n integers. n >= 1, k >= 0.
OUTPUT FORMAT
Print the resulting array on one line, with spaces between values.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 0 <= k <= 10^9; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
5 2
1 2 3 4 5
OUTPUT
4 5 1 2 3
Example 2
INPUT
3 4
8 9 10
OUTPUT
10 8 9
EXPLANATION 1 EXPLANATION 2
After two right rotations, 4 and 5 move to the front,
producing 4 5 1 2 3.
Four rotations on three entries equal one right rotation,
producing 10 8 9.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 006
===== PAGE 7 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 005 / 100
Array fundamentals and state
005  /  LC 485 EASY  |  CORE
Max Consecutive Ones
Find the longest contiguous run consisting only of ones in a binary array.
INPUT FORMAT
Line 1: integer n. Line 2: n binary integers.
OUTPUT FORMAT
Print length of the longest run.
PRACTICE CONSTRAINTS
1 <= n <= 100000; a[i] is 0 or 1.
Example 1
INPUT
6
1 1 0 1 1 1
OUTPUT
3
Example 2
INPUT
4
0 0 0 0
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
The last three values of the first array form the longest
run.
The array contains no ones, so the maximum run length
is zero.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 007
===== PAGE 8 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 006 / 100
Array fundamentals and state
006  /  LC 121 EASY  |  CORE
Best Time to Buy and Sell Stock
The value a[i] is the stock price on day i. You may buy one share on one day and sell it on a strictly later
day. You may complete at most one transaction. Find the maximum profit (selling price minus buying
price); if all possible transactions lose money, or no transaction is possible, output 0.
INPUT FORMAT
Line 1: integer n. Line 2: n nonnegative prices.
OUTPUT FORMAT
Print maximum profit.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 0 <= a[i] <= 10^9.
Example 1
INPUT
6
7 1 5 3 6 4
OUTPUT
5
Example 2
INPUT
4
9 6 3 1
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
Buying at 1 and selling later at 6 earns 5. Prices decrease every day, so no positive profit is
possible.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 008
===== PAGE 9 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 007 / 100
Array fundamentals and state
007  /  LC 75 MEDIUM  |  CORE
Sort Colors
Arrange an array of 0s, 1s and 2s in ascending order in place. Do not use a library sorting routine.
INPUT FORMAT
Line 1: integer n. Line 2: n integers from {0,1,2}.
OUTPUT FORMAT
Print the resulting array on one line, with spaces between values.
PRACTICE CONSTRAINTS
1 <= n <= 100000; a[i] is 0, 1 or 2.
Example 1
INPUT
6
2 0 2 1 1 0
OUTPUT
0 0 1 1 2 2
Example 2
INPUT
3
1 2 0
OUTPUT
0 1 2
EXPLANATION 1 EXPLANATION 2
There are two zeros, two ones and two twos; output
them in ascending order.
Sorting the three allowed colors gives 0 1 2.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 009
===== PAGE 10 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 008 / 100
Hashing, sorting and counting
008  /  LC 217 EASY  |  CORE
Contains Duplicate
Determine whether any value occurs more than once in an integer array.
INPUT FORMAT
Line 1: integer n. Line 2: n integers.
OUTPUT FORMAT
Print true if any value occurs more than once; otherwise print false. Use lowercase.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
4
1 2 3 1
OUTPUT
true
Example 2
INPUT
3
-2 0 2
OUTPUT
false
EXPLANATION 1 EXPLANATION 2
The value 1 occurs twice in the first case. All three values are different.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 010
===== PAGE 11 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 009 / 100
Hashing, sorting and counting
009  /  LC 1 EASY  |  CORE
Two Sum
Given n integers and a target t, find two distinct zero-based indices i and j such that a[i] + a[j] = t.
Exactly one unordered pair of indices satisfies this condition. You may output either order.
INPUT FORMAT
Line 1: integers n t. Line 2: n integers.
OUTPUT FORMAT
Print two distinct zero-based indices on one line, in either order.
PRACTICE CONSTRAINTS
2 <= n <= 100000; values and t in [-10^9,10^9]; exactly one index pair.
Example 1
INPUT
4 9
2 7 11 15
OUTPUT
0 1
Example 2
INPUT
3 6
3 2 4
OUTPUT
1 2
EXPLANATION 1 EXPLANATION 2
Values 2 and 7 add to 9. Values at indices 1 and 2 are 2 and 4; their sum is 6.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 011
===== PAGE 12 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 010 / 100
Hashing, sorting and counting
010  /  LC 169 EASY  |  CORE
Majority Element
Find the value occurring strictly more than n/2 times. Such a value is guaranteed to exist.
INPUT FORMAT
Line 1: integer n. Line 2: n integers.
OUTPUT FORMAT
Print the majority value.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^9 <= a[i] <= 10^9; a majority is guaranteed.
Example 1
INPUT
7
2 2 1 1 1 2 2
OUTPUT
2
Example 2
INPUT
3
9 1 9
OUTPUT
9
EXPLANATION 1 EXPLANATION 2
Four out of seven elements are 2. 9 occurs twice in three positions, exceeding half the
length.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 012
===== PAGE 13 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 011 / 100
Hashing, sorting and counting
011  /  LC 128 MEDIUM  |  CORE
Longest Consecutive Sequence
Given an unsorted array a of n integers, find the greatest length of a sequence of consecutive integer
values x, x+1, ..., x+L-1 that are all present in a. Their indices and original order do not matter. Repeated
values do not increase the length. Aim for O(n) time.
INPUT FORMAT
Line 1: integer n. Line 2: n integers.
OUTPUT FORMAT
Print maximum length.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
6
100 4 200 1 3 2
OUTPUT
4
Example 2
INPUT
5
9 1 2 2 3
OUTPUT
3
EXPLANATION 1 EXPLANATION 2
The values 1, 2, 3, 4 are present in the first case. The values 1,2,3 form a run of length 3; duplicate 2
adds nothing.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 013
===== PAGE 14 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 012 / 100
Hashing, sorting and counting
012  /  LC 1497 MEDIUM  |  CORE
Check If Array Pairs Are Divisible by k
You are given an even number of integers and a positive integer k. Decide whether all elements can be
divided into n/2 pairs such that each pair sum is divisible by k. Every array position must be used
exactly once.
INPUT FORMAT
Line 1: integers n k. Line 2: n integers; n is even. k > 0.
OUTPUT FORMAT
Print true if all elements can be paired as required; otherwise print false. Use lowercase.
PRACTICE CONSTRAINTS
2 <= n <= 100000, n even; 1 <= k <= 100000; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
6 5
1 2 3 4 5 10
OUTPUT
true
Example 2
INPUT
4 4
1 2 3 5
OUTPUT
false
EXPLANATION 1 EXPLANATION 2
Pairs (1,4), (2,3) and (5,10) work in the first case. No valid pairing of all four entries exists: 2 has no
partner with remainder 2 modulo 4.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 014
===== PAGE 15 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 013 / 100
Hashing, sorting and counting
013  /  LC 454 MEDIUM  |  TRANSFER
4Sum II
You are given four arrays A, B, C and D, each of length n. Count quadruples of indices (i,j,k,l) such that
A[i]+B[j]+C[k]+D[l]=0. The four indices are independent; they need not be different from one another.
Different index quadruples count separately.
INPUT FORMAT
Line 1: integer n. Lines 2-5: n integers each, representing A, B, C and D respectively.
OUTPUT FORMAT
Print number of quadruples.
PRACTICE CONSTRAINTS
1 <= n <= 200 per array; values in [-10^6,10^6].
Example 1
INPUT
2
1 2
-2 -1
-1 2
0 2
OUTPUT
2
Example 2
INPUT
1
0
0
0
0
OUTPUT
1
EXPLANATION 1 EXPLANATION 2
Two selections sum to zero: (1,-2,-1,2) and (2,-1,-1,0).
Each selects one entry from A, B, C and D, in that order.
There is one index quadruple, with all four selected
values zero.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 015
===== PAGE 16 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 014 / 100
Hashing, sorting and counting
014  /  GFG MEDIUM  |  GAP
Count Inversions
Count pairs of indices (i,j) with i < j and a[i] > a[j]. Equal elements do not form inversions.
INPUT FORMAT
Line 1: n. Line 2: n space-separated integers.
OUTPUT FORMAT
Print one integer.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
5
2 4 1 3 5
OUTPUT
3
Example 2
INPUT
4
3 3 2 1
OUTPUT
5
EXPLANATION 1 EXPLANATION 2
The value pairs are (2,1), (4,1), (4,3). Each 3 exceeds 2 and 1, and 2 exceeds 1.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 016
===== PAGE 17 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 015 / 100
Prefix sums and range updates
015  /  LC 303 EASY  |  CORE
Range Sum Query - Immutable
Given a fixed integer array and q queries, answer each query (l,r) by finding the sum of a[l], a[l+1], ...,
a[r]. Endpoints are zero-based and inclusive. The array does not change between queries.
INPUT FORMAT
Line 1: integers n and q. Line 2: n integers of a. Next q lines: two integers l and r (0 <= l <= r < n).
OUTPUT FORMAT
Print q sums, one per line, in query order.
PRACTICE CONSTRAINTS
1 <= n,q <= 100000; values in [-10^9,10^9]; 0 <= l <= r < n.
Example 1
INPUT
5 2
2 4 -1 3 5
1 3
0 4
OUTPUT
6
13
Example 2
INPUT
3 1
-2 5 1
0 0
OUTPUT
-2
EXPLANATION 1 EXPLANATION 2
The first query sums 4,-1,3 to get 6; the second sums
all five entries to get 13.
The query [0,0] includes only -2.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 017
===== PAGE 18 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 016 / 100
Prefix sums and range updates
016  /  LC 724 EASY  |  CORE
Find Pivot Index
Find the leftmost index such that the sum strictly to its left equals the sum strictly to its right. Empty
sides have sum zero.
INPUT FORMAT
Line 1: integer n. Line 2: n integers.
OUTPUT FORMAT
Print zero-based pivot, or -1.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
6
1 7 3 6 5 6
OUTPUT
3
Example 2
INPUT
3
1 2 3
OUTPUT
-1
EXPLANATION 1 EXPLANATION 2
At index 3 both side sums equal 11. No index has equal left and right sums.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 018
===== PAGE 19 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 017 / 100
Prefix sums and range updates
017  /  LC 238 MEDIUM  |  CORE
Product of Array Except Self
For each index i, compute the product of all n-1 elements at indices other than i. Output these n
products in original index order. You must not use division; aim for O(n) time.
INPUT FORMAT
Line 1: integer n. Line 2: n integers, n >= 2.
OUTPUT FORMAT
Print n products on one line, in index order.
PRACTICE CONSTRAINTS
2 <= n <= 100000; -30 <= a[i] <= 30; all prefix and suffix products and answers fit signed 64-bit integers.
Example 1
INPUT
4
1 2 3 4
OUTPUT
24 12 8 6
Example 2
INPUT
4
-1 0 2 3
OUTPUT
0 -6 0 0
EXPLANATION 1 EXPLANATION 2
Excluding each position in turn gives 2*3*4=24,
1*3*4=12, 1*2*4=8, and 1*2*3=6.
Only the product excluding the zero is nonzero:
(-1)*2*3=-6.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 019
===== PAGE 20 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 018 / 100
Prefix sums and range updates
018  /  LC 560 MEDIUM  |  CORE
Subarray Sum Equals K
Count nonempty contiguous subarrays whose sum equals target k. Negative elements are allowed.
INPUT FORMAT
Line 1: integers n k. Line 2: n integers.
OUTPUT FORMAT
Print number of subarrays.
PRACTICE CONSTRAINTS
1 <= n <= 100000; values and k in [-10^9,10^9].
Example 1
INPUT
3 2
1 1 1
OUTPUT
2
Example 2
INPUT
3 0
1 -1 0
OUTPUT
3
EXPLANATION 1 EXPLANATION 2
The first two and last two positions both sum to 2,
giving two subarrays.
The valid subarrays are [1,-1], [0] and [1,-1,0].
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 020
===== PAGE 21 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 019 / 100
Prefix sums and range updates
019  /  LC 525 MEDIUM  |  CORE
Contiguous Array
Given a binary array, find the maximum length of a contiguous subarray with equal numbers of zeros
and ones. If no nonempty subarray satisfies this condition, output 0.
INPUT FORMAT
Line 1: integer n. Line 2: n binary integers.
OUTPUT FORMAT
Print maximum length.
PRACTICE CONSTRAINTS
1 <= n <= 100000; a[i] is 0 or 1.
Example 1
INPUT
6
0 1 0 1 1 0
OUTPUT
6
Example 2
INPUT
3
0 0 0
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
The full first array contains three of each value. There are no ones, so no nonempty balanced subarray
exists.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 021
===== PAGE 22 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 020 / 100
Prefix sums and range updates
020  /  LC 974 MEDIUM  |  CORE
Subarray Sums Divisible by K
Count nonempty contiguous subarrays whose sums are divisible by positive k. Negative elements may
occur.
INPUT FORMAT
Line 1: integers n k. Line 2: n integers. k > 0.
OUTPUT FORMAT
Print number of subarrays.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 1 <= k <= 100000; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
4 3
3 1 2 3
OUTPUT
6
Example 2
INPUT
3 2
1 -1 2
OUTPUT
3
EXPLANATION 1 EXPLANATION 2
There are six qualifying index ranges: [3] at each end,
[1,2], [3,1,2], [1,2,3], and the whole array.
The valid ranges are [1,-1], [2] and [1,-1,2].
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 022
===== PAGE 23 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 021 / 100
Prefix sums and range updates
021  /  LC 1109 MEDIUM  |  GAP
Corporate Flight Bookings
There are n flights numbered 1 to n. Each booking (l,r,s) adds s seats to every flight from l through r,
inclusive. Output the total booked seats on every flight.
INPUT FORMAT
Line 1: n q. Next q lines: l r s.
OUTPUT FORMAT
Print n totals in flight order.
PRACTICE CONSTRAINTS
1 <= n,q <= 100000; 1 <= l <= r <= n; 1 <= s <= 10^9.
Example 1
INPUT
5 3
1 2 10
2 3 20
2 5 25
OUTPUT
10 55 45 25 25
Example 2
INPUT
3 1
2 2 7
OUTPUT
0 7 0
EXPLANATION 1 EXPLANATION 2
Flight 2 receives 10+20+25 seats. Only flight 2 is booked.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 023
===== PAGE 24 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 022 / 100
Prefix sums and range updates
022  /  LC 1094 MEDIUM  |  GAP
Car Pooling
A vehicle has capacity c. Each trip (p,s,e) carries p passengers from location s until location e, moving
only toward increasing locations. Passengers leave at e before new passengers board there. Determine
whether all trips can be served without exceeding capacity.
INPUT FORMAT
Line 1: n c. Next n lines: p s e.
OUTPUT FORMAT
Print YES or NO.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 1 <= p,c <= 10^9; 0 <= s < e <= 100000.
Example 1
INPUT
2 4
2 1 5
3 3 7
OUTPUT
NO
Example 2
INPUT
2 3
3 1 4
2 4 6
OUTPUT
YES
EXPLANATION 1 EXPLANATION 2
Between locations 3 and 5, five passengers are aboard. At 4, the first three leave before the next two board.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 024
===== PAGE 25 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 023 / 100
Prefix sums and range updates
023  /  LC 2270 MEDIUM  |  TRANSFER
Number of Ways to Split Array
Split the array at a position so both parts are nonempty. Count splits for which the left sum is at least
the right sum.
INPUT FORMAT
Line 1: integer n. Line 2: n integers; n >= 2.
OUTPUT FORMAT
Print one integer: the number of valid split positions.
PRACTICE CONSTRAINTS
2 <= n <= 100000; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
4
10 4 -8 7
OUTPUT
2
Example 2
INPUT
3
2 3 1
OUTPUT
1
EXPLANATION 1 EXPLANATION 2
Splits after indices 0 and 1 satisfy the condition; the
split after index 2 does not.
Splitting after the first element gives left sum 2 and
right sum 4 (invalid). Splitting after the second gives 5
and 1 (valid). Exactly one split qualifies.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 025
===== PAGE 26 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 024 / 100
Two pointers and windows
024  /  LC 167 MEDIUM  |  CORE
Two Sum II - Input Array Is Sorted
Find two distinct positions in a nondecreasing array whose values sum to t. A unique pair exists. Use
one-based indices for the answer.
INPUT FORMAT
Line 1: integers n t. Line 2: n sorted integers.
OUTPUT FORMAT
Print two one-based indices on one line, in increasing order.
PRACTICE CONSTRAINTS
2 <= n <= 100000; values and t in [-10^9,10^9]; exactly one index pair.
Example 1
INPUT
4 9
2 7 11 15
OUTPUT
1 2
Example 2
INPUT
3 0
-1 0 1
OUTPUT
1 3
EXPLANATION 1 EXPLANATION 2
The first two values total 9. Indices 1 and 3 in one-based indexing give -1+1=0.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 026
===== PAGE 27 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 025 / 100
Two pointers and windows
025  /  LC 15 MEDIUM  |  CORE
3Sum
Given an integer array, find every distinct triplet of values whose sum is zero and whose three values
can be taken from three distinct array indices. Output each value triplet once, regardless of ordering or
duplicate index choices.
INPUT FORMAT
Line 1: integer n. Line 2: n integers.
OUTPUT FORMAT
Line 1: number of distinct triplets. Then print one triplet per line; order of triplets and values within each triplet
may vary.
PRACTICE CONSTRAINTS
3 <= n <= 3000; -10^5 <= a[i] <= 10^5.
Example 1
INPUT
6
-1 0 1 2 -1 -4
OUTPUT
2
-1 -1 2
-1 0 1
Example 2
INPUT
3
0 0 0
OUTPUT
1
0 0 0
EXPLANATION 1 EXPLANATION 2
The two distinct zero-sum triplets are (-1,-1,2) and
(-1,0,1).
The only distinct zero-sum triplet is (0,0,0).
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 027
===== PAGE 28 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 026 / 100
Two pointers and windows
026  /  LC 643 EASY  |  CORE
Maximum Average Subarray I
Among all contiguous subarrays of exactly k elements, find the maximum arithmetic mean.
INPUT FORMAT
Line 1: integers n k. Line 2: n integers; 1 <= k <= n.
OUTPUT FORMAT
Print the maximum mean. Absolute or relative error up to 0.00001 is accepted in this practice format.
PRACTICE CONSTRAINTS
1 <= k <= n <= 100000; -10^4 <= a[i] <= 10^4.
Example 1
INPUT
6 4
1 12 -5 -6 50 3
OUTPUT
12.75
Example 2
INPUT
3 1
-4 -1 -3
OUTPUT
-1.0
EXPLANATION 1 EXPLANATION 2
The block [12,-5,-6,50] has sum 51 and average 12.75. Each window has length one, and the greatest element
is -1.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 028
===== PAGE 29 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 027 / 100
Two pointers and windows
027  /  LC 209 MEDIUM  |  CORE
Minimum Size Subarray Sum
Given positive integers, find the shortest nonempty contiguous subarray whose sum is at least target t.
Return zero if impossible.
INPUT FORMAT
Line 1: integers n t. Line 2: n positive integers; t > 0.
OUTPUT FORMAT
Print minimum length or 0.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 1 <= a[i] <= 10^4; 1 <= t <= 10^9.
Example 1
INPUT
6 7
2 3 1 2 4 3
OUTPUT
2
Example 2
INPUT
3 20
1 2 3
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
The final two elements 4 and 3 reach the target. The entire array sums to 6, less than target 20.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 029
===== PAGE 30 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 028 / 100
Two pointers and windows
028  /  LC 1004 MEDIUM  |  CORE
Max Consecutive Ones III
Given a binary array and an integer k, you may change at most k zeros into ones. Find the maximum
possible length of a contiguous block containing only ones after these changes. You do not need to
output the modified array.
INPUT FORMAT
Line 1: integers n k. Line 2: n binary integers. 0 <= k <= n.
OUTPUT FORMAT
Print maximum run length.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 0 <= k <= n; a[i] is 0 or 1.
Example 1
INPUT
7 1
1 0 1 1 0 1 1
OUTPUT
5
Example 2
INPUT
4 0
0 1 1 0
OUTPUT
2
EXPLANATION 1 EXPLANATION 2
Flip the zero at index 4. Indices 2 through 6 then
contain five consecutive ones.
With no flips, the middle two ones form the longest
run.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 030
===== PAGE 31 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 029 / 100
Two pointers and windows
029  /  LC 2461 MEDIUM  |  CORE
Maximum Sum of Distinct Subarrays With Length K
Given positive integers and k, consider all contiguous subarrays of exactly k elements in which no value
occurs twice. Find the maximum sum among these subarrays. If none exist, output 0.
INPUT FORMAT
Line 1: integers n k. Line 2: n positive integers; 1 <= k <= n.
OUTPUT FORMAT
Print maximum sum or 0.
PRACTICE CONSTRAINTS
1 <= k <= n <= 100000; 1 <= a[i] <= 10^9.
Example 1
INPUT
7 3
1 5 4 2 9 9 9
OUTPUT
15
Example 2
INPUT
3 2
4 4 4
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
The valid block [4,2,9] gives 15. Both length-two windows contain duplicate 4s, so
neither is valid.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 031
===== PAGE 32 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 030 / 100
Two pointers and windows
030  /  LC 713 MEDIUM  |  TRANSFER
Subarray Product Less Than K
Given an array of positive integers and an integer k, count nonempty contiguous subarrays whose
product is strictly smaller than k. Subarrays at different index ranges are counted separately even if
their values are identical.
INPUT FORMAT
Line 1: integers n k. Line 2: n positive integers. k >= 0.
OUTPUT FORMAT
Print number of subarrays.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 1 <= a[i] <= 1000; 0 <= k <= 10^9.
Example 1
INPUT
4 100
10 5 2 6
OUTPUT
8
Example 2
INPUT
3 1
1 2 3
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
The four singletons qualify, as do [10,5], [5,2], [2,6] and
[5,2,6]. These eight ranges all have product below 100.
Every nonempty product is at least 1, so none is strictly
below 1.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 032
===== PAGE 33 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 031 / 100
Two pointers and windows
031  /  LC 992 HARD  |  TRANSFER
Subarrays With K Different Integers
Count nonempty contiguous subarrays containing exactly k distinct values.
INPUT FORMAT
Line 1: integers n k. Line 2: n integers; k >= 1.
OUTPUT FORMAT
Print number of subarrays.
PRACTICE CONSTRAINTS
1 <= k <= n <= 100000; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
5 2
1 2 1 2 3
OUTPUT
7
Example 2
INPUT
3 1
5 5 5
OUTPUT
6
EXPLANATION 1 EXPLANATION 2
The seven valid inclusive index ranges are [0,1], [1,2],
[2,3], [3,4], [0,2], [1,3] and [0,3]. Each contains exactly
two distinct values.
All six nonempty index ranges contain exactly one
distinct value.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 033
===== PAGE 34 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 032 / 100
Two pointers and windows
032  /  LC 1838 MEDIUM  |  TRANSFER
Frequency of the Most Frequent Element
In one operation you may choose an array index and increase its value by 1. You may perform at most k
operations, including multiple operations at the same index. Find the greatest frequency of any one
value in the resulting array.
INPUT FORMAT
Line 1: integers n k. Line 2: n positive integers. k >= 0.
OUTPUT FORMAT
Print maximum achievable frequency.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 1 <= a[i] <= 10^9; 0 <= k <= 10^9.
Example 1
INPUT
3 5
1 2 4
OUTPUT
3
Example 2
INPUT
4 2
1 4 8 13
OUTPUT
1
EXPLANATION 1 EXPLANATION 2
Raise 1 and 2 to 4 using 3+2 operations. With only two increments, none of the distinct values
can reach another; frequency stays 1.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 034
===== PAGE 35 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 033 / 100
Subarray reasoning and optimization
033  /  LC 2348 MEDIUM  |  CORE
Number of Zero-Filled Subarrays
Count all nonempty contiguous subarrays containing only zeros.
INPUT FORMAT
Line 1: integer n. Line 2: n integers.
OUTPUT FORMAT
Print number of zero-filled subarrays.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
6
0 0 1 0 0 0
OUTPUT
9
Example 2
INPUT
3
1 2 3
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
The two zero runs contribute 3 and 6 subarrays. No element is zero; no qualifying subarray exists.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 035
===== PAGE 36 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 034 / 100
Subarray reasoning and optimization
034  /  LC 53 MEDIUM  |  CORE
Maximum Subarray
Find the largest sum of any nonempty contiguous subarray. Values may be negative.
INPUT FORMAT
Line 1: integer n. Line 2: n integers; n >= 1.
OUTPUT FORMAT
Print maximum sum.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
9
-2 1 -3 4 -1 2 1 -5 4
OUTPUT
6
Example 2
INPUT
3
-5 -2 -8
OUTPUT
-2
EXPLANATION 1 EXPLANATION 2
The block [4,-1,2,1] sums to 6. The best nonempty subarray is the singleton -2.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 036
===== PAGE 37 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 035 / 100
Subarray reasoning and optimization
035  /  LC 152 MEDIUM  |  CORE
Maximum Product Subarray
Find the greatest product of any nonempty contiguous subarray. Negative numbers and zeros are
allowed.
INPUT FORMAT
Line 1: integer n. Line 2: n integers.
OUTPUT FORMAT
Print maximum product.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10 <= a[i] <= 10; all contiguous-subarray products fit signed 64-bit integers.
Example 1
INPUT
4
2 3 -2 4
OUTPUT
6
Example 2
INPUT
3
-2 3 -4
OUTPUT
24
EXPLANATION 1 EXPLANATION 2
The first two elements have product 6, the largest
possible product.
The full product (-2)*3*(-4) is 24.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 037
===== PAGE 38 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 036 / 100
Subarray reasoning and optimization
036  /  LC 42 HARD  |  CORE
Trapping Rain Water
You are given n vertical bars of width 1, with nonnegative integer heights. Rainwater can collect above
a bar only if it is bounded by higher bars on both sides; water flows out over the outer edges. Find the
total trapped water in unit squares.
INPUT FORMAT
Line 1: integer n. Line 2: n nonnegative heights.
OUTPUT FORMAT
Print total units of water.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 0 <= a[i] <= 10^9.
Example 1
INPUT
5
3 0 1 0 3
OUTPUT
8
Example 2
INPUT
4
1 2 3 4
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
The three inner positions hold 3, 2 and 3 units. Heights strictly increase, so no water can be trapped.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 038
===== PAGE 39 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 037 / 100
Subarray reasoning and optimization
037  /  LC 918 MEDIUM  |  TRANSFER
Maximum Sum Circular Subarray
The first and last elements of a are adjacent. Find the maximum sum of a nonempty contiguous block in
this circular array. A block may wrap around the end but cannot visit any array index more than once.
INPUT FORMAT
Line 1: integer n. Line 2: n integers.
OUTPUT FORMAT
Print maximum circular subarray sum.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
3
5 -3 5
OUTPUT
10
Example 2
INPUT
3
-3 -2 -5
OUTPUT
-2
EXPLANATION 1 EXPLANATION 2
The first and last fives are adjacent on the circle. All elements are negative; the largest singleton is -2.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 039
===== PAGE 40 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 038 / 100
Subarray reasoning and optimization
038  /  LC 1186 MEDIUM  |  TRANSFER
Maximum Subarray Sum With One Deletion
Choose a nonempty contiguous subarray. You may delete at most one element from that chosen
subarray; if you delete an element, at least one element must remain. Find the largest possible sum of
the remaining elements. The remaining elements need not occupy consecutive original indices after
deletion.
INPUT FORMAT
Line 1: integer n. Line 2: n integers.
OUTPUT FORMAT
Print maximum sum.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
4
1 -2 0 3
OUTPUT
4
Example 2
INPUT
3
-4 -2 -7
OUTPUT
-2
EXPLANATION 1 EXPLANATION 2
Choose the whole first array and delete -2. Choose the single-element subarray [-2] and do not
delete anything. Any permitted result contains at least
one negative number, so no greater sum is possible.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 040
===== PAGE 41 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 039 / 100
Subarray reasoning and optimization
039  /  LC 41 HARD  |  TRANSFER
First Missing Positive
Find the smallest positive integer not present in the array. Your algorithm must run in linear time and
use constant auxiliary space.
INPUT FORMAT
Line 1: integer n. Line 2: n integers.
OUTPUT FORMAT
Print smallest missing positive.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
4
3 4 -1 1
OUTPUT
2
Example 2
INPUT
3
1 2 3
OUTPUT
4
EXPLANATION 1 EXPLANATION 2
The first case contains 1 but not 2. Values 1,2,3 are present; 4 is the first missing positive.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 041
===== PAGE 42 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 040 / 100
Subarray reasoning and optimization
040  /  GFG MEDIUM  |  GAP
Maximum Index Distance
Find the largest j-i over indices 0 <= i <= j < n with a[i] <= a[j]. Choosing the same index is allowed.
INPUT FORMAT
Line 1: n. Line 2: n space-separated integers.
OUTPUT FORMAT
Print one integer.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
5
9 2 3 4 1
OUTPUT
2
Example 2
INPUT
4
8 6 4 2
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
Indices 1 and 3 hold 2 and 4 and have distance 2. No pair of distinct indices meets the inequality.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 042
===== PAGE 43 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 041 / 100
Greedy, intervals and scheduling
041  /  LC 56 MEDIUM  |  CORE
Merge Intervals
You are given n closed intervals [l,r]. Merge intervals that overlap, including those sharing an endpoint,
until the remaining intervals are pairwise disjoint. Output the resulting intervals sorted by their starting
endpoints.
INPUT FORMAT
Line 1: n. Next n lines: two integers l and r with l <= r.
OUTPUT FORMAT
Line 1: number of merged intervals. Then print each interval on its own line in increasing start order.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 0 <= l <= r <= 10^9.
Example 1
INPUT
4
1 3
2 6
8 10
15 18
OUTPUT
3
1 6
8 10
15 18
Example 2
INPUT
2
1 4
4 5
OUTPUT
1
1 5
EXPLANATION 1 EXPLANATION 2
The first two ranges overlap and their union is [1,6]. The closed intervals touch at 4, so they merge into
[1,5].
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 043
===== PAGE 44 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 042 / 100
Greedy, intervals and scheduling
042  /  LC 252 EASY  |  CORE
Meeting Rooms
A person must attend n meetings, each occupying the half-open interval [start,end). Decide whether all
meetings can be attended without attending two at the same time. A meeting ending at time t and
another starting at time t do not conflict.
INPUT FORMAT
Line 1: n. Next n lines: start and end times, with start < end. n may be zero.
OUTPUT FORMAT
Print true if all meetings can be attended without overlap; otherwise print false. Use lowercase.
PRACTICE CONSTRAINTS
0 <= n <= 100000; 0 <= start < end <= 10^9.
Example 1
INPUT
3
0 30
5 10
15 20
OUTPUT
false
Example 2
INPUT
2
0 5
5 8
OUTPUT
true
EXPLANATION 1 EXPLANATION 2
The meeting [0,30) overlaps both other meetings. The first meeting ends exactly when the second begins,
so both are compatible.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 044
===== PAGE 45 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 043 / 100
Greedy, intervals and scheduling
043  /  LC 435 MEDIUM  |  CORE
Non-overlapping Intervals
Each interval occupies [start,end), including its start but excluding its end. Remove as few intervals as
possible so no two remaining intervals overlap. Intervals that meet only at an endpoint are compatible.
INPUT FORMAT
Line 1: n. Next n lines: start and end times, with start < end.
OUTPUT FORMAT
Print minimum number removed.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^9 <= start < end <= 10^9.
Example 1
INPUT
4
1 2
2 3
3 4
1 3
OUTPUT
1
Example 2
INPUT
3
1 2
1 2
1 2
OUTPUT
2
EXPLANATION 1 EXPLANATION 2
Removing [1,3) leaves three compatible intervals. Keep one copy of [1,2); remove the other two
overlapping copies.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 045
===== PAGE 46 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 044 / 100
Greedy, intervals and scheduling
044  /  LC 55 MEDIUM  |  CORE
Jump Game
Start at index 0 of a nonnegative integer array a. At index i you may jump forward by any positive
number of positions up to a[i], provided the destination is within the array. Determine whether you can
reach index n-1. If n = 1, you are already there.
INPUT FORMAT
Line 1: integer n. Line 2: n nonnegative integers.
OUTPUT FORMAT
Print true if the final index is reachable; otherwise print false. Use lowercase.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 0 <= a[i] <= 100000.
Example 1
INPUT
5
2 3 1 1 4
OUTPUT
true
Example 2
INPUT
5
3 2 1 0 4
OUTPUT
false
EXPLANATION 1 EXPLANATION 2
From index 0 jump to index 1, then jump three
positions to the last index.
Index 3 has jump length zero, blocking every route to
index 4.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 046
===== PAGE 47 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 045 / 100
Greedy, intervals and scheduling
045  /  LC 134 MEDIUM  |  CORE
Gas Station
There are n gas stations on a circular road. At station i, you collect gas[i] units of fuel; travelling to
station (i+1) mod n uses cost[i] units. Your tank has unlimited capacity and is empty before collecting
fuel at your starting station. Find the zero-based starting station from which you can complete one
clockwise circuit without fuel becoming negative. If no such station exists, output -1. A feasible start is
guaranteed to be unique.
INPUT FORMAT
Line 1: n. Line 2: n nonnegative gas values. Line 3: n nonnegative cost values.
OUTPUT FORMAT
Print zero-based start index, or -1.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 0 <= gas[i],cost[i] <= 10^9; feasible start unique if one exists.
Example 1
INPUT
5
1 2 3 4 5
3 4 5 1 2
OUTPUT
3
Example 2
INPUT
3
2 3 4
3 4 3
OUTPUT
-1
EXPLANATION 1 EXPLANATION 2
Starting at index 3 supplies enough fuel to finish the
circuit.
Total gas is 9 and total cost is 10, so no circuit is
possible.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 047
===== PAGE 48 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 046 / 100
Greedy, intervals and scheduling
046  /  LC 135 HARD  |  GAP
Candy
There are n children in a row with ratings a[i]. Give each child at least one candy. Whenever two
neighboring children have different ratings, the child with the higher rating must receive more candies.
Minimize the total number of candies.
INPUT FORMAT
Line 1: n. Line 2: n space-separated integers.
OUTPUT FORMAT
Print one integer.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
3
1 0 2
OUTPUT
5
Example 2
INPUT
3
1 2 2
OUTPUT
4
EXPLANATION 1 EXPLANATION 2
Give 2, 1, 2 candies. Give 1, 2, 1; equal ratings do not impose an ordering.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 048
===== PAGE 49 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 047 / 100
Greedy, intervals and scheduling
047  /  LC 738 MEDIUM  |  GAP
Monotone Increasing Digits
Given a nonnegative integer x, find the largest integer y <= x whose decimal digits, from left to right,
are nondecreasing. The number 0 is allowed.
INPUT FORMAT
One integer x.
OUTPUT FORMAT
Print one integer.
PRACTICE CONSTRAINTS
0 <= x <= 10^9.
Example 1
INPUT
332
OUTPUT
299
Example 2
INPUT
1234
OUTPUT
1234
EXPLANATION 1 EXPLANATION 2
299 has nondecreasing digits; no larger valid integer is
at most 332.
All digits are already nondecreasing.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 049
===== PAGE 50 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 048 / 100
Binary search and feasibility
048  /  LC 704 EASY  |  CORE
Binary Search
Find target t in a strictly increasing array. Return its zero-based index, or -1 if absent. Aim for O(log n)
time.
INPUT FORMAT
Line 1: integers n t. Line 2: n distinct sorted integers.
OUTPUT FORMAT
Print index or -1.
PRACTICE CONSTRAINTS
1 <= n <= 100000; values and t in [-10^9,10^9]; values distinct and sorted.
Example 1
INPUT
6 9
-1 0 3 5 9 12
OUTPUT
4
Example 2
INPUT
3 4
1 3 5
OUTPUT
-1
EXPLANATION 1 EXPLANATION 2
The value 9 is located at index 4. 4 is absent from the sorted array, so output -1.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 050
===== PAGE 51 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 049 / 100
Binary search and feasibility
049  /  LC 34 MEDIUM  |  CORE
Find First and Last Position of Element in Sorted Array
Find the first and last indices containing target t in a nondecreasing array. Return -1 -1 if absent. Aim
for logarithmic time.
INPUT FORMAT
Line 1: integers n t. Line 2: n sorted integers.
OUTPUT FORMAT
Print the first and last zero-based indices on one line; print -1 -1 if absent.
PRACTICE CONSTRAINTS
1 <= n <= 100000; values and t in [-10^9,10^9]; a is nondecreasing.
Example 1
INPUT
6 8
5 7 7 8 8 10
OUTPUT
3 4
Example 2
INPUT
3 2
1 3 5
OUTPUT
-1 -1
EXPLANATION 1 EXPLANATION 2
The two eights occupy indices 3 and 4. 2 does not occur in the array, so both indices are -1.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 051
===== PAGE 52 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 050 / 100
Binary search and feasibility
050  /  LC 33 MEDIUM  |  CORE
Search in Rotated Sorted Array
A strictly increasing array has been cyclically rotated by an unknown amount. Find target t in O(log n)
time if present.
INPUT FORMAT
Line 1: integers n t. Line 2: n distinct integers in rotated sorted order.
OUTPUT FORMAT
Print zero-based index or -1.
PRACTICE CONSTRAINTS
1 <= n <= 100000; values and t in [-10^9,10^9]; rotated strictly increasing array.
Example 1
INPUT
7 0
4 5 6 7 0 1 2
OUTPUT
4
Example 2
INPUT
3 2
3 5 1
OUTPUT
-1
EXPLANATION 1 EXPLANATION 2
The rotation places 0 at index 4. 2 is absent from the rotated array.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 052
===== PAGE 53 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 051 / 100
Binary search and feasibility
051  /  LC 875 MEDIUM  |  TRANSFER
Koko Eating Bananas
Koko has n piles of bananas and h hours. Choose a positive integer eating speed s. In each hour, Koko
picks one nonempty pile and eats min(s, remaining bananas) from it; she cannot switch to another pile
during that hour. Find the smallest s that allows all piles to be eaten within h hours.
INPUT FORMAT
Line 1: integers n h. Line 2: n positive pile sizes; h >= n.
OUTPUT FORMAT
Print minimum speed.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 1 <= a[i] <= 10^9; n <= h <= 10^9.
Example 1
INPUT
4 8
3 6 7 11
OUTPUT
4
Example 2
INPUT
3 3
9 2 5
OUTPUT
9
EXPLANATION 1 EXPLANATION 2
Speed 4 requires 1+2+2+3 = 8 hours in the first case. With only three hours for three piles, each must finish
in one hour; speed 9 is necessary.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 053
===== PAGE 54 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 052 / 100
Binary search and feasibility
052  /  LC 1552 MEDIUM  |  CORE
Magnetic Force Between Two Balls
Place m balls in distinct baskets whose positions are given. Maximize the minimum distance between
any two balls.
INPUT FORMAT
Line 1: integers n m. Line 2: n distinct positions; 2 <= m <= n.
OUTPUT FORMAT
Print largest achievable minimum distance.
PRACTICE CONSTRAINTS
2 <= m <= n <= 100000; distinct basket positions in [1,10^9].
Example 1
INPUT
5 3
1 2 3 4 7
OUTPUT
3
Example 2
INPUT
4 2
4 1 9 6
OUTPUT
8
EXPLANATION 1 EXPLANATION 2
Positions 1, 4 and 7 have minimum separation 3. Place the two balls at positions 1 and 9, giving distance
8.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 054
===== PAGE 55 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 053 / 100
Binary search and feasibility
053  /  LC 410 HARD  |  CORE
Split Array Largest Sum
Given an array of nonnegative integers and k, divide the entire array into exactly k nonempty
contiguous parts, preserving order. Each element belongs to exactly one part. The cost of a division is
the largest sum of any part. Minimize this cost.
INPUT FORMAT
Line 1: integers n k. Line 2: n nonnegative integers; 1 <= k <= n.
OUTPUT FORMAT
Print minimum possible largest sum.
PRACTICE CONSTRAINTS
1 <= k <= n <= 100000; 0 <= a[i] <= 10^9.
Example 1
INPUT
5 2
7 2 5 10 8
OUTPUT
18
Example 2
INPUT
3 3
1 4 2
OUTPUT
4
EXPLANATION 1 EXPLANATION 2
Splitting into [7,2,5] and [10,8] gives maximum 18. Exactly three parts force one element per part; their
maximum sum is 4.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 055
===== PAGE 56 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 054 / 100
Stacks, heaps and resource allocation
054  /  LC 496 EASY  |  CORE
Next Greater Element I
You are given arrays A and B with distinct values, and every value of A appears in B. For each value x in
A, locate x in B and find the first element strictly greater than x at an index to its right. If no such
element exists, output -1 for x. Preserve the order of A in the answer.
INPUT FORMAT
Line 1: n and m. Line 2: n distinct values of A. Line 3: m distinct values of B, containing every value of A.
OUTPUT FORMAT
Print n answers on one line, in the order of A.
PRACTICE CONSTRAINTS
1 <= n <= m <= 100000; distinct values within each array, values in [-10^9,10^9].
Example 1
INPUT
3 4
4 1 2
1 3 4 2
OUTPUT
-1 3 -1
Example 2
INPUT
2 3
2 1
2 1 3
OUTPUT
3 3
EXPLANATION 1 EXPLANATION 2
In B, 1 has next greater value 3; 4 and 2 have none. In B=[2,1,3], the first greater value to the right of both
2 and 1 is 3.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 056
===== PAGE 57 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 055 / 100
Stacks, heaps and resource allocation
055  /  LC 84 HARD  |  CORE
Largest Rectangle in Histogram
Each histogram bar has width one and nonnegative height. Find the largest axis-aligned rectangle lying
completely under the histogram.
INPUT FORMAT
Line 1: integer n. Line 2: n nonnegative heights.
OUTPUT FORMAT
Print maximum area.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 0 <= a[i] <= 10^9.
Example 1
INPUT
6
2 1 5 6 2 3
OUTPUT
10
Example 2
INPUT
2
2 4
OUTPUT
4
EXPLANATION 1 EXPLANATION 2
Adjacent bars 5 and 6 support a rectangle of width 2
and height 5, giving area 10.
A rectangle of height 2 across both bars has area 4; the
second bar alone also has area 4.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 057
===== PAGE 58 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 056 / 100
Stacks, heaps and resource allocation
056  /  LC 239 HARD  |  CORE
Sliding Window Maximum
For every contiguous window of exactly k elements, output the maximum value in that window, from
left to right.
INPUT FORMAT
Line 1: integers n k. Line 2: n integers; 1 <= k <= n.
OUTPUT FORMAT
Print n-k+1 window maxima on one line, from left to right.
PRACTICE CONSTRAINTS
1 <= k <= n <= 100000; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
8 3
1 3 -1 -3 5 3 6 7
OUTPUT
3 3 5 5 6 7
Example 2
INPUT
3 1
4 2 9
OUTPUT
4 2 9
EXPLANATION 1 EXPLANATION 2
The first window [1,3,-1] has maximum 3. Each window has length one, so its maximum is the
element itself.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 058
===== PAGE 59 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 057 / 100
Stacks, heaps and resource allocation
057  /  LC 215 MEDIUM  |  CORE
Kth Largest Element in an Array
Find the kth-largest element in the array if its elements were sorted in nonincreasing order. Duplicates
occupy separate positions, so this is not the kth distinct value. Aim to solve without fully sorting the
array.
INPUT FORMAT
Line 1: integers n k. Line 2: n integers; 1 <= k <= n.
OUTPUT FORMAT
Print the kth-largest value.
PRACTICE CONSTRAINTS
1 <= k <= n <= 100000; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
6 2
3 2 1 5 6 4
OUTPUT
5
Example 2
INPUT
4 2
7 7 2 1
OUTPUT
7
EXPLANATION 1 EXPLANATION 2
The descending order is 6,5,4,3,2,1; the second
element is 5.
The two greatest sorted positions both contain 7.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 059
===== PAGE 60 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 058 / 100
Stacks, heaps and resource allocation
058  /  LC 253 MEDIUM  |  CORE
Meeting Rooms II
There are n meetings, each occupying the half-open interval [start,end). Assign every meeting to a
room without changing its scheduled times. Each room can host at most one meeting at a time and
becomes free exactly at the end time. Find the minimum number of rooms required.
INPUT FORMAT
Line 1: n. Next n lines: start and end times, with start < end. n may be zero.
OUTPUT FORMAT
Print minimum room count.
PRACTICE CONSTRAINTS
0 <= n <= 100000; 0 <= start < end <= 10^9.
Example 1
INPUT
4
0 15
5 20
10 25
20 30
OUTPUT
3
Example 2
INPUT
2
1 3
3 5
OUTPUT
1
EXPLANATION 1 EXPLANATION 2
Meetings [0,15), [5,20) and [10,25) are active together
at time 10, so at least three rooms are necessary. The
last meeting can reuse a room.
The same room can host both meetings because the
first ends at 3.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 060
===== PAGE 61 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 059 / 100
Stacks, heaps and resource allocation
059  /  LC 2402 HARD  |  TRANSFER
Meeting Rooms III
There are r rooms numbered 0 through r-1. Every meeting has a distinct original start time and
occupies [start,end), including start but excluding end. Process meetings by increasing original start
time. If rooms are free when a meeting is scheduled to start, assign the free room with the smallest
number. Otherwise delay it until the earliest occupied room becomes free; if several free up together,
choose the smallest room number. A delayed meeting keeps its original duration. Earlier original start
times take priority when meetings wait. Find the room that hosts the most meetings; break a tie by
choosing the smallest room number.
INPUT FORMAT
Line 1: r (rooms) and n (meetings). Next n lines: start and end times, with start < end and distinct starts. r >= 1.
OUTPUT FORMAT
Print room number.
PRACTICE CONSTRAINTS
1 <= r <= 100; 1 <= n <= 100000; 0 <= start < end <= 10^9; distinct starts.
Example 1
INPUT
2 4
0 10
1 5
2 7
3 4
OUTPUT
0
Example 2
INPUT
1 2
0 4
1 2
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
Room 0 hosts [0,10) and the last delayed meeting
[10,11). Room 1 hosts [1,5) and the third meeting
delayed to [5,10). Both host twice, so room 0 wins.
There is only room 0, so it hosts both meetings (the
second is delayed).
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 061
===== PAGE 62 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 060 / 100
Stacks, heaps and resource allocation
060  /  LC 862 HARD  |  TRANSFER
Shortest Subarray With Sum at Least K
Find the shortest nonempty contiguous subarray with sum at least positive k. Unlike the positive-only
variant, negative elements are allowed.
INPUT FORMAT
Line 1: integers n k. Line 2: n integers. k > 0.
OUTPUT FORMAT
Print minimum length or -1.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 1 <= k <= 10^9; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
3 3
2 -1 2
OUTPUT
3
Example 2
INPUT
2 5
1 2
OUTPUT
-1
EXPLANATION 1 EXPLANATION 2
The whole first array is the only range reaching 3. Even the entire array sums to only 3, below the target
5.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 062
===== PAGE 63 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 061 / 100
Recursion and combinations
061  /  LC 78 MEDIUM  |  GAP
Subsets
Given n distinct integers, enumerate all subsets, including the empty subset. Sort each subset in
nondecreasing order, then sort the subsets lexicographically, with the empty subset first.
INPUT FORMAT
Line 1: n. Line 2: n distinct integers.
OUTPUT FORMAT
Print the subset count, then one row per subset: its size followed by its elements.
PRACTICE CONSTRAINTS
1 <= n <= 10; -10 <= a[i] <= 10.
Example 1
INPUT
2
2 1
OUTPUT
4
0
1 1
2 1 2
1 2
Example 2
INPUT
1
5
OUTPUT
2
0
1 5
EXPLANATION 1 EXPLANATION 2
The subsets are empty, {1}, {1,2} and {2}. Either exclude 5 or include it.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 063
===== PAGE 64 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 062 / 100
Recursion and combinations
062  /  LC 39 MEDIUM  |  GAP
Combination Sum
Given n distinct positive candidates and a target k, list every distinct multiset of candidates summing to
k. Each candidate may be used any number of times. Print each multiset in nondecreasing order; list the
rows in lexicographic order.
INPUT FORMAT
Line 1: n k. Line 2: n candidates.
OUTPUT FORMAT
First print the number of combinations, then one space-separated combination per line.
PRACTICE CONSTRAINTS
1 <= n <= 12; 2 <= a[i] <= 40, distinct; 1 <= k <= 40.
Example 1
INPUT
4 7
2 3 6 7
OUTPUT
2
2 2 3
7
Example 2
INPUT
2 1
2 3
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
Only 2+2+3 and 7 reach the target. Both candidates exceed the target.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 064
===== PAGE 65 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 063 / 100
Dynamic programming and partitioning
063  /  LC 70 EASY  |  CORE
Climbing Stairs
Starting at step 0, reach step n using moves of length 1 or 2. Count distinct ordered sequences of
moves.
INPUT FORMAT
One line containing integer n (1 <= n <= 45).
OUTPUT FORMAT
Print number of ways.
PRACTICE CONSTRAINTS
1 <= n <= 45.
Example 1
INPUT
4
OUTPUT
5
Example 2
INPUT
1
OUTPUT
1
EXPLANATION 1 EXPLANATION 2
The five move sequences for n=4 are 1111, 112, 121,
211 and 22.
There is just one way to climb one step: a move of
length 1.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 065
===== PAGE 66 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 064 / 100
Dynamic programming and partitioning
064  /  LC 198 MEDIUM  |  CORE
House Robber
Each house in a line contains a nonnegative amount of money. Select houses to maximize total money,
but never select two adjacent houses.
INPUT FORMAT
Line 1: integer n. Line 2: n nonnegative values.
OUTPUT FORMAT
Print maximum money.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 0 <= a[i] <= 10^9.
Example 1
INPUT
5
2 7 9 3 1
OUTPUT
12
Example 2
INPUT
3
5 1 5
OUTPUT
10
EXPLANATION 1 EXPLANATION 2
Choose houses 0, 2 and 4 in the first case. Select the first and last houses in the line, giving
5+5=10.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 066
===== PAGE 67 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 065 / 100
Dynamic programming and partitioning
065  /  LC 300 MEDIUM  |  CORE
Longest Increasing Subsequence
Find the maximum length of a strictly increasing subsequence. Elements retain their original order but
need not be contiguous.
INPUT FORMAT
Line 1: integer n. Line 2: n integers.
OUTPUT FORMAT
Print maximum length.
PRACTICE CONSTRAINTS
1 <= n <= 2500; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
8
10 9 2 5 3 7 101 18
OUTPUT
4
Example 2
INPUT
4
2 2 2 2
OUTPUT
1
EXPLANATION 1 EXPLANATION 2
One valid length-four subsequence is [2,3,7,18]. Equal values cannot extend a strictly increasing
subsequence; length 1 is best.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 067
===== PAGE 68 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 066 / 100
Dynamic programming and partitioning
066  /  LC 416 MEDIUM  |  CORE
Partition Equal Subset Sum
Determine whether all elements can be divided into two disjoint subsets with equal sums. Each
element belongs to exactly one subset.
INPUT FORMAT
Line 1: integer n. Line 2: n positive integers.
OUTPUT FORMAT
Print true if an equal-sum partition exists; otherwise print false. Use lowercase.
PRACTICE CONSTRAINTS
1 <= n <= 200; 1 <= a[i] <= 100.
Example 1
INPUT
4
1 5 11 5
OUTPUT
true
Example 2
INPUT
4
1 2 3 5
OUTPUT
false
EXPLANATION 1 EXPLANATION 2
The subsets [11] and [1,5,5] both sum to 11. The total is 11, which cannot be divided into two equal
integer sums.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 068
===== PAGE 69 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 067 / 100
Dynamic programming and partitioning
067  /  LC 322 MEDIUM  |  CORE
Coin Change
Given positive coin denominations with unlimited supply, find the minimum number of coins needed to
make amount a exactly. Return -1 if impossible.
INPUT FORMAT
Line 1: integers n a. Line 2: n distinct positive denominations; a >= 0.
OUTPUT FORMAT
Print minimum coin count or -1.
PRACTICE CONSTRAINTS
1 <= n <= 12; 0 <= a <= 10000; distinct denominations in [1,10^9].
Example 1
INPUT
3 11
1 2 5
OUTPUT
3
Example 2
INPUT
1 3
2
OUTPUT
-1
EXPLANATION 1 EXPLANATION 2
Use 5+5+1 to form 11 with three coins. An odd amount cannot be formed using only coins of
value 2.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 069
===== PAGE 70 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 068 / 100
Dynamic programming and partitioning
068  /  LC 518 MEDIUM  |  CORE
Coin Change II
Given distinct positive coin denominations, each available in unlimited quantity, count combinations
with total value exactly a. The order in which coins are chosen does not matter. For a=0, the empty
combination counts as one way.
INPUT FORMAT
Line 1: integers n a. Line 2: n distinct positive denominations; a >= 0.
OUTPUT FORMAT
Print number of combinations.
PRACTICE CONSTRAINTS
1 <= n <= 300; 0 <= a <= 5000; distinct denominations in [1,10^9]; answer fits signed 64-bit.
Example 1
INPUT
3 5
1 2 5
OUTPUT
4
Example 2
INPUT
2 0
2 3
OUTPUT
1
EXPLANATION 1 EXPLANATION 2
The combinations for 5 are five ones, three ones and a
two, one one and two twos, or a five.
The empty combination is the single way to make
amount 0.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 070
===== PAGE 71 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 069 / 100
Dynamic programming and partitioning
069  /  LC 1043 MEDIUM  |  CORE
Partition Array for Maximum Sum
Divide the whole array into nonempty contiguous blocks, each of length at most k. For each block,
replace every element of that block with the largest original value in that block. Find the largest
possible sum of all n resulting elements. The number of blocks is not fixed.
INPUT FORMAT
Line 1: integers n k. Line 2: n nonnegative integers; 1 <= k <= n.
OUTPUT FORMAT
Print maximum total sum.
PRACTICE CONSTRAINTS
1 <= k <= n <= 500; 0 <= a[i] <= 10^9.
Example 1
INPUT
7 3
1 15 7 9 2 5 10
OUTPUT
84
Example 2
INPUT
3 1
4 1 7
OUTPUT
12
EXPLANATION 1 EXPLANATION 2
Use blocks [1,15,7], [9], [2,5,10] to obtain 45+9+30. With k=1, every block has length one; the sum stays
4+1+7=12.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 071
===== PAGE 72 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 070 / 100
Dynamic programming and partitioning
070  /  LC 376 MEDIUM  |  TRANSFER
Wiggle Subsequence
A wiggle subsequence keeps the original index order and has consecutive differences that alternate
strictly in sign: positive, negative, positive, and so on, or the reverse. Zero differences are not allowed.
A single element is valid. Find the greatest possible subsequence length.
INPUT FORMAT
Line 1: integer n. Line 2: n integers; n >= 1.
OUTPUT FORMAT
Print maximum length.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
6
1 7 4 9 2 5
OUTPUT
6
Example 2
INPUT
4
1 2 3 4
OUTPUT
2
EXPLANATION 1 EXPLANATION 2
All six values in the first array alternate direction. All differences in any increasing subsequence are
positive; any two values suffice, but three cannot
wiggle.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 072
===== PAGE 73 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 071 / 100
Dynamic programming and partitioning
071  /  LC 1235 HARD  |  TRANSFER
Maximum Profit in Job Scheduling
Each of n jobs has a start time, end time and profit. Select any subset of jobs so no chosen jobs overlap
in time and the total profit is maximized. One job may start exactly when another chosen job ends.
Output the maximum profit, not the selected jobs.
INPUT FORMAT
Line 1: n. Next n lines: start, end and profit, with start < end and profit > 0.
OUTPUT FORMAT
Print maximum total profit.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 0 <= start < end <= 10^9; 1 <= profit <= 10^9.
Example 1
INPUT
4
1 3 50
2 4 10
3 5 40
3 6 70
OUTPUT
120
Example 2
INPUT
3
1 4 5
2 5 8
3 6 6
OUTPUT
8
EXPLANATION 1 EXPLANATION 2
Jobs (1,3,50) and (3,6,70) earn 120. All three jobs overlap with each other; the job with
profit 8 is best.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 073
===== PAGE 74 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 072 / 100
Dynamic programming and partitioning
072  /  LC 2369 MEDIUM  |  GAP
Check if There is a Valid Partition for the Array
Partition the entire array into consecutive blocks. Each block must be either two equal integers, three
equal integers, or three consecutive increasing integers (x,x+1,x+2). Determine whether such a
partition exists.
INPUT FORMAT
Line 1: n. Line 2: n space-separated integers.
OUTPUT FORMAT
Print YES or NO.
PRACTICE CONSTRAINTS
2 <= n <= 100000; 1 <= a[i] <= 10^9.
Example 1
INPUT
5
4 4 4 5 6
OUTPUT
YES
Example 2
INPUT
4
1 1 1 2
OUTPUT
NO
EXPLANATION 1 EXPLANATION 2
Use [4,4] and [4,5,6]. No permitted blocks cover all four entries.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 074
===== PAGE 75 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 073 / 100
Dynamic programming and partitioning
073  /  LC 1335 HARD  |  GAP
Minimum Difficulty of a Job Schedule
Jobs must be completed in their given order over exactly d days. Each day must contain at least one
job. The difficulty of a day is the maximum difficulty among its jobs. Minimize the sum of daily
difficulties, or output -1 if scheduling is impossible.
INPUT FORMAT
Line 1: n d. Line 2: n job difficulties.
OUTPUT FORMAT
Print one integer.
PRACTICE CONSTRAINTS
1 <= n <= 300; 1 <= d <= 10; 0 <= a[i] <= 1000.
Example 1
INPUT
6 2
6 5 4 3 2 1
OUTPUT
7
Example 2
INPUT
3 4
2 1 4
OUTPUT
-1
EXPLANATION 1 EXPLANATION 2
Do the first five on day one and the final job on day
two: 6+1.
Four nonempty days require at least four jobs.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 075
===== PAGE 76 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 074 / 100
Dynamic programming and partitioning
074  /  LC 673 MEDIUM  |  TRANSFER
Number of Longest Increasing Subsequence
Find the maximum length L of any strictly increasing subsequence (indices in increasing order, not
necessarily consecutive). Count how many subsequences have length L. Different choices of indices
count separately even when they produce identical value sequences.
INPUT FORMAT
Line 1: integer n. Line 2: n integers.
OUTPUT FORMAT
Print number of longest increasing subsequences.
PRACTICE CONSTRAINTS
1 <= n <= 2000; -10^9 <= a[i] <= 10^9; answer fits signed 64-bit.
Example 1
INPUT
5
1 3 5 4 7
OUTPUT
2
Example 2
INPUT
4
2 2 2 2
OUTPUT
4
EXPLANATION 1 EXPLANATION 2
The two longest sequences are [1,3,5,7] and [1,3,4,7]. Each of the four indices forms a longest subsequence
of length one.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 076
===== PAGE 77 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 075 / 100
Dynamic programming and partitioning
075  /  LC 1027 MEDIUM  |  TRANSFER
Longest Arithmetic Subsequence
Find the maximum length of a subsequence whose consecutive differences are all equal. Zero
difference is allowed.
INPUT FORMAT
Line 1: integer n. Line 2: n integers; n >= 2.
OUTPUT FORMAT
Print maximum length.
PRACTICE CONSTRAINTS
2 <= n <= 1000; 0 <= a[i] <= 500.
Example 1
INPUT
4
3 6 9 12
OUTPUT
4
Example 2
INPUT
5
9 4 7 2 10
OUTPUT
3
EXPLANATION 1 EXPLANATION 2
The whole sequence 3,6,9,12 has common difference 3
and length 4.
The values 4,7,10 form an arithmetic subsequence of
length three.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 077
===== PAGE 78 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 076 / 100
Bitwise, mathematics and matrices
076  /  LC 136 EASY  |  TRANSFER
Single Number
Every value occurs exactly twice except one value that appears once. Find that value. Aim for linear
time and constant auxiliary space.
INPUT FORMAT
Line 1: integer n. Line 2: n integers satisfying the occurrence rule.
OUTPUT FORMAT
Print the unique value.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^9 <= a[i] <= 10^9; exactly one singleton, all others twice.
Example 1
INPUT
5
4 1 2 1 2
OUTPUT
4
Example 2
INPUT
1
-7
OUTPUT
-7
EXPLANATION 1 EXPLANATION 2
All other values in the first case appear in pairs. There is only one value, -7, and it appears once.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 078
===== PAGE 79 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 077 / 100
Bitwise, mathematics and matrices
077  /  LC 1310 MEDIUM  |  TRANSFER
XOR Queries of a Subarray
For each inclusive zero-based query [l,r], compute the bitwise XOR of array elements from index l
through r.
INPUT FORMAT
Line 1: n and q. Line 2: n nonnegative integers. Next q lines: l and r (0 <= l <= r < n).
OUTPUT FORMAT
Print q XOR values, one per line, in query order.
PRACTICE CONSTRAINTS
1 <= n,q <= 100000; 0 <= a[i] <= 10^9; 0 <= l <= r < n.
Example 1
INPUT
4 3
1 3 4 8
0 1
1 2
0 3
OUTPUT
2
7
14
Example 2
INPUT
2 1
5 5
0 1
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
The queries yield 1 XOR 3 = 2, 3 XOR 4 = 7, and 1 XOR
3 XOR 4 XOR 8 = 14.
5 XOR 5 equals zero.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 079
===== PAGE 80 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 078 / 100
Bitwise, mathematics and matrices
078  /  LC 201 MEDIUM  |  TRANSFER
Bitwise AND of Numbers Range
Given nonnegative integers l and r, compute the bitwise AND of every integer from l through r
inclusive.
INPUT FORMAT
One line containing nonnegative integers l and r, with l <= r.
OUTPUT FORMAT
Print the bitwise AND.
PRACTICE CONSTRAINTS
0 <= l <= r <= 2^31 - 1.
Example 1
INPUT
5 7
OUTPUT
4
Example 2
INPUT
0 1
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
Binary 101 AND 110 AND 111 equals 100, or 4. 0 AND 1 equals zero.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 080
===== PAGE 81 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 079 / 100
Bitwise, mathematics and matrices
079  /  LC 421 MEDIUM  |  GAP
Maximum XOR of Two Numbers in an Array
Find the maximum value of a[i] XOR a[j] over 0 <= i <= j < n. XOR is the bitwise exclusive OR operation.
INPUT FORMAT
Line 1: n. Line 2: n space-separated integers.
OUTPUT FORMAT
Print one integer.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 0 <= a[i] < 2^31.
Example 1
INPUT
6
3 10 5 25 2 8
OUTPUT
28
Example 2
INPUT
1
7
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
5 XOR 25 equals 28, the largest possible result. The only pair uses index 0 twice.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 081
===== PAGE 82 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 080 / 100
Bitwise, mathematics and matrices
080  /  LC 898 MEDIUM  |  GAP
Bitwise ORs of Subarrays
For every nonempty contiguous subarray, compute the bitwise OR of its elements. Count how many
distinct OR results occur.
INPUT FORMAT
Line 1: n. Line 2: n space-separated integers.
OUTPUT FORMAT
Print one integer.
PRACTICE CONSTRAINTS
1 <= n <= 50000; 0 <= a[i] < 2^31.
Example 1
INPUT
3
1 2 4
OUTPUT
6
Example 2
INPUT
3
1 1 2
OUTPUT
3
EXPLANATION 1 EXPLANATION 2
Possible results are 1, 2, 4, 3, 6 and 7. The only distinct results are 1, 2 and 3.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 082
===== PAGE 83 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 081 / 100
Bitwise, mathematics and matrices
081  /  LC 2470 MEDIUM  |  GAP
Number of Subarrays With LCM Equal to K
Count nonempty contiguous subarrays of positive integers whose least common multiple (LCM) equals
k. The LCM is the smallest positive integer divisible by every element.
INPUT FORMAT
Line 1: n k. Line 2: n space-separated integers.
OUTPUT FORMAT
Print one integer.
PRACTICE CONSTRAINTS
1 <= n <= 1000; 1 <= a[i],k <= 1000.
Example 1
INPUT
5 6
3 6 2 7 1
OUTPUT
4
Example 2
INPUT
3 2
1 1 1
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
Valid index ranges are [0,1], [0,2], [1,1], [1,2]. Every subarray has LCM 1.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 083
===== PAGE 84 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 082 / 100
Bitwise, mathematics and matrices
082  /  LC 73 MEDIUM  |  TRANSFER
Set Matrix Zeroes
Given a matrix, set every row and every column that contains a zero in the original matrix entirely to
zero. Rows and columns must be selected based on the original matrix only; zeros created by the
operation must not trigger further changes. Modify the matrix in place.
INPUT FORMAT
Line 1: n and m. Next n lines: m integers per row.
OUTPUT FORMAT
Print the resulting matrix, one row per line.
PRACTICE CONSTRAINTS
1 <= n,m <= 200; -10^9 <= matrix entry <= 10^9.
Example 1
INPUT
3 3
1 1 1
1 0 1
1 1 1
OUTPUT
1 0 1
0 0 0
1 0 1
Example 2
INPUT
2 2
0 2
3 4
OUTPUT
0 0
0 4
EXPLANATION 1 EXPLANATION 2
Only the original middle zero marks its row and column
in the first case.
The original zero marks row 0 and column 0; the
bottom-right value stays 4.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 084
===== PAGE 85 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 083 / 100
Bitwise, mathematics and matrices
083  /  LC 48 MEDIUM  |  GAP
Rotate Image
Rotate an n by n matrix clockwise by 90 degrees in place. Print the resulting matrix.
INPUT FORMAT
Line 1: n. Next n lines: n integers each.
OUTPUT FORMAT
Print n rows of the rotated matrix.
PRACTICE CONSTRAINTS
1 <= n <= 200; -10^9 <= matrix entry <= 10^9.
Example 1
INPUT
2
1 2
3 4
OUTPUT
3 1
4 2
Example 2
INPUT
1
8
OUTPUT
8
EXPLANATION 1 EXPLANATION 2
The first column becomes the first row in reverse order. A single cell stays unchanged.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 085
===== PAGE 86 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 084 / 100
Bitwise, mathematics and matrices
084  /  LC 64 MEDIUM  |  TRANSFER
Minimum Path Sum
Given a grid of nonnegative costs, start at the upper-left cell and finish at the lower-right. Move only
right or down. Minimize the sum of visited cells, including both endpoints.
INPUT FORMAT
Line 1: n and m. Next n lines: m nonnegative integers per row.
OUTPUT FORMAT
Print minimum path sum.
PRACTICE CONSTRAINTS
1 <= n,m <= 200; 0 <= cell cost <= 10^9.
Example 1
INPUT
3 3
1 3 1
1 5 1
4 2 1
OUTPUT
7
Example 2
INPUT
1 3
4 2 1
OUTPUT
7
EXPLANATION 1 EXPLANATION 2
A path with costs 1,3,1,1,1 totals 7 in the first case. The only path is across the single row, with sum
4+2+1=7.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 086
===== PAGE 87 =====
PLACEMENT PREPARATION  /  STANDARD INPUT / OUTPUT TASK 085 / 100
Bitwise, mathematics and matrices
085  /  LC 200 MEDIUM  |  GAP
Number of Islands
A binary grid contains land (1) and water (0). Count connected components of land, using only up,
down, left and right neighbors. Diagonal cells are not connected by themselves.
INPUT FORMAT
Line 1: r c. Next r lines: c binary integers.
OUTPUT FORMAT
Print one integer.
PRACTICE CONSTRAINTS
1 <= r,c <= 300; grid cells are 0 or 1.
Example 1
INPUT
3 3
1 1 0
0 1 0
1 0 1
OUTPUT
3
Example 2
INPUT
2 2
1 1
1 1
OUTPUT
1
EXPLANATION 1 EXPLANATION 2
The upper cluster and two isolated bottom cells form
three islands.
All land cells are connected.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 087
===== PAGE 88 =====
PLACEMENT PREPARATION  /  NO HINTS TASK 086 / 100
Blind mock A  /  3 problems
086  /  ASSESSMENT PRACTICE BLIND
Delayed Frequency Count
For every index i, count indices j satisfying 0 <= j <= i-k and a[j] = a[i]. If i-k < 0, the count is zero.
INPUT FORMAT
Line 1: n k. Line 2: n space-separated integers.
OUTPUT FORMAT
Print n counts in order.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 1 <= k <= n; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
6 2
1 2 1 1 2 1
OUTPUT
0 0 1 1 1 3
Example 2
INPUT
4 1
7 7 7 7
OUTPUT
0 1 2 3
EXPLANATION 1 EXPLANATION 2
At i=5, indices 0, 2 and 3 contain 1. Every earlier entry is eligible.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 088
===== PAGE 89 =====
PLACEMENT PREPARATION  /  NO HINTS TASK 087 / 100
Blind mock A  /  3 problems
087  /  ASSESSMENT PRACTICE BLIND
Alternating Signal Extractor
Choose a subsequence of nonzero elements with alternating positive and negative signs. Maximize its
length. The first element may have either sign; the empty subsequence is allowed.
INPUT FORMAT
Line 1: n. Line 2: n space-separated integers.
OUTPUT FORMAT
Print one integer.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
7
1 2 0 -3 -4 5 -6
OUTPUT
4
Example 2
INPUT
4
0 0 2 3
OUTPUT
1
EXPLANATION 1 EXPLANATION 2
One optimal sequence is 2, -3, 5, -6. Only one positive element can be selected without a
negative between them.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 089
===== PAGE 90 =====
PLACEMENT PREPARATION  /  NO HINTS TASK 088 / 100
Blind mock A  /  3 problems
088  /  ASSESSMENT PRACTICE BLIND
Distinct Segment Allocation
Partition the array into exactly k nonempty consecutive blocks. The score of each block is its number of
distinct values. Maximize the sum of block scores.
INPUT FORMAT
Line 1: n k. Line 2: n space-separated integers.
OUTPUT FORMAT
Print one integer.
PRACTICE CONSTRAINTS
1 <= k <= n <= 200; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
5 2
1 2 1 2 3
OUTPUT
5
Example 2
INPUT
4 2
5 5 5 5
OUTPUT
2
EXPLANATION 1 EXPLANATION 2
[1,2] and [1,2,3] earn 2+3. No score can exceed n. Each nonempty block has just one distinct value.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 090
===== PAGE 91 =====
PLACEMENT PREPARATION  /  NO HINTS TASK 089 / 100
Blind mock B  /  3 problems
089  /  ASSESSMENT PRACTICE BLIND
Count Binary Subarrays
Given a binary array, count all nonempty contiguous subarrays that consist entirely of zeros or entirely
of ones. Count different index ranges separately.
INPUT FORMAT
Line 1: n. Line 2: n space-separated integers.
OUTPUT FORMAT
Print one integer.
PRACTICE CONSTRAINTS
1 <= n <= 100000; a[i] is 0 or 1.
Example 1
INPUT
5
1 1 0 0 1
OUTPUT
7
Example 2
INPUT
3
0 0 0
OUTPUT
6
EXPLANATION 1 EXPLANATION 2
The runs of lengths 2,2,1 contribute 3+3+1. All six nonempty subarrays are valid.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 091
===== PAGE 92 =====
PLACEMENT PREPARATION  /  NO HINTS TASK 090 / 100
Blind mock B  /  3 problems
090  /  ASSESSMENT PRACTICE BLIND
Meals With Diminishing Rewards
There are n meal types. Purchase at most m meals. The t-th purchase of type i contributes v[i]-d[i]*(t-1)
points, with t starting at 1. You may stop buying at any time, including before any purchase. Maximize
total points.
INPUT FORMAT
Line 1: n m. Line 2: n initial rewards v. Line 3: n positive decrements d.
OUTPUT FORMAT
Print one integer.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 1 <= m <= 10^9; 1 <= v[i],d[i] <= 10^9.
Example 1
INPUT
2 4
8 6
3 2
OUTPUT
23
Example 2
INPUT
1 5
3
2
OUTPUT
4
EXPLANATION 1 EXPLANATION 2
Buy each type twice: 8+5+6+4 = 23. Two purchases give 3+1; further purchases lose points.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 092
===== PAGE 93 =====
PLACEMENT PREPARATION  /  NO HINTS TASK 091 / 100
Blind mock B  /  3 problems
091  /  ASSESSMENT PRACTICE BLIND
Maximum Subarray After Swaps
Perform at most k swaps of two distinct array positions. Then choose a nonempty contiguous subarray.
Maximize its sum over all permitted swaps and subarrays. Zero swaps are allowed.
INPUT FORMAT
Line 1: n k. Line 2: n integers.
OUTPUT FORMAT
Print one integer.
PRACTICE CONSTRAINTS
2 <= n <= 200; 0 <= k <= n; -1000 <= a[i] <= 1000.
Example 1
INPUT
4 1
5 -10 4 3
OUTPUT
12
Example 2
INPUT
3 0
-4 -2 -5
OUTPUT
-2
EXPLANATION 1 EXPLANATION 2
Swap -10 and 3 to obtain [5,3,4,-10]. The first three
sum to 12.
No swap is allowed; the best single element is -2.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 093
===== PAGE 94 =====
PLACEMENT PREPARATION  /  NO HINTS TASK 092 / 100
Blind mock C  /  3 problems
092  /  ASSESSMENT PRACTICE BLIND
Obligation-Free Vacation
Each day has a nonnegative cancellation cost a[i]. Zero means the day is already free. You may spend at
most budget k cancelling obligations. Find the longest contiguous stretch that can be made entirely
free.
INPUT FORMAT
Line 1: n k. Line 2: n space-separated integers.
OUTPUT FORMAT
Print one integer.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 0 <= k <= 10^12; 0 <= a[i] <= 10^9.
Example 1
INPUT
7 3
0 2 0 0 3 0 0
OUTPUT
5
Example 2
INPUT
4 0
2 0 0 1
OUTPUT
2
EXPLANATION 1 EXPLANATION 2
Indices 2 through 6 cost 3; any six-day stretch costs 5. Only the two middle days are already free.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 094
===== PAGE 95 =====
PLACEMENT PREPARATION  /  NO HINTS TASK 093 / 100
Blind mock C  /  3 problems
093  /  ASSESSMENT PRACTICE BLIND
Delivery Workload
A sequence of n positive parcel weights must be shipped in order in at most k days. Each used day
ships a nonempty contiguous block of at most b parcels. Minimize the required daily weight capacity;
print -1 if no schedule is possible.
INPUT FORMAT
Line 1: n k b. Line 2: n positive weights.
OUTPUT FORMAT
Print one integer.
PRACTICE CONSTRAINTS
1 <= k,b <= n <= 100000; 1 <= a[i] <= 10^9.
Example 1
INPUT
5 3 2
2 4 7 3 5
OUTPUT
8
Example 2
INPUT
5 2 2
1 2 3 4 5
OUTPUT
-1
EXPLANATION 1 EXPLANATION 2
Use daily loads [2,4], [7], [3,5]. At capacity 7, four days
are needed.
At most four parcels can be shipped in two days.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 095
===== PAGE 96 =====
PLACEMENT PREPARATION  /  NO HINTS TASK 094 / 100
Blind mock C  /  3 problems
094  /  ASSESSMENT PRACTICE BLIND
Deep Space Telescope
A binary square grid uses 1 for active cells. Change at most one zero to one. Find the largest possible
number of cells in a connected active component, using four-directional adjacency.
INPUT FORMAT
Line 1: n. Next n lines: n binary integers.
OUTPUT FORMAT
Print one integer.
PRACTICE CONSTRAINTS
1 <= n <= 300; cells are 0 or 1.
Example 1
INPUT
2
1 0
0 1
OUTPUT
3
Example 2
INPUT
2
0 0
0 0
OUTPUT
1
EXPLANATION 1 EXPLANATION 2
Activating either zero connects the two original ones. Only one cell can be activated.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 096
===== PAGE 97 =====
PLACEMENT PREPARATION  /  NO HINTS TASK 095 / 100
Blind mock D  /  3 problems
095  /  ASSESSMENT PRACTICE BLIND
Limited-Distance Matching
Count index pairs i<j for which a[i]+a[j]=t and j-i<=k. Count pairs by index, even if their values repeat.
INPUT FORMAT
Line 1: n k t. Line 2: n integers.
OUTPUT FORMAT
Print one integer.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 0 <= k <= n; -10^9 <= a[i],t <= 10^9.
Example 1
INPUT
5 2 5
1 4 1 4 1
OUTPUT
4
Example 2
INPUT
3 1 4
2 2 2
OUTPUT
2
EXPLANATION 1 EXPLANATION 2
Valid pairs are (0,1), (1,2), (2,3), (3,4). Only adjacent pairs satisfy the distance limit.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 097
===== PAGE 98 =====
PLACEMENT PREPARATION  /  NO HINTS TASK 096 / 100
Blind mock D  /  3 problems
096  /  ASSESSMENT PRACTICE BLIND
Range Capacity Audit
An array gives n initial loads. Each of q events adds x to every index l through r inclusive. After all
events, find the first index whose final load exceeds capacity c, or -1 if none. Negative changes are
allowed.
INPUT FORMAT
Line 1: n q c. Line 2: n loads. Next q lines: l r x.
OUTPUT FORMAT
Print one integer.
PRACTICE CONSTRAINTS
1 <= n,q <= 100000; 0 <= l <= r < n; loads, x and c in [-10^9,10^9].
Example 1
INPUT
4 2 7
2 3 4 5
0 2 3
1 3 2
OUTPUT
1
Example 2
INPUT
3 1 5
1 2 3
0 2 2
OUTPUT
-1
EXPLANATION 1 EXPLANATION 2
Final loads are 5,8,9,7; the first exceeding 7 is index 1. Final loads are 3,4,5; none exceeds 5.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 098
===== PAGE 99 =====
PLACEMENT PREPARATION  /  NO HINTS TASK 097 / 100
Blind mock D  /  3 problems
097  /  ASSESSMENT PRACTICE BLIND
Exact-Count XOR Selection
Choose exactly k different indices of a nonnegative array. Maximize the XOR of the chosen values.
Choosing zero elements yields XOR zero.
INPUT FORMAT
Line 1: n k. Line 2: n space-separated integers.
OUTPUT FORMAT
Print one integer.
PRACTICE CONSTRAINTS
1 <= n <= 120; 0 <= k <= n; 0 <= a[i] < 1024.
Example 1
INPUT
4 2
1 2 4 7
OUTPUT
6
Example 2
INPUT
3 0
3 5 7
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
1 XOR 7 = 6, which is the maximum over all
two-element choices.
The empty selection has XOR zero.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 099
===== PAGE 100 =====
PLACEMENT PREPARATION  /  NO HINTS TASK 098 / 100
Blind mock E  /  3 problems
098  /  ASSESSMENT PRACTICE BLIND
Maintenance Blocks
A list of daily readings must be cut into contiguous nonempty blocks such that no value occurs twice
within any block. Minimize the number of blocks.
INPUT FORMAT
Line 1: n. Line 2: n space-separated integers.
OUTPUT FORMAT
Print one integer.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
5
1 2 1 3 2
OUTPUT
2
Example 2
INPUT
3
4 4 4
OUTPUT
3
EXPLANATION 1 EXPLANATION 2
[1,2] and [1,3,2] are both distinct; one block is
impossible.
Every repeated 4 must be in its own block.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 100
===== PAGE 101 =====
PLACEMENT PREPARATION  /  NO HINTS TASK 099 / 100
Blind mock E  /  3 problems
099  /  ASSESSMENT PRACTICE BLIND
LCM Target Subsequence
Choose a nonempty subsequence of positive integers whose LCM is exactly k. Maximize its length. If
no such subsequence exists, print 0.
INPUT FORMAT
Line 1: n k. Line 2: n space-separated integers.
OUTPUT FORMAT
Print one integer.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 1 <= a[i],k <= 10^9.
Example 1
INPUT
5 6
2 3 4 6 2
OUTPUT
4
Example 2
INPUT
3 12
2 3 5
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
Select 2,3,6,2; including 4 would make the LCM exceed
6.
No subsequence can have LCM 12.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 101
===== PAGE 102 =====
PLACEMENT PREPARATION  /  NO HINTS TASK 100 / 100
Blind mock E  /  3 problems
100  /  ASSESSMENT PRACTICE BLIND
Partition With Range Penalty
Divide an integer array into exactly k nonempty consecutive blocks. The cost of each block is its
maximum minus its minimum. Minimize the sum of block costs.
INPUT FORMAT
Line 1: n k. Line 2: n space-separated integers.
OUTPUT FORMAT
Print one integer.
PRACTICE CONSTRAINTS
1 <= k <= n <= 200; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
5 2
1 2 10 11 12
OUTPUT
3
Example 2
INPUT
3 3
8 -2 4
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
[1,2] costs 1 and [10,11,12] costs 2. Every singleton block costs zero.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 102
===== PAGE 103 =====
READ AFTER THE MOCKS  /  PROVENANCE
PYQ crosswalk
The uploaded 12-page question bank (compiled 17 Nov 2026) summarizes public candidate reports.
Reconstructed or incomplete questions are not official exam statements. The mock versions below use explicitly
defined practice constraints and original examples.
REPORTED PROBLEM / SOURCE TASK RELATION
Delayed Frequency Count (2026, p. 10) 86 Candidate report; adapted
Alternating Signal Extractor (2026, p. 10) 87 Candidate report; adapted
Maximize Segment Diversity (2024, p. 7) 88 Practice reconstruction
Count Binary Subarrays (2023/25, pp. 6, 8) 89 Candidate report; adapted
Food Stamps (HWI 2026 official sample) 90 Adapted input and examples
MSS with Swaps (HWI 2026 official sample) 91 At-most-k variant; new samples
Maximum Vacation Days (undated, p. 12) 92 Weighted-cost variation
Split Array Largest Sum (2025, p. 9) 53, 93 Standard task; capacity variant
Deep Space Telescope (2026, p. 10) 94 Candidate report; adapted
Constrained XOR selection (undated, p. 12) 97 Exact-k variation
Distinct partition (2026, p. 10) 98 Minimize blocks; clarified variant
LCM subsequence (2025, p. 8) 99 Practice variation
Partition Value (2025, p. 9) 100 New range-cost definition
Maximum Distance (2025, p. 8) 40 Matching standard objective
Gas Station / Coin Change / Monotone Digits 45, 47, 67-68 Standard practice equivalents
Tasks 95, 96 and 100 are original training constructions (100 is inspired by the reported partition family). Task 98
deliberately uses minimum blocks because the reported maximum-block wording in the supplied PDF is underspecified.
Task 91 replaces inconsistent official examples and explicitly allows at most k swaps; it is not a verbatim official question.
Official Infosys HackWithInfy 2026 sample questions
Free GFG Meeting Rooms resources
GFG array interview question collection
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 103
===== PAGE 104 =====
ASSESSMENT  /  EXIT CRITERIA
Measure readiness, not question count
For the five mock sets, use up to 180 minutes per set (a training target, not an official campus test
format). Attempt all three questions without editorials, AI, algorithm labels or prior answers. After time
expires, test your code against additional cases and record errors.
Mock A 86-88 Solved: ___ / 3    Time: ___ min    Revisit: ______
Mock B 89-91 Solved: ___ / 3    Time: ___ min    Revisit: ______
Mock C 92-94 Solved: ___ / 3    Time: ___ min    Revisit: ______
Mock D 95-97 Solved: ___ / 3    Time: ___ min    Revisit: ______
Mock E 98-100 Solved: ___ / 3    Time: ___ min    Revisit: ______
Exit criteria
[ ] Solve two substantial unseen tasks in at least three separate three-hour mock sessions; this is a self-imposed
DSE benchmark, not a hiring cutoff.
[ ] Explain correctness, complexity, boundary conditions and any assumptions without looking at notes.
[ ] Write complete stdin/stdout code; test negative values, ties, empty or singleton cases where permitted,
duplicates and large bounds.
[ ] If you repeatedly fail a topic, return to its core question and then attempt a new variation after 1, 3 and 7
days.
Coverage and verification notes
This is a deduplicated-by-selection curriculum, not an exact one-to-one audit of the two previous 100-question
lists. Similar mechanisms intentionally recur under different objectives. It retains 70 tasks from the audited
LeetCode book, adds 15 gap-fillers and introduces 15 assessment-style tasks. All 200 displayed sample outputs
were checked with reference computations (140 retained plus 60 new). Practice bounds are not all official; link
destinations are included but live availability of every link was not checked. Some mock tasks are simplified
versions of reported problems. No official frequency, future exam format, or selection guarantee is asserted.
Scope: arrays and array hybrids. Advanced graph/tree DP, strings, segment trees, Fenwick trees, broader number
theory, and SE aptitude/English/reasoning/pseudocode are separate preparation blocks. Do not postpone those
indefinitely while polishing the array score.
INFOSYS  /  ARRAY & HYBRID MASTER CURRICULUM 104

---

## Part II — Vol. 2 Questions 101–200 (verbatim extraction)


===== PAGE 1 =====
CAMPUS PLACEMENT  /  VOLUME 02
Infosys SE & DSE
Array & Hybrid Mastery
Questions 101-200. Advanced transfer practice, coverage expansion, and blind
assessments. Continue after Volume 1.
100New tasks 75Guided practice 25Blind tasks 200Sample cases
Contents
Study plan and mastery rules p. 2
State tracking, sorting and index reasoning 101-110 p. 3
Counting, prefix sums and range queries 111-124 p. 13
Windows, two pointers and subarray reasoning 125-137 p. 27
Greedy, intervals and binary search 138-148 p. 40
Stacks, deques, heaps and resource allocation 149-162 p. 51
Combinations, advanced DP, bits and matrices 163-175 p. 65
Blind assessment F 176-180 p. 78
Blind assessment G 181-185 p. 83
Blind assessment H 186-190 p. 88
Blind assessment I 191-195 p. 93
Blind assessment J 196-200 p. 98
Source crosswalk (read after mocks) p. 103
Mock scoring and coverage limits p. 104
75 guided tasks: 65 LeetCode and 10 GFG. 25 blind tasks: report-inspired reconstructions and original practice variations. All
statements are adapted, not official exam papers.
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 001
===== PAGE 2 =====
START HERE  /  CONTINUATION
From mastery to transfer
Start Volume 2 after completing the core patterns in Volume 1. You do not have to finish every Volume 1
hard task before using a matching transfer exercise. If a pattern is still weak, revisit the listed prerequisite
range first. This is a second eight-week block, not a requirement to postpone other placement subjects.
WEEK TASKS FOCUS / PREREQUISITES
9 101-110 State and sorting
V1 1-14; explain invariants and duplicate handling.
10 111-124 Counting, prefix and range queries
V1 8-23; handle negative sums, index boundaries.
11 125-137 Windows, subarrays and counting
V1 24-40; justify each pointer movement.
12 138-148 Greedy, intervals and search
V1 41-53; prove feasibility or optimality.
13 149-162 Stacks, deques and heaps
V1 54-60; explain ties and resource reuse.
14 163-175 Combinations, DP, bits and grids
V1 61-85; define states and transitions.
15 176-190 Blind assessments F-H
Choose four of five tasks per set within 180 min.
16 191-200 Blind assessments I-J
Repeat under timed conditions; review the fifth task.
How to study the second volume
TRANSFER: 25 useful exercises omitted from the original LeetCode book. EXPANSION: 50 additional problems,
including 10 GFG tasks. These labels are provenance, not difficulty or exam frequency.
Do not read editorials first. Dry-run one case, derive a baseline, then optimize. Explain why your solution works, its
complexity, and what breaks if constraints change. Reattempt after 1, 3 and 7 days.
For blind tasks, read only the problem page. The source crosswalk appears after all five sets. Choose any four tasks
during each timed session and complete the fifth during review.
Use Python stdin/stdout for timed practice. Continue SE aptitude, reasoning, English and pseudocode in parallel.
Schedule dedicated strings, trees, graphs and wider DP rather than treating these 200 tasks as the entire placement
syllabus.
Conventions: one test case per problem; zero-based indices unless stated; a subarray is contiguous, a subsequence preserves
order. Numerical constraints are practice bounds. If submitting on LeetCode/GFG, follow that platform's actual interface,
bounds and output conventions.
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 002
===== PAGE 3 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 101 / 200
State tracking, sorting and index reasoning
101  /  LC 31 MEDIUM  |  TRANSFER
Next Permutation
A permutation rearranges the elements of the array. Find the smallest permutation that is
lexicographically greater than the current array. Lexicographic order compares the first position where
two arrays differ. If no greater permutation exists, output the smallest permutation (nondecreasing
order). Modify the array in place.
INPUT FORMAT
Line 1: integer n. Line 2: n integers.
OUTPUT FORMAT
Print the resulting array on one line, with spaces between values.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
3
1 3 2
OUTPUT
2 1 3
Example 2
INPUT
3
3 2 1
OUTPUT
1 2 3
EXPLANATION 1 EXPLANATION 2
1 3 2 is followed by 2 1 3 in lexicographic order. 3 2 1 is already the largest permutation; wrap to 1 2 3.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 003
===== PAGE 4 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 102 / 200
State tracking, sorting and index reasoning
102  /  LC 88 EASY  |  TRANSFER
Merge Sorted Array
Arrays A and B contain m and n valid integers respectively, sorted in nondecreasing order. A has length
m+n: its last n entries are unused placeholders, not values to merge. Merge both arrays into A in
nondecreasing order without allocating a second output array.
INPUT FORMAT
Line 1: integers m and n. Line 2: m+n integers of A (the first m are sorted valid values, the last n are zero
placeholders). Line 3: n sorted integers of B; a blank line if n = 0. Either m or n may be zero, but m+n >= 1.
OUTPUT FORMAT
Print all m+n merged values on one line.
PRACTICE CONSTRAINTS
0 <= m,n <= 100000; 1 <= m+n <= 100000; valid values in [-10^9,10^9].
Example 1
INPUT
3 3
1 2 4 0 0 0
2 3 5
OUTPUT
1 2 2 3 4 5
Example 2
INPUT
1 2
4 0 0
1 3
OUTPUT
1 3 4
EXPLANATION 1 EXPLANATION 2
Ignoring the placeholder zeros, merge 1,2,4 with 2,3,5
to get 1 2 2 3 4 5.
The valid value 4 and values 1,3 merge to 1 3 4.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 004
===== PAGE 5 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 103 / 200
State tracking, sorting and index reasoning
103  /  LC 268 EASY  |  EXPANSION
Missing Number
An array of length n contains distinct integers from 0 through n. Exactly one of these n+1 integers is
absent. Find it.
INPUT FORMAT
Line 1: n. Line 2: n integers.
OUTPUT FORMAT
Print the missing integer.
PRACTICE CONSTRAINTS
1 <= n <= 100000; distinct values in [0,n].
Example 1
INPUT
3
3 0 1
OUTPUT
2
Example 2
INPUT
1
1
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
Only 2 is missing from 0,1,2,3. The absent value is 0.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 005
===== PAGE 6 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 104 / 200
State tracking, sorting and index reasoning
104  /  LC 448 EASY  |  EXPANSION
Find All Numbers Disappeared in an Array
Find all integers in 1 through n that do not occur in the array of length n. Duplicates may appear.
INPUT FORMAT
Line 1: n. Line 2: n integers.
OUTPUT FORMAT
Print missing values in increasing order, or NONE if there are none.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 1 <= a[i] <= n.
Example 1
INPUT
8
4 3 2 7 8 2 3 1
OUTPUT
5 6
Example 2
INPUT
2
1 2
OUTPUT
NONE
EXPLANATION 1 EXPLANATION 2
Every value except 5 and 6 occurs. Both permitted values occur.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 006
===== PAGE 7 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 105 / 200
State tracking, sorting and index reasoning
105  /  GFG EASY  |  EXPANSION
Missing and Repeating
An array of length n should contain each integer from 1 to n exactly once. Instead one value occurs
twice and a different value is absent. Identify both.
INPUT FORMAT
Line 1: n. Line 2: n integers.
OUTPUT FORMAT
Print the repeated value followed by the missing value.
PRACTICE CONSTRAINTS
2 <= n <= 100000; 1 <= a[i] <= n; exactly one value appears twice and one is missing.
Example 1
INPUT
4
1 3 3 4
OUTPUT
3 2
Example 2
INPUT
2
2 2
OUTPUT
2 1
EXPLANATION 1 EXPLANATION 2
3 occurs twice and 2 is absent. Both entries are 2; 1 is missing.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 007
===== PAGE 8 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 106 / 200
State tracking, sorting and index reasoning
106  /  LC 287 MEDIUM  |  EXPANSION
Find the Duplicate Number
There are n+1 integers, all between 1 and n. Exactly one distinct value appears more than once,
possibly more than twice. Find that value without modifying the input array and using constant extra
space.
INPUT FORMAT
Line 1: n. Line 2: n+1 integers.
OUTPUT FORMAT
Print the duplicate value.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 1 <= a[i] <= n; exactly one distinct repeated value.
Example 1
INPUT
4
1 3 4 2 2
OUTPUT
2
Example 2
INPUT
3
3 3 3 3
OUTPUT
3
EXPLANATION 1 EXPLANATION 2
Only 2 repeats. The only repeated value is 3.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 008
===== PAGE 9 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 107 / 200
State tracking, sorting and index reasoning
107  /  GFG EASY  |  EXPANSION
Array Leaders
An element is a leader if its value is greater than or equal to every element strictly to its right. The last
element is always a leader. Find all leaders in original index order.
INPUT FORMAT
Line 1: n. Line 2: n integers.
OUTPUT FORMAT
Print the leaders separated by spaces.
PRACTICE CONSTRAINTS
1 <= n <= 100000; values in [-10^9,10^9].
Example 1
INPUT
6
16 17 4 3 5 2
OUTPUT
17 5 2
Example 2
INPUT
3
4 4 2
OUTPUT
4 4 2
EXPLANATION 1 EXPLANATION 2
No element to the right of 17, 5 or 2 exceeds it. Equality is allowed, so both fours qualify.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 009
===== PAGE 10 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 108 / 200
State tracking, sorting and index reasoning
108  /  LC 229 MEDIUM  |  TRANSFER
Majority Element II
Given n integers, find all distinct values occurring strictly more than n/3 times (equivalently, more than
floor(n/3) times). Output each qualifying value once, in any order. If none qualify, output NONE.
INPUT FORMAT
Line 1: integer n. Line 2: n integers.
OUTPUT FORMAT
Print qualifying values separated by spaces in any order, or NONE if there are none.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
7
1 1 1 2 2 2 3
OUTPUT
1 2
Example 2
INPUT
4
1 2 3 4
OUTPUT
NONE
EXPLANATION 1 EXPLANATION 2
Both 1 and 2 occur three times, exceeding 7/3. Each value occurs once, which does not exceed 4/3.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 010
===== PAGE 11 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 109 / 200
State tracking, sorting and index reasoning
109  /  LC 179 MEDIUM  |  EXPANSION
Largest Number
Rearrange the nonnegative integers so that concatenating their decimal representations forms the
largest possible number. If all values are zero, output a single zero.
INPUT FORMAT
Line 1: n. Line 2: n integers.
OUTPUT FORMAT
Print the largest concatenation as a decimal string.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 0 <= a[i] <= 10^9.
Example 1
INPUT
5
3 30 34 5 9
OUTPUT
9534330
Example 2
INPUT
2
0 0
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
The order 9,5,34,3,30 gives the largest concatenation. Leading zeroes are not printed.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 011
===== PAGE 12 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 110 / 200
State tracking, sorting and index reasoning
110  /  LC 164 MEDIUM  |  EXPANSION
Maximum Gap
Sort the values conceptually in nondecreasing order. Return the largest difference between adjacent
values in that order. If fewer than two values exist, return zero. Aim for linear time and linear extra
space.
INPUT FORMAT
Line 1: n. Line 2: n integers.
OUTPUT FORMAT
Print the maximum gap.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 0 <= a[i] <= 10^9.
Example 1
INPUT
4
3 6 9 1
OUTPUT
3
Example 2
INPUT
3
5 5 5
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
Sorted values are 1,3,6,9; gaps are 2,3,3. All adjacent differences are zero.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 012
===== PAGE 13 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 111 / 200
Counting, prefix sums and range queries
111  /  LC 219 EASY  |  TRANSFER
Contains Duplicate II
Given an integer array a and a nonnegative integer k, determine whether there are two distinct indices
i and j such that a[i] = a[j] and the absolute difference |i - j| is at most k.
INPUT FORMAT
Line 1: integers n k. Line 2: n integers. k >= 0.
OUTPUT FORMAT
Print true if such a pair of indices exists; otherwise print false. Use lowercase.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 0 <= k <= 100000; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
4 3
1 2 3 1
OUTPUT
true
Example 2
INPUT
4 2
1 2 3 1
OUTPUT
false
EXPLANATION 1 EXPLANATION 2
The equal values are three positions apart. The equal entries have distance 3, which is greater than
k=2.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 013
===== PAGE 14 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 112 / 200
Counting, prefix sums and range queries
112  /  LC 532 MEDIUM  |  TRANSFER
K-diff Pairs in an Array
Count distinct unordered value pairs (x, y) obtainable from two different array positions such that |x - y|
= k. Each unordered pair of values is counted once, regardless of how often it occurs. If k = 0, x and y
must be equal and that value must occur at least twice.
INPUT FORMAT
Line 1: integers n k. Line 2: n integers; k >= 0.
OUTPUT FORMAT
Print number of unique value pairs.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 0 <= k <= 10^9; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
5 2
3 1 4 1 5
OUTPUT
2
Example 2
INPUT
4 0
1 1 2 2
OUTPUT
2
EXPLANATION 1 EXPLANATION 2
The first case contains the pairs (1,3) and (3,5). The valid distinct value pairs are (1,1) and (2,2).
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 014
===== PAGE 15 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 113 / 200
Counting, prefix sums and range queries
113  /  GFG EASY  |  EXPANSION
Count Pairs With Given Sum
Count index pairs (i,j) with 0 <= i < j < n and a[i]+a[j]=s. Equal value pairs at different indices are
counted separately.
INPUT FORMAT
Line 1: n s. Line 2: n integers.
OUTPUT FORMAT
Print the number of index pairs.
PRACTICE CONSTRAINTS
1 <= n <= 100000; values and target in [-10^9,10^9].
Example 1
INPUT
4 6
1 5 7 1
OUTPUT
2
Example 2
INPUT
4 4
2 2 2 2
OUTPUT
6
EXPLANATION 1 EXPLANATION 2
Each occurrence of 1 pairs with the single 5. Any two of the four positions make a pair.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 015
===== PAGE 16 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 114 / 200
Counting, prefix sums and range queries
114  /  LC 523 MEDIUM  |  TRANSFER
Continuous Subarray Sum
Decide whether a contiguous subarray of length at least two has sum divisible by positive k. Zero is a
multiple of k.
INPUT FORMAT
Line 1: integers n k. Line 2: n nonnegative integers. k > 0.
OUTPUT FORMAT
Print true if a qualifying subarray exists; otherwise print false. Use lowercase.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 1 <= k <= 10^9; 0 <= a[i] <= 10^9.
Example 1
INPUT
5 6
23 2 4 6 7
OUTPUT
true
Example 2
INPUT
3 5
1 1 1
OUTPUT
false
EXPLANATION 1 EXPLANATION 2
The adjacent values 2 and 4 sum to 6. Every subarray of length at least 2 has sum 2 or 3,
neither divisible by 5.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 016
===== PAGE 17 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 115 / 200
Counting, prefix sums and range queries
115  /  LC 1524 MEDIUM  |  TRANSFER
Number of Sub-arrays With Odd Sum
Count nonempty contiguous subarrays with odd sum. Return the count modulo 1000000007.
INPUT FORMAT
Line 1: integer n. Line 2: n integers.
OUTPUT FORMAT
Print count modulo 1000000007.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
3
1 3 5
OUTPUT
4
Example 2
INPUT
3
2 4 6
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
The three singletons and the whole first array have odd
sums.
Every element is even, so all subarray sums are even.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 017
===== PAGE 18 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 116 / 200
Counting, prefix sums and range queries
116  /  LC 1013 EASY  |  EXPANSION
Partition Array Into Three Parts With Equal Sum
Decide whether two cut positions can divide the entire array into exactly three nonempty contiguous
parts having equal sums.
INPUT FORMAT
Line 1: n. Line 2: n integers.
OUTPUT FORMAT
Print true or false.
PRACTICE CONSTRAINTS
3 <= n <= 100000; values in [-10^9,10^9].
Example 1
INPUT
5
1 2 3 0 3
OUTPUT
true
Example 2
INPUT
3
1 2 4
OUTPUT
false
EXPLANATION 1 EXPLANATION 2
The parts [1,2], [3], [0,3] each sum to 3. The total is 7, so three equal integer sums are
impossible.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 018
===== PAGE 19 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 117 / 200
Counting, prefix sums and range queries
117  /  LC 1248 MEDIUM  |  EXPANSION
Count Number of Nice Subarrays
Count nonempty contiguous subarrays containing exactly k odd integers. Even integers may occur
anywhere in the subarray.
INPUT FORMAT
Line 1: n k. Line 2: n integers.
OUTPUT FORMAT
Print the number of subarrays.
PRACTICE CONSTRAINTS
1 <= k <= n <= 100000; 1 <= a[i] <= 10^9.
Example 1
INPUT
5 3
1 1 2 1 1
OUTPUT
2
Example 2
INPUT
4 1
2 1 2 2
OUTPUT
6
EXPLANATION 1 EXPLANATION 2
Ranges [0,3] and [1,4] each contain three odd values. Choose either starting index 0 or 1, and any ending
index 1,2,3.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 019
===== PAGE 20 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 118 / 200
Counting, prefix sums and range queries
118  /  LC 1124 MEDIUM  |  EXPANSION
Longest Well-Performing Interval
A day is tiring if the hours worked exceed 8. Find the longest contiguous interval containing strictly
more tiring days than non-tiring days. If none exists, return zero.
INPUT FORMAT
Line 1: n. Line 2: n daily hours.
OUTPUT FORMAT
Print the maximum length.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 0 <= a[i] <= 24.
Example 1
INPUT
7
9 9 6 0 6 6 9
OUTPUT
3
Example 2
INPUT
3
6 8 7
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
The first three days include two tiring days and one
non-tiring day.
No day is tiring.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 020
===== PAGE 21 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 119 / 200
Counting, prefix sums and range queries
119  /  LC 1590 MEDIUM  |  EXPANSION
Make Sum Divisible by P
Remove a contiguous subarray of minimum length so the sum of the remaining elements is divisible by
p. Removing nothing is permitted, but removing the entire array is forbidden.
INPUT FORMAT
Line 1: n p. Line 2: n positive integers.
OUTPUT FORMAT
Print minimum removal length, or -1 if impossible.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 1 <= a[i],p <= 10^9.
Example 1
INPUT
4 6
3 1 4 2
OUTPUT
1
Example 2
INPUT
3 7
1 2 3
OUTPUT
-1
EXPLANATION 1 EXPLANATION 2
Removing 4 leaves sum 6. The total is 6; no nonempty remainder has sum divisible
by 7.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 021
===== PAGE 22 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 120 / 200
Counting, prefix sums and range queries
120  /  GFG MEDIUM  |  EXPANSION
Longest Subarray With Sum K
Find the maximum length of a nonempty contiguous subarray summing exactly to k. Negative values
and zeroes are allowed.
INPUT FORMAT
Line 1: n k. Line 2: n integers.
OUTPUT FORMAT
Print the maximum length, or 0 if none.
PRACTICE CONSTRAINTS
1 <= n <= 100000; values and k in [-10^9,10^9].
Example 1
INPUT
5 3
1 -1 5 -2 3
OUTPUT
4
Example 2
INPUT
3 7
1 2 3
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
The first four values sum to 3. No subarray sums to 7.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 022
===== PAGE 23 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 121 / 200
Counting, prefix sums and range queries
121  /  GFG MEDIUM  |  EXPANSION
Longest Subarray With Sum Divisible by K
Find the longest nonempty contiguous subarray whose sum is an integer multiple of positive k. A zero
sum is permitted.
INPUT FORMAT
Line 1: n k. Line 2: n integers.
OUTPUT FORMAT
Print maximum length or 0.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 1 <= k <= 10^9; values in [-10^9,10^9].
Example 1
INPUT
5 3
2 7 6 1 4
OUTPUT
4
Example 2
INPUT
3 5
1 -1 2
OUTPUT
2
EXPLANATION 1 EXPLANATION 2
The first four sum to 16, but the last four sum to 18, a
multiple of 3.
The first two sum to zero; the full sum is 2.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 023
===== PAGE 24 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 122 / 200
Counting, prefix sums and range queries
122  /  LC 1589 MEDIUM  |  EXPANSION
Maximum Sum Obtained of Any Permutation
You may permute the array once. Each of q requests [l,r] earns the sum of elements at indices l through
r inclusive after the permutation. Maximize total earnings across all requests and report the result
modulo 1000000007.
INPUT FORMAT
Line 1: n q. Line 2: n integers. Next q lines: l r.
OUTPUT FORMAT
Print the maximum total modulo 1000000007.
PRACTICE CONSTRAINTS
1 <= n,q <= 100000; 0 <= a[i] <= 10^9; 0 <= l <= r < n.
Example 1
INPUT
3 2
1 2 3
0 1
1 2
OUTPUT
9
Example 2
INPUT
3 1
2 9 4
1 1
OUTPUT
9
EXPLANATION 1 EXPLANATION 2
Place 3 at index 1, which is counted twice; 1 and 2
count once.
Place 9 at the only requested position.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 024
===== PAGE 25 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 123 / 200
Counting, prefix sums and range queries
123  /  LC 304 MEDIUM  |  EXPANSION
Range Sum Query 2D - Immutable
Given an immutable integer matrix, answer rectangle-sum queries. A query (r1,c1,r2,c2) includes every
cell in the rectangle between the two corners, including the boundary.
INPUT FORMAT
Line 1: r c q. Next r lines: matrix rows. Next q lines: r1 c1 r2 c2.
OUTPUT FORMAT
Print one sum per query on its own line.
PRACTICE CONSTRAINTS
1 <= r,c <= 500; 1 <= q <= 100000; values in [-10^6,10^6]; valid inclusive corners.
Example 1
INPUT
2 3 2
1 2 3
4 5 6
0 1 1 2
1 0 1 1
OUTPUT
16
9
Example 2
INPUT
1 2 1
8 -3
0 0 0 1
OUTPUT
5
EXPLANATION 1 EXPLANATION 2
The first rectangle contains 2,3,5,6; the second
contains 4,5.
The query covers the entire row.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 025
===== PAGE 26 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 124 / 200
Counting, prefix sums and range queries
124  /  LC 1314 MEDIUM  |  EXPANSION
Matrix Block Sum
For every cell (i,j), compute the sum of all cells (x,y) inside the matrix with both abs(x-i) <= k and abs(y-j)
<= k. Clip the square at the matrix boundaries.
INPUT FORMAT
Line 1: r c k. Next r lines: c integers each.
OUTPUT FORMAT
Print r rows of c block sums.
PRACTICE CONSTRAINTS
1 <= r,c <= 200; 0 <= k <= 200; values in [-10^6,10^6].
Example 1
INPUT
2 3 1
1 2 3
4 5 6
OUTPUT
12 21 16
12 21 16
Example 2
INPUT
1 2 0
7 -2
OUTPUT
7 -2
EXPLANATION 1 EXPLANATION 2
The middle column covers all six cells; edge columns
cover only two columns.
Radius zero includes only the cell itself.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 026
===== PAGE 27 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 125 / 200
Windows, two pointers and subarray reasoning
125  /  LC 11 MEDIUM  |  TRANSFER
Container With Most Water
At each index i a vertical line extends from (i,0) to (i,a[i]). Choose two lines i<j. The amount of water
they can hold is (j-i) times the smaller of their two heights. Find the largest possible amount. The
container cannot be tilted.
INPUT FORMAT
Line 1: integer n. Line 2: n nonnegative heights. n >= 2.
OUTPUT FORMAT
Print maximum area.
PRACTICE CONSTRAINTS
2 <= n <= 100000; 0 <= a[i] <= 10^9.
Example 1
INPUT
5
1 4 2 3 5
OUTPUT
12
Example 2
INPUT
2
1 1
OUTPUT
1
EXPLANATION 1 EXPLANATION 2
Heights 4 and 5 at indices 1 and 4 give area 4 times 3. Two height-1 lines at distance 1 hold one unit.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 027
===== PAGE 28 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 126 / 200
Windows, two pointers and subarray reasoning
126  /  LC 795 MEDIUM  |  TRANSFER
Number of Subarrays With Bounded Maximum
Count nonempty contiguous subarrays for which the maximum element is at least L and at most R.
Both bounds are inclusive. Count different index ranges separately.
INPUT FORMAT
Line 1: integers n L R. Line 2: n integers; L <= R.
OUTPUT FORMAT
Print number of subarrays.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 0 <= a[i],L,R <= 10^9; L <= R.
Example 1
INPUT
4 2 3
2 1 4 3
OUTPUT
3
Example 2
INPUT
3 1 2
1 2 1
OUTPUT
6
EXPLANATION 1 EXPLANATION 2
The first case has [2], [2,1], and [3]. All six nonempty subarrays have maximum 1 or 2.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 028
===== PAGE 29 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 127 / 200
Windows, two pointers and subarray reasoning
127  /  LC 1749 MEDIUM  |  TRANSFER
Maximum Absolute Sum of Any Subarray
Maximize the absolute value of a contiguous subarray sum. The empty subarray, with sum zero, is
permitted.
INPUT FORMAT
Line 1: integer n. Line 2: n integers.
OUTPUT FORMAT
Print maximum absolute sum.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
5
1 -3 2 3 -4
OUTPUT
5
Example 2
INPUT
3
-4 -2 -1
OUTPUT
7
EXPLANATION 1 EXPLANATION 2
The block [2,3] gives absolute sum 5 in the first case. The full sum is -7, giving absolute value 7.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 029
===== PAGE 30 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 128 / 200
Windows, two pointers and subarray reasoning
128  /  LC 845 MEDIUM  |  TRANSFER
Longest Mountain in Array
Find the longest contiguous subarray of length at least three that strictly increases to a peak and then
strictly decreases. Both slopes must exist.
INPUT FORMAT
Line 1: integer n. Line 2: n integers.
OUTPUT FORMAT
Print maximum mountain length or 0.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^9 <= a[i] <= 10^9.
Example 1
INPUT
7
2 1 4 7 3 2 5
OUTPUT
5
Example 2
INPUT
4
2 2 2 2
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
The mountain [1,4,7,3,2] has length five. Equal neighbors cannot form strictly increasing or
decreasing slopes.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 030
===== PAGE 31 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 129 / 200
Windows, two pointers and subarray reasoning
129  /  LC 1423 MEDIUM  |  EXPANSION
Maximum Points You Can Obtain from Cards
Take exactly k cards from a row. Each time, remove either the leftmost or rightmost remaining card and
earn its value. Maximize the total value earned.
INPUT FORMAT
Line 1: n k. Line 2: n values.
OUTPUT FORMAT
Print maximum points.
PRACTICE CONSTRAINTS
1 <= k <= n <= 100000; 1 <= a[i] <= 10^9.
Example 1
INPUT
7 3
1 2 3 4 5 6 1
OUTPUT
12
Example 2
INPUT
3 2
2 2 2
OUTPUT
4
EXPLANATION 1 EXPLANATION 2
Take the last three cards 5,6,1. Any two cards earn 4.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 031
===== PAGE 32 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 130 / 200
Windows, two pointers and subarray reasoning
130  /  LC 1658 MEDIUM  |  EXPANSION
Minimum Operations to Reduce X to Zero
In one operation remove the leftmost or rightmost remaining value and subtract it from x. Find the
fewest operations that make x exactly zero, or -1 if no such sequence exists.
INPUT FORMAT
Line 1: n x. Line 2: n positive integers.
OUTPUT FORMAT
Print minimum operations or -1.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 1 <= a[i],x <= 10^9.
Example 1
INPUT
5 5
1 1 4 2 3
OUTPUT
2
Example 2
INPUT
3 4
5 6 7
OUTPUT
-1
EXPLANATION 1 EXPLANATION 2
Remove 3 and then 2 from the right. Every removable value exceeds 4.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 032
===== PAGE 33 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 131 / 200
Windows, two pointers and subarray reasoning
131  /  LC 904 MEDIUM  |  EXPANSION
Fruit Into Baskets
Starting at any index, pick one fruit from each consecutive tree until stopping. Two baskets may each
hold any quantity of a single fruit type. Find the greatest number of consecutive fruits you can pick
using at most two distinct types.
INPUT FORMAT
Line 1: n. Line 2: n fruit type IDs.
OUTPUT FORMAT
Print maximum length.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 0 <= a[i] <= 10^9.
Example 1
INPUT
5
1 2 3 2 2
OUTPUT
4
Example 2
INPUT
3
0 0 0
OUTPUT
3
EXPLANATION 1 EXPLANATION 2
The last four fruits use only types 2 and 3. One basket is sufficient for all fruits.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 033
===== PAGE 34 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 132 / 200
Windows, two pointers and subarray reasoning
132  /  LC 1438 MEDIUM  |  EXPANSION
Longest Continuous Subarray With Absolute Diff Less Than or Equal to
Limit
Find the longest nonempty contiguous subarray such that the absolute difference between any two
values in it is at most limit.
INPUT FORMAT
Line 1: n limit. Line 2: n integers.
OUTPUT FORMAT
Print maximum length.
PRACTICE CONSTRAINTS
1 <= n <= 100000; values in [-10^9,10^9]; 0 <= limit <= 10^9.
Example 1
INPUT
4 4
8 2 4 7
OUTPUT
2
Example 2
INPUT
4 0
2 2 1 1
OUTPUT
2
EXPLANATION 1 EXPLANATION 2
The blocks [2,4] and [4,7] qualify; no length-three block
qualifies.
Only equal values may share a valid block.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 034
===== PAGE 35 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 133 / 200
Windows, two pointers and subarray reasoning
133  /  LC 18 MEDIUM  |  EXPANSION
4Sum
Find every unique quadruplet of values from four distinct array positions whose sum equals the target.
Each quadruplet is printed in nondecreasing order; duplicate value quadruplets are omitted.
INPUT FORMAT
Line 1: n target. Line 2: n integers.
OUTPUT FORMAT
Print count on the first line, then one quadruplet per line in any order.
PRACTICE CONSTRAINTS
4 <= n <= 200; values and target in [-10^9,10^9].
Example 1
INPUT
6 0
1 0 -1 0 -2 2
OUTPUT
3
-2 -1 1 2
-2 0 0 2
-1 0 0 1
Example 2
INPUT
4 8
2 2 2 2
OUTPUT
1
2 2 2 2
EXPLANATION 1 EXPLANATION 2
These are the three distinct sorted value quadruplets
summing to zero.
All four indices are required.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 035
===== PAGE 36 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 134 / 200
Windows, two pointers and subarray reasoning
134  /  LC 611 MEDIUM  |  EXPANSION
Valid Triangle Number
Count unordered triples of distinct indices whose three values can form a nondegenerate triangle. For
sorted side lengths x <= y <= z, this means x+y>z.
INPUT FORMAT
Line 1: n. Line 2: n nonnegative integers.
OUTPUT FORMAT
Print number of index triples.
PRACTICE CONSTRAINTS
1 <= n <= 1000; 0 <= a[i] <= 10^9.
Example 1
INPUT
4
2 2 3 4
OUTPUT
3
Example 2
INPUT
3
1 2 3
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
Both choices of a 2 with 3,4 work, and the triple 2,2,3
works.
1+2 equals 3, so the triangle is degenerate.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 036
===== PAGE 37 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 135 / 200
Windows, two pointers and subarray reasoning
135  /  GFG MEDIUM  |  EXPANSION
Sum of All Subarrays
Compute the sum of the sums of all nonempty contiguous subarrays. Count each index range once,
even if its values match another range.
INPUT FORMAT
Line 1: n. Line 2: n integers.
OUTPUT FORMAT
Print the total (exact integer).
PRACTICE CONSTRAINTS
1 <= n <= 100000; values in [-10^6,10^6].
Example 1
INPUT
3
1 2 3
OUTPUT
20
Example 2
INPUT
2
-1 2
OUTPUT
2
EXPLANATION 1 EXPLANATION 2
The subarray sums are 1,2,3,3,5,6. The sums are -1,2,1; total 2.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 037
===== PAGE 38 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 136 / 200
Windows, two pointers and subarray reasoning
136  /  GFG MEDIUM  |  EXPANSION
Maximum Weighted Sum Across Rotations
Rotate the array cyclically by any number of positions, including zero. For a resulting array b, its score is
sum of i*b[i] for i from 0 to n-1. Find the maximum score.
INPUT FORMAT
Line 1: n. Line 2: n integers.
OUTPUT FORMAT
Print maximum score.
PRACTICE CONSTRAINTS
1 <= n <= 100000; values in [-10^6,10^6].
Example 1
INPUT
3
1 2 3
OUTPUT
8
Example 2
INPUT
2
-3 -1
OUTPUT
-1
EXPLANATION 1 EXPLANATION 2
The original order scores 0*1+1*2+2*3=8, which is
maximal.
Place -1 at index 1 and -3 at index 0.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 038
===== PAGE 39 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 137 / 200
Windows, two pointers and subarray reasoning
137  /  GFG MEDIUM  |  EXPANSION
Largest Sum Subarray of Length at Least K
Find the maximum sum of a contiguous subarray containing at least k elements. Negative values are
allowed and an empty choice is not permitted.
INPUT FORMAT
Line 1: n k. Line 2: n integers.
OUTPUT FORMAT
Print the maximum sum.
PRACTICE CONSTRAINTS
1 <= k <= n <= 100000; values in [-10^9,10^9].
Example 1
INPUT
5 3
1 2 -1 4 -2
OUTPUT
6
Example 2
INPUT
3 2
-5 -2 -3
OUTPUT
-5
EXPLANATION 1 EXPLANATION 2
The first four sum to 6, the largest qualifying sum. The last two yield -5; every other valid choice has a
smaller sum.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 039
===== PAGE 40 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 138 / 200
Greedy, intervals and binary search
138  /  LC 45 MEDIUM  |  TRANSFER
Jump Game II
Start at index 0 of a nonnegative array. From index i, you may jump forward by any positive distance no
greater than a[i], provided you remain within the array. Find the minimum number of jumps needed to
reach index n-1. It is guaranteed that the last index can be reached.
INPUT FORMAT
Line 1: integer n. Line 2: n nonnegative integers.
OUTPUT FORMAT
Print minimum jumps.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 0 <= a[i] <= 100000; last index reachable.
Example 1
INPUT
5
2 3 1 1 4
OUTPUT
2
Example 2
INPUT
1
0
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
Jump from index 0 to 1 and then to 4. The starting index is already the last index, requiring
zero jumps.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 040
===== PAGE 41 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 139 / 200
Greedy, intervals and binary search
139  /  LC 57 MEDIUM  |  TRANSFER
Insert Interval
You are given closed intervals sorted by start time, with no overlaps, and one new closed interval.
Insert the new interval and merge all overlaps, including touching endpoints. Output the resulting
sorted list of pairwise disjoint intervals.
INPUT FORMAT
Line 1: n. Next n lines: existing intervals l r (l <= r), sorted and disjoint. Final line: endpoints of the new interval.
The existing list may be empty (n=0); the new endpoints satisfy l <= r.
OUTPUT FORMAT
Line 1: number of resulting intervals. Then print each interval on its own line in increasing start order.
PRACTICE CONSTRAINTS
0 <= n <= 100000; 0 <= l <= r <= 10^9 for every interval; existing closed intervals disjoint.
Example 1
INPUT
2
1 3
6 9
2 5
OUTPUT
2
1 5
6 9
Example 2
INPUT
1
3 5
0 1
OUTPUT
2
0 1
3 5
EXPLANATION 1 EXPLANATION 2
The new [2,5] overlaps [1,3], so they merge. [0,1] does not overlap [3,5], so both remain separate.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 041
===== PAGE 42 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 140 / 200
Greedy, intervals and binary search
140  /  LC 881 MEDIUM  |  EXPANSION
Boats to Save People
Each boat can carry at most two people whose combined weight is at most limit. Every person must
ride exactly once. Minimize the number of boats.
INPUT FORMAT
Line 1: n limit. Line 2: n weights.
OUTPUT FORMAT
Print minimum boats.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 1 <= a[i] <= limit <= 10^9.
Example 1
INPUT
4 3
3 2 2 1
OUTPUT
3
Example 2
INPUT
2 4
1 3
OUTPUT
1
EXPLANATION 1 EXPLANATION 2
Pair one 2 with 1; the remaining 2 and 3 each ride
alone.
The two people fit together.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 042
===== PAGE 43 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 141 / 200
Greedy, intervals and binary search
141  /  LC 870 MEDIUM  |  EXPANSION
Advantage Shuffle
Rearrange A to maximize the number of indices i at which A[i]>B[i]. B must remain unchanged. Output
any rearrangement of A that attains the maximum.
INPUT FORMAT
Line 1: n. Line 2: n integers of A. Line 3: n integers of B.
OUTPUT FORMAT
Print one optimal permutation of A.
PRACTICE CONSTRAINTS
1 <= n <= 100000; values in [0,10^9].
Example 1
INPUT
4
2 7 11 15
1 10 4 11
OUTPUT
2 11 7 15
Example 2
INPUT
3
1 2 3
3 3 3
OUTPUT
1 2 3
EXPLANATION 1 EXPLANATION 2
Every output value beats the corresponding B value. No A value exceeds 3; any permutation is optimal.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 043
===== PAGE 44 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 142 / 200
Greedy, intervals and binary search
142  /  LC 452 MEDIUM  |  EXPANSION
Minimum Number of Arrows to Burst Balloons
Each balloon occupies a closed interval [l,r] on a number line. An arrow at coordinate x bursts every
balloon whose interval contains x. Find the minimum number of arrows to burst them all.
INPUT FORMAT
Line 1: n. Next n lines: l r.
OUTPUT FORMAT
Print minimum arrows.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^9 <= l <= r <= 10^9.
Example 1
INPUT
4
10 16
2 8
1 6
7 12
OUTPUT
2
Example 2
INPUT
2
1 2
2 3
OUTPUT
1
EXPLANATION 1 EXPLANATION 2
Arrows at 6 and 12 burst all four intervals. An arrow at the shared endpoint 2 bursts both.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 044
===== PAGE 45 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 143 / 200
Greedy, intervals and binary search
143  /  LC 162 MEDIUM  |  TRANSFER
Find Peak Element
Find any peak index i: its value must be strictly greater than both neighboring values. At the first and
last indices, treat the missing neighbor as negative infinity. Adjacent values are guaranteed unequal, so
at least one peak exists. Aim for O(log n) time.
INPUT FORMAT
Line 1: integer n. Line 2: n integers with unequal adjacent elements.
OUTPUT FORMAT
Print any valid zero-based peak index.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^9 <= a[i] <= 10^9; adjacent values unequal.
Example 1
INPUT
4
1 2 3 1
OUTPUT
2
Example 2
INPUT
3
3 2 1
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
The value 3 at index 2 exceeds both adjacent values. At index 0, value 3 exceeds its only actual neighbor 2;
the outer neighbor is negative infinity.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 045
===== PAGE 46 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 144 / 200
Greedy, intervals and binary search
144  /  LC 1482 MEDIUM  |  TRANSFER
Minimum Number of Days to Make m Bouquets
Flower i blooms on day a[i] and remains available thereafter. By a chosen day, make m bouquets, each
consisting of k flowers at consecutive indices that have all bloomed. A flower can be used in at most
one bouquet. Find the earliest day this is possible, or -1 if impossible.
INPUT FORMAT
Line 1: integers n m k. Line 2: n positive bloom days. m >= 1, k >= 1.
OUTPUT FORMAT
Print earliest day, or -1.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 1 <= a[i] <= 10^9; 1 <= m,k <= 100000.
Example 1
INPUT
5 3 1
1 10 3 10 2
OUTPUT
3
Example 2
INPUT
5 3 2
1 10 3 10 2
OUTPUT
-1
EXPLANATION 1 EXPLANATION 2
By day 3, flowers at indices 0,2,4 have bloomed. Each is
a one-flower bouquet.
Three bouquets of two flowers need six flowers, but
only five exist.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 046
===== PAGE 47 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 145 / 200
Greedy, intervals and binary search
145  /  LC 1760 MEDIUM  |  EXPANSION
Minimum Limit of Balls in a Bag
A bag contains a positive number of balls. In one operation split one bag into two bags with positive
integer sizes whose sum is the original size. Use at most k operations to minimize the maximum final
bag size.
INPUT FORMAT
Line 1: n k. Line 2: n bag sizes.
OUTPUT FORMAT
Print the minimum possible maximum size.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 1 <= a[i] <= 10^9; 0 <= k <= 10^9.
Example 1
INPUT
1 2
9
OUTPUT
3
Example 2
INPUT
2 0
3 7
OUTPUT
7
EXPLANATION 1 EXPLANATION 2
Two splits can produce three bags of size 3. No split is allowed.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 047
===== PAGE 48 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 146 / 200
Greedy, intervals and binary search
146  /  LC 378 MEDIUM  |  EXPANSION
Kth Smallest Element in a Sorted Matrix
An n by n matrix has rows and columns in nondecreasing order. Find the kth smallest entry, counting
repeated values separately.
INPUT FORMAT
Line 1: n k. Next n lines: n integers.
OUTPUT FORMAT
Print the kth smallest value.
PRACTICE CONSTRAINTS
1 <= n <= 500; 1 <= k <= n*n; values in [-10^9,10^9]; rows and columns sorted.
Example 1
INPUT
2 3
1 3
2 4
OUTPUT
3
Example 2
INPUT
2 2
1 1
1 2
OUTPUT
1
EXPLANATION 1 EXPLANATION 2
The sorted multiset is 1,2,3,4. Repeated ones occupy the first three ranks.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 048
===== PAGE 49 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 147 / 200
Greedy, intervals and binary search
147  /  LC 668 HARD  |  EXPANSION
Kth Smallest Number in Multiplication Table
A virtual m by n table has value i*j at row i and column j, both numbered from 1. Find the kth smallest
entry, counting duplicate products separately.
INPUT FORMAT
One line: m n k.
OUTPUT FORMAT
Print the kth smallest value.
PRACTICE CONSTRAINTS
1 <= m,n <= 30000; 1 <= k <= m*n.
Example 1
INPUT
3 3 5
OUTPUT
3
Example 2
INPUT
2 3 6
OUTPUT
6
EXPLANATION 1 EXPLANATION 2
The sorted entries begin 1,2,2,3,3. The greatest table entry is 2*3.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 049
===== PAGE 50 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 148 / 200
Greedy, intervals and binary search
148  /  LC 4 HARD  |  TRANSFER
Median of Two Sorted Arrays
Given two arrays sorted in nondecreasing order, find the median of their combined multiset of values.
If the total length is odd, the median is the middle value in sorted order. If even, it is the mean of the
two middle values. At least one array is nonempty. Aim for O(log(n+m)) time.
INPUT FORMAT
Line 1: n and m (n+m >= 1). Line 2: n sorted integers of A. Line 3: m sorted integers of B. An empty array is
represented by a blank line.
OUTPUT FORMAT
Print the median as a real number; absolute error up to 0.00001 is accepted in this practice format.
PRACTICE CONSTRAINTS
0 <= n,m <= 100000; 1 <= n+m <= 200000; values in [-10^9,10^9].
Example 1
INPUT
2 1
1 3
2
OUTPUT
2.0
Example 2
INPUT
2 2
1 2
3 4
OUTPUT
2.5
EXPLANATION 1 EXPLANATION 2
The combined sorted order is 1,2,3, so the median is 2. The middle values of [1,2,3,4] are 2 and 3; their average
is 2.5.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 050
===== PAGE 51 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 149 / 200
Stacks, deques, heaps and resource allocation
149  /  LC 739 MEDIUM  |  TRANSFER
Daily Temperatures
For each day's temperature, determine how many days must pass before a strictly warmer temperature
appears. Use zero if no warmer day exists.
INPUT FORMAT
Line 1: integer n. Line 2: n temperatures.
OUTPUT FORMAT
Print n waiting times on one line, in index order.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 30 <= temperature <= 100.
Example 1
INPUT
5
73 74 71 76 70
OUTPUT
1 2 1 0 0
Example 2
INPUT
3
80 80 80
OUTPUT
0 0 0
EXPLANATION 1 EXPLANATION 2
Day 1 waits two days for temperature 76. No day is strictly warmer than an earlier day, so all
waiting times are zero.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 051
===== PAGE 52 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 150 / 200
Stacks, deques, heaps and resource allocation
150  /  LC 901 MEDIUM  |  TRANSFER
Online Stock Span
Stock prices arrive one at a time in chronological order. The span of today's price is the greatest
number of consecutive days ending today (including today) whose prices are all at most today's price.
Report each span using only prices that have arrived so far.
INPUT FORMAT
Line 1: integer n. Line 2: n positive prices.
OUTPUT FORMAT
Print n spans on one line, separated by spaces, in arrival order.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 1 <= price <= 10^9.
Example 1
INPUT
7
100 80 60 70 60 75 85
OUTPUT
1 1 1 2 1 4 6
Example 2
INPUT
3
5 5 5
OUTPUT
1 2 3
EXPLANATION 1 EXPLANATION 2
At price 85, all six days after the first 100 are included. All prices equal 5; each new span includes all days seen
so far.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 052
===== PAGE 53 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 151 / 200
Stacks, deques, heaps and resource allocation
151  /  LC 503 MEDIUM  |  EXPANSION
Next Greater Element II
Treat the array as circular. For each index, find the value of the first strictly greater element
encountered when moving forward, wrapping around once if necessary. If none exists, use -1.
INPUT FORMAT
Line 1: n. Line 2: n integers.
OUTPUT FORMAT
Print n answers in index order.
PRACTICE CONSTRAINTS
1 <= n <= 100000; values in [-10^9,10^9].
Example 1
INPUT
3
1 2 1
OUTPUT
2 -1 2
Example 2
INPUT
3
5 5 5
OUTPUT
-1 -1 -1
EXPLANATION 1 EXPLANATION 2
The last 1 wraps around to find 2. Equal values are not strictly greater.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 053
===== PAGE 54 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 152 / 200
Stacks, deques, heaps and resource allocation
152  /  LC 907 MEDIUM  |  TRANSFER
Sum of Subarray Minimums
For every nonempty contiguous subarray, take its minimum. Sum all these minima and return the result
modulo 1000000007.
INPUT FORMAT
Line 1: integer n. Line 2: n positive integers.
OUTPUT FORMAT
Print sum modulo 1000000007.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 1 <= a[i] <= 10^9; output modulo 1000000007.
Example 1
INPUT
4
3 1 2 4
OUTPUT
17
Example 2
INPUT
2
2 2
OUTPUT
6
EXPLANATION 1 EXPLANATION 2
The single-element minima sum to 10; length-two
minima sum to 4; length-three minima sum to 2; the
whole-array minimum is 1. Total: 17.
The two singletons and the full array each contribute 2,
for total 6.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 054
===== PAGE 55 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 153 / 200
Stacks, deques, heaps and resource allocation
153  /  LC 2104 MEDIUM  |  EXPANSION
Sum of Subarray Ranges
For each nonempty contiguous subarray, its range is maximum minus minimum. Return the sum of
these ranges over all subarrays.
INPUT FORMAT
Line 1: n. Line 2: n integers.
OUTPUT FORMAT
Print the total range sum.
PRACTICE CONSTRAINTS
1 <= n <= 100000; values in [-10^6,10^6].
Example 1
INPUT
3
1 2 3
OUTPUT
4
Example 2
INPUT
2
4 4
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
Singletons contribute zero; the other ranges are 1,1,2. Every subarray contains only equal values.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 055
===== PAGE 56 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 154 / 200
Stacks, deques, heaps and resource allocation
154  /  LC 456 MEDIUM  |  EXPANSION
132 Pattern
Decide whether there exist indices i<j<k with a[i]<a[k]<a[j]. The three elements need not be adjacent.
INPUT FORMAT
Line 1: n. Line 2: n integers.
OUTPUT FORMAT
Print true or false.
PRACTICE CONSTRAINTS
1 <= n <= 100000; values in [-10^9,10^9].
Example 1
INPUT
4
3 1 4 2
OUTPUT
true
Example 2
INPUT
4
1 2 3 4
OUTPUT
false
EXPLANATION 1 EXPLANATION 2
Indices 1,2,3 have values 1,4,2. No later value falls below a prior middle value.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 056
===== PAGE 57 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 155 / 200
Stacks, deques, heaps and resource allocation
155  /  LC 1673 MEDIUM  |  EXPANSION
Find the Most Competitive Subsequence
Select exactly k elements in their original relative order to obtain the lexicographically smallest possible
subsequence. Compare sequences at their first differing position.
INPUT FORMAT
Line 1: n k. Line 2: n integers.
OUTPUT FORMAT
Print the selected k values.
PRACTICE CONSTRAINTS
1 <= k <= n <= 100000; values in [0,10^9].
Example 1
INPUT
4 2
3 5 2 6
OUTPUT
2 6
Example 2
INPUT
3 3
4 1 2
OUTPUT
4 1 2
EXPLANATION 1 EXPLANATION 2
The smallest feasible first value is 2, followed by 6. All positions must be selected.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 057
===== PAGE 58 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 156 / 200
Stacks, deques, heaps and resource allocation
156  /  GFG HARD  |  EXPANSION
Maximum of Minimums for Every Window Size
For each window length k=1 through n, consider all contiguous subarrays of length k. Find the
maximum among their minimum values.
INPUT FORMAT
Line 1: n. Line 2: n integers.
OUTPUT FORMAT
Print n answers in increasing order of window length.
PRACTICE CONSTRAINTS
1 <= n <= 100000; values in [-10^9,10^9].
Example 1
INPUT
4
10 20 30 10
OUTPUT
30 20 10 10
Example 2
INPUT
3
-2 -1 -3
OUTPUT
-1 -2 -3
EXPLANATION 1 EXPLANATION 2
The best singleton is 30, the best pair minimum is 20,
and all longer windows have minimum 10.
The best length-two minimum is -2; the full minimum is
-3.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 058
===== PAGE 59 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 157 / 200
Stacks, deques, heaps and resource allocation
157  /  LC 347 MEDIUM  |  TRANSFER
Top K Frequent Elements
Return the k distinct values with greatest occurrence frequencies. The set of top k values is guaranteed
to be unique.
INPUT FORMAT
Line 1: integers n k. Line 2: n integers. 1 <= k <= number of distinct values.
OUTPUT FORMAT
Print the k distinct values on one line, in any order.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^9 <= a[i] <= 10^9; 1 <= k <= distinct count; unique answer set.
Example 1
INPUT
6 2
1 1 1 2 2 3
OUTPUT
1 2
Example 2
INPUT
4 1
5 6 6 6
OUTPUT
6
EXPLANATION 1 EXPLANATION 2
The frequencies of 1 and 2 are three and two. 6 occurs three times and is the unique most frequent
value.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 059
===== PAGE 60 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 158 / 200
Stacks, deques, heaps and resource allocation
158  /  LC 373 MEDIUM  |  TRANSFER
Find K Pairs With Smallest Sums
Given two nondecreasing arrays A and B, form all n*m index pairs (i,j), each with sum A[i]+B[j]. Select k
distinct index pairs with the smallest sums and output their value pairs (A[i],B[j]). Identical value pairs
may occur if their indices differ. If several pairs tie at the kth-smallest sum, any valid selection is
acceptable.
INPUT FORMAT
Line 1: n, m and k (1 <= k <= n*m). Line 2: n sorted integers of A. Line 3: m sorted integers of B.
OUTPUT FORMAT
Print k lines, each containing the two selected values; any valid ordering is accepted.
PRACTICE CONSTRAINTS
1 <= n,m <= 100000; 1 <= k <= min(n*m,100000); values in [-10^9,10^9].
Example 1
INPUT
3 3 3
1 7 11
2 4 6
OUTPUT
1 2
1 4
1 6
Example 2
INPUT
2 2 2
1 1
2 3
OUTPUT
1 2
1 2
EXPLANATION 1 EXPLANATION 2
The first three pair sums are 3, 5 and 7. Two distinct index pairs both produce values (1,2), with
the smallest sum 3.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 060
===== PAGE 61 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 159 / 200
Stacks, deques, heaps and resource allocation
159  /  LC 2530 MEDIUM  |  EXPANSION
Maximal Score After Applying K Operations
Start with score zero. In each of exactly k operations choose an array element x, add x to the score, and
replace that element by ceil(x/3), the least integer not below x/3. Maximize the final score.
INPUT FORMAT
Line 1: n k. Line 2: n positive integers.
OUTPUT FORMAT
Print maximum score.
PRACTICE CONSTRAINTS
1 <= n,k <= 100000; 1 <= a[i] <= 10^9.
Example 1
INPUT
3 3
9 6 2
OUTPUT
18
Example 2
INPUT
1 3
2
OUTPUT
4
EXPLANATION 1 EXPLANATION 2
Choose 9, then 6, then the 3 produced from 9. The only value evolves 2 -> 1 -> 1, giving 2+1+1.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 061
===== PAGE 62 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 160 / 200
Stacks, deques, heaps and resource allocation
160  /  LC 1642 MEDIUM  |  EXPANSION
Furthest Building You Can Reach
Start at building 0. A move to a building of equal or lower height costs nothing. For an uphill difference
d, spend d bricks or one ladder. Resources cannot be replenished. Find the farthest reachable index.
INPUT FORMAT
Line 1: n bricks ladders. Line 2: n heights.
OUTPUT FORMAT
Print the farthest zero-based index.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 0 <= a[i],bricks <= 10^9; 0 <= ladders <= n.
Example 1
INPUT
7 5 1
4 2 7 6 9 14 12
OUTPUT
4
Example 2
INPUT
3 0 0
5 4 3
OUTPUT
2
EXPLANATION 1 EXPLANATION 2
Use a ladder for the rise of 5 and three bricks for the
rise of 3; the next rise of 5 is unaffordable.
Every move is downhill.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 062
===== PAGE 63 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 161 / 200
Stacks, deques, heaps and resource allocation
161  /  LC 1383 HARD  |  EXPANSION
Maximum Performance of a Team
Choose between one and k engineers. Team performance equals the sum of chosen speeds multiplied
by the minimum chosen efficiency. Find the maximum performance, then reduce it modulo
1000000007.
INPUT FORMAT
Line 1: n k. Line 2: n speeds. Line 3: n efficiencies.
OUTPUT FORMAT
Print the maximum performance modulo 1000000007.
PRACTICE CONSTRAINTS
1 <= k <= n <= 100000; 1 <= speed[i],efficiency[i] <= 10^6.
Example 1
INPUT
3 2
2 5 3
9 4 6
OUTPUT
32
Example 2
INPUT
2 1
4 2
3 10
OUTPUT
20
EXPLANATION 1 EXPLANATION 2
Choose speeds 5 and 3 with minimum efficiency 4;
performance is 8*4=32.
The single engineer with speed 2 and efficiency 10
gives 20.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 063
===== PAGE 64 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 162 / 200
Stacks, deques, heaps and resource allocation
162  /  LC 2398 HARD  |  EXPANSION
Maximum Number of Robots Within Budget
For a contiguous block of k robots, cost is the largest charge time in the block plus k times the sum of
their running costs. Find the longest block whose cost is at most budget.
INPUT FORMAT
Line 1: n budget. Line 2: n charge times. Line 3: n running costs.
OUTPUT FORMAT
Print maximum length, or 0.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 1 <= charge[i],run[i] <= 10^6; 1 <= budget <= 10^18.
Example 1
INPUT
5 25
3 6 1 3 4
2 1 3 4 5
OUTPUT
3
Example 2
INPUT
2 1
2 3
1 1
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
The first three cost 6+3*(2+1+3)=24; no block of four
fits.
Even the cheapest single robot costs 3.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 064
===== PAGE 65 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 163 / 200
Combinations, advanced DP, bits and matrices
163  /  LC 90 MEDIUM  |  EXPANSION
Subsets II
Generate every distinct subset of the multiset of array values, including the empty subset. Each
position can be selected at most once. Subsets having the same sorted values must be output only
once.
INPUT FORMAT
Line 1: n. Line 2: n integers.
OUTPUT FORMAT
Print count; then one line per subset, beginning with its length followed by sorted values. Any line order is
accepted.
PRACTICE CONSTRAINTS
1 <= n <= 12; values in [-10,10].
Example 1
INPUT
3
1 2 2
OUTPUT
6
0
1 1
1 2
2 1 2
2 2 2
3 1 2 2
Example 2
INPUT
1
5
OUTPUT
2
0
1 5
EXPLANATION 1 EXPLANATION 2
There are three choices for how many twos to include,
and two choices for the one.
The subsets are empty and [5].
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 065
===== PAGE 66 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 164 / 200
Combinations, advanced DP, bits and matrices
164  /  LC 40 MEDIUM  |  EXPANSION
Combination Sum II
Choose distinct array positions whose values sum to target. Each position is used at most once. Return
all unique combinations of values; equal combinations are output once even if obtained from different
indices.
INPUT FORMAT
Line 1: n target. Line 2: n positive integers.
OUTPUT FORMAT
Print count, then each combination as its length followed by sorted values, in any order.
PRACTICE CONSTRAINTS
1 <= n <= 30; 1 <= a[i],target <= 100.
Example 1
INPUT
5 5
1 1 2 3 5
OUTPUT
3
3 1 1 3
2 2 3
1 5
Example 2
INPUT
3 2
1 1 1
OUTPUT
1
2 1 1
EXPLANATION 1 EXPLANATION 2
The unique combinations are [1,1,3], [2,3] and [5]. Choosing any two ones gives the same value
combination.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 066
===== PAGE 67 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 165 / 200
Combinations, advanced DP, bits and matrices
165  /  LC 213 MEDIUM  |  TRANSFER
House Robber II
Houses are arranged in a circle, so when n>1 the first and last are adjacent. Each has a nonnegative
amount of money. Choose houses without selecting adjacent houses, maximizing total money. When
there is just one house, you may select it.
INPUT FORMAT
Line 1: integer n. Line 2: n nonnegative values.
OUTPUT FORMAT
Print maximum money.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 0 <= a[i] <= 10^9.
Example 1
INPUT
3
2 3 2
OUTPUT
3
Example 2
INPUT
4
1 2 3 1
OUTPUT
4
EXPLANATION 1 EXPLANATION 2
The two houses containing 2 are adjacent in the circle,
so select only the middle house for 3.
Choose houses 0 and 2 for total 4.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 067
===== PAGE 68 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 166 / 200
Combinations, advanced DP, bits and matrices
166  /  LC 494 MEDIUM  |  TRANSFER
Target Sum
Assign a plus or minus sign to each of the n array positions. Count assignments for which the sum of
the signed values equals target t. Assignments are distinct if any sign differs, even when the
corresponding value is zero.
INPUT FORMAT
Line 1: integers n t. Line 2: n nonnegative integers.
OUTPUT FORMAT
Print number of assignments.
PRACTICE CONSTRAINTS
1 <= n <= 20; 0 <= a[i] <= 1000; sum(a) <= 1000; -1000 <= t <= 1000.
Example 1
INPUT
5 3
1 1 1 1 1
OUTPUT
5
Example 2
INPUT
2 0
0 0
OUTPUT
4
EXPLANATION 1 EXPLANATION 2
Exactly one of the five ones must receive a minus sign
in the first case.
Each zero can independently receive either sign, giving
four assignments.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 068
===== PAGE 69 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 167 / 200
Combinations, advanced DP, bits and matrices
167  /  LC 1049 MEDIUM  |  TRANSFER
Last Stone Weight II
Repeatedly choose any two remaining stones with weights x<=y. If x=y, both disappear; otherwise
replace both with one stone of weight y-x. Continue until at most one stone remains. Among all
possible choices, minimize the final weight, treating no remaining stone as weight 0.
INPUT FORMAT
Line 1: integer n. Line 2: n positive weights.
OUTPUT FORMAT
Print minimum remaining weight.
PRACTICE CONSTRAINTS
1 <= n <= 30; 1 <= weight <= 100.
Example 1
INPUT
6
2 7 4 1 8 1
OUTPUT
1
Example 2
INPUT
2
5 5
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
For example, smash (2,7) to leave 5, (4,1) to leave 3,
(8,1) to leave 7, then (5,7) to leave 2, and (2,3) to leave
1. The original total is odd, so zero is impossible.
The two equal stones disappear, leaving weight zero.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 069
===== PAGE 70 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 168 / 200
Combinations, advanced DP, bits and matrices
168  /  GFG MEDIUM  |  EXPANSION
0/1 Knapsack
Choose a subset of n items, each having a weight and a value. Each item may be chosen at most once.
Maximize total value while total weight is at most W. Choosing nothing is allowed.
INPUT FORMAT
Line 1: n W. Line 2: n weights. Line 3: n values.
OUTPUT FORMAT
Print the maximum total value.
PRACTICE CONSTRAINTS
1 <= n <= 200; 1 <= W <= 10000; weights in [1,10000]; values in [0,10^6].
Example 1
INPUT
3 5
2 3 4
3 4 5
OUTPUT
7
Example 2
INPUT
2 1
2 3
8 9
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
Take items 0 and 1, with total weight 5 and value 7. Neither item fits.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 070
===== PAGE 71 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 169 / 200
Combinations, advanced DP, bits and matrices
169  /  LC 123 HARD  |  EXPANSION
Best Time to Buy and Sell Stock III
Maximize profit using at most two buy-then-sell transactions. You may hold at most one share at a
time and must sell before buying again. Doing nothing is allowed.
INPUT FORMAT
Line 1: n. Line 2: n prices.
OUTPUT FORMAT
Print maximum profit.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 0 <= a[i] <= 10^9.
Example 1
INPUT
8
3 3 5 0 0 3 1 4
OUTPUT
6
Example 2
INPUT
4
5 4 3 2
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
Buy at 0, sell at 3, then buy at 1 and sell at 4. Prices only decrease; no trade is profitable.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 071
===== PAGE 72 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 170 / 200
Combinations, advanced DP, bits and matrices
170  /  LC 309 MEDIUM  |  EXPANSION
Best Time to Buy and Sell Stock With Cooldown
You may complete any number of buy-then-sell trades, holding at most one share. After selling on day
i, buying on day i+1 is forbidden. Maximize profit, allowing no trades.
INPUT FORMAT
Line 1: n. Line 2: n prices.
OUTPUT FORMAT
Print maximum profit.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 0 <= a[i] <= 10^9.
Example 1
INPUT
5
1 2 3 0 2
OUTPUT
3
Example 2
INPUT
2
3 1
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
Buy at 1, sell at 2, wait one day, buy at 0 and sell at 2. No profitable trade is available.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 072
===== PAGE 73 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 171 / 200
Combinations, advanced DP, bits and matrices
171  /  LC 689 HARD  |  EXPANSION
Maximum Sum of 3 Non-Overlapping Subarrays
Choose exactly three pairwise non-overlapping contiguous subarrays, each of length k, maximizing
their total sum. Output their starting indices in increasing order. If tied, output the lexicographically
smallest triple.
INPUT FORMAT
Line 1: n k. Line 2: n integers.
OUTPUT FORMAT
Print the three zero-based starting indices.
PRACTICE CONSTRAINTS
1 <= k; 3*k <= n <= 20000; 1 <= a[i] <= 10^6.
Example 1
INPUT
8 2
1 2 1 2 6 7 5 1
OUTPUT
0 3 5
Example 2
INPUT
4 1
2 2 2 2
OUTPUT
0 1 2
EXPLANATION 1 EXPLANATION 2
The selected sums are 3,8,12, totaling 23; starting at 0
wins the tie.
All triples tie, so choose the smallest indices.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 073
===== PAGE 74 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 172 / 200
Combinations, advanced DP, bits and matrices
172  /  LC 1000 HARD  |  TRANSFER
Minimum Cost to Merge Stones
You have n piles of stones in a line. In one move, merge exactly k adjacent current piles into one pile,
paying the sum of their stone counts. The new pile occupies their former position. Find the minimum
total cost to leave exactly one pile, or -1 if impossible. If there is initially one pile, no move is needed.
INPUT FORMAT
Line 1: integers n k. Line 2: n positive pile sizes; k >= 2. n >= 1.
OUTPUT FORMAT
Print minimum cost or -1.
PRACTICE CONSTRAINTS
1 <= n <= 30; 2 <= k <= 30; 1 <= pile size <= 100.
Example 1
INPUT
4 2
3 2 4 1
OUTPUT
20
Example 2
INPUT
4 3
3 2 4 1
OUTPUT
-1
EXPLANATION 1 EXPLANATION 2
Merge the first two and last two piles for costs 5 and 5,
then merge for 10.
One merge reduces four piles to two; no further merge
of three piles is possible.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 074
===== PAGE 75 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 173 / 200
Combinations, advanced DP, bits and matrices
173  /  LC 2411 MEDIUM  |  EXPANSION
Smallest Subarrays With Maximum Bitwise OR
For each index i, consider all nonempty subarrays starting at i. Find the largest obtainable bitwise OR,
then report the shortest length that achieves it.
INPUT FORMAT
Line 1: n. Line 2: n nonnegative integers.
OUTPUT FORMAT
Print n lengths in index order.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 0 <= a[i] < 2^30.
Example 1
INPUT
5
1 0 2 1 3
OUTPUT
3 3 2 2 1
Example 2
INPUT
3
0 0 0
OUTPUT
1 1 1
EXPLANATION 1 EXPLANATION 2
At index 0 the OR first reaches 3 after three values; at
index 1 it first reaches 3 after three values.
A singleton already achieves the maximum OR of zero.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 075
===== PAGE 76 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 174 / 200
Combinations, advanced DP, bits and matrices
174  /  LC 2447 MEDIUM  |  EXPANSION
Number of Subarrays With GCD Equal to K
Count nonempty contiguous subarrays whose greatest common divisor (GCD) equals k. Different index
ranges count separately.
INPUT FORMAT
Line 1: n k. Line 2: n positive integers.
OUTPUT FORMAT
Print the number of qualifying subarrays.
PRACTICE CONSTRAINTS
1 <= n <= 2000; 1 <= a[i],k <= 10^9.
Example 1
INPUT
5 3
9 3 1 2 6
OUTPUT
2
Example 2
INPUT
3 2
2 4 6
OUTPUT
4
EXPLANATION 1 EXPLANATION 2
The first two values together and the singleton 3 have
GCD 3.
The singleton 2, both length-two blocks and the full
array have GCD 2.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 076
===== PAGE 77 =====
VOLUME 02  /  STANDARD INPUT / OUTPUT TASK 175 / 200
Combinations, advanced DP, bits and matrices
175  /  LC 994 MEDIUM  |  EXPANSION
Rotting Oranges
A grid contains empty cells (0), fresh oranges (1) and rotten oranges (2). Every minute, fresh oranges
orthogonally adjacent to any rotten orange become rotten simultaneously. Find the earliest minute
when no fresh orange remains, or -1 if impossible.
INPUT FORMAT
Line 1: r c. Next r lines: c integers.
OUTPUT FORMAT
Print elapsed minutes, or -1.
PRACTICE CONSTRAINTS
1 <= r,c <= 500; every cell is 0,1 or 2.
Example 1
INPUT
3 3
2 1 1
1 1 0
0 1 1
OUTPUT
4
Example 2
INPUT
1 3
2 0 1
OUTPUT
-1
EXPLANATION 1 EXPLANATION 2
Rot spreads along adjacent cells; the last fresh cell is
reached at minute 4.
The empty cell blocks the only path.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7 Open problem
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 077
===== PAGE 78 =====
VOLUME 02  /  NO HINTS TASK 176 / 200
Blind assessment F
176  /  ASSESSMENT PRACTICE BLIND
Stable Batches
A batch is a contiguous block of at least L readings. A batch passes inspection when its total is divisible
by k. Count all passing batches by their starting and ending indices.
INPUT FORMAT
Line 1: n L k. Line 2: n integers.
OUTPUT FORMAT
Print the number of passing batches.
PRACTICE CONSTRAINTS
1 <= L <= n <= 100000; 1 <= k <= 10^9; values in [-10^9,10^9].
Example 1
INPUT
5 2 3
1 2 3 1 2
OUTPUT
6
Example 2
INPUT
3 2 5
2 -2 1
OUTPUT
1
EXPLANATION 1 EXPLANATION 2
The qualifying ranges are [0,1], [0,2], [0,4], [1,3], [2,4],
and [3,4].
Only the first two readings sum to a multiple of 5.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 078
===== PAGE 79 =====
VOLUME 02  /  NO HINTS TASK 177 / 200
Blind assessment F
177  /  ASSESSMENT PRACTICE BLIND
Monster Training
You start with power p. Each of n monsters has a minimum required power and a nonnegative power
reward. You can defeat a monster if your current power is at least its requirement, then gain its reward.
Each monster can be defeated once, in any order. Maximize the number defeated.
INPUT FORMAT
Line 1: n p. Next n lines: requirement reward.
OUTPUT FORMAT
Print maximum monsters defeated.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 0 <= p,req[i],gain[i] <= 10^9.
Example 1
INPUT
4 2
5 4
2 3
9 1
12 8
OUTPUT
3
Example 2
INPUT
2 0
1 10
2 20
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
Defeat requirements 2,5,9 in that order; power
becomes 5,9,10, so 12 remains unreachable.
Neither monster can be defeated initially.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 079
===== PAGE 80 =====
VOLUME 02  /  NO HINTS TASK 178 / 200
Blind assessment F
178  /  ASSESSMENT PRACTICE BLIND
Priority Shelf
Delete exactly n positions from an array of length 3*n, preserving the relative order of the remaining
2*n values. Score equals the sum of the first n remaining values minus the sum of the last n. Maximize
this score.
INPUT FORMAT
Line 1: n. Line 2: 3*n integers.
OUTPUT FORMAT
Print maximum score.
PRACTICE CONSTRAINTS
1 <= n <= 100000; array length 3*n; values in [-10^9,10^9].
Example 1
INPUT
1
3 1 2
OUTPUT
2
Example 2
INPUT
2
5 1 4 2 8 3
OUTPUT
4
EXPLANATION 1 EXPLANATION 2
Delete the last value; 3-1=2 is maximal. Keep [5,4,2,3], scoring 9-5=4.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 080
===== PAGE 81 =====
VOLUME 02  /  NO HINTS TASK 179 / 200
Blind assessment F
179  /  ASSESSMENT PRACTICE BLIND
Log File Segments
Split a chronological list of task IDs into exactly k nonempty contiguous segments. The penalty of a
segment is the number of unordered pairs of distinct positions inside it whose task IDs are equal.
Minimize the sum of segment penalties.
INPUT FORMAT
Line 1: n k. Line 2: n task IDs.
OUTPUT FORMAT
Print minimum total penalty.
PRACTICE CONSTRAINTS
1 <= k <= n <= 500; task IDs in [1,10^9].
Example 1
INPUT
5 2
1 2 1 2 1
OUTPUT
1
Example 2
INPUT
4 1
7 7 7 7
OUTPUT
6
EXPLANATION 1 EXPLANATION 2
Cut after the second value; [1,2] has zero equal pairs,
[1,2,1] has one.
All six pairs are within the only segment.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 081
===== PAGE 82 =====
VOLUME 02  /  NO HINTS TASK 180 / 200
Blind assessment F
180  /  ASSESSMENT PRACTICE BLIND
Signal Signature
A nonempty contiguous segment qualifies if its product has exactly m distinct prime factors and its
bitwise AND is at most x. Count each prime only once, regardless of multiplicity. Maximize the sum of a
qualifying segment; if none qualifies, return -1. The product of ones has zero prime factors.
INPUT FORMAT
Line 1: n m x. Line 2: n positive integers.
OUTPUT FORMAT
Print maximum qualifying sum or -1.
PRACTICE CONSTRAINTS
1 <= n <= 2000; 1 <= a[i] <= 1000000; 0 <= m <= 100; 0 <= x < 2^20.
Example 1
INPUT
4 2 2
2 3 6 5
OUTPUT
11
Example 2
INPUT
3 0 0
1 1 2
OUTPUT
-1
EXPLANATION 1 EXPLANATION 2
The segment [2,3,6] has prime factors 2 and 3, AND 2,
and sum 11.
Only segments of ones have zero prime factors; their
AND is 1, exceeding 0.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 082
===== PAGE 83 =====
VOLUME 02  /  NO HINTS TASK 181 / 200
Blind assessment G
181  /  ASSESSMENT PRACTICE BLIND
Service Uptime Reports
Each service is active during a half-open interval [l,r), including l but excluding r. Count unordered pairs
of services active at the same instant for a positive duration. Two intervals that only touch at an
endpoint do not overlap.
INPUT FORMAT
Line 1: n. Next n lines: l r.
OUTPUT FORMAT
Print number of overlapping pairs.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 0 <= l < r <= 10^9.
Example 1
INPUT
4
0 5
1 3
3 6
6 9
OUTPUT
2
Example 2
INPUT
3
1 4
1 4
2 3
OUTPUT
3
EXPLANATION 1 EXPLANATION 2
Only the first interval overlaps each of the second and
third; touching endpoints do not count.
All three unordered pairs overlap.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 083
===== PAGE 84 =====
VOLUME 02  /  NO HINTS TASK 182 / 200
Blind assessment G
182  /  ASSESSMENT PRACTICE BLIND
Balanced Shifts
A circular row contains zeroes and ones. You may swap any two positions. Find the fewest swaps
needed to make all ones occupy a single contiguous circular block. Zero or one ones need no swaps.
INPUT FORMAT
Line 1: n. Line 2: n binary values.
OUTPUT FORMAT
Print minimum swaps.
PRACTICE CONSTRAINTS
1 <= n <= 100000; values are 0 or 1.
Example 1
INPUT
5
1 0 1 0 1
OUTPUT
1
Example 2
INPUT
4
1 0 0 1
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
The circular block at indices 4,0,1 contains two ones
and one zero; one swap completes it.
Indices 3 and 0 are already contiguous in the circle.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 084
===== PAGE 85 =====
VOLUME 02  /  NO HINTS TASK 183 / 200
Blind assessment G
183  /  ASSESSMENT PRACTICE BLIND
Two-Dimensional Gates
There are n gates in a fixed order, each described by coordinates (a[i],b[i]). Choose a subsequence of
gates in original order so that both coordinates increase strictly from one chosen gate to the next.
Maximize the number chosen.
INPUT FORMAT
Line 1: n. Line 2: n first coordinates. Line 3: n second coordinates.
OUTPUT FORMAT
Print maximum number of gates.
PRACTICE CONSTRAINTS
1 <= n <= 2000; values in [-10^9,10^9].
Example 1
INPUT
5
1 2 3 4 5
1 4 2 3 5
OUTPUT
4
Example 2
INPUT
3
1 2 3
3 2 1
OUTPUT
1
EXPLANATION 1 EXPLANATION 2
Choose indices 0,2,3,4 with both coordinates
increasing.
Second coordinates decrease, so no two gates can be
selected.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 085
===== PAGE 86 =====
VOLUME 02  /  NO HINTS TASK 184 / 200
Blind assessment G
184  /  ASSESSMENT PRACTICE BLIND
Beautiful Sequences
Count arrays of length m whose entries are integers from 1 through n and where each entry after the
first is a positive integer multiple of the previous entry. Repeated values are allowed; different ordered
arrays count separately.
INPUT FORMAT
One line: n m.
OUTPUT FORMAT
Print number of arrays modulo 1000000007.
PRACTICE CONSTRAINTS
1 <= n <= 10000; 1 <= m <= 100; answer modulo 1000000007.
Example 1
INPUT
3 2
OUTPUT
5
Example 2
INPUT
2 3
OUTPUT
4
EXPLANATION 1 EXPLANATION 2
The arrays are (1,1), (1,2), (1,3), (2,2), (3,3). The sequences are 111,112,122,222.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 086
===== PAGE 87 =====
VOLUME 02  /  NO HINTS TASK 185 / 200
Blind assessment G
185  /  ASSESSMENT PRACTICE BLIND
Clear Stock
Make all stock counts zero. An operation of cost x subtracts one from every element in a chosen
nonempty contiguous segment, which must contain only positive values before the operation. An
operation of cost y sets one chosen positive element directly to zero. Find minimum total cost.
INPUT FORMAT
Line 1: n x y. Line 2: n nonnegative integers.
OUTPUT FORMAT
Print minimum cost.
PRACTICE CONSTRAINTS
1 <= n <= 2000; 0 <= a[i] <= 10^6; 1 <= x,y <= 10^6.
Example 1
INPUT
3 1 3
2 1 2
OUTPUT
3
Example 2
INPUT
3 5 2
3 3 3
OUTPUT
6
EXPLANATION 1 EXPLANATION 2
Subtract one from the entire array, then subtract one
from each remaining positive singleton.
Set each of the three entries to zero individually.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 087
===== PAGE 88 =====
VOLUME 02  /  NO HINTS TASK 186 / 200
Blind assessment H
186  /  ASSESSMENT PRACTICE BLIND
Fixed Inspection Extremes
Count nonempty contiguous blocks whose minimum is exactly low and maximum is exactly high. Both
extremes must be attained, and no value in the block may lie outside the inclusive bounds.
INPUT FORMAT
Line 1: n low high. Line 2: n integers.
OUTPUT FORMAT
Print the number of blocks.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^9 <= low <= high <= 10^9; values in [-10^9,10^9].
Example 1
INPUT
5 1 3
1 3 2 1 4
OUTPUT
4
Example 2
INPUT
3 2 2
2 2 2
OUTPUT
6
EXPLANATION 1 EXPLANATION 2
Valid ranges are [0,1], [0,2], [0,3] and [1,3]. All six nonempty blocks have both extremes equal to 2.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 088
===== PAGE 89 =====
VOLUME 02  /  NO HINTS TASK 187 / 200
Blind assessment H
187  /  ASSESSMENT PRACTICE BLIND
Battery Checkpoints
An initial nonnegative battery charge is adjusted by signed readings in order. Charge must never be
negative, including after each reading. You may ignore at most one reading completely. Minimize the
initial charge needed to finish safely.
INPUT FORMAT
Line 1: n. Line 2: n signed adjustments.
OUTPUT FORMAT
Print minimum initial charge.
PRACTICE CONSTRAINTS
1 <= n <= 100000; values in [-10^9,10^9].
Example 1
INPUT
4
-4 2 -5 3
OUTPUT
3
Example 2
INPUT
3
1 2 3
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
Ignore -4: the remaining cumulative changes are 2,-3,0,
so 3 suffices. Ignoring -5 requires 4; ignoring other
readings cannot do better.
No prefix decreases below zero.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 089
===== PAGE 90 =====
VOLUME 02  /  NO HINTS TASK 188 / 200
Blind assessment H
188  /  ASSESSMENT PRACTICE BLIND
Circular Fuel Audit
A circular road has n stations. Starting with an empty tank at a chosen station, collect its supply, then
spend its cost to travel to the next station. The tank has no upper capacity, but fuel must never become
negative. Count starting stations from which one full lap is possible.
INPUT FORMAT
Line 1: n. Line 2: n supplies. Line 3: n travel costs.
OUTPUT FORMAT
Print number of feasible starting stations.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 0 <= supply[i],cost[i] <= 10^9.
Example 1
INPUT
4
2 0 2 0
1 1 1 1
OUTPUT
2
Example 2
INPUT
3
1 0 1
2 2 2
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
Starting at station 0 or 2 gives net changes 1,-1,1,-1,
never negative.
The total supply is less than total travel cost.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 090
===== PAGE 91 =====
VOLUME 02  /  NO HINTS TASK 189 / 200
Blind assessment H
189  /  ASSESSMENT PRACTICE BLIND
Adjacent Pair Selection
Choose exactly k disjoint pairs of adjacent original indices (i,i+1). A pair is allowed only if the absolute
difference of its values is at most d. A position may belong to at most one pair. Maximize the sum of all
selected values; output -1 if selection is impossible.
INPUT FORMAT
Line 1: n k d. Line 2: n nonnegative integers.
OUTPUT FORMAT
Print maximum sum or -1.
PRACTICE CONSTRAINTS
1 <= n <= 2000; 0 <= k <= floor(n/2); 0 <= d <= 10^9; 0 <= a[i] <= 10^9.
Example 1
INPUT
5 2 2
1 2 8 9 10
OUTPUT
22
Example 2
INPUT
3 1 1
1 5 9
OUTPUT
-1
EXPLANATION 1 EXPLANATION 2
Select [1,2] and [9,10], giving 22. Neither adjacent pair meets the difference limit.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 091
===== PAGE 92 =====
VOLUME 02  /  NO HINTS TASK 190 / 200
Blind assessment H
190  /  ASSESSMENT PRACTICE BLIND
Budgeted Repair
Choose a nonempty contiguous block. Within that block, you may replace any selected elements by
zero, paying the corresponding repair costs. Total repair cost must not exceed B. Find the greatest
possible block sum after repairs. You need not spend the entire budget.
INPUT FORMAT
Line 1: n B. Line 2: n signed values. Line 3: n positive repair costs.
OUTPUT FORMAT
Print maximum block sum.
PRACTICE CONSTRAINTS
1 <= n <= 200; 0 <= B <= 500; values in [-10^6,10^6]; 1 <= c[i] <= 500.
Example 1
INPUT
5 3
4 -6 5 -2 3
1 2 1 1 1
OUTPUT
12
Example 2
INPUT
3 0
-5 -2 -4
1 1 1
OUTPUT
-2
EXPLANATION 1 EXPLANATION 2
Repair both negative entries, costing 3; the full block
sums to 12.
No repairs are affordable; the largest singleton is -2.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 092
===== PAGE 93 =====
VOLUME 02  /  NO HINTS TASK 191 / 200
Blind assessment I
191  /  ASSESSMENT PRACTICE BLIND
Rotation Score Audit
For every left rotation by r positions, 0 <= r < n, compute the sum of i*b[i] over the resulting array b
with zero-based indices. Count rotation offsets whose score is at least t. Count offsets separately even
when the rotated arrays are identical.
INPUT FORMAT
Line 1: n t. Line 2: n integers.
OUTPUT FORMAT
Print number of qualifying rotation offsets.
PRACTICE CONSTRAINTS
1 <= n <= 100000; values in [-10^6,10^6]; -10^18 <= t <= 10^18.
Example 1
INPUT
3 6
1 2 3
OUTPUT
1
Example 2
INPUT
3 3
1 1 1
OUTPUT
3
EXPLANATION 1 EXPLANATION 2
Scores are 8,5,5 for rotations by 0,1,2; only 8 reaches 6. Every rotation scores 3.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 093
===== PAGE 94 =====
VOLUME 02  /  NO HINTS TASK 192 / 200
Blind assessment I
192  /  ASSESSMENT PRACTICE BLIND
Warehouse Bundle
Count triples of distinct positions i<j<z such that the sum a[i]+a[j]+a[z] is divisible by k. Different index
triples count separately. Output the exact integer count.
INPUT FORMAT
Line 1: n k. Line 2: n integers.
OUTPUT FORMAT
Print number of qualifying triples.
PRACTICE CONSTRAINTS
3 <= n <= 200000; 1 <= k <= 500; values in [-10^9,10^9].
Example 1
INPUT
4 3
1 2 3 4
OUTPUT
2
Example 2
INPUT
4 2
2 2 2 2
OUTPUT
4
EXPLANATION 1 EXPLANATION 2
The triples of values (1,2,3) and (2,3,4) sum to 6 and 9. Every choice of three indices has even sum.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 094
===== PAGE 95 =====
VOLUME 02  /  NO HINTS TASK 193 / 200
Blind assessment I
193  /  ASSESSMENT PRACTICE BLIND
Ramp Maintenance
Each maintenance update (l,r,s,d) adds s to position l, s+d to l+1, and so on through r, adding s+(r-l)*d
there. Apply all q updates to the original array, including negative increments. Print the final array.
INPUT FORMAT
Line 1: n q. Line 2: n initial integers. Next q lines: l r s d.
OUTPUT FORMAT
Print n final values.
PRACTICE CONSTRAINTS
1 <= n,q <= 100000; -10^6 <= a[i],s,d <= 10^6; 0 <= l <= r < n.
Example 1
INPUT
4 2
0 0 0 0
0 2 1 2
1 3 2 -1
OUTPUT
1 5 6 0
Example 2
INPUT
3 1
5 5 5
0 2 -1 -1
OUTPUT
4 3 2
EXPLANATION 1 EXPLANATION 2
First update adds [1,3,5,0]; second adds [0,2,1,0]. Add -1,-2,-3 to the three positions.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 095
===== PAGE 96 =====
VOLUME 02  /  NO HINTS TASK 194 / 200
Blind assessment I
194  /  ASSESSMENT PRACTICE BLIND
XOR Inversion Audit
Choose one integer X in [0,2^b-1] and replace each value a[i] by a[i] XOR X. An inversion is a pair i<j
with transformed a[i]>a[j]. Minimize the number of inversions and, among minimizers, choose the
smallest X.
INPUT FORMAT
Line 1: n b. Line 2: n integers.
OUTPUT FORMAT
Print minimum inversion count followed by smallest X.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 1 <= b <= 30; 0 <= a[i] < 2^b.
Example 1
INPUT
3 2
3 2 1
OUTPUT
0 3
Example 2
INPUT
3 2
1 1 1
OUTPUT
0 0
EXPLANATION 1 EXPLANATION 2
X=3 transforms the array to [0,1,2], which is sorted. Every X gives equal transformed values; zero is the
smallest choice.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 096
===== PAGE 97 =====
VOLUME 02  /  NO HINTS TASK 195 / 200
Blind assessment I
195  /  ASSESSMENT PRACTICE BLIND
Energy Route
Choose a nonempty sequence of indices in increasing order. You may move from i to j only when 1 <=
j-i <= k and a[j]>a[i]. The score is the sum of the chosen values. Start and end at any indices. Maximize
the score.
INPUT FORMAT
Line 1: n k. Line 2: n signed values.
OUTPUT FORMAT
Print maximum score.
PRACTICE CONSTRAINTS
1 <= n <= 2000; 1 <= k <= n; values in [-10^9,10^9].
Example 1
INPUT
5 2
1 4 2 6 3
OUTPUT
11
Example 2
INPUT
3 1
-5 -3 -1
OUTPUT
-1
EXPLANATION 1 EXPLANATION 2
Choose indices 0,1,3 with sum 1+4+6=11. Starting at the final index alone gives -1, better than
adding negatives.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 097
===== PAGE 98 =====
VOLUME 02  /  NO HINTS TASK 196 / 200
Blind assessment J
196  /  ASSESSMENT PRACTICE BLIND
Shipment Value Bands
Count nonempty contiguous subarrays whose total lies between low and high inclusive. Negative
values and zero are allowed. Different index ranges count separately.
INPUT FORMAT
Line 1: n low high. Line 2: n integers.
OUTPUT FORMAT
Print number of qualifying subarrays.
PRACTICE CONSTRAINTS
1 <= n <= 100000; -10^9 <= low <= high <= 10^9; values in [-10^9,10^9].
Example 1
INPUT
3 -2 2
-2 5 -1
OUTPUT
3
Example 2
INPUT
3 0 0
0 0 0
OUTPUT
6
EXPLANATION 1 EXPLANATION 2
The subarrays [-2], [-1] and [-2,5,-1] have sums -2,-1,2. Every nonempty subarray sums to zero.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 098
===== PAGE 99 =====
VOLUME 02  /  NO HINTS TASK 197 / 200
Blind assessment J
197  /  ASSESSMENT PRACTICE BLIND
Deadline Repair Jobs
All jobs are available at time zero. One machine can perform one job at a time, and jobs cannot be
interrupted. A job is counted only if its completion time is at most its deadline. You may omit jobs and
choose the order freely. Maximize jobs completed on time.
INPUT FORMAT
Line 1: n. Next n lines: duration deadline.
OUTPUT FORMAT
Print maximum completed jobs.
PRACTICE CONSTRAINTS
1 <= n <= 100000; 1 <= duration[i],deadline[i] <= 10^9.
Example 1
INPUT
4
3 3
2 5
4 6
1 7
OUTPUT
3
Example 2
INPUT
2
5 2
4 3
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
Do the jobs (3,3), (2,5), (1,7); completion times are 3,5,6. Neither job can meet its own deadline even if started
immediately.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 099
===== PAGE 100 =====
VOLUME 02  /  NO HINTS TASK 198 / 200
Blind assessment J
198  /  ASSESSMENT PRACTICE BLIND
Equal Sum Exchange
Choose exactly one position in A and one position in B, and exchange their values. Count index pairs
that make the two array sums equal after the swap. Count all valid pairs even if the values repeat.
INPUT FORMAT
Line 1: n m. Line 2: n integers of A. Line 3: m integers of B.
OUTPUT FORMAT
Print number of valid exchanges.
PRACTICE CONSTRAINTS
1 <= n,m <= 100000; values in [-10^9,10^9].
Example 1
INPUT
3 2
1 1 4
2 2
OUTPUT
0
Example 2
INPUT
3 3
1 1 4
0 0 4
OUTPUT
4
EXPLANATION 1 EXPLANATION 2
The sums are 6 and 4, so A must give a value exactly 1
greater than B; no A value equals 3.
The sums are 6 and 4; exchange a 1 in A with a 0 in B.
Each has two positions, giving four pairs.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 100
===== PAGE 101 =====
VOLUME 02  /  NO HINTS TASK 199 / 200
Blind assessment J
199  /  ASSESSMENT PRACTICE BLIND
Grid Evacuation
Move orthogonally through a grid from the upper-left cell to the lower-right cell. Entering a cell with
value 1 consumes one obstacle-removal token. You have at most k tokens. Each move costs one step,
and revisiting a blocked cell consumes another token. Find the minimum number of steps to reach the
goal, or -1 if impossible.
INPUT FORMAT
Line 1: r c k. Next r lines: c binary values.
OUTPUT FORMAT
Print minimum steps or -1.
PRACTICE CONSTRAINTS
1 <= r,c <= 40; 0 <= k <= r*c; grid values are 0 or 1; start and goal are 0.
Example 1
INPUT
3 3 1
0 1 0
1 1 0
0 0 0
OUTPUT
4
Example 2
INPUT
2 2 0
0 1
1 0
OUTPUT
-1
EXPLANATION 1 EXPLANATION 2
Remove the obstacle at (0,1), then move right and
down twice.
Both first moves enter an obstacle; no token is
available.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 101
===== PAGE 102 =====
VOLUME 02  /  NO HINTS TASK 200 / 200
Blind assessment J
200  /  ASSESSMENT PRACTICE BLIND
Batch Production
Split a nonnegative array into exactly k nonempty contiguous batches. The score of a split is the
smallest batch sum. Maximize this score over all valid splits.
INPUT FORMAT
Line 1: n k. Line 2: n nonnegative integers.
OUTPUT FORMAT
Print maximum minimum batch sum.
PRACTICE CONSTRAINTS
1 <= k <= n <= 100000; 0 <= a[i] <= 10^9.
Example 1
INPUT
5 2
2 4 1 3 5
OUTPUT
7
Example 2
INPUT
3 3
0 5 2
OUTPUT
0
EXPLANATION 1 EXPLANATION 2
Cut after index 2: sums 7 and 8; no split can have
minimum above floor(15/2)=7.
Each batch is a singleton, so the smallest sum is zero.
[ ] Attempted    [ ] Independent solution    [ ] Revisit 1 / 3 / 7
YOUR REASONING / DRY RUN
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 102
===== PAGE 103 =====
READ AFTER THE MOCKS  /  PROVENANCE
Reported questions and variations
The uploaded Infosys SP/DSE question bank (compiled 17 November 2026) contains candidate reports, often
incomplete. The following tasks are inspired by those descriptions; all rules, limits and sample cases in this
volume are practice constructions, not verified original exam statements.
REPORTED QUESTION / SOURCE TASK RELATION TO SOURCE
Monster Game (2022/23, pp. 5-6) 177 New rules; greedy progression
Remove N/3 elements (2025, p. 8) 178 Reported objective; explicit format
Log File Analysis (2024, p. 7) 179 Defined equal-pair segment cost
Constrained max-sum subarray (2026, p. 10) 180 Defined prime-factor and AND constraints
Two-array gates (2026, p. 10) 183 Strict coordinate subsequence variant
Beautiful Array (2025, p. 8) 184 Defined divisibility recurrence
Make array zero (undated, p. 12) 185 Explicit operation constraints
Minimize inversions using XOR (p. 12) 194 Exact count and smallest-X tie-break
Maximum Value Path (2025, p. 9) 195 Array-as-DAG practice adaptation
The other 16 blind tasks are original training variations or standard algorithmic problem families with new wording
and examples. They are not presented as candidate-reported or official questions.
Guided questions 101-175 include 25 unused exercises from the previous audited LeetCode book plus 50
additions. GFG tutorials and practice pages are both used. The two books have no repeated exact problem IDs;
related families intentionally recur with different objectives or constraints.
For the reported Maximum Value Path and other incomplete descriptions, the practice version should not be
mistaken for the original. Use the official sample papers separately when full statements are available.
Official Infosys HackWithInfy 2026 sample questions
GFG array interview question collection
LeetCode problem library
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 103
===== PAGE 104 =====
ASSESSMENT  /  EXIT CRITERIA
Prove you can solve unseen tasks
Each blind set contains five problems. Choose any four within 180 minutes without AI, editorials or
algorithm labels. This is a practice format, not a prediction of the campus assessment. Work on the fifth
task during review. Count a solution only when it is correct on additional edge cases and meets the
bounds.
Mock F 176-180 Solved: ___ / 4    Time: ___ min    Revisit: ______
Mock G 181-185 Solved: ___ / 4    Time: ___ min    Revisit: ______
Mock H 186-190 Solved: ___ / 4    Time: ___ min    Revisit: ______
Mock I 191-195 Solved: ___ / 4    Time: ___ min    Revisit: ______
Mock J 196-200 Solved: ___ / 4    Time: ___ min    Revisit: ______
Readiness targets
[ ] Independently solve at least two substantial problems in three separate timed sets; aim to improve toward
three of four. These are training benchmarks, not hiring cutoffs.
[ ] Explain your invariants, state transitions, feasibility checks and complexity. Test duplicates, ties, zeroes,
negatives, large values and no-solution cases where applicable.
[ ] Revisit every failed question after 1, 3 and 7 days. Then attempt a fresh variation without knowing its topic.
Track both correctness and time.
[ ] Keep SE aptitude, reasoning, English and pseudocode active. Move to strings, trees, graphs and wider DP
when the array mastery target is met; do not wait for a perfect count.
Verification and limits
All 100 problem IDs are distinct from Volume 1. All 200 displayed sample outputs in Volume 2 were checked
against reference computations: 150 newly written samples plus 50 reused samples. The references operate on the
displayed small examples; they do not prove that an arbitrary solution will pass large hidden tests. Practice bounds
and I/O may differ from platform originals. Source URLs are included; individual live destinations were not all
reopened. No exam coverage percentage or guaranteed selection is claimed.
Together, Volume 1 and Volume 2 contain 200 tasks and 400 sample cases. They form a staged array and
array-hybrid curriculum, not a complete SE/DSE syllabus.
INFOSYS  /  ARRAY & HYBRID MASTERY  /  VOL. 2 104
