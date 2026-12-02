# Playground review — problems v3 (scenario format)

> scenario items for the twelve concepts that had none. Every JS and Python solution passes every test (`node scripts/playground/checkProblems.mjs`); approved by the agent after the checks — un-approve in content/playground/approvals.json.

## 75. One customer, many records — medium · union-find

_Covers: accounts-merge, number-of-provinces, number-of-operations-to-make-network-connected, most-stones-removed-with-same-row-or-column_

**Scenario.** A shop's CRM has grown a record every time someone signed up, checked out as a guest or changed their email. Each record is a list of email addresses. Two records that share any address belong to the same person — and that chains: if record A shares an address with B, and B with C, all three are one customer. Marketing wants to know how many real customers there are before it sends anything.

**Task.** Write `countCustomers(records)`: `records[i]` is a list of email addresses. Return how many distinct customers there are once every pair of records sharing an address is treated as the same customer (directly or through a chain).

**Learn.** Keeping 'which group am I in' as a pointer to a representative — and joining groups by moving one pointer — answers 'are these connected?' as the connections arrive, without rebuilding anything.

**Used.** Identity resolution in CRMs and ad platforms, de-duplicating customer and patient records, clustering photos of the same face, Kruskal's cheapest wiring, and network partition detection.

**Foundations.** An equivalence relation (reflexive, symmetric, transitive) splits a set into classes; the structure keeps one representative per class. With path shortening and joining the smaller under the larger, m operations cost O(m·α(n)), where α — the inverse Ackermann function — is at most 4 for any real input.

Walk: Compare every pair, walk the chains (O(n²·m²)) → An address → owner table, then a walk (O(total addresses + edges)) → Joined speakers with shortening (≈ O(total addresses)) · 7 tests

## 76. Cheaper later — hard · segment-trees-and-fenwick-trees

_Covers: count-of-smaller-numbers-after-self, create-sorted-array-through-instructions_

**Scenario.** A fare-comparison site records the price of a flight every time someone searches, all through the day. For each search it wants a regret score: how many of the searches that came after it saw a strictly cheaper price. There are hundreds of thousands of searches a day, so asking every later search, for every search, is out.

**Task.** Write `cheaperLater(prices)`: return a list where entry `i` is how many `j > i` have `prices[j] < prices[i]`.

**Learn.** When the question is 'how many so far are below x', a binary indexed (Fenwick) tree keeps running prefix counts that update and answer in O(log n). Turning values into ranks ('coordinate compression') lets it work on any numbers.

**Used.** Rank and percentile tracking in live leaderboards, counting inversions to compare two rankings (Kendall tau), order-book depth in trading, and range-count queries in analytics databases.

**Foundations.** Index i in the table covers the range ending at i whose length is i's lowest set bit (i & −i). Any prefix splits into at most log₂ n such ranges, and any single index sits in at most log₂ n of them.

Walk: Ask every later search (O(n²)) → Insert into a sorted list from the end (O(n²) worst — inserts shift) → Ranks + a binary indexed tally (O(n log n)) · 8 tests

## 77. The k-th lowest ticket — medium · binary-search-trees-and-balanced-trees + trees-and-tree-traversal

_Covers: kth-smallest-element-in-a-bst, binary-search-tree-iterator_

**Scenario.** A raffle keeps its ticket numbers in an ordered tree: everything in a node's left branch is lower than the node, everything in its right branch is higher. The prize for third place goes to the third-lowest ticket. The tree holds tens of thousands of tickets, and the organisers want to stop as soon as they have the answer rather than list every ticket.

**Task.** Write `kthLowest(root, k)`: `root` is the top of a tree where every left branch holds lower values and every right branch higher ones. Return the `k`-th lowest value (k = 1 is the lowest).

**Learn.** An in-order walk of an ordered tree reads its values sorted — so 'the k-th smallest' needs only h + k steps, not a sort. Keeping the path yourself makes the walk pausable (an iterator).

