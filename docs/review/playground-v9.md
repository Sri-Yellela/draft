# Playground review — problems v9 (scenario format)

> the scenario rewrites of the 49 v1 problems still in the statement format (their tests and solutions kept). Every JS and Python solution passes every test (`node scripts/playground/checkProblems.mjs`); approved by the agent after the checks — un-approve in content/playground/approvals.json.

## 170. Two receipts, one refund — easy · arrays-and-hashing

_Covers: two-sum, two-sum-ii-input-array-is-sorted, two-sum-iv-input-is-a-bst, check-if-n-and-its-double-exist_

**Scenario.** A refund of exactly `target` was split across two receipts in a long day's list of amounts, and the till needs to find which two. Checking every pair of receipts against each other is far too slow for a busy shop.

**Task.** You get a list of whole numbers `nums` and a number `target`. Exactly two different positions hold numbers that add up to `target`. Return those two positions, smaller first.

**Learn.** Remembering what you've seen in a table turns 'is there a partner for this?' into one look-up — the trade of memory for time at the heart of hashing.

**Used.** Reconciling payments, matching orders to refunds, and pairing complementary items in recommendations.

**Foundations.** For each value v, its partner is target − v; a hash map answers 'seen target − v?' in O(1) on average, so one pass suffices.

Walk: Every pair (O(n²)) → One pass with a table (O(n)) · 6 tests

## 171. Same letters, same bin — medium · arrays-and-hashing

_Covers: group-anagrams, valid-anagram, find-resultant-array-after-removing-anagrams_

**Scenario.** A word-game app files every player's word into bins so that words made of exactly the same letters — 'listen', 'silent', 'enlist' — land together, ready for the 'find all the anagrams' round.

**Task.** Two words are anagrams when one is the other's letters rearranged. Given a list of lowercase words, gather them into groups of anagrams. Return the groups in any order; the words inside a group may be in any order too.

**Learn.** A canonical key (the letters sorted, or a count of each letter) makes 'same up to rearrangement' an exact match, so grouping is one pass with a map.

**Used.** De-duplicating near-identical records, grouping product variants, and spotting rearranged spam text.

**Foundations.** Two words are anagrams iff their letter multisets are equal; sorting gives a canonical form in O(L log L), letter counts in O(L).

Walk: Compare every pair (O(n² · k)) → Group by sorted key (O(n · k log k)) · 5 tests

## 172. The same from both ends — easy · two-pointers

_Covers: valid-palindrome, valid-palindrome-ii, palindrome-number_

**Scenario.** A puzzle magazine accepts reader-submitted phrases that read the same forwards and backwards — once you ignore spaces, punctuation and capital letters. 'A man, a plan, a canal: Panama' qualifies. The checker must not copy the text.

**Task.** Ignore everything that isn't a letter or a digit, and treat capitals as small letters. Does the text read the same forwards and backwards? Return true or false.

**Learn.** Two fingers walking in from both ends compare a sequence with its reverse without building the reverse.

**Used.** Input normalisation and validation, symmetric-pattern checks in DNA and text, and checksum-style comparisons.

**Foundations.** A string is a palindrome iff s[i] = s[n − 1 − i] for all i < n/2; skipping non-alphanumerics on both sides preserves that correspondence.

Walk: Clean and reverse (O(n) space) → Two pointers (O(1) space) · 6 tests

## 173. Two walls, the most water — medium · two-pointers

_Covers: container-with-most-water, trapping-rain-water_

**Scenario.** A landscape architect has a row of retaining walls of different heights and will pick two of them to hold a reflecting pool. The water level is set by the shorter wall, and the pool spans the distance between them. Which two hold the most?

**Task.** `heights[i]` is the height of a wall standing at position i. Pick two walls; the water between them fills to the shorter wall's height, across the distance between them. Return the most water any two walls can hold.

**Learn.** Squeezing two fingers inward — always moving the shorter wall — rules out a whole row of pairs per step, because the shorter side can't do better with a narrower gap.

**Used.** Layout and capacity planning, picking pairs that maximise a min-limited area, and two-ended scans in streaming data.

**Foundations.** area(i, j) = min(h[i], h[j]) · (j − i); moving the taller wall inward can only shrink both factors, so the shorter one must move.

Walk: Every pair (O(n²)) → Squeeze from both ends (O(n)) · 6 tests

## 174. Buy low, sell later — easy · sliding-window

_Covers: best-time-to-buy-and-sell-stock, maximum-difference-between-increasing-elements_

**Scenario.** A trading-education app replays a stock's daily closing prices and asks: if you had bought once and sold once on a later day, what is the most you could have made? It must answer for decades of prices.

**Task.** `prices[d]` is a price on day d. You may buy once and sell once, on a later day. Return the most profit you can make, or 0 if no trade makes money.

**Learn.** Carry the best thing seen so far (the lowest price) as you walk; each day's best trade is today's price minus that minimum.

**Used.** Profit and drawdown analysis, best-entry back-tests, and 'largest rise' metrics in monitoring.

**Foundations.** max over j of (p[j] − min over i < j of p[i]); keeping the running minimum makes it one pass.

Walk: Every buy and sell day (O(n²)) → Cheapest so far (O(n)) · 6 tests

## 175. The longest run without repeats — medium · sliding-window

_Covers: longest-substring-without-repeating-characters, maximum-erasure-value, longest-substring-with-at-most-two-distinct-characters_

