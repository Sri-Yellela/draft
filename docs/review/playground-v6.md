# Playground review — problems v6 (scenario format)

> the last missing rungs — every runnable concept at easy, medium and hard. Every JS and Python solution passes every test (`node scripts/playground/checkProblems.mjs`); approved by the agent after the checks — un-approve in content/playground/approvals.json.

## 131. Where the trip ends — easy · topological-sort + arrays-and-hashing

_Covers: destination-city, find-the-town-judge_

**Scenario.** A travel agent's printer jammed and the tickets of a one-way trip came out shuffled. Each ticket is [from, to]. The trip never visits a city twice, so it has exactly one city you fly into and never leave: the destination.

**Task.** Write `lastStop(tickets)`: return the city that appears as a `to` and never as a `from`.

**Learn.** In any chain of 'this comes before that', the end is the item that nothing comes after — the first thing an ordering by dependencies looks for (from the other end).

**Used.** Finding the final step in a workflow, the leaf services in a call chain, and sinks in data pipelines.

**Foundations.** A path's last vertex has out-degree 0; every other vertex on it has out-degree exactly 1. Counting out-degrees (here, a set of sources) identifies it in one pass.

Walk: Check every ticket per city (O(n²)) → A set of departures (O(n)) · 4 tests

## 132. In the same group? — easy · union-find

_Covers: find-if-path-exists-in-graph, number-of-provinces_

**Scenario.** A messaging app links users who have chatted. Two users are in the same circle if they are linked directly or through a chain of links. Moderation asks a batch of questions: are these two in the same circle?

**Task.** Write `sameCircle(n, links, asks)`: users are `0 … n−1`, `links[i] = [a, b]` links two users, `asks[j] = [x, y]`. Return, for each ask, whether `x` and `y` are in the same circle.

**Learn.** When many 'are these connected?' questions follow one set of links, build the groups once with union-find and answer each in near-constant time.

**Used.** Social-graph circles, network connectivity checks, de-duplicating records, and grouping pixels in image segmentation.

**Foundations.** Representatives with path shortening make each find near-O(1) (inverse Ackermann); 'same group' is find(x) === find(y).

Walk: Explore per ask (O(asks · links)) → Join once, compare representatives (≈ O(links + asks)) · 4 tests

## 133. Fewest hops between stations — easy · shortest-paths-and-spanning-trees + graphs-bfs-and-dfs

_Covers: minimum-genetic-mutation, open-the-lock_

**Scenario.** A metro map links stations by direct lines (both ways). A rider asks the journey planner for the fewest hops from one station to another, counting each ride between neighbouring stations as one hop.

**Task.** Write `fewestHops(n, lines, start, goal)`: stations are `0 … n−1`, `lines[i] = [a, b]` joins two stations. Return the fewest hops from `start` to `goal`, or `−1` if it can't be reached.

**Learn.** When every step costs the same, exploring in rings (breadth first) finds shortest paths with no priority queue — the simplest shortest-path algorithm.

**Used.** Journey planners counting changes, social 'degrees of separation', network hop counts, and puzzle solvers (fewest moves).

**Foundations.** Ring k holds exactly the stations at distance k: by induction, a station first reached from ring k − 1 can't be reached in fewer than k hops.

Walk: Every route (exponential) → Rings outward from the start (O(n + lines)) · 5 tests

## 134. Can everyone get a shift? — easy · network-flow-and-matching + backtracking

_Covers: maximum-number-of-accepted-invitations_

**Scenario.** A café has a handful of weekend shifts and a few part-timers. Each part-timer has said which shifts they could do. Each shift needs one person and nobody does two. Can everyone be given one of the shifts they offered?

**Task.** Write `everyoneGetsOne(offers, shifts)`: `offers[i]` lists the shift numbers (0 … shifts−1) person `i` could do. Return whether every person can get a different shift from their own list.

**Learn.** Matching people to slots is solved by 'augmenting paths': when a slot is taken, ask its holder to move along a chain, freeing one slot at the end.

**Used.** Shift rostering, assigning reviewers to papers, students to projects, and ad slots to bidders.

**Foundations.** Berge's lemma: a matching is maximum iff no augmenting path exists. Each search either grows the matching by one or proves this person can't be seated, so n searches decide it.

Walk: Every assignment (exponential) → Seat each, re-route along a chain if blocked (O(V · E)) · 7 tests

## 135. The hub airport — easy · graph-structure

_Covers: find-center-of-star-graph, find-the-town-judge_

**Scenario.** A small airline's routes all go through one hub: every route joins the hub to another airport, and there are no other routes. Given the list of routes, which airport is the hub?

**Task.** Write `hubOf(routes)`: `routes[i] = [a, b]`. Every route includes the hub and the routes reach every other airport once. Return the hub.