**Used.** Database indexes (B-trees) answering 'the 100th row by price', order statistics in schedulers, and the sorted maps behind TreeMap / std::map and their iterators.

**Foundations.** The ordering invariant (left < node < right) makes in-order traversal yield a sorted sequence by induction on the tree. Keeping a count of nodes in each branch would answer any k in O(h) — the order-statistic tree.

Walk: List all, sort (O(n log n)) → Visit in order, count, stop (O(h + k)) · 7 tests

## 78. Both ends of the playlist — medium · linked-lists-and-fast-slow-pointers

_Covers: reorder-list, middle-of-the-linked-list, palindrome-linked-list_

**Scenario.** A DJ's set is a chain of tracks, each pointing at the next. To keep the energy up she wants to alternate between the opening and the closing of the set: first track, last track, second track, second-to-last, and so on until they meet. The set is a chain, not an array — there is no 'jump to track 37', only 'next' — and the venue's player has no room for a second copy of it.

**Task.** Write `alternateEnds(head)`: given the first node of a chain `L0 → L1 → … → Ln`, relink it as `L0 → Ln → L1 → Ln−1 → L2 → …` using the same nodes, and return the first node.

**Learn.** Fast and slow walkers find the middle of a chain in one pass; reversing a chain in place needs three pointers; and a hard reshuffle often splits into those standard moves.

**Used.** Rearranging buffers in place on memory-tight devices, interleaving playback queues, and the same middle-finding trick in merge sort on linked lists and cycle detection.

**Foundations.** When the fast walker (2 steps) reaches the end, the slow one (1 step) has gone half as far — the middle. Reversal is an invariant: everything behind `prev` is already reversed, everything from `cur` on is untouched.

Walk: Copy to an array, relink (O(n) time, O(n) room) → Find the middle, reverse the back, weave (O(n) time, O(1) room) · 7 tests

## 79. Settings as of any moment — medium · designing-data-structures + binary-search

_Covers: time-based-key-value-store, snapshot-array_

**Scenario.** A feature-flag service never forgets: every change to a flag is kept with the moment it was made. When an incident review asks 'what was `checkout_v2` set to at 14:07?', the service must answer with the value in force at that moment — the latest change at or before it. Some flags change thousands of times a day, so reading every change on every question is too slow.

**Task.** Build `TimeStore()`: `set(key, value, t)` records that `key` became `value` at time `t`; `get(key, t)` returns the value set most recently at or before `t`, or `""` if there was none. For each key, the times given to `set` strictly increase.

**Learn.** Designing the store around how it is written (appends in time order) makes reads cheap: per-key sorted lists turn 'as of time t' into a search for the last entry ≤ t.

**Used.** Feature-flag and config history, multi-version concurrency control in databases (Postgres, Spanner read at a timestamp), event sourcing, and time-travel queries in data warehouses.

**Foundations.** Searching for the last element ≤ t in a sorted list keeps an invariant — everything left of lo is ≤ t, everything right of hi is > t — and halves the gap each step, so it ends in ⌈log₂(c + 1)⌉ steps.

Walk: One list, scan per question (O(changes) per get) → A list per key, halve the range (O(log c) per get) · 4 tests

## 80. Spend it exactly — medium · backtracking

_Covers: combination-sum_

**Scenario.** A company gives each team a quarterly perks budget, and the perks catalogue sells vouchers in a few fixed amounts — buy as many of each as you like. The finance team wants every way to spend the budget exactly, with nothing left over, so teams can pick one. Two ways that use the same vouchers in a different order are the same way.

**Task.** Write `budgetCombos(amounts, budget)`: `amounts` are distinct voucher values. Return every combination (each amount may repeat) that adds up to exactly `budget`, each combination listed smallest first. The order of the combinations doesn't matter.

**Learn.** Choose, explore, un-choose: a systematic search that builds partial answers and abandons one as soon as it can't succeed. Fixing an order on the choices removes duplicate answers without a set.