**Scenario.** A password-strength meter rewards long stretches of characters with no character used twice. For each candidate password it needs the longest such stretch, as you type.

**Task.** Find the length of the longest unbroken stretch of `s` in which no character appears twice.

**Learn.** A growing window that remembers where each character was last seen can jump its left edge past a repeat instead of shuffling forward one step at a time.

**Used.** Session analytics (longest streak of distinct pages), stream de-duplication, and password and token checks.

**Foundations.** Window [l, r] has no repeats iff every character's last position inside it is ≥ l; on a repeat, l jumps to last[c] + 1, so each index enters and leaves once.

Walk: Every stretch (O(n³)) → Sliding window (O(n)) · 7 tests

## 176. Brackets that close properly — easy · stacks-and-monotonic-stacks

_Covers: valid-parentheses, minimum-add-to-make-parentheses-valid, remove-outermost-parentheses_

**Scenario.** A code editor greys out the Run button until every bracket in the snippet — round, square or curly — is closed by its own kind, in the right order. It must check on every keystroke.

**Task.** The text holds only the characters ( ) [ ] { }. It is balanced when every opener is closed by the same kind, in the right order. Return true if it is balanced.

**Learn.** The most recent unclosed opener is the only one that may close next — so keep openers in a last-in, first-out pile and match each closer against its top.

**Used.** Syntax checking in editors and linters, parsing JSON / XML / expressions, and validating nested markup.

**Foundations.** Well-nested brackets form a Dyck language; a LIFO pile recognises it in one pass, failing on a mismatch or on leftovers at the end.

Walk: Remove pairs repeatedly (O(n²)) → A stack (O(n)) · 7 tests

## 177. Days until it's warmer — medium · stacks-and-monotonic-stacks

_Covers: daily-temperatures, next-greater-element-i, online-stock-span_

**Scenario.** A gardening app tells you, for each day of the forecast, how many days until it gets warmer than that day — so you know how long to keep the seedlings indoors.

**Task.** `temps[d]` is the temperature on day d. For each day, how many days do you wait for a warmer one? Return a list of those waits; use 0 when no warmer day comes.

**Learn.** Keep the days still waiting for a warmer one, coolest on top; a warm day answers every cooler day on top at once.

**Used.** Next-greater queries in prices and metrics, span calculations in finance, and skyline / visibility problems.

**Foundations.** The waiting days always have falling temperatures (a monotonic stack); each day is pushed and popped once, so the whole pass is O(n).

Walk: Look ahead from each day (O(n²)) → Monotonic stack (O(n)) · 5 tests

## 178. The ticket counter — easy · queues-and-ring-buffers

_Covers: time-needed-to-buy-tickets, number-of-students-unable-to-eat-lunch_

**Scenario.** A concert box office sells one ticket per person per turn: the person at the front buys one, then rejoins the back of the line if they want more. Your friend at position `k` wants to know how many seconds until they're done.

**Task.** People stand in a line; person i wants `tickets[i]` tickets. Each second the person at the front buys one ticket, then goes to the back if they want more (or leaves). How many seconds pass until person `k` has all their tickets?

**Learn.** You don't always have to simulate a queue: count how many tickets each other person buys before your friend's last one.

**Used.** Round-robin scheduling (CPU time slices), fair queueing in networks, and estimating wait times.

**Foundations.** People ahead (i ≤ k) buy min(t[i], t[k]) before k finishes; people behind buy min(t[i], t[k] − 1). Summing gives the time in O(n).

Walk: Act out the queue (O(n · max)) → Count each person's share (O(n)) · 5 tests

## 179. The fixed-size sensor buffer — medium · queues-and-ring-buffers

_Covers: design-circular-queue, design-circular-deque_

**Scenario.** A sensor board has room for exactly `size` readings. New readings join the back; the uploader takes from the front. When the buffer wraps past the end of its memory it must reuse the space at the start — there is no room to shift readings along.

**Task.** Build a fixed-size queue that wraps around: `RingBuffer(size)`, `push(x)` (false when full), `pop()` (false when empty), `front()` and `rear()` (−1 when empty), `isEmpty()`, `isFull()`. Every operation should take constant time.

**Learn.** A circular buffer is an array plus two indexes that wrap with modulo: no shifting, O(1) at both ends, fixed memory.

**Used.** Audio and network buffers, logging on embedded devices, and lock-free queues between threads.

**Foundations.** Indexes advance as (i + 1) mod size; keeping a count distinguishes full from empty when head = tail.

Walk: A shifting array (O(n) pop) → Wrap-around indices (O(1)) · 4 tests

## 180. Totals between two dates — easy · prefix-sums

_Covers: range-sum-query-immutable, range-sum-query-2d-immutable, running-sum-of-1d-array_

**Scenario.** A finance dashboard keeps a fixed list of daily sales and is asked, thousands of times a minute, for the total between two days. Adding up the days for every question is too slow.

**Task.** `RangeTotals(nums)` keeps a list that never changes. `total(lo, hi)` returns the sum of nums[lo] … nums[hi], both included. Many totals will be asked, so make each one fast.

**Learn.** Precompute running totals once; any range total is then a subtraction of two of them.

**Used.** Dashboards and BI range queries, cumulative metrics, and image integral tables.

**Foundations.** With P[i] = sum of the first i values, sum(lo … hi) = P[hi + 1] − P[lo]: O(n) once, O(1) per question.