**Learn.** Knowing the shape of a network (here, a star) turns a counting job into a constant-time observation — structure is information.

**Used.** Spotting hub-and-spoke layouts in airline and logistics networks, central servers in network maps, and single points of failure.

**Foundations.** In a star with k ≥ 2 edges the centre has degree k and every leaf degree 1, so any two edges intersect exactly at the centre.

Walk: Count degrees (O(n)) → The airport the first two routes share (O(1)) · 4 tests

## 136. How many scored lower — easy · segment-trees-and-fenwick-trees + prefix-sums

_Covers: how-many-numbers-are-smaller-than-the-current-number, rank-transform-of-an-array_

**Scenario.** A school prints each pupil's result slip with one extra line: how many classmates scored strictly lower. Scores are whole numbers from 0 to 100, and the class is large.

**Task.** Write `lowerThanEach(scores)`: for each score, return how many other scores are strictly lower. Every score is between 0 and 100.

**Learn.** Counting by value plus a running total answers 'how many are below x?' for all x at once — the static version of what a Fenwick tree does under updates.

**Used.** Percentile ranks on result slips and dashboards, histogram equalisation in images, and counting sort.

**Foundations.** Let c[v] be how many scored v; then lower(x) = Σ_{v < x} c[v] = P[x], a prefix sum. A Fenwick tree stores the same prefix sums so that a changed count costs O(log range).

Walk: Compare with everyone (O(n²)) → Count per score, running total (O(n + range)) · 5 tests

## 137. The car-park barrier — easy · designing-data-structures

_Covers: design-parking-system, design-hashset_

**Scenario.** A car park has a fixed number of big, medium and small bays. The barrier at the entrance only opens for a car if a bay of its size is free; a car never takes a bay of another size. Write the barrier's logic.

**Task.** Build `CarPark(big, medium, small)`: `arrive(kind)` (1 big, 2 medium, 3 small) returns `true` and fills a bay if one of that size is free, else `false`.

**Learn.** A design question is first 'what state must I keep?': here three counters are the whole state, and each operation reads and updates one.

**Used.** Barrier and turnstile controllers, seat and inventory holds, and connection-pool limits per class of client.

**Foundations.** The invariant 'counter = free bays of that size' holds after every call because an arrival decrements only when it parks; capacity is never exceeded.

Walk: A free-bay counter per size (O(1)) · 4 tests

## 138. Times on the LED clock — easy · backtracking + bit-manipulation

_Covers: binary-watch, letter-case-permutation, subsets_

**Scenario.** A designer's clock shows the hour with 4 LEDs (8, 4, 2, 1) and the minute with 6 (32, 16, 8, 4, 2, 1). A shop window display has `lit` LEDs on, and a curious passer-by wants every time it could be showing. Hours run 0–11, minutes 0–59.

**Task.** Write `ledTimes(lit)`: return every time `"h:mm"` (hour without a leading zero, minutes with two digits) that uses exactly `lit` lit LEDs. The order doesn't matter.

**Learn.** Choosing k of n items is the classic small backtracking search: decide each item in turn and abandon a branch as soon as it breaks a rule.

**Used.** Generating configurations and test inputs, enumerating feature-flag combinations, and puzzle solvers.

**Foundations.** There are C(10, lit) ways to light lit LEDs; pruning invalid hours and minutes early skips whole branches. Equivalently, count bits of every valid (h, m) — 720 checks.

Walk: Choose LEDs, prune impossible times (O(C(10, lit))) · 6 tests

## 139. Hang a sorted list evenly — easy · divide-and-conquer + binary-search-trees-and-balanced-trees

_Covers: convert-sorted-array-to-binary-search-tree, convert-sorted-list-to-binary-search-tree_

**Scenario.** A library's catalogue numbers are sorted. To look them up quickly they're hung in an ordered tree (lower numbers to the left, higher to the right) that should be as shallow as possible. The rule: the middle number goes at the top — the left one of the two middles when the count is even — and each half is hung the same way below it.

**Task.** Write `hangEvenly(nums)`: `nums` is sorted and distinct. Build the tree by that rule (top = `nums[⌊(lo + hi) / 2⌋]`) and return its root.

**Learn.** Divide and conquer builds a balanced structure directly: the middle splits the problem into two halves of the same kind, so the depth is ⌈log₂(n + 1)⌉.

**Used.** Bulk-loading B-trees and search indexes, building balanced decision trees, and k-d trees for spatial look-ups.

**Foundations.** Each level halves the range, so the height is O(log n); every value becomes exactly one node, so the work is O(n). The in-order walk returns the list, so the ordering rule holds.

Walk: Middle on top, the same for each half (O(n)) · 6 tests

## 140. Capitals done right — easy · state-machines-and-parsing

