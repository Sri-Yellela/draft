# Playground review — problems v5 (scenario format)

> the hard and medium rungs the concepts were still missing. Every JS and Python solution passes every test (`node scripts/playground/checkProblems.mjs`); approved by the agent after the checks — un-approve in content/playground/approvals.json.

## 107. Carts on one track — medium · stacks-and-monotonic-stacks + simulation

_Covers: asteroid-collision, robot-collisions_

**Scenario.** Self-driving carts share a single warehouse track, all at the same speed. Each cart has a size; a positive size moves right, a negative size moves left. When a right-mover meets a left-mover they bump: the smaller cart is knocked off the track, and if they are the same size both are. Carts moving the same way never meet. The safety team wants the line-up of carts still on the track once nothing more can bump.

**Task.** Write `afterBumps(carts)`: return the carts left, in track order, after every possible bump.

**Learn.** When each new item only ever interacts with the most recent survivors, keep the survivors in a last-in, first-out line and resolve against its end.

**Used.** Collision and matching problems in simulations, cancelling buy / sell orders, and resolving nested undo / redo.

**Foundations.** Every cart is added once and removed at most once, so the total work is O(n) however many bumps one cart causes.

Walk: Replay until stable (O(n²)) → A line of survivors, bump at its end (O(n)) · 7 tests

## 108. The council vote — medium · queues-and-ring-buffers + greedy-algorithms + simulation

_Covers: dota2-senate, find-the-winner-of-the-circular-game_

**Scenario.** A council of two parties, R and D, votes in a fixed seating order, round after round. On their turn a councillor still in the chamber removes the next councillor of the other party who would speak (going round the table). Removed councillors take no more turns. The vote ends when only one party is left — it wins.

**Task.** Write `winningParty(seats)`: `seats` is a string of `'R'` and `'D'` in speaking order. Return `"R"` or `"D"`, the party left at the end.

**Learn.** Turn order is a queue: whoever's turn comes first acts, then rejoins at the back with a later turn. Removing 'the next opponent' is always the best move — they would act before anyone else could.

**Used.** Round-robin schedulers, token-passing protocols, and turn-based game engines.

**Foundations.** Each comparison removes one councillor for good, so there are at most n comparisons. The greedy choice is safe: banning a later opponent instead lets an earlier one act first, which can only hurt.

Walk: Replay with a search each turn (O(n²)) → Two queues of turns (O(n)) · 7 tests

## 109. The longest run after repaints — medium · sliding-window + arrays-and-hashing

_Covers: longest-repeating-character-replacement, max-consecutive-ones-iii, maximize-the-confusion-of-an-exam_

**Scenario.** A row of beach huts is painted in letters for colours (A, B, C …). The council will pay to repaint at most `k` huts, and wants the longest unbroken run of huts all the same colour it can get.

**Task.** Write `longestAfterRepaints(row, k)`: `row` is upper-case letters. You may change at most `k` letters. Return the length of the longest run of one letter you can make.

**Learn.** A variable-size window grows while a condition holds and slides when it breaks; tracking counts inside the window makes the condition O(1) to check.

**Used.** Longest stable period in monitoring data, tolerance-based matching, and quality runs in manufacturing lines.

**Foundations.** Window [l, r] is valid iff (r − l + 1) − maxCount ≤ k. Since only a longer valid window can improve the answer, a stale (too high) maxCount never accepts a window that is too long to have been valid at its best.

Walk: Every stretch (O(n²·26)) → Grow right, slide left when it breaks (O(n)) · 7 tests

## 110. Three that cancel out — medium · two-pointers + sorting

_Covers: 3sum, 3sum-closest, 4sum, two-sum-ii-input-array-is-sorted_

**Scenario.** A reconciliation tool looks for groups of three ledger adjustments that cancel each other out exactly — a sign they were one correction entered in pieces. It wants every distinct group of three values summing to zero, without listing the same group twice.

**Task.** Write `threeToZero(nums)`: return every distinct triple of values from three different positions that sums to 0, each triple smallest first. The order of the triples doesn't matter.

**Learn.** Sorting turns 'find a pair with this sum' into a two-finger squeeze, and skipping equal neighbours removes duplicates without a set.

**Used.** Reconciliation and anomaly detection in finance, matching complementary orders, and k-sum style searches in recommendation constraints.

**Foundations.** In a sorted array, if a[l] + a[r] is too small every pair with this l and a smaller r is too small too, so l can move — each step discards a whole row or column of pairs.

