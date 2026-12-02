# Playground review — problems v10 (scenario format)

> depth — the thin concepts' missing rungs and combinations that take the covered concepts to deep. Every JS and Python solution passes every test (`node scripts/playground/checkProblems.mjs`); approved by the agent after the checks — un-approve in content/playground/approvals.json.

## 219. The busiest visitors each hour — hard · shell-scripting + sorting + arrays-and-hashing

_Covers: word-frequency, top-k-frequent-elements_

**Scenario.** An on-call engineer would pipe a web server's access log through awk, sort, uniq and head to see who hammered the site each hour. Each line looks like `2026-01-01T10:15:02 1.2.3.4 GET /path`. Here there's no shell: produce the same report in code.

**Task.** Write `topPerHour(lines, k)`: the hour is a line's first 13 characters (`2026-01-01T10`), the visitor its second field. For each hour (in order), return its `k` most frequent visitors as `[hour, visitor, count]` — by count, then by visitor.

**Learn.** Shell report one-liners are group-by-and-rank queries: extract the key fields, count per group, sort within each group, cut to the top k.

**Used.** Incident response on access logs, abuse and bot detection, and quick per-period leaderboards from raw text.

**Foundations.** Sorting each group separately costs Σ vᵢ log vᵢ ≤ V log V; a size-k heap per group would make it Σ vᵢ log k.

Walk: Group by hour, count, sort, take k (O(n + Σ v log v)) · 4 tests

## 220. Revenue with running totals and ranks — hard · data-wrangling + prefix-sums + sorting

_Covers: reshape-data-pivot, method-chaining, modify-columns_

**Scenario.** A subscription business has order rows `{ customer, month, amount }` (months like "2026-03"). The board pack wants, for every customer and month they bought in: that month's total, their running total up to that month, and their rank that month among all customers (by the month's total, highest first; equal totals share a rank).

**Task.** Write `revenueReport(orders)`: return `[customer, month, monthTotal, runningTotal, rankInMonth]` for every (customer, month) with orders, sorted by customer then month. Ranks are dense (1, 2, 2, 3).

**Learn.** Window operations — a cumulative sum partitioned by customer, a rank partitioned by month — add per-row context without collapsing the rows, unlike a plain group-by.

**Used.** Board packs and finance reporting, cohort and retention analysis, and leaderboards over time.

**Foundations.** groupby + cumsum is a prefix sum within each partition; a dense rank counts the distinct values above you plus one. Both are O(n log n) with the sorts they need.

Walk: Group, cumulative per customer, dense rank per month (O(n log n)) · 4 tests

## 221. The raffle ticket tally — easy · functions-and-closures + designing-data-structures

_Covers: counter-ii, counter, create-hello-world-function_

**Scenario.** A raffle stall's tally hands out ticket numbers starting from `start`. 'Next' gives the current number and moves on; a mistake can be undone one step with 'down'; 'reset' goes back to the starting number. Each stall has its own tally — they mustn't share a count.

**Task.** Build `Tally(start)`: `next()` returns the current number, then adds one; `down()` subtracts one and returns the new number; `reset()` sets it back to `start` and returns it.

**Learn.** A closure (or an object) bundles state with the functions that change it, so every tally has its own private count.

**Used.** Counters and ID generators, rate-limit buckets per user, and React's useState (state captured per component).

**Foundations.** Each Tally keeps (start, value); next is post-increment, down pre-decrement. Independence comes from each instance (or closure) holding its own variables.

Walk: Private state per tally (O(1)) · 4 tests

## 222. Wait for the pause — hard · functions-and-closures + simulation

_Covers: debounce, throttle, timeout-cancellation, promise-time-limit, design-cancellable-function_

**Scenario.** A search box should only query the server once the user pauses typing for `wait` ms — but a user who never pauses must still get results at least every `maxWait` ms after their first unanswered keystroke. When it fires, it sends the most recent text. The keystrokes and their times are given; there are no real timers.

**Task.** Write `fires(calls, wait, maxWait)`: `calls` are `[time, text]` in time order. A pending send fires at `min(lastCall + wait, firstPendingCall + maxWait)`, sending the latest text, and the next call after it starts a new pending send. A send due at the same moment as a call fires before that call. Return the sends as `[time, text]`.

**Learn.** Debouncing collapses a burst of events into one, trailing call; a maximum wait bounds how long a never-ending burst can starve it. With time as an input, the timer logic is a pure function you can test.

**Used.** Search-as-you-type, autosave, window-resize handlers, and coalescing noisy sensor or webhook events.

**Foundations.** The pending send's due time is min(last + wait, first + maxWait); each call moves 'last' later but never 'first', so a send is guaranteed within maxWait of the first pending call.

Walk: One pass with the pending send's due time (O(n)) · 6 tests