Walk: Add up each time (O(n) per call) → Prefix sums (O(1) per call) · 4 tests

## 181. Stretches that hit the target — medium · prefix-sums

_Covers: subarray-sum-equals-k, continuous-subarray-sum, subarray-sums-divisible-by-k_

**Scenario.** An expenses auditor looks for stretches of consecutive transactions — refunds are negative — that add up to exactly a suspicious amount `k`, and needs to count them in a long ledger.

**Task.** Count the unbroken runs of `nums` (at least one number long) whose numbers add up to exactly `k`. Numbers can be negative.

**Learn.** A run sums to k exactly when two running totals differ by k — so count running totals as you go and look up total − k.

**Used.** Fraud and anomaly detection over sequences, finding balanced stretches, and range-sum queries in logs.

**Foundations.** sum(i … j) = P[j + 1] − P[i]; for each j the number of runs ending there is the number of earlier prefixes equal to P[j + 1] − k.

Walk: Every run (O(n²)) → Prefix sums in a table (O(n)) · 6 tests

## 182. Play the chain backwards — easy · linked-lists-and-fast-slow-pointers

_Covers: reverse-linked-list, reverse-linked-list-ii, palindrome-linked-list_

**Scenario.** A music player stores the queue as a chain — each track points at the next — and a 'reverse queue' button must turn it around in place, without a second copy.

**Task.** You get the first node of a singly linked list (each node has `val` and `next`). Reverse the list and return its new first node. Examples write a list as an array.

**Learn.** Reversing a chain in place needs three pointers: the part already reversed, the current node, and the rest still to do.

**Used.** Undo stacks, reversing linked buffers in memory-tight systems, and the building block of k-group reversal and palindrome checks.

**Foundations.** Invariant: everything behind prev is reversed and everything from cur on is untouched; each step moves one node across.

Walk: Copy into an array (O(n) space) → Re-point in place (O(1) space) · 5 tests

## 183. Remove the n-th from last — medium · linked-lists-and-fast-slow-pointers

_Covers: remove-nth-node-from-end-of-list, middle-of-the-linked-list, delete-the-middle-node-of-a-linked-list_

**Scenario.** A print queue is a chain of jobs. Support needs to cancel the job `n` places from the end — and the queue is a chain, so there is no 'length' to look up without walking it.

**Task.** Remove the node that is `n` places from the end of the list (n = 1 is the last node) and return the list's first node.

**Learn.** Two walkers with a fixed gap: when the leader reaches the end, the follower is exactly n behind it.

**Used.** Cancelling recent jobs in queues, trimming logs, and windowed operations on streams.

**Foundations.** Advance the leader n steps; then move both until the leader ends — the follower stops at the node before the target. A placeholder head handles removing the first node.

Walk: Count, then walk (two passes) → A gap of n (one pass) · 5 tests

## 184. Find the booking — easy · binary-search

_Covers: binary-search, search-insert-position, find-first-and-last-position-of-element-in-sorted-array_

**Scenario.** A hotel's booking references are stored sorted. A receptionist types one in and needs its position at once — and the list has millions of entries.

**Task.** `nums` is sorted from smallest to largest with no repeats. Return the position of `target`, or −1 if it isn't there. Aim for O(log n).

**Learn.** Halving a sorted range — compare with the middle, keep the half that could hold the target — finds anything in about log₂ n looks.

**Used.** Database indexes, dictionary look-ups, and any sorted-array lookup in standard libraries.

**Foundations.** Invariant: if the target exists it lies in [lo, hi]; each step halves the range, so at most ⌈log₂(n + 1)⌉ comparisons.

Walk: Scan (O(n)) → Halve the range (O(log n)) · 6 tests

## 185. The rotated schedule — medium · binary-search

_Covers: find-minimum-in-rotated-sorted-array, search-in-rotated-sorted-array, search-in-rotated-sorted-array-ii_

**Scenario.** A shift timetable is sorted by time but was pasted starting part-way through the day, so it reads 14:00, 18:00, 22:00, 02:00, 06:00. The app needs the earliest time in it — fast, the timetable is huge.

**Task.** A sorted list of distinct numbers was turned: some front part was moved to the back (e.g. 1 2 3 4 5 → 3 4 5 1 2). Return its smallest number in O(log n).

**Learn.** Even a rotated sorted list can be halved: compare the middle with the end to tell which side holds the drop.

**Used.** Recovering from rotated logs and circular buffers, searching shifted schedules, and rotated-array search in libraries.

**Foundations.** If nums[mid] > nums[hi], the minimum is right of mid; otherwise it is at mid or left. Each step halves the range.

Walk: Scan (O(n)) → Binary search against the end (O(log n)) · 6 tests

## 186. Square the readings — easy · sorting

_Covers: squares-of-a-sorted-array, merge-sorted-array_

**Scenario.** A sensor reports sorted errors that can be negative. A dashboard needs the squared errors sorted too — and squaring breaks the order at zero, but sorting again would waste time.

**Task.** `nums` is sorted, and may hold negatives. Return the squares of its numbers, sorted from smallest to largest, in O(n).

**Learn.** The largest squares are at the two ends, so fill the result from the back with two fingers moving inward.

**Used.** Merging two sorted sequences (here, the negatives reversed and the positives), signal processing, and error metrics.

**Foundations.** Squares of a sorted list are a V shape; two fingers at the ends always hold the next largest square, so one pass suffices.