Walk: Every triple (O(n³)) → Sort, fix one, two fingers for the rest (O(n²)) · 6 tests

## 111. Two names, no shared letter — medium · bit-manipulation + arrays-and-hashing

_Covers: maximum-product-of-word-lengths, count-the-number-of-consistent-strings_

**Scenario.** A sign-maker cuts letters from one sheet of vinyl per sign pair. Two product names can share a sheet only if they have no letter in common. The shop wants the pair of names whose lengths multiply to the most — the best use of a sheet.

**Task.** Write `bestPairProduct(words)`: return the largest `len(a) × len(b)` over pairs of words with no letter in common, or 0 if there is none.

**Learn.** A small set (26 letters, 64 flags) packs into one integer; intersection becomes a single AND, union an OR.

**Used.** Permission and feature masks, chess engines' bitboards, Bloom filters, and fast set checks in search engines.

**Foundations.** Map letter c to bit (c − 'a'); set(A) ∩ set(B) = ∅ ⇔ mask(A) & mask(B) = 0. Building each mask is one pass over the word.

Walk: Every pair, letter by letter (O(n² · L²)) → A 26-bit mask per word, AND per pair (O(n²)) · 5 tests

## 112. Prime locker codes — medium · number-theory

_Covers: count-primes, closest-prime-numbers-in-range, four-divisors_

**Scenario.** A locker system only issues codes that are prime numbers — they can't be split into equal smaller blocks, which the auditors like. Before a rollout it needs to know how many codes are available below a ceiling `n` — and the ceiling is in the millions.

**Task.** Write `primesBelow(n)`: return how many prime numbers are strictly less than `n`.

**Learn.** Crossing out multiples (the sieve of Eratosthenes) answers 'which are prime?' for a whole range at once, far faster than testing each number.

**Used.** Key generation and hashing (prime table sizes), cryptography's number theory, and factor tables for maths-heavy pipelines.

**Foundations.** A composite x has a prime factor ≤ √x, so it is crossed out by a prime ≤ √n; starting at p² skips multiples already crossed by smaller primes. Σ n/p over primes ≤ n is n log log n.

Walk: Trial division for each (O(n √n)) → Cross out multiples (O(n log log n)) · 8 tests

## 113. Multiply on paper — medium · math-and-geometry + simulation

_Covers: multiply-strings, add-strings, add-binary_

**Scenario.** An embedded billing chip has no big-number support: its largest integer is far smaller than the invoice totals it must compute. Totals arrive as strings of digits. It must multiply two of them exactly, digit by digit, the way you would on paper.

**Task.** Write `multiplyDigits(a, b)`: `a` and `b` are non-negative integers as digit strings (no leading zeros unless the number is 0). Return their product as a digit string — without converting the whole strings to numbers.

**Learn.** Long multiplication is positional arithmetic: the product of digits at positions i and j contributes to position i + j, and carrying normalises each place to one digit.

**Used.** Arbitrary-precision libraries (BigInt, Java BigInteger), financial and cryptographic arithmetic, and checksum computations on long digit strings.

**Foundations.** (Σ aᵢ·10ⁱ)(Σ bⱼ·10ʲ) = Σ aᵢbⱼ·10^(i+j); the result has at most m + n digits. Faster methods (Karatsuba, FFT) split the numbers recursively.

Walk: Convert whole numbers (overflows) → Each digit pair into its place, then carry (O(m · n)) · 8 tests

## 114. Every way to bracket it — medium · divide-and-conquer + dynamic-programming

_Covers: different-ways-to-add-parentheses, unique-binary-search-trees-ii_

**Scenario.** A spreadsheet formula like 2*3-4*5 was typed without brackets, and the team that wrote it can't agree which order it was meant to run in. An auditor wants every result the formula could give under every way of bracketing it.

**Task.** Write `allResults(expr)`: `expr` has non-negative integers and the operators `+`, `-`, `*`. Return the result of every distinct way to fully bracket it (a result appears once per bracketing). The order doesn't matter.

**Learn.** Divide and conquer by 'which step happens last': every bracketing has a unique last operator, so splitting there and combining covers each bracketing exactly once.

**Used.** Query planners exploring join orders, expression evaluators and compilers, and enumerating structures (trees, parses) in grammar tools.

**Foundations.** The number of bracketings of n operands is the Catalan number C(n − 1); the split recurrence mirrors C(n) = Σ C(k)·C(n − 1 − k).

Walk: Split at each operator, combine the halves (exponential in n — the answer itself is) → …remembering each part's results (each part solved once) · 6 tests