**Used.** Configuration and bundle builders (every way to meet a spec), test-case generation, puzzle and constraint solvers, and the exact-change step in payment and vending systems.

**Foundations.** The search space is a tree of partial picks; pruning cuts whole sub-trees. Counting the combinations (not listing them) is the unbounded-knapsack count, solvable in O(n · budget) by summing over amounts.

Walk: Every multiset (exponential, mostly waste) → Choose · explore · undo, in order, with pruning (proportional to the answers) · 7 tests

## 81. The slowest rate that makes the truck — medium · binary-search

_Covers: koko-eating-bananas, capacity-to-ship-packages-within-d-days, minimum-number-of-days-to-make-m-bouquets, split-array-largest-sum_

**Scenario.** A packing line has crates of orders to pack before the truck leaves in `h` hours. The packer works at a steady `k` orders an hour, and each hour works on one crate only: if a crate has fewer than `k` orders left, it's finished early and the rest of that hour is idle. Running faster costs more in overtime and errors, so the supervisor wants the slowest steady rate that still gets every crate packed in time.

**Task.** Write `slowestRate(piles, h)`: `piles[i]` is the number of orders in crate `i`. At rate `k`, crate `i` takes `⌈piles[i] / k⌉` hours. Return the smallest whole `k` for which the total is at most `h`.

**Learn.** When 'does this answer work?' is easy to check and the answers are monotone (once it works, bigger always works), you can halve the range of possible answers instead of searching the data — 'binary search on the answer'.

**Used.** Capacity planning (the smallest fleet, the fewest servers, the lowest throughput that meets a deadline), rate limiting, tuning a threshold, and git bisect finding the first bad commit.

**Foundations.** A monotone predicate P over an ordered range has one boundary; keeping the invariant 'P(lo − 1) is false, P(hi) is true' and halving the gap finds it in ⌈log₂(range)⌉ checks.

Walk: Every rate from 1 (O(max · n)) → Halve the range of rates (O(n log max)) · 7 tests

## 82. The longest chain of hand-offs — medium · trees-and-tree-traversal

_Covers: diameter-of-binary-tree_

**Scenario.** In a small company's reporting chart every manager has at most two direct reports. A request that has to travel from one person to another goes up the chart to their lowest shared manager and back down, one hand-off per line. Operations wants the worst case: the most hand-offs any request between two people could take.

**Task.** Write `longestHandoff(root)`: return the largest number of lines (edges) on the path between any two people in the chart. The path need not pass through the top.

**Learn.** A post-order walk — children first, then the node — lets each node combine its children's answers. Here each returns its depth while the real answer (the best bend) is tracked on the side.

**Used.** Worst-case latency in hierarchical networks and org charts, the longest dependency chain in a build, and phylogenetic tree analysis (the most distant species).

**Foundations.** Every path in a tree has a unique highest node; the longest path through a node is its two deepest child depths added. Taking the maximum over all nodes covers every path once.

Walk: Farthest from everyone (O(n²)) → Depths from the bottom up, best bend on the way (O(n)) · 6 tests

## 83. Surprising pairs — hard · divide-and-conquer + sorting

_Covers: reverse-pairs, count-of-range-sum_

**Scenario.** A quality team has a model's confidence scores for a long run of test cases, in the order they were run. They flag a pair of cases as surprising when an earlier case scored more than twice a later one — a sign the model drifted during the run. The run has fifty thousand cases, so comparing every pair takes over a billion checks.

**Task.** Write `surprisingPairs(scores)`: return how many pairs `i < j` have `scores[i] > 2 × scores[j]`.

**Learn.** Divide and conquer: solve each half, then the part that spans both — and choose the work at each level (here, sorting) so the spanning part is linear. It's merge sort carrying a counter.

**Used.** Counting inversions to compare rankings (search results, recommendation lists, Kendall tau), detecting drift in ordered logs, and external sorting of data too big for memory.