_Covers: detect-capital, check-if-all-as-appears-before-all-bs, check-if-a-string-contains-all-binary-codes-of-size-k_

**Scenario.** A style checker for product names allows three shapes only: ALL CAPITALS ("USA"), all lower case ("tea"), or a capital first and the rest lower ("Google"). Anything else — "FlaG", "gO" — is flagged.

**Task.** Write `capitalsOk(word)`: return whether `word` (letters only) has one of the three allowed shapes.

**Learn.** A finite-state machine turns a shape rule into a table of 'state + next character → next state', checked in one pass with no backtracking.

**Used.** Input validation (identifiers, postcodes, phone numbers), lexers in compilers, and protocol parsers.

**Foundations.** The three allowed shapes are a regular language — ^[A-Z]+$ | ^[a-z]+$ | ^[A-Z][a-z]*$ — so a machine with a constant number of states accepts exactly those words.

Walk: One pass, three states (O(n)) · 8 tests

## 141. The most water through the pipes — medium · network-flow-and-matching + graphs-bfs-and-dfs

_Covers: maximum-number-of-accepted-invitations_

**Scenario.** A town's water network is a set of one-way pipes between junctions, each with a capacity in litres a second. Water enters at the reservoir and leaves at the treatment plant; at every other junction, what flows in must flow out. The engineers want the most water a second the network can carry from the reservoir to the plant.

**Task.** Write `mostFlow(n, pipes, source, sink)`: junctions are `0 … n−1`, `pipes[i] = [from, to, capacity]` (parallel pipes add up). Return the largest total flow from `source` to `sink`.

**Learn.** Max flow is found by repeatedly pushing along an augmenting path in the residual network, whose reverse edges let earlier choices be undone.

**Used.** Network and pipeline capacity, matching and assignment, image segmentation (min cut), and airline crew scheduling.

**Foundations.** Max-flow min-cut theorem: the largest flow equals the smallest total capacity of pipes you must cut to separate source from sink. Edmonds–Karp's shortest augmenting paths make the number of rounds O(V · E).

Walk: Push along any route, never undo (can stop short) → Leftover network with undo pipes, shortest route each time (O(V · E²)) · 5 tests

## 142. Repeat the pattern until it fits — medium · string-matching-and-rolling-hashes

_Covers: repeated-string-match, find-the-index-of-the-first-occurrence-in-a-string, shortest-palindrome_

**Scenario.** A wallpaper roll repeats one strip of pattern `a` over and over. A customer brings a photo of a stretch of wallpaper `b` and asks how few repeats of the strip it takes to contain that stretch — or whether this roll can't have produced it at all.

**Task.** Write `repeatsToFit(a, b)`: return the fewest copies of `a` joined end to end that contain `b`, or `−1` if no number of copies does.

**Learn.** A failure table (KMP) lets a search slide the pattern without re-reading the text: when a match breaks, it jumps to the longest prefix that is also a suffix of what matched.

**Used.** Text search in editors and grep, DNA motif search, and intrusion-detection signatures in network traffic.

**Foundations.** Any occurrence of b starts at an offset < |a| in the repeated text, so ⌈|b|/|a|⌉ + 1 copies suffice if any do. KMP's table makes the search O(n + m) because the text pointer never moves back.

Walk: Add copies, search each time (unbounded without the stopping rule) → Two candidates, one linear search each (O(|a| + |b|)) · 8 tests

## 143. An unknown alphabet — hard · topological-sort + graphs-bfs-and-dfs

_Covers: alien-dictionary, course-schedule-ii, sort-items-by-groups-respecting-dependencies_

**Scenario.** Archaeologists found a glossary in an unknown script, transcribed letter by letter into Latin letters, and they are fairly sure it is in alphabetical order for its own alphabet. Comparing neighbouring words tells you which letter comes first wherever they first differ. They want an alphabet consistent with the glossary — the one that's earliest in our A–Z order when several fit — or to hear that the glossary can't be in order for any alphabet.

**Task.** Write `alphabetOf(words)`: return a string of every letter that appears, in an order under which `words` is sorted; when several orders work, the one that is smallest in ordinary alphabetical order. Return `""` if none works (including a word followed by its own prefix).

**Learn.** Ordering by 'must come before' rules is a topological sort: repeatedly take something with nothing left before it. Choosing the smallest free item each time gives the lexicographically smallest valid order.

**Used.** Build systems and package managers (install order), course and task scheduling, spreadsheet recalculation order, and inferring orderings from sorted data.

