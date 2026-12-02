# Playground review — problems v4 (scenario format)

> the easy rung for twenty concepts that had only medium / hard scenario items. Every JS and Python solution passes every test (`node scripts/playground/checkProblems.mjs`); approved by the agent after the checks — un-approve in content/playground/approvals.json.

## 87. The first badge seen twice — easy · arrays-and-hashing

_Covers: contains-duplicate, first-letter-to-appear-twice_

**Scenario.** An office door logs every badge that taps in, in order. Security suspects a cloned badge and wants the first moment any badge number shows up for a second time — the earliest repeat in the log.

**Task.** Write `firstRepeat(ids)`: return the first value whose second appearance comes earliest in `ids`, or `−1` if no value repeats.

**Learn.** A set answers 'have I seen this before?' in constant time on average — the trade of memory for speed behind most counting and de-duplication.

**Used.** Fraud and clone detection, de-duplicating event streams, spotting repeated requests (idempotency keys), and cache look-ups.

**Foundations.** A hash function spreads keys across buckets; with a good spread and a bounded load factor, each look-up touches O(1) entries on average.

Walk: Look back every time (O(n²)) → Remember what you've seen (O(n)) · 6 tests

## 88. Merge two rosters — easy · two-pointers + sorting

_Covers: merge-sorted-array, merge-strings-alternately_

**Scenario.** Two clinics each keep their appointment times for tomorrow in order. They are merging their front desks, and the new desk needs one list of every appointment, still in order — and it needs it every morning, so re-sorting from scratch is wasteful.

**Task.** Write `mergeRosters(a, b)`: `a` and `b` are each sorted (smallest first). Return one sorted list of all their values.

**Learn.** Two fingers walking two sorted lists merge them in one pass — the step that makes merge sort work, and the reason sorted inputs are worth keeping sorted.

**Used.** Merging sorted log files and database runs (external sort), combining calendars, and the merge step in LSM-tree storage engines.

**Foundations.** Each step outputs the smallest remaining value, so the output is sorted by induction; every value is taken exactly once, so the cost is n + m.

Walk: Join and sort (O((n+m) log(n+m))) → Two fingers, take the smaller (O(n + m)) · 6 tests

## 89. The best run of days — easy · sliding-window

_Covers: maximum-average-subarray-i, defuse-the-bomb_

**Scenario.** A café tracks its takings day by day. For a promotion it wants to quote its best stretch of exactly `k` days in a row — the highest total over any `k` consecutive days.

**Task.** Write `bestStretch(sales, k)`: return the largest sum of any `k` consecutive values in `sales`.

**Learn.** A fixed-length window over a sequence can be updated in O(1) as it slides: add what enters, subtract what leaves.

**Used.** Rolling totals and moving averages in dashboards, rate limiting over the last k requests, and signal smoothing.

**Foundations.** sum(i+1 … i+k) = sum(i … i+k−1) + x[i+k] − x[i]: each step reuses the previous total exactly.

Walk: Every stretch from scratch (O(n·k)) → Slide: add the new day, drop the old (O(n)) · 6 tests

## 90. The balance point — easy · prefix-sums

_Covers: find-pivot-index, find-the-middle-index-in-array, left-and-right-sum-differences_

