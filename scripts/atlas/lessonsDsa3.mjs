// ⭐ 47s coverage run (12-02) · DSA course lessons, part 3 — Graphs, Sorting and searching. The D204 format
// (scripts/atlas/checkCourses.mjs): graph scenes are boxes on the 5 × 4 grid (col 0–4, row 0–3), edges between real boxes, lit
// boxes or "a>b" edges. Scenario first, one change per step, pseudocode lit per step. Draft's own words — no model (D190).
const S = (title, tag, say, scene, lines, lit) => ({ title, tag, say: [].concat(say), scene, code: { lines, lit } });
const arr = (items, lit = [], pointers = {}, kicker) => ({ primitive: "array", state: { items, lit, pointers, ...(kicker ? { kicker } : {}) } });
const que = (items, lit = [], kicker) => ({ primitive: "queue", state: { items, lit, ...(kicker ? { kicker } : {}) } });
const grid = (rows, lit = [], kicker) => ({ primitive: "grid", state: { rows, lit, ...(kicker ? { kicker } : {}) } });
const N = (id, label, col, row, kind) => ({ id, label, col, row, ...(kind ? { kind } : {}) });
const g = (nodes, edges, lit = [], kicker) => ({ primitive: "graph", state: { nodes, edges, lit, ...(kicker ? { kicker } : {}) } });

// one small network reused across the graph lessons
const CITY = [N("a", "A", 0, 1), N("b", "B", 1, 0), N("c", "C", 1, 2), N("d", "D", 3, 0), N("e", "E", 3, 2), N("f", "F", 4, 1)];
const ROADS = [["a", "b"], ["a", "c"], ["b", "d"], ["c", "e"], ["d", "f"], ["e", "f"], ["b", "c"]];
const COSTS = [["a", "b", "4"], ["a", "c", "1"], ["c", "b", "2"], ["b", "d", "5"], ["c", "e", "8"], ["d", "f", "3"], ["e", "f", "1"]];