## 115. Rooms you can always leave — medium · graph-structure + graphs-bfs-and-dfs + topological-sort

_Covers: find-eventual-safe-states, course-schedule_

**Scenario.** An escape-room company links its rooms with one-way doors. A room with no doors out is an exit. A room is safe if, whichever doors you take, you are bound to reach an exit — you can never be trapped walking in circles. For the fire inspection, the company must list every safe room.

**Task.** Write `safeRooms(doors)`: `doors[i]` lists the rooms reachable from room `i` through one door. Return the safe rooms in increasing order: those from which every walk ends at a room with no doors.

**Learn.** Colouring rooms white / grey / black during a depth-first walk finds loops (a door back to a grey room) and decides every room's fate in one pass.

**Used.** Deadlock detection, dependency checkers in build systems and package managers, and finding states a state machine can get stuck in.

**Foundations.** A room is unsafe exactly when it can reach a cycle. In the walk, a back edge to a grey (on-path) room proves a cycle; a room finishing black has only black (safe) successors.

Walk: Explore from every room (O(n · (n + e))) → One walk with three marks (O(n + e)) · 6 tests

## 116. Most recent tools first — medium · segment-trees-and-fenwick-trees + simulation

_Covers: queries-on-a-permutation-with-key, count-of-smaller-numbers-after-self_

**Scenario.** A design app's toolbar lists tools `1 … m` in order. Each time a tool is used, the app logs how far along the toolbar it was (0 = first), then moves it to the front. With hundreds of thousands of uses, shuffling the whole toolbar on every use is too slow for the analytics job that replays the log.

**Task.** Write `moveToFront(uses, m)`: start with `[1, 2, …, m]`. For each value in `uses`, record its current position (0-based), then move it to the front. Return the recorded positions.

**Learn.** 'Position in a changing order' is a prefix count over occupied slots; leaving room at the front lets every move-to-front become 'clear one slot, fill another'.

**Used.** Move-to-front compression (in bzip2), recently-used menus and caches, and rank queries in live leaderboards.

**Foundations.** With slots indexed 1 … n + m, a tool's 0-based position is (occupied slots ≤ its slot) − 1; a Fenwick tree updates and answers that in O(log(n + m)).

Walk: Move items in a list (O(m) per use) → Slots + a binary indexed count (O(log) per use) · 6 tests

## 117. The same ring, a different start — easy · string-matching-and-rolling-hashes

_Covers: rotate-string, repeated-substring-pattern_

**Scenario.** A jeweller engraves letters around a ring. Read from different starting points, the same ring gives different strings. A customer's order says one string and the workshop's sheet another: is it the same ring?

**Task.** Write `sameRing(a, b)`: return whether `b` can be made by moving some number of letters from the front of `a` to its back.

**Learn.** Doubling a string turns 'any rotation' into 'any window of length n' — and a substring search (KMP, Z, rolling hash) finds it in linear time.

**Used.** Matching circular sequences: DNA plasmids, polygon outlines in geometry, cyclic schedules and ring buffers.

**Foundations.** a + a contains every cyclic shift of a as a length-n window starting at positions 0 … n − 1; linear-time matching avoids re-comparing characters.

Walk: Try every rotation (O(n²)) → Look for b inside a + a (O(n)) · 7 tests

## 118. Words on the letter grid — hard · tries + backtracking + matrix-and-grids

_Covers: word-search-ii, word-search_

**Scenario.** A word game deals a grid of letters. A word is on the grid if you can trace it through neighbouring cells (up, down, left, right), using each cell at most once in that word. The game has a dictionary of thousands of words and must list the ones on today's grid before the round starts.

**Task.** Write `wordsOnGrid(grid, words)`: return every word from `words` that can be traced on `grid`. The order doesn't matter.

**Learn.** Combining a tree of letters with a grid search prunes every path that can't start any dictionary word, and lets one trace serve every word with that beginning.

**Used.** Boggle-style games, OCR and handwriting candidates checked against a lexicon, and spell-aware search over grids of glyphs.

**Foundations.** The search visits a cell only while the traced string is a prefix of some word, so its cost depends on the dictionary's prefixes, not its size; removing found words shrinks the tree further.

Walk: One grid search per word (O(words · cells · 4^L)) → One trace per cell, guided by a letter tree (shared beginnings, pruned early) · 5 tests

## 119. The running middle reading — hard · heaps-and-priority-queues

_Covers: find-median-from-data-stream, sliding-window-median_