## 223. How many separate networks — medium · union-find + graph-structure

_Covers: number-of-connected-components-in-an-undirected-graph, number-of-provinces, count-the-number-of-complete-components_

**Scenario.** After a storm, a regional grid's switching stations are linked only by the lines that survived. Engineers need to know how many separate islands of the grid exist now — each needs its own restart.

**Task.** Write `separateNetworks(n, lines)`: stations are `0 … n−1`, `lines[i] = [a, b]` joins two. Return how many separate groups there are.

**Learn.** Counting components is 'start with n, subtract one per successful union' — the same structure question as connectivity, answered incrementally.

**Used.** Power-grid and network partition analysis, clustering, and counting islands of related records.

**Foundations.** Components = n − (number of unions that joined two different sets); each find is O(α(n)) with path shortening.

Walk: Explore from each unvisited station (O(n + lines)) → n groups, −1 per merging line (≈ O(n + lines)) · 5 tests

## 224. Is it one clean tree? — medium · graph-structure + union-find

_Covers: graph-valid-tree, redundant-connection_

**Scenario.** A family-history site imports a list of parent–child links between people. Before drawing it as one family tree it must check: are all the people connected, with no loop anywhere (nobody their own ancestor through a cycle)?

**Task.** Write `isOneTree(n, links)`: people `0 … n−1`, `links[i] = [a, b]` (undirected). Return whether the links form a single tree: connected, with no cycle.

**Learn.** Trees are pinned down by counting: with n nodes, any two of 'connected', 'acyclic' and 'n − 1 edges' imply the third.

**Used.** Validating imported hierarchies (family trees, org charts, category trees), and checking spanning trees in network design.

**Foundations.** A connected graph with n − 1 edges is acyclic; an acyclic graph with n − 1 edges is connected. Union-find detects the first edge inside one component — a cycle.

Walk: Count links, then check connectivity (O(n + links)) → Union-find, fail on the first cycle (≈ O(links)) · 6 tests

## 225. The cheapest trip with few changes — medium · shortest-paths-and-spanning-trees + dynamic-programming

_Covers: cheapest-flights-within-k-stops, network-delay-time_

**Scenario.** A travel site sells one-way flights between cities, each with a price. A traveller wants the cheapest way from `start` to `goal`, but will only change planes at most `k` times.

**Task.** Write `cheapestTrip(n, flights, start, goal, k)`: cities `0 … n−1`, `flights[i] = [from, to, price]`. Return the cheapest total price using at most `k + 1` flights, or `−1`.

**Learn.** Bellman–Ford's rounds have a meaning — after r rounds you know the best paths with ≤ r edges — so limiting the rounds limits the hops. Relaxing from a copy keeps a round from chaining several edges.

**Used.** Fare search with a maximum number of connections, routing with hop limits (BGP, TTL), and multi-stage planning.

**Foundations.** best_r(v) = min(best_{r−1}(v), min over (u, v) of best_{r−1}(u) + w); r = k + 1 rounds give the answer. Dijkstra on (city, stops) states also works.

Walk: Every route (exponential) → k + 1 rounds of relaxation from a copy (O(k · flights)) · 5 tests

## 226. The most applicants placed — medium · network-flow-and-matching + graphs-bfs-and-dfs

_Covers: maximum-number-of-accepted-invitations, maximum-students-taking-exam_

**Scenario.** A placement scheme has applicants and host companies; each applicant lists the hosts they'd accept, and each host takes one applicant. Not everyone can be placed — what's the most that can?

**Task.** Write `mostPlaced(likes, hosts)`: `likes[i]` lists the hosts (0 … hosts−1) applicant `i` accepts. Return the largest number of applicants who can each get a different host from their list.

**Learn.** Maximum matching grows one augmenting path at a time — the matching special case of max flow with unit capacities.

**Used.** Job and school placement, reviewer assignment, ad allocation, and ride matching.

**Foundations.** Berge: a matching is maximum iff it has no augmenting path. König: in a bipartite graph the maximum matching equals the minimum vertex cover.

Walk: Every placement (exponential) → Augmenting chains, one per applicant (O(V · E)) · 6 tests

## 227. The fewest cables to cut — hard · network-flow-and-matching + graph-structure

_Covers: critical-connections-in-a-network, minimum-number-of-days-to-disconnect-island_

**Scenario.** A security review asks how robust the link between two data centres `a` and `b` is: what's the fewest network cables an attacker would have to cut to separate them completely? Cables run both ways.

**Task.** Write `fewestCuts(n, cables, a, b)`: sites `0 … n−1`, `cables[i] = [u, v]` (undirected, parallel cables allowed). Return the fewest cables whose removal leaves no path from `a` to `b`.