**Foundations.** A valid order exists iff the rule network has no cycle (Kahn's algorithm empties it exactly then). Always taking the smallest available item yields the lexicographically smallest topological order.

Walk: Every ordering (O(k!)) → Rules from neighbours, take the smallest free letter (O(total letters)) · 7 tests

## 144. Islands as the tide drops — hard · union-find + matrix-and-grids

_Covers: number-of-islands-ii, number-of-islands, making-a-large-island_

**Scenario.** A tide-watching app shows a bay as an `m × n` grid, all water at high tide. As the tide drops, cells of sand appear one at a time. Sand cells touching up, down, left or right are one island. After every new cell the app shows the island count — for a large bay, live.

**Task.** Write `islandsAfterEach(m, n, cells)`: start with all water; `cells[i] = [r, c]` turns that cell to sand (a cell may appear twice). Return the number of islands after each cell.

**Learn.** Union-find shines when connections only ever get added: keep a running count, +1 for each new item and −1 for each union of two different groups.

**Used.** Live connectivity as a network grows, percolation simulations, merging regions in image processing, and clustering streamed points.

**Foundations.** Each cell adds one set; each successful union reduces the set count by one; so count = additions − successful unions, maintained in O(α) per operation.

Walk: Recount after each cell (O(k · m · n)) → New cell +1, each join of two islands −1 (≈ O(k)) · 5 tests

## 145. Wading across at low water — hard · shortest-paths-and-spanning-trees + heaps-and-priority-queues + matrix-and-grids

_Covers: swim-in-rising-water, path-with-minimum-effort, path-with-maximum-minimum-value_

**Scenario.** A field guide maps a marsh as a grid of how deep each cell floods (in cm). A hiker in waders can cross cells up to a depth `d` and moves up, down, left or right. To get from the top-left to the bottom-right she'll buy the shallowest waders that work. What depth must they be rated for?

**Task.** Write `lowestWaders(grid)`: return the smallest `d` such that there's a path from `(0, 0)` to `(n−1, n−1)` through cells all with value ≤ `d`.

**Learn.** Dijkstra's idea works for any path cost that never decreases as the path grows — here 'the deepest cell so far' (a bottleneck / minimax path) instead of a sum.

**Used.** Route planning by worst segment (flood depth, road grade, link bandwidth), minimum-effort hiking routes, and network paths limited by their weakest link.

**Foundations.** Because max(cost, next) ≥ cost, the first time a cell is popped its bottleneck value is optimal — the same exchange argument as Dijkstra's. Equivalently, it's the minimax path in a minimum spanning tree.

Walk: Every depth, a search each (O(n⁴)) → Search on the answer + a search each (O(n² log n)) → Shallowest-next growth, max instead of sum (O(n² log n)) · 5 tests

## 146. A cache that keeps the favourites — hard · designing-data-structures + arrays-and-hashing + linked-lists-and-fast-slow-pointers

_Covers: lfu-cache, lru-cache, all-oone-data-structure_

**Scenario.** A map app caches map tiles on the phone. When the cache is full, it evicts the tile used the fewest times — the city centre stays, the field you once scrolled past goes. Between tiles used equally often, the one used least recently goes first. Both reading a tile and storing one count as a use, and both must be instant.

**Task.** Build `UsageCache(capacity)`: `get(key)` returns the value or `−1`; `put(key, value)` stores it. When a put of a new key finds the cache full, first evict the key with the fewest uses, breaking ties by least recent use. Both calls in O(1).

**Learn.** Two levels of grouping — by frequency, then by recency within it — plus 'the smallest frequency in use' make LFU's eviction O(1).

**Used.** CDN and tile caches, database buffer pools (LFU / LRU-K), and recommendation 'popular recently' lists.

**Foundations.** The smallest count only changes when its group empties after a use (it rises by one) or a new key arrives (it becomes 1), so it is maintained in O(1) without a search.

Walk: Scan for the least used (O(n) per eviction) → Groups by count, recency inside, the smallest count remembered (O(1)) · 4 tests

## 147. The smallest team for the job — hard · bit-manipulation + dynamic-programming

_Covers: smallest-sufficient-team, shortest-path-visiting-all-nodes, partition-to-k-equal-sum-subsets_

**Scenario.** A consultancy staffs a project that needs a list of skills. Each available consultant has some of them. Staffing costs per head, so the partner wants the smallest team whose skills together cover every required skill. There are at most 16 required skills and up to 60 consultants.

**Task.** Write `smallestTeam(needed, people)`: `needed` lists required skills; `people[i]` lists consultant `i`'s skills. Return the size of the smallest team covering every needed skill (one always exists).

**Learn.** When one dimension is small (≤ 20), encode subsets of it as bitmasks and run dynamic programming over all 2^k masks — 'bitmask DP'.

**Used.** Team and crew staffing, set-cover style feature selection, and the travelling-salesman DP over visited sets.

**Foundations.** Set cover is NP-hard in general, but its cost here is exponential only in the number of skills k, not people: there are 2^k states and each transition is an OR.

Walk: Every team (O(2^people)) → Fewest people per covered-skills mask (O(2^skills · people)) · 5 tests