export const LESSONS = {
  // ── Graphs ──
  "things-joined-by-edges": (() => { const c = ["graph = (nodes, edges)", "edge (u, v): u and v are joined", "neighbours(u): every v with an edge (u, v)"]; return [
    S("Anything joined to anything", "setup", ["Cities and roads, people and friendships, pages and links: whenever things connect to other things in no fixed shape, it's a graph."], g(CITY, ROADS, [], "Six cities, seven roads"), c, [1]),
    S("Nodes and edges", "idea", ["The things are nodes; the connections are edges. A's neighbours are the nodes it has an edge to: B and C."], g(CITY, ROADS, ["a", "b", "c", "a>b", "a>c"], "A's neighbours"), c, [2, 3]),
    S("Directed or not, weighted or not", "step", ["A friendship goes both ways; a follow or a one-way street has a direction. An edge can also carry a weight — a distance, a price, a time."], g(CITY, COSTS, ["a>c"], "Weights on the edges"), c, [2]),
    S("Where it's used", "recap", ["Maps and routing, social networks, dependency trees in builds, the web, and recommendation systems are all graphs — and trees are graphs with no cycles."], g(CITY, ROADS, ["a", "b", "c", "d", "e", "f"]), c, [1, 2, 3]),
  ]; })(),
  "storing-a-graph": (() => { const c = ["adjacency list: nbrs[u] = [v, …]", "adjacency matrix: m[u][v] = 1 if joined", "edge list: [(u, v), …]"]; return [
    S("How does a program hold a map?", "setup", ["To walk a graph you must ask 'who are u's neighbours?' quickly. How you store it decides how fast that is."], g(CITY, ROADS, [], "The same six cities"), c, [1]),
    S("A list of neighbours per node", "idea", ["The adjacency list keeps, for each node, the list of its neighbours: A → [B, C]. Memory O(V + E), and listing u's neighbours costs only their number."], arr(["A: B C", "B: A C D", "C: A B E", "D: B F", "E: C F", "F: D E"], [0], {}, "Adjacency lists"), c, [1]),
    S("A grid of yes / no", "step", ["The adjacency matrix answers 'are u and v joined?' in O(1), but costs V² memory — fine for small dense graphs, wasteful for big sparse ones."], grid(["011000", "101100", "110010", "010001", "001001", "000110"], [[0, 1], [0, 2]], "Row A: joined to B and C"), c, [2]),
    S("Where it's used", "recap", ["Adjacency lists for almost everything (maps, social graphs); matrices for dense problems and maths; edge lists for sorting edges (spanning trees) and storage."], g(CITY, ROADS, ["a>b", "a>c"]), c, [1, 2, 3]),
  ]; })(),
  "breadth-first": (() => { const c = ["bfs(start):", "  dist = {start: 0}; q = [start]", "  while q:", "    u = q.popFront()", "    for v in nbrs[u]:", "      if v not in dist: dist[v] = dist[u] + 1; q.push(v)"]; return [
    S("Fewest stops on the metro", "setup", ["From A, how many stops to every other station? Walk outwards in rings: first everything one stop away, then two."], g(CITY, ROADS, ["a"], "Ring 0: A"), c, [1, 2]),
    S("Ring 1", "idea", ["A's neighbours B and C are 1 stop away. They join the back of a queue."], g(CITY, ROADS, ["b", "c", "a>b", "a>c"], "Ring 1: B, C"), c, [3, 4, 5, 6]),
    S("Ring 2", "step", ["From B and C we reach D and E — 2 stops. F is 3. Because rings are explored in order, the first time we reach a station is by the fewest stops."], g(CITY, ROADS, ["d", "e", "b>d", "c>e"], "Ring 2: D, E"), c, [5, 6]),
    S("Where it's used", "recap", ["Shortest paths when every step costs the same (journey planners counting stops, fewest moves in puzzles), degrees of separation, web crawlers. O(V + E)."], que(["D", "E", "F"], [0], "The queue drives the rings"), c, [1, 2, 3, 4, 5, 6]),
  ]; })(),
  "depth-first": (() => { const c = ["dfs(u):", "  seen.add(u)", "  for v in nbrs[u]:", "    if v not in seen: dfs(v)"]; return [
    S("Explore a maze", "setup", ["In a maze you follow one corridor as far as it goes, and only when you hit a dead end do you back up and try the next turning."], g(CITY, ROADS, ["a"], "Start at A"), c, [1]),
    S("Go deep first", "idea", ["From A go to B, from B to D, from D to F, from F to E, from E to C — as deep as possible before backing up."], g(CITY, ROADS, ["a", "b", "d", "f", "a>b", "b>d", "d>f"], "A → B → D → F …"), c, [2, 3, 4]),
    S("Back up when stuck", "step", ["At C every neighbour has been seen, so return to the previous node and try its other neighbours — all the way back to A. The call stack remembers the way back."], g(CITY, ROADS, ["e", "c", "e>f", "c>e"], "… → E → C, then back up"), c, [3, 4]),
    S("Where it's used", "recap", ["Finding connected regions, detecting cycles, ordering by dependencies, solving mazes and puzzles, and backtracking search. O(V + E)."], g(CITY, ROADS, ["a", "b", "c", "d", "e", "f"]), c, [1, 2, 3, 4]),
  ]; })(),
  "islands-in-a-grid": (() => { const c = ["islands(grid):", "  count = 0", "  for each land cell not yet seen:", "    count += 1", "    flood from it, marking every connected land cell"]; return [
    S("How many islands on the map?", "setup", ["A satellite map marks land (#) and water (.). Land cells touching up, down, left or right are one island."], grid(["##...", "##..#", "...##", "#...."], [], "Land and water"), c, [1]),
    S("Flood from the first land", "idea", ["Find a land cell you haven't seen: that's a new island. Flood from it, marking all connected land."], grid(["##...", "##..#", "...##", "#...."], [[0, 0], [0, 1], [1, 0], [1, 1]], "Island 1"), c, [3, 4, 5]),
    S("Keep scanning", "step", ["Continue the scan; skip marked cells. The next unmarked land starts island 2, then island 3."], grid(["##...", "##..#", "...##", "#...."], [[1, 4], [2, 3], [2, 4]], "Island 2"), c, [3, 4, 5]),
    S("Where it's used", "recap", ["Counting regions in images and maps, finding connected territory in games, and clustering pixels. Each cell is visited once: O(rows × cols)."], grid(["##...", "##..#", "...##", "#...."], [[3, 0]], "Island 3 — three in all"), c, [1, 2, 3, 4, 5]),
  ]; })(),
  "spreading-in-waves": (() => { const c = ["minutes(grid):", "  q = every rotten cell; t = 0", "  while q has fresh neighbours:", "    rot them all; t += 1", "  return t (or −1 if fresh cells remain)"]; return [
    S("Rot spreads every minute", "setup", ["In a crate of fruit, each minute every rotten piece rots its fresh neighbours. How long until the whole crate has gone?"], grid(["R##", "##.", ".##"], [[0, 0]], "Minute 0"), c, [1]),
    S("Start from all sources at once", "idea", ["Put every rotten cell in the queue together — the waves spread from all of them at the same time."], grid(["RR#", "R#.", ".##"], [[0, 1], [1, 0]], "Minute 1"), c, [2, 3, 4]),
    S("Each wave is one minute", "step", ["Process the queue one wave at a time; the number of waves is the answer. If a fresh cell is never reached, it's −1."], grid(["RRR", "RR.", ".##"], [[0, 2], [1, 1]], "Minute 2"), c, [3, 4, 5]),
    S("Where it's used", "recap", ["Multi-source breadth-first search: fire and flood spread, distance to the nearest exit or hospital, signal coverage."], grid(["RRR", "RR.", ".RR"], [[2, 1], [2, 2]], "Minute 4: all gone"), c, [1, 2, 3, 4, 5]),
  ]; })(),
  "ordering-with-prerequisites": (() => { const c = ["order(nodes):", "  ready = nodes with no unmet prerequisite", "  while ready:", "    take one; output it", "    for each node it unlocks: if now ready, add it", "  if some never ready: there's a cycle"]; return [
    S("Which course first?", "setup", ["Some courses need others first: Algorithms needs Programming and Maths. In what order can you take them all?"], g([N("p", "Programming", 0, 0), N("m", "Maths", 0, 2), N("d", "Data structures", 2, 0), N("al", "Algorithms", 2, 2), N("ml", "ML", 4, 1)], [["p", "d"], ["p", "al"], ["m", "al"], ["d", "ml"], ["al", "ml"]], [], "Arrows: 'before'"), c, [1]),
    S("Start with what's free", "idea", ["Programming and Maths need nothing — they're ready."], g([N("p", "Programming", 0, 0), N("m", "Maths", 0, 2), N("d", "Data structures", 2, 0), N("al", "Algorithms", 2, 2), N("ml", "ML", 4, 1)], [["p", "d"], ["p", "al"], ["m", "al"], ["d", "ml"], ["al", "ml"]], ["p", "m"], "Ready: Programming, Maths"), c, [2]),
    S("Taking one frees others", "step", ["Take Programming: Data structures becomes ready. Take Maths: Algorithms becomes ready. ML comes last."], g([N("p", "Programming", 0, 0), N("m", "Maths", 0, 2), N("d", "Data structures", 2, 0), N("al", "Algorithms", 2, 2), N("ml", "ML", 4, 1)], [["p", "d"], ["p", "al"], ["m", "al"], ["d", "ml"], ["al", "ml"]], ["d", "al", "p>d", "m>al"], "Now ready: Data structures, Algorithms"), c, [3, 4, 5]),
    S("Where it's used", "recap", ["Build systems and package managers (install order), spreadsheet recalculation, task schedulers. If something never becomes ready, the prerequisites loop."], g([N("p", "Programming", 0, 0), N("m", "Maths", 0, 2), N("d", "Data structures", 2, 0), N("al", "Algorithms", 2, 2), N("ml", "ML", 4, 1)], [["p", "d"], ["p", "al"], ["m", "al"], ["d", "ml"], ["al", "ml"]], ["ml"], "Last: ML"), c, [6]),
  ]; })(),
  "spotting-a-cycle": (() => { const c = ["hasCycle(u):", "  colour[u] = grey            # on the current path", "  for v in nbrs[u]:", "    if colour[v] == grey: return true", "    if colour[v] == white and hasCycle(v): return true", "  colour[u] = black; return false"]; return [
    S("A loop in the dependencies", "setup", ["Package A needs B, B needs C, and C needs A. No install order can work — the build must spot the loop and say so."], g([N("a", "A", 0, 1), N("b", "B", 2, 0), N("c", "C", 2, 2), N("d", "D", 4, 1)], [["a", "b"], ["b", "c"], ["c", "a"], ["c", "d"]], [], "A → B → C → A"), c, [1]),
    S("Mark the current path", "idea", ["Walk depth-first, colouring nodes grey while they're on the current path and black once finished."], g([N("a", "A", 0, 1), N("b", "B", 2, 0), N("c", "C", 2, 2), N("d", "D", 4, 1)], [["a", "b"], ["b", "c"], ["c", "a"], ["c", "d"]], ["a", "b", "c", "a>b", "b>c"], "A, B, C are grey"), c, [2, 3]),
    S("An edge back to grey is a loop", "step", ["From C there's an edge back to A, which is still grey — on the path we're walking. That's the cycle."], g([N("a", "A", 0, 1), N("b", "B", 2, 0), N("c", "C", 2, 2), N("d", "D", 4, 1)], [["a", "b"], ["b", "c"], ["c", "a"], ["c", "d"]], ["c>a"], "C → A closes the loop"), c, [4]),
    S("Where it's used", "recap", ["Deadlock detection, dependency checkers, spreadsheet circular references. For undirected graphs, union-find spots the first edge inside one group."], g([N("a", "A", 0, 1), N("b", "B", 2, 0), N("c", "C", 2, 2), N("d", "D", 4, 1)], [["a", "b"], ["b", "c"], ["c", "a"], ["c", "d"]], ["a", "b", "c"]), c, [1, 2, 3, 4, 5, 6]),
  ]; })(),
  "union-find": (() => { const c = ["find(x): while rep[x] ≠ x: x = rep[x]; return x", "join(a, b): rep[find(a)] = find(b)", "same(a, b): return find(a) == find(b)"]; return [
    S("Who's in the same club?", "setup", ["Friendships arrive one at a time: A–B, C–D, B–C. After each, you're asked whether two people are now connected."], g([N("a", "A", 0, 1), N("b", "B", 1, 1), N("c", "C", 3, 1), N("d", "D", 4, 1)], [], [], "Four people, no links yet"), c, [1]),
    S("Everyone points at a representative", "idea", ["Each person points at someone in their group; following pointers reaches the group's representative. Joining two groups is one pointer change."], g([N("a", "A", 0, 1), N("b", "B", 1, 1), N("c", "C", 3, 1), N("d", "D", 4, 1)], [["a", "b"], ["c", "d"]], ["b", "d"], "A → B, C → D"), c, [1, 2]),
    S("Join the groups", "step", ["B–C arrives: find(B) = B, find(C) = D; point B at D. Now A, B, C, D all reach D — one group."], g([N("a", "A", 0, 1), N("b", "B", 1, 1), N("c", "C", 3, 1), N("d", "D", 4, 1)], [["a", "b"], ["c", "d"], ["b", "d"]], ["d"], "One representative: D"), c, [2, 3]),
    S("Where it's used", "recap", ["Connectivity as links arrive, de-duplicating records, Kruskal's spanning trees, image segmentation. With path shortening each operation is almost O(1)."], g([N("a", "A", 0, 1), N("b", "B", 1, 1), N("c", "C", 3, 1), N("d", "D", 4, 1)], [["a", "d"], ["b", "d"], ["c", "d"]], ["a", "b", "c", "d"], "After path shortening"), c, [1, 2, 3]),
  ]; })(),
  "shortest-paths-with-weights": (() => { const c = ["dijkstra(start):", "  dist = {start: 0}; pq = [(0, start)]", "  while pq:", "    d, u = popSmallest(pq)", "    for (v, w) in nbrs[u]:", "      if d + w < dist[v]: dist[v] = d + w; push(pq, (dist[v], v))"]; return [
    S("The cheapest route", "setup", ["Roads now have costs. The route with fewest roads isn't always the cheapest: A → B costs 4, but A → C → B costs 1 + 2 = 3."], g(CITY, COSTS, ["a"], "From A"), c, [1, 2]),
    S("Always settle the nearest", "idea", ["Keep the unsettled places in a priority queue by cost so far. The cheapest one is final — nothing later can get there cheaper (costs are never negative)."], g(CITY, COSTS, ["c", "a>c"], "C settled at 1"), c, [3, 4]),
    S("Relax its roads", "step", ["From C, B can be reached for 1 + 2 = 3 (better than 4) and E for 9. Update them and continue: B at 3, D at 8, F at 10 — via E, 1 + 8 + 1 = 10, versus 8 + 3 = 11 via D."], g(CITY, COSTS, ["b", "c>b"], "B improved to 3"), c, [5, 6]),
    S("Where it's used", "recap", ["Satnavs and journey planners, network routing (OSPF), game AI. O((V + E) log V). Negative costs need Bellman–Ford instead."], g(CITY, COSTS, ["a>c", "c>e", "e>f"], "A → C → E → F costs 10"), c, [1, 2, 3, 4, 5, 6]),
  ]; })(),
  "paths-with-a-step-limit": (() => { const c = ["cheapest(k):", "  price = [∞ …]; price[start] = 0", "  repeat k + 1 times:", "    next = copy(price)", "    for (u, v, w): next[v] = min(next[v], price[u] + w)", "    price = next"]; return [
    S("At most one change", "setup", ["A traveller will change planes at most once. The cheapest route overall might have three changes — not allowed."], g(CITY, COSTS, ["a", "f"], "A to F, at most 2 flights"), c, [1]),
    S("Round r = at most r flights", "idea", ["Relax every flight once per round, starting each round from a copy of the previous prices. After r rounds you know the cheapest trips with at most r flights."], g(CITY, COSTS, ["b", "c", "a>b", "a>c"], "After round 1"), c, [3, 4, 5, 6]),
    S("Stop after k + 1 rounds", "step", ["After 2 rounds no route reaches F (it's three flights away), so the answer is 'none' — even though a 3-flight route costs 10."], g(CITY, COSTS, ["d", "e", "b>d", "c>e"], "After round 2: D and E only"), c, [3]),
    S("Where it's used", "recap", ["Fares with a connection limit, hop-limited routing, and any shortest path with a budget on steps: O(k × E)."], g(CITY, COSTS, ["d", "e"]), c, [1, 2, 3, 4, 5, 6]),
  ]; })(),
  "spanning-trees": (() => { const c = ["kruskal(edges):", "  sort edges by cost", "  for (u, v, w) in edges:", "    if find(u) ≠ find(v): take it; join(u, v)"]; return [
    S("Wire up every building", "setup", ["Lay network cable so every building is connected, directly or through others, for the least total cable. You don't need every road — just enough to connect."], g(CITY, COSTS, [], "Candidate cables and their costs"), c, [1]),
    S("Cheapest first", "idea", ["Sort the cables by cost and consider them cheapest first: A–C (1), E–F (1), C–B (2) …"], g(CITY, COSTS, ["a>c", "e>f", "c>b"], "1, 1, 2 taken"), c, [2, 3]),
    S("Skip a cable that closes a loop", "step", ["A–B (4) would join two buildings already connected — skip it. Take D–F (3), then B–D (5) or C–E (8): one more joins the two groups."], g(CITY, COSTS, ["a>c", "e>f", "c>b", "d>f", "b>d"], "Five cables connect all six"), c, [4]),
    S("Where it's used", "recap", ["Network and power layouts, clustering (stop early to get groups), and approximating routing problems. The cheapest edge across any cut is always safe to take."], g(CITY, COSTS, ["a", "b", "c", "d", "e", "f"]), c, [1, 2, 3, 4]),
  ]; })(),
  "choosing-the-right-walk": (() => { const c = ["same cost per step → breadth-first", "costs, none negative → Dijkstra", "negative costs / step limit → Bellman–Ford", "connect everything cheaply → spanning tree", "just 'connected?' → union-find or any walk"]; return [
    S("Which tool for which question?", "setup", ["Graph questions sound alike but need different walks. Picking the right one is most of the work."], g(CITY, ROADS, [], "The same map, many questions"), c, [1]),
    S("Steps or costs?", "idea", ["If every step costs the same, breadth-first gives fewest steps. With costs, Dijkstra — unless some are negative or steps are limited."], g(CITY, COSTS, ["a>c", "c>b"], "Costs change the answer"), c, [1, 2, 3]),
    S("Connect, or just ask?", "step", ["To connect everything as cheaply as possible, build a spanning tree. To ask 'are these connected?' as links arrive, union-find."], g(CITY, ROADS, ["a", "f"], "Connected? One walk answers"), c, [4, 5]),
    S("Where it's used", "recap", ["Interviews and real systems alike: name the question (fewest steps, cheapest, connected, order) before you pick the algorithm."], g(CITY, ROADS, ["a", "b", "c", "d", "e", "f"]), c, [1, 2, 3, 4, 5]),
  ]; })(),

  // ── Sorting and searching ──
  "why-sorting-helps": (() => { const c = ["sort(xs)                     # O(n log n), once", "duplicates: neighbours equal", "pairs to a target: two pointers", "ranges: binary search"]; return [
    S("A messy list hides structure", "setup", ["Finding duplicates in an unsorted list means comparing everything with everything. Sort it, and duplicates sit next to each other."], arr([7, 3, 9, 3, 1, 7], [], {}, "Unsorted"), c, [1]),
    S("Neighbours tell you a lot", "idea", ["Sorted: 1 3 3 7 7 9. One pass comparing neighbours finds every duplicate."], arr([1, 3, 3, 7, 7, 9], [1, 2, 3, 4], {}, "Repeats are adjacent"), c, [2]),
    S("Sorted unlocks other tools", "step", ["On sorted data, two pointers find pairs to a target, binary search finds a value in O(log n), and intervals can be swept in order."], arr([1, 3, 3, 7, 7, 9], [0, 5], { l: 0, r: 5 }), c, [3, 4]),
    S("Where it's used", "recap", ["Databases sort to join and group, schedulers sort intervals, and 'sort first' is the first idea to try on many problems — O(n log n) buys a lot."], arr([1, 3, 3, 7, 7, 9], [0, 1, 2, 3, 4, 5]), c, [1, 2, 3, 4]),
  ]; })(),
  "merge-sort": (() => { const c = ["mergeSort(xs):", "  if len ≤ 1: return xs", "  left, right = halves", "  return merge(mergeSort(left), mergeSort(right))"]; return [
    S("Sort a big pile by splitting it", "setup", ["Two helpers sort half a pile of exam papers each, then merge their two sorted piles by always taking the lower top paper."], arr([38, 27, 43, 3, 9, 82, 10], [], {}, "Unsorted"), c, [1]),
    S("Split until it's trivial", "idea", ["Split in halves, and halves of halves, until each piece has one item — a one-item list is sorted."], arr([38, 27, 43, "|", 3, 9, 82, 10], [3], {}, "Two halves"), c, [2, 3]),
    S("Merge back up", "step", ["Merge sorted pieces pairwise: [27, 38, 43] and [3, 9, 10, 82] merge into [3, 9, 10, 27, 38, 43, 82]."], arr([3, 9, 10, 27, 38, 43, 82], [0, 1, 2, 3, 4, 5, 6]), c, [4]),
    S("Why it's O(n log n)", "recap", ["log n levels of splitting, and each level's merging touches every item once. Stable and predictable — used for linked lists, external sorting and counting inversions."], arr([3, 9, 10, 27, 38, 43, 82], [0, 6]), c, [1, 2, 3, 4]),
  ]; })(),
  "quick-sort": (() => { const c = ["quickSort(xs, lo, hi):", "  if lo ≥ hi: return", "  p = partition(xs, lo, hi)      # pivot in its final place", "  quickSort(xs, lo, p − 1); quickSort(xs, p + 1, hi)"]; return [
    S("Pick a pivot", "setup", ["Choose one value, the pivot, and split the rest into 'smaller' and 'larger'. The pivot then sits exactly where it belongs."], arr([7, 2, 9, 4, 3, 8, 5], [6], { pivot: 6 }, "Pivot 5"), c, [1]),
    S("Partition in place", "idea", ["Walk the list, swapping smaller values to the front. Then swap the pivot into the gap: [2, 4, 3, 5, 9, 8, 7]."], arr([2, 4, 3, 5, 9, 8, 7], [3], { pivot: 3 }), c, [3]),
    S("Recurse on each side", "step", ["Sort the left part and the right part the same way. No merging needed — the partitions are already in order relative to each other."], arr([2, 3, 4, 5, 7, 8, 9], [0, 1, 2, 4, 5, 6]), c, [4]),
    S("Fast on average, careful with the pivot", "recap", ["O(n log n) on average, in place, very fast in practice. A bad pivot (always the smallest) makes it O(n²) — random pivots avoid that. Quickselect uses one side only to find the k-th item."], arr([2, 3, 4, 5, 7, 8, 9], [3]), c, [1, 2, 3, 4]),
  ]; })(),
  "counting-sort": (() => { const c = ["countingSort(xs, maxValue):", "  count = [0] × (maxValue + 1)", "  for x in xs: count[x] += 1", "  for v in 0 .. maxValue: output v, count[v] times"]; return [
    S("Exam marks out of 10", "setup", ["Sorting 10,000 marks that are all between 0 and 10. Comparing them is overkill — there are only 11 possible values."], arr([3, 7, 3, 0, 10, 7, 7], [], {}, "Marks"), c, [1]),
    S("Count each value", "idea", ["One pass counts how many of each mark there are."], arr([1, 0, 0, 2, 0, 0, 0, 3, 0, 0, 1], [0, 3, 7, 10], {}, "count[0 … 10]"), c, [2, 3]),
    S("Write them out in order", "step", ["Then write each value as many times as it was counted: 0, 3, 3, 7, 7, 7, 10. No comparisons at all: O(n + range)."], arr([0, 3, 3, 7, 7, 7, 10], [0, 1, 2, 3, 4, 5, 6]), c, [4]),
    S("Where it's used", "recap", ["Small-range keys (ages, grades, bytes), radix sort's inner step, histograms, and 'how many are below x' counts."], arr([0, 3, 3, 7, 7, 7, 10], [3, 4, 5]), c, [1, 2, 3, 4]),
  ]; })(),
  "binary-search": (() => { const c = ["find(sorted, x):", "  lo, hi = 0, len − 1", "  while lo ≤ hi:", "    mid = (lo + hi) // 2", "    if sorted[mid] == x: return mid", "    if sorted[mid] < x: lo = mid + 1 else: hi = mid − 1", "  return −1"]; return [
    S("Guess the number", "setup", ["'I'm thinking of a number from 1 to 100' — the best first guess is 50, because whichever way the answer goes, half the numbers are ruled out."], arr([2, 5, 8, 12, 16, 23, 38, 56, 72, 91], [], {}, "Find 23"), c, [1]),
    S("Look in the middle", "idea", ["The middle value is 16 < 23, so 23 can only be to the right. Half the list is gone."], arr([2, 5, 8, 12, 16, 23, 38, 56, 72, 91], [4], { lo: 0, mid: 4, hi: 9 }), c, [2, 3, 4, 6]),
    S("Halve again", "step", ["In 23 … 91 the middle is 56 > 23: go left. Then 23 — found, in 3 looks instead of 6."], arr([2, 5, 8, 12, 16, 23, 38, 56, 72, 91], [5], { lo: 5, mid: 5, hi: 6 }), c, [5]),
    S("Where it's used", "recap", ["Every sorted look-up — dictionaries, database indexes, git bisect, finding insertion points. O(log n): a billion items in about 30 looks."], arr([2, 5, 8, 12, 16, 23, 38, 56, 72, 91], [5]), c, [1, 2, 3, 4, 5, 6, 7]),
  ]; })(),
  "searching-a-rotated-list": (() => { const c = ["smallest(rotated):", "  lo, hi = 0, len − 1", "  while lo < hi:", "    mid = (lo + hi) // 2", "    if xs[mid] > xs[hi]: lo = mid + 1   # the drop is to the right", "    else: hi = mid", "  return xs[lo]"]; return [
    S("A sorted list, turned", "setup", ["A timetable sorted by time was pasted starting mid-way: 14, 18, 22, 2, 6, 10. It's still two sorted runs."], arr([14, 18, 22, 2, 6, 10], [], {}, "Rotated"), c, [1]),
    S("Compare the middle with the end", "idea", ["If the middle is bigger than the last item, the drop (and the smallest value) is to its right."], arr([14, 18, 22, 2, 6, 10], [2, 5], { mid: 2, hi: 5 }, "22 > 10: go right"), c, [2, 3, 4, 5]),
    S("Otherwise it's here or to the left", "step", ["In 2, 6, 10 the middle (6) is smaller than the end, so the smallest is at the middle or left of it: 2."], arr([14, 18, 22, 2, 6, 10], [3], { lo: 3, hi: 3 }), c, [6, 7]),
    S("Where it's used", "recap", ["Circular buffers and logs, rotated schedules, and searching a rotated array for any value — still O(log n)."], arr([14, 18, 22, 2, 6, 10], [3]), c, [1, 2, 3, 4, 5, 6, 7]),
  ]; })(),
  "binary-search-on-the-answer": (() => { const c = ["smallestThatWorks(lo, hi):", "  while lo < hi:", "    mid = (lo + hi) // 2", "    if works(mid): hi = mid", "    else: lo = mid + 1", "  return lo"]; return [
    S("Search the answers, not the data", "setup", ["What's the slowest packing rate that still gets every crate done before the truck leaves? The rates 1 … 11 aren't a list in memory — but they can still be halved."], arr([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], [], {}, "Candidate rates"), c, [1]),
    S("Fail … fail, works … works", "idea", ["If a rate works, every faster rate works. So the candidates are a run of 'fails' then a run of 'works' — find the first 'works'."], arr(["✗", "✗", "✗", "✓", "✓", "✓", "✓", "✓", "✓", "✓", "✓"], [3], {}, "The boundary"), c, [2, 3, 4, 5]),
    S("Test the middle", "step", ["Try rate 6: it works, so the answer is 6 or less. Try 3: fails, so it's 4–6. Try 5, then 4: works. About log₂(range) tests."], arr(["✗", "✗", "✗", "✓", "✓", "✓", "✓", "✓", "✓", "✓", "✓"], [3], { lo: 3, hi: 3 }), c, [6]),
    S("Where it's used", "recap", ["Capacity planning (the fewest servers, the smallest batch size), shipping within d days, splitting work evenly — whenever 'does this answer work?' is easy and monotone."], arr(["✗", "✗", "✗", "✓", "✓", "✓", "✓", "✓", "✓", "✓", "✓"], [3]), c, [1, 2, 3, 4, 5, 6]),
  ]; })(),
  "intervals-sort-then-sweep": (() => { const c = ["merge(intervals):", "  sort by start", "  out = [first]", "  for (s, e) in the rest:", "    if s ≤ out.last.end: out.last.end = max(out.last.end, e)", "    else: out.append((s, e))"]; return [
    S("Busy blocks on a calendar", "setup", ["Everyone's busy times, combined: 1–3, 8–10, 2–6, 15–18. Overlapping blocks should merge so the free time is clear."], arr(["1–3", "8–10", "2–6", "15–18"], [], {}, "Unsorted blocks"), c, [1]),
    S("Sort by start", "idea", ["Sorted: 1–3, 2–6, 8–10, 15–18. Now any overlap is between neighbours."], arr(["1–3", "2–6", "8–10", "15–18"], [0, 1], {}, "1–3 and 2–6 overlap"), c, [2, 3]),
    S("Sweep and extend", "step", ["2–6 starts before 1–3 ends: extend it to 1–6. 8–10 starts after 6: a new block. Then 15–18."], arr(["1–6", "8–10", "15–18"], [0], {}, "Merged"), c, [4, 5, 6]),
    S("Where it's used", "recap", ["Calendars and room booking, merging genome or IP ranges, and 'how many rooms at once' (sweep the starts and ends). O(n log n)."], arr(["1–6", "8–10", "15–18"], [0, 1, 2]), c, [1, 2, 3, 4, 5, 6]),
  ]; })(),
};