**Learn.** Robustness questions become flow questions: the minimum number of edges separating two nodes equals the maximum number of edge-disjoint paths between them.

**Used.** Network resilience and redundancy audits, supply-chain risk, and finding bottlenecks in communication networks.

**Foundations.** Menger's theorem (the unit-capacity case of max-flow min-cut). An undirected cable is two opposite arcs of capacity 1.

Walk: Every cut set (exponential) → Unit-capacity max flow (O(V · E²)) · 5 tests

## 228. Split into catalogue words — medium · tries + dynamic-programming

_Covers: word-break, word-break-ii, concatenated-words_

**Scenario.** A marketplace's search box receives queries with no spaces — 'redwoodtable' — and wants to know whether the query can be split entirely into words from the product catalogue, so it can search them separately.

**Task.** Write `canSplit(text, words)`: return whether `text` can be cut into a sequence of one or more words from `words` (each word may be used any number of times).

**Learn.** Combining a tree of letters (which words start here?) with dynamic programming over positions (can the prefix be split?) turns a branching search into one pass.

**Used.** Tokenising text without spaces (hashtags, URLs, Chinese / Thai segmentation), query understanding, and compound-word splitting.

**Foundations.** ok[0] = true; ok[j] = true if some ok[i] and text[i … j) is a word. Each position extends along at most L tree edges.

Walk: Every split (exponential) → ok[] positions, walking a letter tree from each (O(n · max word length)) · 6 tests

## 229. The longest repeated passage — hard · string-matching-and-rolling-hashes + binary-search

_Covers: longest-duplicate-substring, longest-repeating-substring_

**Scenario.** A plagiarism checker looks inside a single long essay for the longest passage that appears at least twice (the two copies may overlap). Comparing every pair of passages is hopeless for book-length texts.

**Task.** Write `longestRepeat(text)`: return the length of the longest substring that occurs at least twice in `text` (overlaps allowed), or 0.

**Learn.** Two ideas combine: a monotone yes / no over lengths (search on the answer) and a rolling hash that tests one length in linear time.

**Used.** Plagiarism and duplicate-content detection, compression (finding long repeats), and genome repeat analysis.

**Foundations.** A polynomial hash updates in O(1) per step: h' = (h − c·B^(L−1))·B + c'. Verifying matches makes the result exact; a suffix array gives O(n log n) deterministically.

Walk: Every length, every pair (O(n³)) → Halve the length, rolling hash per length (O(n log n)) · 7 tests

## 230. Either end of the row — medium · game-theory + dynamic-programming

_Covers: predict-the-winner, stone-game_

**Scenario.** Two players face a row of number cards. Taking turns, each takes the card from either end of the row and adds it to their score. Both play perfectly. A quiz app wants to know whether the first player can finish with at least as many points as the second.

**Task.** Write `firstCanWin(cards)`: return whether the first player's total can be ≥ the second's under perfect play.

**Learn.** In a two-player zero-sum game, 'my best lead from here' turns both players' choices into one recurrence over the positions left — here every contiguous sub-row.

**Used.** Game AI and puzzle solving, adversarial planning, and negotiation models with alternating offers.

**Foundations.** Negamax over intervals: lead(i, i) = card[i]; the first player can't lose iff lead(0, n − 1) ≥ 0. (With an even count the first player can always force a tie or better by a parity argument.)

Walk: Play out every game (O(2ⁿ)) → The forced lead for each sub-row (O(n²)) · 6 tests

## 231. Piles of matches — easy · game-theory + bit-manipulation

_Covers: nim-game, game-of-nim_

**Scenario.** A pub game: several piles of matches. On your turn take any number (at least one) from a single pile. Whoever takes the last match wins. Given the piles, does the player who moves first win with perfect play?

**Task.** Write `firstWinsPiles(piles)`: return whether the first player wins.

**Learn.** Nim is solved by bits: a position is losing exactly when the XOR of the pile sizes is zero — Sprague–Grundy theory extends this to many games.

**Used.** Combinatorial game design, puzzle AI, and impartial-game analysis.

**Foundations.** From XOR = 0 any move changes one pile and so makes XOR ≠ 0; from XOR = s ≠ 0, the pile with the top bit of s can be reduced to (pile XOR s) < pile, making XOR = 0.

Walk: Search the game tree (exponential) → XOR of the piles (O(n)) · 7 tests

## 232. The repeating decimal — medium · number-theory + math-and-geometry + arrays-and-hashing

_Covers: fraction-to-recurring-decimal, add-strings_

**Scenario.** A maths-homework app shows fractions as decimals, with the repeating part in brackets — 1/3 is 0.(3), 1/6 is 0.1(6). It must handle negatives and large numbers exactly, never rounding.

**Task.** Write `asDecimal(num, den)`: return `num / den` as a string; if the decimal repeats, put the repeating part in brackets.