Walk: Square, then sort (O(n log n)) → Two pointers from the ends (O(n)) · 5 tests

## 187. The k-th best score — medium · sorting

_Covers: kth-largest-element-in-an-array, top-k-frequent-elements, k-closest-points-to-origin_

**Scenario.** A gaming leaderboard needs the k-th best score of the day (repeats count) to decide who gets a badge. The day's scores are many and arrive unordered.

**Task.** Return the kth largest number in `nums` (k = 1 is the largest). Repeats count separately.

**Learn.** You don't need a full sort for one rank: partition around a pivot (quickselect) or keep only the top k (a small heap).

**Used.** Leaderboards and percentiles, top-k analytics, and median finding.

**Foundations.** Quickselect averages O(n); a size-k min-heap takes O(n log k). Sorting is O(n log n) and does more than asked.

Walk: Sort (O(n log n)) → Quickselect (O(n) average) · 6 tests

## 188. Can one person attend them all? — easy · intervals

_Covers: meeting-rooms, non-overlapping-intervals, can-place-flowers_

**Scenario.** A personal assistant app checks a day's invitations. One person can't be in two meetings at once (ending at 10:00 and starting at 10:00 is fine). Can they say yes to everything?

**Task.** Each meeting is [start, end]. One meeting ending at the minute another starts is fine. Can one person attend them all?

**Learn.** Sort the meetings by start; any clash then shows up between neighbours.

**Used.** Calendar conflict checks, booking systems, and resource scheduling.

**Foundations.** After sorting by start, intervals clash iff some start[i + 1] < end[i]; sorting is O(n log n), the check O(n).

Walk: Every pair (O(n²)) → Sort by start (O(n log n)) · 6 tests

## 189. Merge the busy times — medium · intervals

_Covers: merge-intervals, insert-interval, interval-list-intersections_

**Scenario.** A team calendar combines everyone's busy blocks into one view. Overlapping or touching blocks should merge into a single block so the free slots are easy to see.

**Task.** Each stretch is [start, end]. Merge every group of stretches that overlap or touch, and return the merged stretches sorted by start.

**Learn.** Sort by start, then sweep: extend the current block while the next one overlaps or touches it, otherwise start a new block.

**Used.** Calendar views, genome range merging, and compacting time-series gaps or IP ranges.

**Foundations.** After sorting, overlapping intervals are consecutive; one sweep with a running end merges them in O(n log n) total.

Walk: Merge until nothing changes (O(n²)) → Sort, then sweep (O(n log n)) · 5 tests

## 190. The unpaired sock — easy · bit-manipulation

_Covers: single-number, missing-number, find-the-difference_

**Scenario.** A laundry robot logs a code for every sock it washes; every sock has a twin except one. With almost no memory to spare, it has to report the unpaired one.

**Task.** Every number in `nums` appears twice except one. Return that one, using constant extra space.

**Learn.** XOR cancels pairs: x ^ x = 0, so XORing everything leaves the one without a twin — in constant space.

**Used.** Error detection (parity), finding the missing packet, and RAID parity recovery.

**Foundations.** XOR is associative and commutative with x ^ x = 0 and x ^ 0 = x, so the order of the log doesn't matter.

Walk: Count in a table (O(n) space) → XOR everything (O(1) space) · 5 tests

## 191. The odd one in threes — medium · bit-manipulation

_Covers: single-number-ii, single-number-iii_

**Scenario.** A warehouse scanner logs every item three times (once per checkpoint) — except one item that slipped through after a single scan. With constant memory, find it. Codes fit in 32 bits and may be negative.

**Task.** Every number in `nums` appears three times except one, which appears once. Return it with constant extra space. Numbers fit in 32 bits and may be negative.

**Learn.** Count each bit position modulo 3: the bits of the tripled items vanish, leaving the single item's bits.

**Used.** Fault detection in replicated logs, bit-sliced counting in hardware, and space-tight anomaly checks.

**Foundations.** For every bit b, (Σ bit b over all values) mod 3 is the single value's bit b; a two-variable state machine does it without counting.

Walk: Count in a table (O(n) space) → Count bits mod 3 (O(1) space) · 5 tests

## 192. How deep the chart goes — easy · trees-and-tree-traversal

_Covers: maximum-depth-of-binary-tree, minimum-depth-of-binary-tree, balanced-binary-tree_

**Scenario.** An org chart app draws the reporting tree and needs its depth — the most people on any chain from the top down — to size the canvas.

**Task.** Return the number of nodes on the longest path from the root down to a leaf. An empty tree has depth 0. Trees are written level by level, with null for a missing child.

**Learn.** A tree's depth is one more than its deeper child's depth — a question each subtree answers for itself.

**Used.** Rendering trees and nested UI, checking recursion limits, and measuring dependency depth.

**Foundations.** depth(null) = 0, depth(n) = 1 + max(depth(left), depth(right)); each node is visited once.

Walk: Level by level (O(n)) → Recursion (O(n)) · 5 tests

## 193. The chart row by row — medium · trees-and-tree-traversal

_Covers: binary-tree-level-order-traversal, binary-tree-right-side-view, average-of-levels-in-binary-tree_

**Scenario.** A company directory prints its org chart one management level per line: the CEO, then everyone reporting to them, then the next level, left to right.

**Task.** Return the tree's values level by level: a list per level, left to right.