**Scenario.** A shelf of weights is loaded from left to right. The installer needs the bracket under one shelf slot so that the weight to its left equals the weight to its right (the slot's own weight sits on the bracket). If several slots work she uses the leftmost.

**Task.** Write `balancePoint(weights)`: return the leftmost index `i` where the sum of everything before `i` equals the sum of everything after it, or `−1` if there is none.

**Learn.** A running (prefix) sum plus the total gives any left / right split in O(1) — no re-adding.

**Used.** Load balancing and splitting work evenly, finding a fair split point in budgets, and centre-of-mass checks.

**Foundations.** right(i) = total − left(i) − x[i]; prefix sums make every range sum a subtraction: sum(a … b) = P[b + 1] − P[a].

Walk: Add both sides each time (O(n²)) → Total once, running left sum (O(n)) · 6 tests

## 91. Typed with backspaces — easy · stacks-and-monotonic-stacks

_Covers: backspace-string-compare, removing-stars-from-a-string, crawler-log-folder_

**Scenario.** A kiosk records every key a customer presses, and `#` is the backspace key. Two customers say they typed the same voucher code. Support wants to check whether what actually ended up on screen was the same for both.

**Task.** Write `sameAfterEdits(s, t)`: in each string `#` deletes the character before it (nothing, if the screen is empty). Return whether the two final texts are equal.

**Learn.** Undo-the-last is the defining move of a last-in, first-out pile: whatever was added most recently is what a backspace removes.

**Used.** Text editors' undo, browser back history, parsing nested brackets and expressions, and the call stack itself.

**Foundations.** A LIFO structure supports push and pop in O(1); replaying the keys on it gives exactly the final text. (Walking both strings from the end with a skip count does it in O(1) extra room.)

Walk: Copy the text on each key (O(n²)) → Add to the top, take from the top (O(n + m)) · 6 tests

## 92. Calls in the last three seconds — easy · queues-and-ring-buffers + sliding-window

_Covers: number-of-recent-calls, design-hit-counter_

**Scenario.** An API gateway logs the millisecond each request arrives, in order. Its rate limiter needs, at each request, how many requests arrived in the last 3,000 ms — including this one.

**Task.** Write `recentCounts(times)`: `times` strictly increase. For each `t`, count the times in `[t − 3000, t]`. Return those counts in order.

**Learn.** A first-in, first-out queue is the natural shape of 'the last N seconds': new arrivals join the back, expired ones leave the front.

**Used.** Rate limiters (sliding-log), 'requests per minute' monitors, and network packet buffers.

**Foundations.** Each time enters and leaves the queue at most once, so n arrivals cost O(n) in total — amortised O(1) each.

Walk: Count the whole log (O(n²)) → A queue that drops from the front (O(n)) · 6 tests

## 93. The k-th loudest so far — easy · heaps-and-priority-queues

_Covers: kth-largest-element-in-a-stream_

**Scenario.** A noise monitor near a stadium keeps readings all night. The council's rule is about the `k`-th loudest reading so far, so after every new reading the display must show the current `k`-th loudest — instantly, all night.

**Task.** Write `kthAfterEach(k, start, adds)`: begin with the readings in `start`; after adding each value of `adds` in turn, record the `k`-th largest reading so far. Return the recorded values. There are always at least `k` readings after each add.

**Learn.** A min-ordered 'top-k' keeper (a binary heap holding k items) answers 'the k-th largest so far' in O(1) and updates in O(log k).

**Used.** Leaderboards, top-k trending items, alarm thresholds on percentiles, and scheduling the next job by priority.

**Foundations.** A binary heap is a complete tree stored in an array where each parent is no larger than its children; insert and remove-top restore that by sifting along one root-to-leaf path, O(log k).

Walk: Sort after every reading (O(n log n) each) → Keep the k loudest, quietest on top (O(log k) each) · 5 tests

## 94. How many start with it — easy · tries

_Covers: counting-words-with-a-given-prefix, count-prefixes-of-a-given-string, longest-common-prefix_

**Scenario.** A shop's search box suggests how many products match while you type. The catalogue has thousands of product codes, and each keystroke asks: how many codes begin with what has been typed so far?

**Task.** Write `prefixCounts(words, queries)`: for each query, count the words that begin with it. Return the counts in order.

**Learn.** Sharing common beginnings in one tree of letters turns 'how many start with this?' into a walk of the query's length, however many words there are.

**Used.** Autocomplete and search-as-you-type, IP routing tables (longest matching prefix), spell checkers and T9 keyboards.

**Foundations.** Each word adds one path of length L; a node's count is the number of words whose path goes through it, so the answer is read in O(|query|).

Walk: Every word × every query (O(W · Q · L)) → A tree of beginnings with counts (O(L) per query) · 5 tests

## 95. Merge two queues of orders — easy · linked-lists-and-fast-slow-pointers + two-pointers

_Covers: merge-two-sorted-lists_

**Scenario.** A kitchen's two order printers each keep their tickets as a chain, oldest first, every ticket pointing at the next. At closing the chains are joined into one chain by time, re-using the same tickets — no reprinting.

**Task.** Write `mergeChains(a, b)`: `a` and `b` are the first nodes of two chains sorted smallest first. Link their nodes into one sorted chain and return its first node.

**Learn.** A placeholder ('dummy') head removes the special case of an empty result, and relinking nodes moves data without copying it.

**Used.** Merging sorted streams, k-way merges in databases and search indexes, and memory-tight systems that reuse buffers.

**Foundations.** The merged chain stays sorted because each step appends the smallest remaining node; relinking touches each node once.

Walk: Copy, sort, rebuild (O((n+m) log(n+m))) → Hang the smaller front, from a placeholder (O(n + m), no new nodes) · 6 tests

## 96. Mirror the chart — easy · trees-and-tree-traversal

_Covers: invert-binary-tree, symmetric-tree, same-tree_

**Scenario.** A design team is localising an org-chart app for a right-to-left language. Every manager's two reports have to swap sides, all the way down, so the whole chart reads as its mirror image.

**Task.** Write `mirrorChart(root)`: swap the left and right branches of every node and return the root.

**Learn.** Many tree operations are 'do it to each child, then combine' — the shape of the tree is the shape of the code.

**Used.** Right-to-left layout in UI frameworks, mirroring scene graphs in graphics, and checking symmetry in parse trees and molecules.

**Foundations.** Structural induction: if mirroring works for every smaller tree, swapping the mirrored children mirrors the whole. Each node is touched once.

Walk: Swap at every node, children first (O(n)) · 6 tests

## 97. The nearest locker number — easy · binary-search-trees-and-balanced-trees

_Covers: closest-binary-search-tree-value, search-in-a-binary-search-tree_

**Scenario.** A gym keeps its free locker numbers in an ordered tree (lower numbers in each left branch, higher in each right). A member asks for a locker as close as possible to the number they like; if two are equally close, they get the lower one.

**Task.** Write `closestLocker(root, target)`: return the value in the tree closest to `target` (ties → the smaller value).

**Learn.** An ordered tree lets you discard half of what's left at every step: one root-to-leaf path holds both neighbours of any target.

**Used.** Nearest-time and nearest-price look-ups in sorted maps (floor / ceiling), allocating the nearest free slot, and range indexes.

**Foundations.** The predecessor and successor of a target both lie on the search path for it, so checking every node on that path finds the closest.

Walk: Every locker (O(n)) → One path down, remembering the best (O(h)) · 6 tests

## 98. The first broken build — easy · binary-search

_Covers: first-bad-version, search-insert-position, guess-number-higher-or-lower_

**Scenario.** A release pipeline built version after version overnight. At some point a change broke the build, and every version after that is broken too. Running a version's tests takes ten minutes, so the team wants to find the first broken one with as few test runs as possible.

**Task.** Write `firstBroken(builds)`: `builds` is a list of 0s followed by 1s (1 = broken). Return the index of the first 1, or `−1` if every build passed. Aim to look at as few entries as you can.

**Learn.** A yes / no answer that flips once along a sorted run can be found by halving — the same move as finding a word in a dictionary.

**Used.** git bisect, finding the first failing config or data partition, and the first timestamp past a threshold.

**Foundations.** The invariant 'the boundary is in [lo, hi]' holds after each test, and the range halves, so ⌈log₂(n + 1)⌉ tests suffice.

Walk: Test in order (O(n)) → Test the middle, keep one half (O(log n)) · 7 tests

## 99. Change at the lemonade stall — easy · greedy-algorithms + simulation

_Covers: lemonade-change_

**Scenario.** A street stall sells a drink for $5 and starts the day with an empty till. Customers pay with a $5, $10 or $20 note, one at a time, and must get exact change from what's in the till. The owner wants to know, before opening, whether a given queue of customers can all be served.

**Task.** Write `canGiveChange(bills)`: each value is 5, 10 or 20, in queue order. Return whether every customer can be given correct change.

**Learn.** A greedy rule is right when you can show the choice it makes is never worse than the alternative — here, spending a $10 instead of two $5s never hurts later.

**Used.** Cash handling and coin systems (most real coin sets make greedy change optimal), and resource allocation that keeps the most flexible units in reserve.

**Foundations.** Exchange argument: any serving order that pays a $20 with three $5s while holding a $10 can swap to $10 + $5 and keep strictly more $5s, which only widens later options.

Walk: Try every way of making change (exponential) → Keep the $5s: give a $10 first (O(n)) · 7 tests

## 100. Seat ranges on the ticket — easy · intervals

_Covers: summary-ranges, missing-ranges_

**Scenario.** A theatre prints a group booking on one ticket. Instead of listing every seat number, it prints runs: seats 0, 1, 2, 4, 5, 7 become "0->2", "4->5", "7".

**Task.** Write `seatRanges(seats)`: `seats` are distinct and sorted. Return the shortest list of runs that covers them exactly, as strings `"a->b"` (a run of more than one) or `"a"` (a single seat).

**Learn.** Merging consecutive values into runs is interval thinking at its simplest: each run is a [start, end] that grows while the next value touches it.

**Used.** Printing page ranges, compressing ID lists, run-length encoding, and free-block lists in memory allocators.

**Foundations.** Because the values are sorted and distinct, a run ends exactly where s[j + 1] ≠ s[j] + 1 — a single comparison per value.

Walk: One pass, extend each run (O(n)) · 6 tests

## 101. Both diagonals of the tile — easy · matrix-and-grids

_Covers: matrix-diagonal-sum, transpose-matrix, toeplitz-matrix_

**Scenario.** A tiler prices a square mosaic by the values of the tiles on its two diagonals — the ones a laser cutter crosses when it cuts the X. The centre tile of an odd-sized square is cut once and counted once.

**Task.** Write `diagonalTotal(grid)`: `grid` is n × n. Return the sum of both diagonals, counting the centre (when n is odd) once.

**Learn.** Index arithmetic — (i, i) and (i, n − 1 − i) — turns 'find these cells' into direct look-ups instead of a scan.

**Used.** Image processing kernels, chessboard and game-board logic, and spreadsheet range formulas.

**Foundations.** The main diagonal is i = j and the anti-diagonal i + j = n − 1; they meet only when n is odd, at the centre.

Walk: Every tile (O(n²)) → Two cells per row (O(n)) · 5 tests

## 102. The cheapest way up — easy · dynamic-programming

_Covers: min-cost-climbing-stairs, climbing-stairs, n-th-tribonacci-number_

**Scenario.** A climbing gym charges per hold: stepping onto hold `i` costs `cost[i]`. From any hold you may move up one or two holds, and you may start on the first or the second. The top is just past the last hold and is free. A member wants the cheapest way to the top.

**Task.** Write `cheapestClimb(cost)`: return the minimum total cost to go from below the first hold to past the last, paying for each hold you step on, moving up one or two holds at a time, starting at hold 0 or 1.

**Learn.** When the best answer from a point onward doesn't depend on the path to it, compute it once per point and reuse it — the core of dynamic programming.

**Used.** Cost-minimising routes and schedules, resource planning over stages, and spell-check edit costs.

**Foundations.** Optimal substructure plus overlapping sub-problems: the recurrence has n distinct states, so evaluating each once gives O(n) instead of the 2ⁿ paths.

Walk: Every route (O(2ⁿ)) → Each hold's best, once, from the top (O(n)) · 6 tests

## 103. The spreadsheet column number — easy · math-and-geometry

_Covers: excel-sheet-column-number, excel-sheet-column-title_

**Scenario.** An import tool reads spreadsheet column labels — A, B, …, Z, then AA, AB, … — and needs each label's position so it can index the data. Column A is 1, Z is 26, AA is 27.

**Task.** Write `columnNumber(label)`: `label` is upper-case letters. Return its column position (A = 1).

**Learn.** Positional number systems need not start at zero: 'bijective base 26' has digits 1–26 and no zero, which is why there is no column '0'.

**Used.** Spreadsheet references, generated IDs and short codes, and converting between number bases in parsers and encoders.

**Foundations.** A label c₁c₂…cₖ is Σ v(cᵢ)·26^(k−i) with v(A) = 1 … v(Z) = 26; Horner's rule evaluates it with one multiply and add per letter.

Walk: Count up from A (O(answer)) → Read it as base 26, digits 1–26 (O(length)) · 7 tests

## 104. The scorekeeper's sheet — easy · simulation + stacks-and-monotonic-stacks

_Covers: baseball-game, final-value-of-variable-after-performing-operations_

**Scenario.** A pub quiz scorekeeper writes rounds on a sheet. A number is a round's score. `+` records a round worth the last two rounds added; `D` records double the last round; `C` crosses out the last round as if it never happened. At the end, the team's score is the total of every round still on the sheet.

**Task.** Write `scoreSheet(ops)`: each entry is an integer string, `"+"`, `"D"` or `"C"`. Return the total of the rounds left at the end. Every `+`, `D` and `C` has the rounds it needs.

**Learn.** Simulation means modelling the rules exactly; picking the right container (here, one you only change at its end) makes every rule O(1).

**Used.** Undo logs, event replay, interpreters for small command languages, and accounting adjustments that reverse the last entry.

**Foundations.** Every rule touches only the most recent entries, so a last-in, first-out list supports each in O(1) and the total in one pass.

Walk: Follow the sheet, last-in first-out (O(n)) · 5 tests

## 105. A row of the number triangle — easy · combinatorics-and-probability + dynamic-programming

_Covers: pascals-triangle-ii, pascals-triangle_

**Scenario.** A pinball machine drops balls through rows of pegs; at each peg a ball goes left or right. The designer wants, for the `k`-th row of slots, how many different peg-paths lead to each slot — row 0 is a single slot reached one way, and each slot below adds the two slots above it.

**Task.** Write `triangleRow(k)`: return row `k` (row 0 = `[1]`), where each entry is the sum of the two entries above it (a missing one counts as 0).

**Learn.** Each entry counts paths — it is the binomial coefficient C(k, i) — and a row can be rolled forward in place if you update in the right direction.

**Used.** Probability of outcomes in coin flips and A/B tests, the binomial distribution, combinations in lottery and quality sampling.

**Foundations.** C(k, i) = C(k − 1, i − 1) + C(k − 1, i) (a path to slot i came from one of two pegs above); updating right-to-left keeps the old C(k − 1, i − 1) available.

Walk: Every row (O(k²) space) → One row, updated right to left (O(k) space) · 6 tests

## 106. The number game — easy · game-theory + number-theory

_Covers: divisor-game, nim-game_

**Scenario.** Two kids play a game on a car journey. A number `n` is called out. On your turn you pick any `x` with `0 < x < n` that divides `n` exactly, and the number becomes `n − x`. If you can't move, you lose. The older one always goes first and both play perfectly. Their parent wants to know, for a given starting number, whether the first player wins.

**Task.** Write `firstPlayerWins(n)`: return whether the player who moves first wins with perfect play by both.

**Learn.** In a two-player game with perfect play, a position wins if any move leads to a losing position — and computing that table often reveals a simple rule you can then prove.

**Used.** Game AI (minimax), combinatorial game puzzles, and reasoning about turn-based protocols where each side plays optimally.

**Foundations.** Backward induction labels positions win / lose; the parity argument is an invariant: the player on an even number can always keep the other on odd numbers, and the losing position 1 is odd.

Walk: Win / lose table from 1 up (O(n²)) → The parity pattern (O(1)) · 9 tests