**Scenario.** A delivery app shows customers the typical delivery time in their area — the middle value of all times so far, not the average, so one stuck van doesn't skew it. Times stream in all day, and the figure must update instantly after each one.

**Task.** Write `runningMedians(times)`: after each value, record the median of all values so far (the middle one, or the mean of the two middle ones). Return the recorded medians.

**Learn.** Two heaps — a max-heap for the lower half and a min-heap for the upper — keep the middle of a stream available at their tops, with O(log n) updates.

**Used.** Live latency and price medians, percentile monitoring (p50) in observability tools, and robust statistics on sensor streams.

**Foundations.** Invariant: every lower value ≤ every upper value and |sizes| ≤ 1; then the median is the top of the larger side, or the mean of both tops. One insert + at most one transfer restores it.

Walk: Sort each time (O(n log n) per value) → Two halves, each with its edge on top (O(log n) per value) · 6 tests

## 120. Near-duplicate readings — hard · binary-search-trees-and-balanced-trees + sliding-window + arrays-and-hashing

_Covers: contains-duplicate-iii, contains-duplicate-ii_

**Scenario.** A sensor network flags a possible double-report: two readings at most `gap` positions apart in the log whose values differ by at most `tolerance`. The log is long and the check must run as readings arrive, not by comparing every pair.

**Task.** Write `nearDuplicate(readings, gap, tolerance)`: return whether there are positions `i ≠ j` with `|i − j| ≤ gap` and `|readings[i] − readings[j]| ≤ tolerance`.

**Learn.** Bucketing by value turns 'is any value within t?' into checking three buckets; a sliding window keeps only the readings that are close enough in position.

**Used.** Duplicate and near-duplicate detection in sensor and transaction streams, approximate nearest-neighbour hashing, and time-windowed fraud checks.

**Foundations.** With bucket width w = t + 1, values in one bucket differ by ≤ t, and values in non-adjacent buckets differ by > t — so only buckets b − 1, b, b + 1 can hold a match. Floor division keeps negative values in the right bucket.

Walk: Every pair within the gap (O(n · gap)) → An ordered window, nearest values (O(n log gap)) → Buckets of width tolerance + 1 (O(n)) · 7 tests

## 121. Reverse in batches — hard · linked-lists-and-fast-slow-pointers

_Covers: reverse-nodes-in-k-group, swap-nodes-in-pairs, reverse-linked-list-ii_

**Scenario.** A print queue is a chain of jobs, each pointing at the next. A new printer stacks output face-up, so to come out in the right order each batch of `k` jobs must be sent reversed. A last batch with fewer than `k` jobs is sent as it is. The printer's controller has no room to copy the chain.

**Task.** Write `reverseInGroups(head, k)`: reverse each consecutive group of `k` nodes in place; leave a final group shorter than `k` as it is. Return the new first node.

**Learn.** Reversing part of a chain in place is three pointers plus careful rehooking of the two ends; a placeholder before the head removes the special case for the first batch.

**Used.** Network packet reordering, batch processing over linked buffers, and in-place transforms on memory-constrained devices.

**Foundations.** Each node is visited a constant number of times (once to check the batch, once to reverse it), so the total is O(n); the reversal keeps the invariant that everything behind prev is already reversed.

Walk: Copy, reverse, relink (O(n) time, O(k) room) → Reverse each batch in place, rehook (O(n) time, O(1) room) · 7 tests

## 122. Take one, two or three — hard · game-theory + dynamic-programming

_Covers: stone-game-iii, stone-game, stone-game-ii, predict-the-winner_

**Scenario.** Two players face a row of cards with points on them, some negative. Taking turns, a player takes the first one, two or three cards still in the row and scores their points. When the row is empty, the higher total wins. Both play perfectly; the first player starts. A tournament app needs to call the result before anyone plays.

**Task.** Write `whoWins(cards)`: return `"first"`, `"second"` or `"tie"` for perfect play by both.

**Learn.** In zero-sum games, score a position by 'my best lead from here': it turns two players' choices into one maximisation, solvable from the end backwards.

**Used.** Game engines and puzzle solvers, adversarial planning, and auction / bidding strategies with alternating moves.

**Foundations.** Negamax: the value to the player to move is max over moves of (gain − value to the opponent afterwards). Positions are just indices, so there are n states, each with three moves.

Walk: Play out every game (O(3ⁿ)) → The forced lead at each position, from the end (O(n)) · 8 tests

## 123. The middle of two sorted logs — hard · binary-search

