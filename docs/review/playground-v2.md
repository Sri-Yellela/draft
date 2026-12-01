# Playground review — problems v2 (scenario format)

> The first items in the owner's 12-01 format. Every expected answer comes from a slow written oracle; every JS and Python solution passes every test (`node scripts/playground/checkProblems.mjs`). Approved by the agent after the checks (owner 12-01: "let the agent approve batches itself too") — un-approve in content/playground/approvals.json.

## 57. The worst delay in every stretch — hard · queues-and-ring-buffers + sliding-window

_Covers: sliding-window-maximum, max-value-of-equation, shortest-subarray-with-sum-at-least-k_

**Scenario.** A rail operator logs how many minutes late each train leaves, one number a minute, all day. The control room's wall shows, for every stretch of `k` minutes in a row, the worst delay in that stretch — and it has to keep up with a log of a million minutes without falling behind. Looking at every stretch from scratch is k checks a minute. The board can't afford that.

**Task.** Write `worstInEachStretch(delays, k)`: for every run of `k` consecutive entries in `delays`, the largest value in it, in order. There are `delays.length − k + 1` stretches.

**Learn.** A queue that throws away what can never matter again — a 'monotonic' queue — turns a repeated question about a moving window into one pass.

**Used.** Live dashboards (the worst latency in the last 5 minutes), trading (the highest price in a rolling window), sensor alarms on a moving average.

**Foundations.** Amortised cost: one minute may pop many, but across the whole log each minute is pushed once and popped at most once, so the total is 2n operations.

Walk: Every stretch from scratch (O(n·k)) → A sorted window (O(n log k)) → A falling queue of candidates (O(n)) · 7 tests

## 58. The warehouse robot's shortest trip — medium · graphs-bfs-and-dfs + matrix-and-grids

_Covers: shortest-path-in-binary-matrix, rotting-oranges, 01-matrix, walls-and-gates, nearest-exit-from-entrance-in-maze_

**Scenario.** A picking robot starts at the top-left corner of a warehouse floor and has to reach the packing desk at the bottom-right. The floor is a grid: `.` is open floor, `#` is a shelf. The robot moves one square up, down, left or right per step. The warehouse wants the fewest steps — and to know when the desk can't be reached at all, because someone parked a shelf in the way.

**Task.** Write `fewestSteps(floor)`: `floor` is a list of equal-length strings. Return the fewest steps from the top-left square to the bottom-right square, or −1 if there's no way through (or either corner is a shelf). Standing on the desk already (a 1×1 floor) is 0 steps.

**Learn.** Breadth-first search: on a map where every step costs the same, exploring in rings gives shortest paths for free.

**Used.** Robot and game pathfinding on tiles, 'how many hops' in a network, the spread of an outage through neighbouring racks.

**Foundations.** A grid is a graph — each open square a node, each legal move an edge. BFS visits nodes in order of distance, so each node's first visit is its shortest distance; every node and edge is touched once.

Walk: Every route (exponential) → Rings outward with a queue (O(rows·cols)) · 7 tests

## 59. Dry land after the flood — medium · graphs-bfs-and-dfs + matrix-and-grids

_Covers: number-of-islands, max-area-of-island, flood-fill, number-of-closed-islands, count-sub-islands, surrounded-regions_

**Scenario.** After a river floods, a drone photographs the valley as a grid: `1` where the ground stayed dry, `0` where it's under water. Rescue teams are sent one per separate patch of dry ground — two dry squares belong to the same patch if you can walk between them through dry squares, moving up, down, left or right. How many teams?

**Task.** Write `dryPatches(map)`: `map` is a list of equal-length strings of `0` and `1`. Return how many separate patches of `1`s there are (sides touching, not corners).

**Learn.** Counting connected components: start a search from every unvisited node; each start is one component.

**Used.** Image segmentation (blobs in a scan), clustering servers that can reach each other, finding regions on a map or a spreadsheet.

**Foundations.** Reachability is an equivalence relation (reflexive, symmetric, transitive), so it splits the dry squares into disjoint classes; one search per class finds them all in linear time.

Walk: Count then merge by hand (messy) → Count, then flood the patch (O(rows·cols)) · 6 tests

## 60. The order to deploy the services — medium · topological-sort

_Covers: course-schedule-ii, course-schedule, parallel-courses, alien-dictionary, find-all-possible-recipes-from-given-supplies_