**Learn.** Visiting in rings — a queue of the current level, producing the next — reads a tree level by level.

**Used.** Org charts and file explorers, network broadcast in hops, and level-based layouts.

**Foundations.** Breadth-first order visits all nodes at depth d before any at d + 1; processing the queue one level-size at a time separates the rows.

Walk: Depth-first with a level number (O(n)) → Breadth-first queue (O(n)) · 5 tests

## 194. Rent between two unit numbers — easy · binary-search-trees-and-balanced-trees

_Covers: range-sum-of-bst, search-in-a-binary-search-tree, trim-a-binary-search-tree_

**Scenario.** A property manager keeps unit numbers in an ordered tree (lower numbers in each left branch, higher in each right), with each node's value a unit number. Accounting wants the total of all unit numbers between `lo` and `hi`.

**Task.** In this tree, everything left of a node is smaller and everything right is larger. Return the sum of all values between `lo` and `hi`, both included.

**Learn.** An ordered tree lets you skip whole branches: a node below the range has nothing useful on its left, one above it nothing on its right.

**Used.** Range queries on indexes, interval reports from ordered maps, and pruned searches.

**Foundations.** Visit a node only when its branch can intersect [lo, hi]; the cost is O(h + k) for k nodes in range.

Walk: Visit every node (O(n)) → Prune with the order (often far less) · 5 tests

## 195. Is the index in order? — medium · binary-search-trees-and-balanced-trees

_Covers: validate-binary-search-tree, kth-smallest-element-in-a-bst_

**Scenario.** A database's index file came back from a crash and might be corrupted. The index is a tree that must keep everything in a node's left branch smaller than the node and everything in its right branch larger — all the way down, not just between parent and child.

**Task.** Return true if the tree is ordered: for every node, all values in its left subtree are smaller and all in its right subtree are larger.

**Learn.** Checking only parent–child pairs misses violations further down: carry the allowed range (low, high) down each branch.

**Used.** Integrity checks on indexes and ordered maps, validating serialized trees, and fuzz testing.

**Foundations.** Each node must satisfy low < val < high, where the bounds come from its ancestors; an in-order walk being strictly increasing is the same test.

Walk: Compare with children only (wrong) → Carry a range down (O(n)) · 6 tests

## 196. The last block standing — easy · heaps-and-priority-queues

_Covers: last-stone-weight, take-gifts-from-the-richest-pile_

**Scenario.** In a puzzle game, each turn the two heaviest blocks collide: equal blocks both shatter, otherwise the lighter one shatters and the heavier loses that much weight. What's left at the end (0 if nothing)?

**Task.** Each turn, take the two heaviest stones x ≤ y. If they weigh the same both vanish; otherwise a stone of y − x is left. When at most one stone is left, return its weight (0 if none).

**Learn.** When you repeatedly need 'the two largest', keep the items in a max-heap so each turn is O(log n).

**Used.** Simulations that repeatedly take the largest, merge scheduling, and event queues.

**Foundations.** A heap gives max in O(1) and pop / push in O(log n); n turns cost O(n log n) versus O(n² log n) for re-sorting.

Walk: Sort every turn (O(n² log n)) → A max-heap (O(n log n)) · 5 tests

## 197. The nearest shops — medium · heaps-and-priority-queues

_Covers: k-closest-points-to-origin, find-k-closest-elements_

**Scenario.** A delivery app shows the `k` shops nearest to you (straight-line distance) out of thousands on the map. Sorting every shop by distance for every user is wasteful.

**Task.** Return the `k` points closest to (0, 0), measured as straight-line distance. Any order is fine; there are no ties at the cut.

**Learn.** Keep the k best seen so far in a max-heap by distance: a nearer point replaces the farthest of them.

**Used.** Nearest-neighbour search, top-k recommendations, and location-based results.

**Foundations.** A size-k heap processes n points in O(n log k); quickselect averages O(n). Comparing squared distances avoids square roots.

Walk: Sort by distance (O(n log n)) → A heap of size k (O(n log k)) · 5 tests

## 198. The shared start — easy · tries

_Covers: longest-common-prefix, counting-words-with-a-given-prefix_

**Scenario.** A file browser groups files by the longest beginning all their names share — 'report_2026_q1.pdf', 'report_2026_q2.pdf' → 'report_2026_q'.

**Task.** Return the longest beginning that every word in the list shares, or "" if they share none.

**Learn.** Compare character by character across all words and stop at the first disagreement — or sort and compare just the first and last.

**Used.** Autocomplete, routing tables (longest matching prefix), and compressing sorted keys.

**Foundations.** The shared prefix of a set equals that of its lexicographic minimum and maximum, so sorting reduces it to one comparison.

Walk: Build a trie (O(total letters)) → Compare column by column (O(total letters)) · 5 tests

## 199. The running total — easy · segment-trees-and-fenwick-trees

_Covers: running-sum-of-1d-array, find-pivot-index_

**Scenario.** A fundraising page shows, under each day's donations, the total raised so far — day by day.

**Task.** Return a list where position i holds the sum of nums[0] … nums[i]. (This running total is the idea a Fenwick tree speeds up when numbers change.)

**Learn.** A running (prefix) total is each value plus the previous total — the building block of range sums and of Fenwick trees.

**Used.** Cumulative charts, balances in ledgers, and prefix sums for range queries.

**Foundations.** P[i] = P[i − 1] + x[i]; one pass, in place if you like.