_Covers: median-of-two-sorted-arrays, kth-smallest-product-of-two-sorted-arrays_

**Scenario.** Two data centres each keep their request latencies sorted. A report needs the median latency across both — the middle value of the combined set — and the logs are billions of entries long, so merging them is out. It must look at only a handful of entries.

**Task.** Write `medianOfTwo(a, b)`: `a` and `b` are sorted. Return the median of all their values together, in `O(log(min(m, n)))` steps.

**Learn.** Searching over a split point — not over values — finds order statistics of two sorted lists without merging them.

**Used.** Distributed percentiles across shards, merging sorted indexes, and quantile queries in databases.

**Foundations.** A valid split has every left value ≤ every right value; for a fixed total left size, increasing i only increases a's left edge and decreases b's, so validity is monotone in i and can be found by halving.

Walk: Merge, take the middle (O(m + n)) → Halve the split point in the shorter log (O(log min(m, n))) · 8 tests

## 124. The tightest shift for each call — hard · intervals + heaps-and-priority-queues + sorting

_Covers: minimum-interval-to-include-each-query, my-calendar-i_

**Scenario.** An on-call rota lists shifts as [start, end] hours (inclusive). When an incident comes in at hour `q`, the paging tool wants the on-call shift that covers `q` and is the shortest — the most focused responder. If no shift covers the hour, it says so.

**Task.** Write `tightestShift(shifts, calls)`: for each call hour, return the length (`end − start + 1`) of the shortest shift containing it, or `−1`. Return the answers in the calls' order.

**Learn.** Answering queries in sorted order (offline) lets one sweep add intervals as they start and lazily discard them once they end.

**Used.** Scheduling and on-call routing, ad-slot and price-band lookups, and genome tools finding the tightest annotation around a position.

**Foundations.** Because calls are increasing, a shift that ends before the current call ends before every later call — so removing it lazily (only when it reaches the top) is safe, and each shift is pushed and popped once.

Walk: Every shift for every call (O(s · c)) → Sorted calls, a pool of started shifts by length (O((s + c) log s)) · 5 tests

## 125. The best chain of profits — hard · trees-and-tree-traversal + dynamic-programming

_Covers: binary-tree-maximum-path-sum, longest-univalue-path, diameter-of-binary-tree_

**Scenario.** A franchise's regional chart has each office's profit (some offices lose money) and its two branch offices beneath it. Head office wants to pick one chain of connected offices — up from one office to a shared manager office and down again, or just a part of that — with the largest total profit. It must include at least one office.

**Task.** Write `bestChain(root)`: return the largest sum of values on any path of connected nodes (at least one node; the path need not pass through the top).

**Learn.** A post-order walk where each node returns one thing (the best chain down) but checks another (the best path bending at it) — and drops negative contributions — solves path problems in one pass.

**Used.** Choosing the most profitable connected region or route, network reliability paths, and dependency chains with costs and gains.

**Foundations.** Each path has a unique top node; its best sum is val + max(0, down(left)) + max(0, down(right)). Clamping at 0 means a branch that only loses money is never taken.

Walk: Every path from every node (O(n²)) → Best downward chain per node, best bend on the way (O(n)) · 7 tests

## 126. Sweets for the class — hard · greedy-algorithms

_Covers: candy_

**Scenario.** Children stand in a line, each with a test score. The teacher gives every child at least one sweet, and any child who scored higher than a neighbour must get more sweets than that neighbour. Sweets cost money: what's the fewest she needs?

**Task.** Write `fewestSweets(scores)`: every child gets ≥ 1; a child with a higher score than an adjacent child gets more than that child. Return the minimum total.

**Learn.** Splitting a two-sided constraint into two one-sided passes — and taking the maximum — gives the smallest assignment that satisfies both.

**Used.** Fair allocation with ranking constraints, pay bands that respect seniority on both sides, and smoothing ranked scores.

**Foundations.** After the left pass every child satisfies 'more than a lower left neighbour' with the least possible value; raising values in the right pass never breaks that, and each value is the minimum forced by the longer increasing run on either side.

Walk: Fix violations until stable (O(n²)) → Left pass, right pass, take the larger (O(n)) · 7 tests

## 127. Line-ups with exactly k pairs out of order — hard · combinatorics-and-probability + dynamic-programming + prefix-sums

_Covers: k-inverse-pairs-array, count-the-number-of-inversions_