**Learn.** A fraction's decimal repeats because there are only den possible remainders; detecting the first repeated remainder finds the cycle exactly.

**Used.** Exact arithmetic in calculators and spreadsheets, rational-number libraries, and teaching tools.

**Foundations.** By the pigeonhole principle a remainder repeats within den steps; the period length divides φ(den′), where den′ is den with its factors 2 and 5 removed.

Walk: Long division, remembering remainders (O(den)) · 8 tests

## 233. Routes through a grid city — easy · combinatorics-and-probability + dynamic-programming

_Covers: unique-paths, unique-paths-ii_

**Scenario.** A cycle courier in a grid-plan city only ever rides east or south (the one-way system). From the top-left corner of an `m × n` block plan to the bottom-right, how many different routes are there?

**Task.** Write `gridRoutes(m, n)`: return the number of paths from the top-left to the bottom-right cell of an `m × n` grid moving only right or down.

**Learn.** Counting lattice paths is choosing positions: a route is a sequence of moves, and the binomial coefficient counts the arrangements.

**Used.** Probability on grids and random walks, combinatorial counts in routing, and Pascal's-triangle style recurrences.

**Foundations.** C(a, b) = a! / (b!(a − b)!), computed as a running product res·(a − b + i)/i that stays an integer at every step.

Walk: Counts from the neighbours (O(m · n)) → A binomial coefficient (O(min(m, n))) · 6 tests

## 234. Ways to nest the brackets — medium · combinatorics-and-probability + dynamic-programming

_Covers: unique-binary-search-trees, generate-parentheses_

**Scenario.** A typesetting test generates every way to write `n` pairs of correctly nested brackets — '(())()', '()(())' … — and needs to know in advance how many there will be to size its buffers.

**Task.** Write `nestings(n)`: return how many strings of `n` opening and `n` closing brackets are correctly nested.

**Learn.** Many structures — nested brackets, binary trees, triangulations, monotone paths — are counted by the same Catalan numbers, via the same 'split at the first piece' recurrence.

**Used.** Counting parse trees and expression bracketings, enumerating tree shapes, and buffer sizing for generators.

**Foundations.** Cₙ = Σ_{k=0}^{n−1} C_k · C_{n−1−k}, C₀ = 1; in closed form Cₙ = C(2n, n) / (n + 1).

Walk: Generate and count (O(Catalan(n) · n)) → Split at the first bracket's match (O(n²)) · 6 tests

## 235. Philosophers and forks — medium · concurrency + designing-data-structures

_Covers: the-dining-philosophers_

**Scenario.** `n` philosophers sit at a round table with one fork between each pair. Philosopher `p` needs fork `p` and fork `(p + 1) mod n` to eat. A waiter grants both forks at once or makes them wait — never one fork alone, which is how deadlock happens. When someone finishes, the waiter seats waiting philosophers in the order they asked, if their forks are free.

**Task.** Build `Table(n)`: `request(p)` returns `true` if p starts eating now (both forks free), else `false` (p waits); `done(p)` releases p's forks and returns the waiting philosophers who start eating now, in the order they asked.

**Learn.** Deadlock needs hold-and-wait: granting both resources atomically (a waiter / monitor) removes it, and serving waiters in order limits starvation.

**Used.** Database lock managers, resource allocation in operating systems, and avoiding deadlock in microservices that lock several rows or files.

**Foundations.** Coffman's four conditions — mutual exclusion, hold and wait, no pre-emption, circular wait — are all needed for deadlock; atomic acquisition breaks hold-and-wait (ordering the forks would break circular wait).

Walk: Grant both forks atomically, FIFO wake-ups (O(waiting) per finish) · 4 tests

## 236. Wait until the whole team is here — medium · concurrency + queues-and-ring-buffers

_Covers: building-h2o, print-in-order_

**Scenario.** A parallel simulation runs each step on `k` worker threads, and no worker may start step t + 1 until all `k` have finished step t. Workers report in any order; the barrier holds them until the k-th arrives, releases all k together, and then resets for the next step.

**Task.** Build `Barrier(k)`: `arrive(id)` returns `[]` while fewer than `k` workers are waiting; the k-th arrival returns the ids of all k (in arrival order) and the barrier empties for the next round.

**Learn.** A barrier synchronises phases: nobody moves to the next step until everyone has finished this one; making it cyclic needs a fresh round (a generation) after each release.

**Used.** Parallel simulations and scientific computing (step-by-step physics), map-reduce stages, and multiplayer game ticks.

**Foundations.** With a generation counter, late wake-ups from round g can't be confused with round g + 1; each arrival is O(1), each release O(k).

Walk: A waiting list, released at k (O(1) amortised) · 4 tests