Walk: Re-add for each position (O(n²)) → Carry the total (O(n)) · 5 tests

## 200. Totals that keep changing — medium · segment-trees-and-fenwick-trees

_Covers: range-sum-query-mutable, range-sum-query-2d-mutable_

**Scenario.** A stock-take app keeps counts per shelf; counts change all day and managers keep asking for the total over a run of shelves. Recomputing a running total after each change is too slow.

**Task.** `ChangingTotals(nums)`, then any mix of `set(i, value)` (change one number) and `total(lo, hi)` (sum of nums[lo] … nums[hi]). Both should be fast.

**Learn.** A Fenwick (binary indexed) tree keeps partial sums so both 'change one value' and 'sum a range' take O(log n).

**Used.** Live dashboards with updates, inventory and ledger systems, and rank queries.

**Foundations.** Each index covers a block whose size is its lowest set bit; a prefix sum touches ≤ log n blocks, an update ≤ log n blocks.

Walk: Plain array (O(n) total) → Prefix sums (O(n) set) → Fenwick tree (O(log n) both) · 3 tests

## 201. Every route down the chart — easy · backtracking

_Covers: binary-tree-paths, path-sum-ii, sum-root-to-leaf-numbers_

**Scenario.** A permissions audit needs every chain of command written out, from the top of the org chart down to each person who manages nobody — 'CEO->CTO->Lead->Dev'.

**Task.** Return every path from the root to a leaf, written like "1->2->5". Any order.

**Learn.** Walk down, adding each node to the current path; at a leaf, record the path; on the way back up, remove the node.

**Used.** Audit trails, enumerating file paths, and listing dependency chains.

**Foundations.** There is exactly one root-to-leaf path per leaf; a depth-first walk with a path that grows and shrinks lists them all in O(n · h).

Walk: Depth-first with a carried path (O(n · height)) · 4 tests

## 202. Every combination of toppings — medium · backtracking

_Covers: subsets, subsets-ii, letter-case-permutation_

**Scenario.** A pizza app wants to pre-render a picture for every combination of the toppings on offer — including the plain pizza with none.

**Task.** Given distinct numbers, return every subset (including the empty one). Any order, and the numbers inside a subset in any order.

**Learn.** Each item is either in or out: deciding them one by one (or counting through bitmasks) lists all 2ⁿ combinations.

**Used.** Generating test cases and configurations, feature-flag combinations, and brute-force search spaces.

**Foundations.** A set of n items has 2ⁿ subsets; the include / exclude recursion and the bitmask count 0 … 2ⁿ − 1 enumerate them exactly once.

Walk: Bit masks (O(n · 2ⁿ)) → Choose / explore / un-choose (O(n · 2ⁿ)) · 3 tests

## 203. The winning vote — easy · divide-and-conquer

_Covers: majority-element, majority-element-ii_

**Scenario.** A club's online vote has one option that got more than half the votes. The counting script runs on a tiny device: it should find the winner in one pass with almost no memory.

**Task.** One number appears more than half the time in `nums`. Return it.

**Learn.** Pair off different votes and cancel them: the majority can't be cancelled out, so one candidate and a counter suffice (Boyer–Moore).

**Used.** Stream processing with tiny memory, leader election, and finding dominant values in logs.

**Foundations.** Every cancellation removes one majority and one non-majority vote at most; since the majority exceeds half, it survives.

Walk: Count in a table (O(n)) → Divide and conquer (O(n log n)) · 5 tests

## 204. Compound growth — medium · divide-and-conquer

_Covers: powx-n, super-pow_

**Scenario.** A savings calculator raises a growth factor to a whole-number power — sometimes negative, for 'how much was it worth n years ago'. Multiplying n times is too slow for large n.

**Task.** Return x raised to the power n, where n is a whole number that can be negative. Use about log n multiplications.

**Learn.** x^n = (x^(n/2))² (times x if n is odd): halving the exponent each step needs only about log n multiplications.

**Used.** Modular exponentiation in cryptography, fast matrix powers (Fibonacci), and compound-interest maths.

**Foundations.** Repeated squaring reads n's binary digits; x^(−n) = 1 / x^n. log₂ n squarings plus at most log₂ n multiplies.

Walk: Multiply n times (O(n)) → Square and halve (O(log n)) · 6 tests

## 205. The paint bucket — easy · graphs-bfs-and-dfs

_Covers: flood-fill, island-perimeter, number-of-islands_

**Scenario.** A drawing app's paint bucket recolours the clicked pixel and every pixel joined to it (up, down, left, right) that had the same colour.

**Task.** `grid` is a picture of numbers. Starting at (r, c), repaint that cell and every cell joined to it up, down, left or right with the same number, to `colour`. Return the picture.

**Learn.** Spread from the start cell to its same-coloured neighbours, marking as you go — a search over the grid.

**Used.** Paint tools, region labelling in images, and game maps (connected territory).

**Foundations.** The filled region is the connected component of the start under 4-neighbourship; each cell is visited once.

Walk: Depth-first (O(cells)) · 4 tests

## 206. Who everyone trusts — easy · topological-sort

_Covers: find-the-town-judge, find-center-of-star-graph_

**Scenario.** In a small town's reference network, people vouch for each other. The town's notary is trusted by everyone else and vouches for nobody. Given the vouching list, who is the notary — if there is one?