**Scenario.** A sports app shows how 'surprising' a final table is by the number of pairs of teams that finished in the wrong order compared with their seeding. For a league of `n` teams, the statistician wants to know how many possible finishing orders have exactly `k` such pairs — modulo 1,000,000,007, because the counts are enormous.

**Task.** Write `lineUps(n, k)`: return how many orderings of `1 … n` have exactly `k` pairs `i < j` with the larger number first, modulo 10⁹ + 7.

**Learn.** Counting by 'where does the last piece go' turns permutation counts into a recurrence; a sliding window sum makes each step O(1).

**Used.** Statistics of rankings (Kendall's tau distributions), sorting-network analysis, and probability of ordering surprises in tournaments.

**Foundations.** The generating function for inversions of n items is Π_{m=1..n} (1 + x + … + x^(m−1)) — exactly the window-sum recurrence. Work modulo a prime to keep numbers bounded.

Walk: Every ordering (O(n! · n²)) → Insert the largest last, sum a window (O(n · k²)) → …with a running window sum (O(n · k)) · 8 tests

## 128. The largest clear patch — hard · matrix-and-grids + stacks-and-monotonic-stacks

_Covers: maximal-rectangle, largest-rectangle-in-histogram, maximal-square_

**Scenario.** A drone maps a car park as a grid: "1" for an empty bay, "0" for an occupied one. An event company wants the largest rectangle of empty bays to put a marquee on.

**Task.** Write `largestPatch(grid)`: `grid` holds the characters "0" and "1". Return the area of the largest rectangle containing only "1"s.

**Learn.** Reduce the 2-D question to a 1-D one per row (a histogram of heights), and solve that with a line of bars kept in increasing height — each pop knows both its edges.

**Used.** Layout and placement (the largest free area on a floor plan, a sprite sheet or a chip), image segmentation, and free-space search in storage allocation.

**Foundations.** In the increasing line, the bar below a popped bar is the first shorter bar to its left and the arriving bar the first shorter to its right — so its widest rectangle is height × (right − left − 1). Each bar is pushed and popped once per row.

Walk: Every rectangle (O(R²·C²·area)) → A skyline per row, every bar's widest span (O(R · C²)) → A skyline per row, an increasing line of bars (O(R · C)) · 6 tests

## 129. Set the type — hard · simulation + state-machines-and-parsing

_Covers: text-justification, rearrange-spaces-between-words_

**Scenario.** A newspaper's e-ink edition sets columns `width` characters wide. Each line takes as many words as fit with single spaces; then the spaces are widened so the line reaches exactly `width`, extra spaces going to the leftmost gaps first. A line with one word, and the last line, are set flush left and padded with spaces on the right.

**Task.** Write `setType(words, width)`: return the lines as described. Every word is at most `width` long.

**Learn.** Simulation with exact rules: separate the decision (where lines break) from the formatting (how spaces spread), and handle the special lines explicitly.

**Used.** Typesetting and word processors, terminal and e-ink renderers, receipt printers, and fixed-width report generators.

**Foundations.** Spreading s spaces over g gaps as evenly as possible, left-heavy, is ⌊s/g⌋ each plus one for the first s mod g — the same arithmetic as dealing cards. (TeX's line breaking optimises whole paragraphs instead of filling line by line.)

Walk: Break greedily, then set each line (O(total characters)) · 6 tests

## 130. The smallest free ticket number — hard · arrays-and-hashing + sorting

_Covers: first-missing-positive, missing-number, find-all-numbers-disappeared-in-an-array_

**Scenario.** A deli's ticket machine hands out numbers, and customers sometimes keep old tickets or bring their own scraps of paper. Given the numbers on every ticket in the queue (some negative, some huge, some repeated), the machine must issue the smallest positive number nobody holds — on a chip with no spare memory, in one or two passes.

**Task.** Write `smallestFree(tickets)`: return the smallest positive integer not in `tickets`, in O(n) time and O(1) extra space (you may rearrange `tickets`).

**Learn.** When the values that matter fit the index range, the array can be its own lookup table: put each value in 'its' slot by swapping (cyclic sort).

**Used.** Allocating the lowest free ID or port, file-descriptor allocation in operating systems, and checking sequence gaps on memory-limited devices.

**Foundations.** Of n numbers at most n are in 1 … n, so the smallest missing positive is ≤ n + 1. Every swap puts at least one value in its final slot, so there are at most n swaps.

Walk: A set, count up (O(n) time, O(n) room) → Sort (O(n log n)) → Each value into its own slot (O(n) time, O(1) room) · 7 tests