**Scenario.** A release has `n` services, numbered 0 to n − 1. Some must be live before others start: `[a, b]` means *b needs a running first*. The release tool deploys one service at a time, and when several are ready it always picks the lowest number, so two runs of the release produce the same order. If the needs go round in a circle, nothing in the circle can ever start — the tool must say so instead of hanging.

**Task.** Write `deployOrder(n, needs)`: return the order the tool deploys every service, or `[]` if some services can never start.

**Learn.** Topological ordering (Kahn's way): repeatedly take something with nothing left to wait on. A heap makes the choice deterministic.

**Used.** Build systems and package managers (what compiles first), database migrations, spreadsheet recalculation, task schedulers like Airflow.

**Foundations.** A dependency graph has an order exactly when it has no directed cycle (it's a DAG); every DAG has at least one node with no incoming edge, which is why the 'ready' pile is never empty until the end — unless there's a cycle.

Walk: Re-scan for ready ones (O(n·(n + e))) → Wait counts + a lowest-first pile (O((n + e) log n)) · 6 tests

## 61. The cheapest delivery across town — medium · shortest-paths-and-spanning-trees + heaps-and-priority-queues

_Covers: network-delay-time, path-with-maximum-probability, path-with-minimum-effort, cheapest-flights-within-k-stops, number-of-ways-to-arrive-at-destination_

**Scenario.** A courier company has `n` depots, 0 to n − 1, and roads between some of them, each with a toll. Roads go both ways and cost the same each way. A parcel starts at depot 0 and has to reach depot n − 1. Fewer roads isn't always cheaper: three cheap roads can beat one expensive one.

**Task.** Write `cheapestDelivery(n, roads)`: `roads` holds `[a, b, toll]`. Return the smallest total toll from depot 0 to depot n − 1, or −1 if it can't get there.

**Learn.** Dijkstra's algorithm: with no negative costs, settling the cheapest frontier node first gives exact shortest paths.

**Used.** Map routing, network packet routing (OSPF), the cheapest currency-conversion or shipping chain, game AI.

**Foundations.** The greedy choice is safe because tolls are positive: any other route to the settled depot passes through a frontier depot that already costs at least as much. With negative tolls it breaks — then Bellman–Ford (the middle stop) is the tool.

Walk: Every route (exponential) → Relax every road n times (O(n·roads)) → Cheapest-first with a heap (O(roads · log n)) · 6 tests

## 62. Fewest coins for the change — medium · dynamic-programming

_Covers: coin-change, coin-change-ii, perfect-squares, minimum-cost-for-tickets, combination-sum-iv_

**Scenario.** A ticket machine in another country has coins of odd sizes — say 1, 7 and 10. A customer is owed 14. Handing out the biggest coin first gives 10 + 1 + 1 + 1 + 1: five coins. Two 7s would have done it with two. The machine wants the fewest coins every time, and to refuse an amount it can't make at all.

**Task.** Write `fewestCoins(coins, amount)`: the fewest coins (any number of each kind) that add up to exactly `amount`, or −1 if no mix does. `amount = 0` needs 0 coins.

**Learn.** Dynamic programming: when a problem's answer is built from the answers to smaller copies of itself, and those copies repeat, compute each once in an order where its parts are ready.

**Used.** Making change, cutting stock with the least waste, the cheapest mix of cloud instance sizes, budget allocation.

**Foundations.** Optimal substructure: the last coin of a best answer leaves a best answer for the rest. Greedy works only for 'canonical' coin systems (like 1, 5, 10, 25); DP works for all.

Walk: Biggest coin first (fast but wrong) → Every mix (exponential) → Every amount once, from 0 up (O(amount · coins)) · 7 tests

## 63. How far is the typo from the word — hard · dynamic-programming + string-matching-and-rolling-hashes

_Covers: edit-distance, delete-operation-for-two-strings, longest-common-subsequence, one-edit-distance, minimum-ascii-delete-sum-for-two-strings_

**Scenario.** A shop's search box gets `heloh` and wants to suggest `hello`. It ranks suggestions by how many single-letter fixes turn what was typed into the product name — a fix is adding one letter, removing one, or swapping one letter for another. It runs this against thousands of names for every keystroke, so the count must be exact and quick.

**Task.** Write `fixesBetween(typed, word)`: the fewest single-letter insertions, deletions or substitutions that turn `typed` into `word`.

**Learn.** Two-sequence dynamic programming: the answer for two strings is built from the answers for their prefixes.

**Used.** Spell-check and 'did you mean', diff tools, DNA sequence alignment, fuzzy matching of names and addresses.

**Foundations.** Levenshtein distance is a true metric (zero only for equal strings, symmetric, triangle inequality), which is why it can rank suggestions and prune a search tree (BK-trees).

Walk: Try every sequence of fixes (exponential) → A full table of prefixes (O(m·n) space) → Two rows of the table (O(n) space) · 7 tests

## 64. How much rain stays on the roofs — hard · two-pointers + stacks-and-monotonic-stacks + prefix-sums

_Covers: trapping-rain-water, container-with-most-water, largest-rectangle-in-histogram_

**Scenario.** A street of terraced houses has flat roofs of different heights, each one unit wide, side by side. After a storm, water pools on a roof wherever there's a taller roof somewhere to its left *and* somewhere to its right to hold it in. It spills off both ends of the street. The city wants the total water sitting on the roofs, to size the drains.

**Task.** Write `pooledWater(heights)`: the total units of water held, where the water above roof `i` reaches the lower of the tallest roof on its left and the tallest on its right.

**Learn.** Two pointers moving toward each other, each move justified by what the other side guarantees.

**Used.** Terrain and flood modelling, histogram analysis, capacity planning where the 'walls' are peaks of load.

**Foundations.** Water at i = min(maxLeft(i), maxRight(i)) − h(i). Whichever running maximum is smaller is the binding one, so that side's answer is final without knowing the rest — an invariant argument.

Walk: Scan both ways per roof (O(n²)) → Tallest-so-far lists (O(n) space) → Two ends closing in (O(1) space) · 7 tests

## 65. How many rooms the day needs — medium · intervals + heaps-and-priority-queues + sorting

_Covers: meeting-rooms-ii, car-pooling, my-calendar-ii, minimum-number-of-arrows-to-burst-balloons, divide-intervals-into-minimum-number-of-groups_

**Scenario.** A coworking space takes bookings as `[start, end)` in minutes. A room is free again exactly at a meeting's end, so a meeting ending at 10 and one starting at 10 can share it. Before the day starts, the manager wants to know how many rooms to unlock — the least that fits every booking.

**Task.** Write `roomsNeeded(bookings)`: the fewest rooms so that no two overlapping bookings share one.

**Learn.** The sweep line: replace intervals with start and end events, sort them, and walk time forward keeping a count.

**Used.** Room and resource booking, peak concurrent users, how many servers a batch of jobs needs, car-pool capacity.

**Foundations.** For intervals on a line, the fewest groups with no overlap inside a group equals the largest number overlapping at one point (interval graphs are 'perfect') — so the peak isn't just a lower bound, it's achievable.

Walk: Check every pair (O(n²)) → Sort, then a heap of end times (O(n log n)) → A sweep over start / end events (O(n log n)) · 6 tests

## 66. Today's top searches — medium · heaps-and-priority-queues + arrays-and-hashing + sorting

_Covers: top-k-frequent-words, top-k-frequent-elements, sort-characters-by-frequency, k-closest-points-to-origin_

**Scenario.** A news site shows the day's `k` most searched words. Two words searched equally often are shown in alphabetical order, so the list never flickers between refreshes. The log has millions of searches but only a few thousand different words.

**Task.** Write `topSearches(words, k)`: the `k` most frequent words, most frequent first; ties alphabetical.

**Learn.** Count with a hash table, then select the top k with a bounded heap — a pairing that answers most 'top N' questions.

**Used.** Trending topics, the most frequent errors in a log, heavy hitters in network traffic, leaderboard snapshots.

**Foundations.** A heap keeps its smallest element on top in O(log k) per change; capping it at k means it never holds more than k. For streams too big to count exactly, sketches (Count-Min) approximate the same answer.

Walk: Count by re-scanning (O(n·d)) → Count, then sort all (O(n + d log d)) → Count, then a heap of k (O(n + d log k)) · 6 tests

## 67. How many names start like this — medium · tries

_Covers: implement-trie-prefix-tree, count-prefixes-of-a-given-string, sum-of-prefix-scores-of-strings, search-suggestions-system, design-add-and-search-words-data-structure_

**Scenario.** A contacts app shows, as you type, how many saved names begin with what you've typed so far. The phone has tens of thousands of contacts and people type fast, so it can't read every name on every keystroke. Given the saved names and a list of typed beginnings, it wants the count for each.

**Task.** Write `countStarting(names, typed)`: for each string in `typed`, how many entries in `names` start with it (a name saved twice counts twice).

**Learn.** A trie (prefix tree): shared beginnings stored once, with per-node counts answering prefix questions in time proportional to the prefix.

**Used.** Autocomplete, IP routing tables (longest-prefix match), spell-check dictionaries, T9 and search suggestions.

**Foundations.** Each node is a prefix; the count at a node is the number of strings in its subtree. Sorting + binary search gives the same counts in O(log n) — the trie trades memory for independence from n.

Walk: Check every name (O(names · length) per query) → Sort, then binary search the range (O(log names) per query) → A prefix tree with counts (O(typed length) per query) · 4 tests

## 68. The biggest square tiles — easy · number-theory

_Covers: find-greatest-common-divisor-of-array, greatest-common-divisor-of-strings, water-and-jug-problem, x-of-a-kind-in-a-deck-of-cards, fraction-addition-and-subtraction_

**Scenario.** A tiler has a rectangular floor of `w` × `h` centimetres and wants to cover it with identical square tiles, no cutting, the biggest squares that work — fewer tiles, fewer joints. A 12 × 18 floor takes 6 cm tiles: 2 rows of 3. A 7 × 5 floor only works with 1 cm tiles.

**Task.** Write `squareTiles(w, h)`: return `[side, count]` — the largest whole-centimetre side that divides both `w` and `h`, and how many such tiles cover the floor.

**Learn.** The greatest common divisor and Euclid's algorithm — the oldest algorithm still in daily use.

**Used.** Reducing fractions, aspect ratios (1920 × 1080 → 16:9), gear and schedule alignment (with its partner, the least common multiple), RSA key maths.

**Foundations.** gcd(a, b) = gcd(b, a mod b), because the common divisors of (a, b) and (b, a mod b) are the same set. Lamé's theorem bounds the steps by about 5 × the number of digits.

Walk: Try every side (O(min(w, h))) → Euclid's remainders (O(log min(w, h))) · 7 tests

## 69. Routes around the roadworks — medium · dynamic-programming + combinatorics-and-probability + matrix-and-grids

_Covers: unique-paths-ii, unique-paths, minimum-path-sum, dungeon-game, number-of-paths-with-max-score_

**Scenario.** A courier in a grid city only ever rides east or south (the one-way system), from the north-west corner to the south-east one. Some blocks are closed for roadworks (`#`). Every different route is a different chance to dodge traffic, so dispatch wants to know how many there are. With no roadworks a 3 × 3 city has 6 routes — you choose which 2 of the 4 moves go east.

**Task.** Write `routesAround(city)`: `city` is a list of equal-length strings, `.` open, `#` closed. Return the number of east/south routes from the top-left to the bottom-right square (0 if either is closed).

**Learn.** Counting with dynamic programming: when every path into a cell comes through a few neighbours, the counts add.

**Used.** Counting network paths for redundancy, probability of reaching a state in a board game, lattice models in finance (binomial option pricing).

**Foundations.** With no closed blocks the answer is the binomial coefficient C(rows + cols − 2, rows − 1) — choosing which moves go south. Pascal's rule C(n, k) = C(n−1, k−1) + C(n−1, k) is exactly the 'above plus left' step.

Walk: Walk every route (exponential) → Counts per square, row by row (O(rows·cols)) · 6 tests

## 70. Who takes the last token — medium · game-theory + dynamic-programming

_Covers: nim-game, stone-game-iv, divisor-game, can-i-win, predict-the-winner_

**Scenario.** Two people share a pile of `n` tokens. They take turns; on a turn you must take one of the allowed amounts in `moves` (say 1, 3 or 4) — never more than is left. Whoever takes the last token wins; whoever can't move loses. You move first. Both of you play perfectly. Should you take the bet?

**Task.** Write `firstPlayerWins(n, moves)`: `true` if the player to move first can force a win from a pile of `n`, else `false`.

**Learn.** Winning and losing positions: in a two-player game of perfect information with no draws, every position is one or the other, decided by its successors.

**Used.** Game AI and puzzle solvers, adversarial planning (minimax), negotiation and auction strategy, the theory behind combinatorial games.

**Foundations.** Zermelo's theorem: finite perfect-information games have a determined outcome. The Sprague–Grundy theorem extends this to sums of games — every position gets a number (its 'nimber'), and positions combine by XOR.

Walk: Play out every game (exponential) → Win / lose for every pile, bottom up (O(n · moves)) · 8 tests

## 71. Replay the bank's ledger — medium · simulation + state-machines-and-parsing

_Covers: simple-bank-system, design-an-atm-machine, design-parking-system, baseball-game, crawler-log-folder_

**Scenario.** A small bank's overnight job replays the day's commands against the opening balances. Accounts are numbered 1 to n. Each command is one of `deposit a x`, `withdraw a x` or `transfer a b x`. A command that names an account that doesn't exist, or would take an account below zero, is refused and changes nothing — the job keeps going and reports which commands it refused.

**Task.** Write `replayLedger(balances, commands)`: `balances[i]` is account i + 1's opening balance; each command is a string. Return `[finalBalances, refused]` where `refused` lists the positions (from 0) of the refused commands.

**Learn.** Simulation: model the system's state and apply each event by its rules — the skill is a clear order of checks and no partial updates.

**Used.** Payment ledgers, inventory and order systems, replaying an event log to rebuild state (event sourcing), interpreters.

**Foundations.** Atomicity: an operation either happens completely or not at all — the 'A' in a database's ACID. Validating before mutating is the in-memory version of a transaction.

Walk: Change as you go (half-done transfers) → Validate, then apply (O(commands)) · 5 tests

## 72. The label printer's spiral — medium · matrix-and-grids

_Covers: spiral-matrix, spiral-matrix-ii, rotate-image, set-matrix-zeroes, diagonal-traverse_

**Scenario.** A label printer's head starts at the top-left of a sheet of cells and prints along the top edge, then down the right edge, back along the bottom, up the left — and keeps winding inward until every cell is printed once. Given the sheet's contents, what order does it print them in?

**Task.** Write `printOrder(sheet)`: `sheet` is a list of equal-length rows. Return every value in clockwise spiral order from the top-left.

**Learn.** Walking a matrix by boundaries: keep the invariant 'the unprinted part is the rectangle inside these four edges'.

**Used.** Image processing (rotations, borders), printing and plotting heads, rendering tiles in order, memory layouts for matrices.

**Foundations.** A loop invariant — a statement true before and after each pass — is how you prove such a walk visits every cell once: each pass removes one ring and the invariant still describes what's left.

Walk: Walk and turn at visited cells (O(rows·cols) extra) → Four shrinking edges (O(1) extra) · 6 tests

## 73. The cables you can't afford to lose — hard · graph-structure + graphs-bfs-and-dfs

_Covers: critical-connections-in-a-network, find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree, minimum-number-of-days-to-disconnect-island_

**Scenario.** A campus network links `n` buildings (0 to n − 1) with cables, each joining two buildings. Today every building can reach every other, possibly through others. The facilities team wants the list of cables where a single cut — a digger, a rat — would leave some buildings unable to reach the rest. Those cables get a second, redundant run. Every other cable already has a way around it.

**Task.** Write `cablesYouCantLose(n, cables)`: return every cable `[a, b]` whose removal disconnects the network, each written smaller building first, the list sorted.

**Learn.** Bridges (and their cousins, articulation points) found in one depth-first walk — Tarjan's low-link idea.

**Used.** Network and power-grid resilience, finding single points of failure in a service mesh, road networks before closures.

**Foundations.** In a depth-first walk every non-tree edge joins a node to one of its ancestors, so 'the lowest stamp reachable from this subtree' tells you exactly whether the subtree has a way around its tree edge.

Walk: Cut each cable, re-check (O(e · (n + e))) → One depth-first walk with 'earliest reachable' stamps (O(n + e)) · 6 tests

## 74. Placing the interns — hard · network-flow-and-matching + graphs-bfs-and-dfs

_Covers: maximum-number-of-accepted-invitations, maximum-students-taking-exam, campus-bikes-ii, minimum-xor-sum-of-two-arrays_

**Scenario.** A company has `m` interns and `t` teams, each team taking at most one intern this term. Each intern listed the teams they'd be happy on. HR wants as many interns placed as possible — on a team they listed. Placing greedily fails: give the first intern their first choice, and you may have taken the only team the next intern would accept. Sometimes the fix is to move someone already placed.

**Task.** Write `mostPlaced(t, wants)`: `wants[i]` lists the teams (0 to t − 1) intern `i` accepts. Return the largest number of interns that can be placed, one per team.

**Learn.** Bipartite matching by augmenting paths (Kuhn's algorithm) — the gateway to network flow.

**Used.** Assigning interns, shifts, reviewers to papers, ride requests to drivers, jobs to machines; residency matching variants.

**Foundations.** Berge's lemma: a matching is maximum exactly when no augmenting path exists. König's theorem ties it to covers; max-flow / min-cut generalises it (each intern a unit of flow from a source, each team a unit to a sink).

Walk: Greedy first choice (fast, sometimes wrong) → Every assignment (exponential) → Augmenting chains of moves (O(V · E)) · 6 tests