**Task.** People are numbered 1 to n. Each pair [a, b] in `trust` means a trusts b. One person may be trusted by everyone else while trusting nobody. Return that person's number, or −1 if there isn't one.

**Learn.** Count arrows in and out: the notary has n − 1 coming in and none going out.

**Used.** Identifying sinks and sources in dependency data, influencer detection, and authority checks.

**Foundations.** In-degree − out-degree = n − 1 only for the judge; a single counter per person finds it in O(n + edges).

Walk: Check everyone against everyone (O(n²)) → Degree counts (O(n + edges)) · 5 tests

## 207. The extra cable — medium · union-find

_Covers: redundant-connection, graph-valid-tree_

**Scenario.** A campus network was laid out with exactly one path between any two buildings — then someone added one more cable, creating a loop. Which cable can be pulled out to restore the single-path layout? If several could, the one added last.

**Task.** A tree of n points (numbered 1 to n) had one extra edge added, so now there is exactly one loop. Return the edge that can be removed to leave a tree; if several could, return the one listed last.

**Learn.** Join buildings as cables arrive; the first cable whose two ends are already connected closes the loop.

**Used.** Detecting redundant links in networks, cycle detection while building, and spanning-tree maintenance.

**Foundations.** Union-find tracks connected groups; an edge (u, v) with find(u) = find(v) is the one that creates a cycle.

Walk: Remove each edge and test (O(n²)) → Union-find (near O(n)) · 4 tests

## 208. Wire up the market stalls — medium · shortest-paths-and-spanning-trees

_Covers: min-cost-to-connect-all-points, connecting-cities-with-minimum-cost_

**Scenario.** A night market runs power cables between stalls at grid positions; a cable costs the walking distance |dx| + |dy|. Every stall must be connected (directly or through others). What's the least total cable?

**Task.** Each point is [x, y]. Wiring two points costs |x1 − x2| + |y1 − y2|. Return the least total cost so every point is connected to every other (directly or through others).

**Learn.** A minimum spanning tree: repeatedly add the cheapest connection that reaches a stall not yet connected (Prim) — never a cable inside the group.

**Used.** Laying networks, power and pipe layouts, clustering, and approximation for routing.

**Foundations.** The cut property: the cheapest edge leaving any connected group belongs to some minimum spanning tree; Prim on n points is O(n²).

Walk: Kruskal on every pair (O(n² log n)) → Prim on the dense graph (O(n²)) · 5 tests

## 209. Ways up the stairs — easy · dynamic-programming

_Covers: climbing-stairs, fibonacci-number, n-th-tribonacci-number_

**Scenario.** A fitness app counts the different ways to climb a staircase taking one or two steps at a time — to keep workouts varied.

**Task.** A staircase has `n` steps. Each move climbs one step or two. In how many different ways can you reach the top?

**Learn.** The ways to reach step n are the ways to reach n − 1 plus those to reach n − 2 — reuse the two previous answers.

**Used.** Counting paths and tilings, sequence modelling, and step-based planning.

**Foundations.** W(n) = W(n − 1) + W(n − 2), W(0) = W(1) = 1 — the Fibonacci numbers; two variables suffice.

Walk: Plain recursion (O(2ⁿ)) → Remember smaller answers (O(n)) · 5 tests

## 210. Snacks for the kids — easy · greedy-algorithms

_Covers: assign-cookies, boats-to-save-people_

**Scenario.** At a party each child wants a snack at least a certain size; the snacks come in assorted sizes, one per child. How many children can go home happy?

**Task.** Child i is happy with a snack of size at least `want[i]`; `sizes` are the snacks you have, one per child at most. How many children can you make happy?

**Learn.** Sort both; give each child, from least demanding up, the smallest snack that satisfies them — a big snack is never wasted on a small want.

**Used.** Matching supply to demand (rooms to requests, servers to jobs), and two-pointer assignment.

**Foundations.** Exchange argument: swapping to give the smallest sufficient snack never reduces the number satisfied; after sorting, one pass.

Walk: Try every assignment (exponential) → Greedy after sorting (O(n log n)) · 5 tests

## 211. The best stretch of results — medium · greedy-algorithms

_Covers: maximum-subarray, maximum-sum-circular-subarray, maximum-product-subarray_

**Scenario.** A product team looks at daily net sign-ups (some days negative) and wants the best consecutive stretch to feature in a case study — the largest total over any run of days.

**Task.** Return the largest sum of any unbroken run of `nums` that is at least one number long.

**Learn.** Keep the best total of a run ending today: extend yesterday's if it helps, otherwise start fresh (Kadane).

**Used.** Best-period analysis, signal detection, and maximum-gain windows in finance.

**Foundations.** best_end(i) = max(x[i], best_end(i − 1) + x[i]); the answer is the max over i — one pass, O(1) space.

Walk: Every run (O(n²)) → Drop a negative past (O(n)) · 5 tests

## 212. Find the phrase — easy · string-matching-and-rolling-hashes

_Covers: find-the-index-of-the-first-occurrence-in-a-string, repeated-substring-pattern_

**Scenario.** A legal-review tool flags the first place a banned phrase appears in a contract, or says it never does.

**Task.** Return the position where `needle` first appears inside `hay`, or −1 if it never does.

**Learn.** Slide the phrase along the text; better algorithms (KMP, rolling hashes) avoid re-comparing characters after a mismatch.

**Used.** Search in editors, grep, plagiarism and malware signature detection.