**Foundations.** The running time obeys T(n) = 2T(n/2) + O(n), which the master theorem solves as O(n log n). Sortedness makes the across-pair count monotone, so one sweep suffices.

Walk: Every pair (O(n²)) → Split, count each half, count across while merging (O(n log n)) · 8 tests

## 84. Where to start the loop — medium · greedy-algorithms + prefix-sums

_Covers: gas-station_

**Scenario.** An electric delivery van runs a fixed loop of depots. At depot `i` it can charge `fuel[i]` units; driving on to the next depot uses `cost[i]`. It starts with an empty battery and must come all the way round. Dispatch wants to know which depot to start from — or to hear plainly that no start works today.

**Task.** Write `loopStart(fuel, cost)`: return the index of the depot to start from so the van completes the loop without the battery going below zero, or `−1` if no start works. When several starts work, return the lowest index.

**Learn.** A greedy argument earns its keep by ruling out choices in bulk: one deficit proves every start before it fails. The proof, not the code, is the hard part.

**Used.** Route planning for EVs and delivery rounds, cash-flow scheduling (where to start a budget cycle so the balance never dips), and circular buffer start points in streaming.

**Foundations.** Let D(i) be the running sum of fuel − cost. Starting just after the index where D is lowest makes every partial sum non-negative — possible exactly when the total D(n) ≥ 0.

Walk: Every start, drive the loop (O(n²)) → One drive, restart after a deficit (O(n)) · 8 tests

## 85. Switches to flip — easy · bit-manipulation

_Covers: minimum-bit-flips-to-convert-number, hamming-distance, number-of-1-bits_

**Scenario.** A theatre's lighting desk stores each scene as one number: switch 0 is the lowest binary digit, switch 1 the next, and so on, with 1 meaning on. Going from the current scene to the next, the operator flips only the switches that differ. The cue sheet should say how many flips each change takes.

**Task.** Write `switchFlips(a, b)`: return how many binary digits differ between the non-negative integers `a` and `b`.

**Learn.** XOR marks where two bit patterns differ, and x & (x − 1) drops the lowest set bit — two tricks that turn bit questions into a few machine operations.

**Used.** Hamming distance in error-correcting codes and DNA comparison, comparing perceptual image hashes, feature flags and permission masks, and population count in database bitmap indexes.

**Foundations.** x − 1 flips the lowest 1 of x and every 0 below it; AND with x keeps everything above, so exactly one 1 disappears. Hamming distance is a metric: d(a, c) ≤ d(a, b) + d(b, c).

Walk: Compare binary strings (O(bits)) → XOR, then clear the lowest 1 until zero (O(set bits)) · 7 tests

## 86. Stakes on one line — hard · math-and-geometry + number-theory

_Covers: max-points-on-a-line_

**Scenario.** A surveyor has driven stakes into a field at whole-number coordinates. A fence must run in one straight line, and every stake it passes through saves an anchor post. She wants the largest number of stakes any single straight line passes through — and floating-point slopes have already given her two different answers for the same field.

**Task.** Write `mostOnOneLine(points)`: `points[i] = [x, y]`, all different. Return the largest number of points that lie on one straight line.

**Learn.** Geometry in code is mostly about exactness: represent a direction as a reduced integer pair (or compare with cross products) and equality stops depending on rounding.

**Used.** Line detection in computer vision (the Hough transform), GIS and survey software, collinearity checks in CAD, and robust geometric predicates in mapping and game engines.

**Foundations.** Two directions (dx₁, dy₁) and (dx₂, dy₂) are the same line through a point exactly when dx₁·dy₂ = dx₂·dy₁; dividing each pair by its gcd and fixing the sign makes that a unique key. Doubles carry 53 bits, so slopes of large coordinates can round to the same value.

Walk: Every pair, count the rest (O(n³)) → Fix a point, group the rest by float slope (O(n²) — but wrong on near-equal slopes) → Fix a point, group by reduced (dx, dy) (O(n² log C)) · 7 tests