**Foundations.** Naive search is O(n·m) in the worst case; KMP's failure table makes it O(n + m) because the text pointer never moves back.

Walk: Compare at every position (O(n · m)) → Rolling hash (Rabin–Karp) (O(n + m) average) · 5 tests

## 213. Repeated gene fragments — medium · string-matching-and-rolling-hashes

_Covers: repeated-dna-sequences, longest-duplicate-substring_

**Scenario.** A genomics pipeline looks for ten-letter fragments (letters A, C, G, T) that occur more than once in a sequence — candidates for repeats worth a closer look.

**Task.** `s` is made of the letters A, C, G and T. Return every ten-letter stretch that appears more than once (overlaps count). Any order.

**Learn.** Slide a ten-letter window and remember each fragment in a set (or encode it as a 20-bit number, a rolling hash).

**Used.** Genome analysis, deduplicating content, and detecting repeated patterns in logs.

**Foundations.** With 2 bits per letter, a fragment is a 20-bit integer updated in O(1) per step: shift, add the new letter, mask.

Walk: Compare every pair of windows (O(n²)) → A set of windows (O(n)) · 4 tests

## 214. Back to the dock — easy · state-machines-and-parsing

_Covers: robot-return-to-origin, walking-robot-simulation_

**Scenario.** A warehouse robot follows a list of moves — up, down, left, right, one square each. After its route, is it back at its charging dock?

**Task.** A robot starts at (0, 0) and follows `moves`, a string of U, D, L and R, one square each. Does it end back at (0, 0)?

**Learn.** Track the position as a state; the route ends home iff the ups cancel the downs and the lefts cancel the rights.

**Used.** Path validation for robots and drones, replaying input logs, and simple state machines.

**Foundations.** Net displacement = (#R − #L, #U − #D); the origin is reached iff both are zero.

Walk: Track the state (O(n)) · 5 tests

## 215. Read the quantity field — medium · state-machines-and-parsing

_Covers: string-to-integer-atoi, valid-number_

**Scenario.** A form parser reads the quantity a user typed: it skips leading spaces, allows a + or −, then reads digits until something else appears — and clamps the result to the 32-bit range rather than overflowing.

**Task.** Read a whole number from the start of `s`: skip leading spaces, then an optional + or −, then digits until the first non-digit. No digits means 0. Clamp the result to the 32-bit range [−2³¹, 2³¹ − 1].

**Learn.** Parsing as a small state machine — spaces, sign, digits, stop — with an overflow check before each new digit.

**Used.** Form and CSV parsers, command-line argument parsing, and protocol decoders.

**Foundations.** Each character moves the machine between a few states; checking value > (MAX − d) / 10 before appending a digit prevents overflow.

Walk: Regular expression (O(n)) → Explicit states (O(n)) · 7 tests

## 216. The digit-square game — easy · math-and-geometry

_Covers: happy-number, linked-list-cycle_

**Scenario.** A maths club plays a game: replace a number by the sum of the squares of its digits, again and again. Reaching 1 wins; looping forever loses. The app must decide quickly.

**Task.** Replace a number by the sum of the squares of its digits, again and again. If you reach 1 it's happy; if you go round a loop that never reaches 1, it isn't.

**Learn.** Detect a loop with a set of seen values, or with two walkers at different speeds (Floyd) using O(1) memory.

**Used.** Cycle detection in sequences, random number generator periods, and loop detection in linked structures.

**Foundations.** Values quickly fall below 243 for any start, so the sequence must enter a cycle; Floyd's tortoise and hare finds it.

Walk: A set of seen numbers (O(steps)) → Fast and slow (O(1) space) · 6 tests

## 217. The badge register — easy · designing-data-structures

_Covers: design-hashset, design-hashmap_

**Scenario.** A door controller's firmware has no built-in set type. It needs to add a badge number, remove it, and check whether one is registered — fast, for numbers up to a million.

**Task.** Build `OwnSet()` with `add(key)`, `remove(key)` and `contains(key)` for whole-number keys — without using the language's own set or map.

**Learn.** A hash set is buckets plus a hash function; collisions go in a short list per bucket.

**Used.** Embedded systems without libraries, custom indexes, and understanding what Set / dict do underneath.

**Foundations.** With m buckets and n keys, the expected bucket size is n / m; resizing keeps it O(1).

Walk: A huge true/false array (O(max key) space) → Buckets with chains (O(1) average) · 3 tests

## 218. The photo thumbnail cache — medium · designing-data-structures

_Covers: lru-cache, lfu-cache_

**Scenario.** A photo app keeps the most recent thumbnails in memory. When the cache is full it throws away the one used longest ago; viewing or storing a thumbnail counts as using it — and both must be instant.

**Task.** `RecentCache(capacity)` stores up to `capacity` key → value pairs. `get(key)` returns the value or −1; `put(key, value)` stores it. Using a key (get or put) makes it the most recent. When a put would go over capacity, first drop the least recently used key. Both calls in O(1).

**Learn.** A hash map plus a recency-ordered list (an ordered map) gives O(1) look-up, O(1) move-to-front and O(1) eviction.

**Used.** Browser and CDN caches, database buffer pools, and OS page replacement.

**Foundations.** Each access moves its entry to the most-recent end; eviction removes the least-recent end — both O(1) with a doubly linked list.

Walk: A list in recency order (O(n) per call) → Table + ordered list (O(1)) · 4 tests
