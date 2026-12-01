// ⭐ 47s P4 — the Playground's first SCENARIO items (the owner's 12-01 format), draft's own words. Built by buildProblems.mjs
// into content/playground/problems-v2.json. Each item: (1) a SCENARIO that never names the pattern or the data structure ·
// (2) the TASK in our words (what it is really solving, with the function to write) · then, opened after the first run, the
// solution with (3) what you learn · (4) where it is used · (5) the foundations — and (6) CODE on every item, run against tests.
// ⛔ No LeetCode text: `aka` / `lc` are the classic reference only (the Practise elsewhere link and the coverage map);
// `covers` lists every reference problem (slug) the item teaches. No model wrote any of this (D190).
// `oracle` is a slow, obviously-correct version: buildProblems.mjs fills every test's `expected` from it, and
// checkProblems.mjs then runs the written JS and Python solutions against those answers — no hand-computed answers.
const W = (name, time, line = "") => ({ name, time, line });

export const PROBLEMS_C = [
  // ── 1 · the worst delay in every stretch (sliding window + a queue of candidates) ──
  { id: "worst-delay-each-hour", title: "The worst delay in every stretch", aka: "Sliding Window Maximum", lc: "sliding-window-maximum", diff: "hard",
    pattern: "queues-and-ring-buffers", concepts: ["queues-and-ring-buffers", "sliding-window"], covers: ["sliding-window-maximum", "max-value-of-equation", "shortest-subarray-with-sum-at-least-k"],
    scenario: ["A rail operator logs how many minutes late each train leaves, one number a minute, all day. The control room's wall shows, for every stretch of `k` minutes in a row, the worst delay in that stretch — and it has to keep up with a log of a million minutes without falling behind.", "Looking at every stretch from scratch is k checks a minute. The board can't afford that."],
    statement: ["Write `worstInEachStretch(delays, k)`: for every run of `k` consecutive entries in `delays`, the largest value in it, in order.", "There are `delays.length − k + 1` stretches."],
    constraints: ["1 ≤ k ≤ delays.length ≤ 10⁵", "0 ≤ each delay ≤ 10⁴"], fn: "worstInEachStretch", params: ["delays", "k"],
    explain: ["Stretches [1,3,2] [3,2,5] [2,5,4] → 3, 5, 5.", "k = 1: every minute is its own stretch."],
    tests: [{ args: [[1, 3, 2, 5, 4], 3] }, { args: [[7, 2, 9], 1] }, { args: [[4, 4, 4, 4], 2] }, { args: [[9, 8, 7, 6, 5], 2] }, { args: [[1, 2, 3, 4, 5, 6], 6] }, { args: [[2, 7, 1, 8, 2, 8, 1, 8, 2], 3] }, { args: [[0], 1] }],
    oracle: (d, k) => Array.from({ length: d.length - k + 1 }, (_, i) => Math.max(...d.slice(i, i + k))),
    idea: ["**Every stretch from scratch** costs k checks per minute: O(n·k).", "**The turn.** Once a later minute is at least as late as an earlier one, the earlier one can never be the worst again while they share a stretch. So keep only the minutes that could still win, in a queue whose delays fall from front to back.", "**Each minute:** drop the front if it has slid out of the stretch, drop from the back every minute it beats, add it at the back. The front is the stretch's worst. Every minute enters and leaves the queue once: O(n)."],
    time: "O(n)", space: "O(k)", trade: "The trade: keep a few candidates, never re-scan",
    walk: [W("Every stretch from scratch", "O(n·k)"), W("A sorted window", "O(n log k)"), W("A falling queue of candidates", "O(n)")],
    teach: { learn: "A queue that throws away what can never matter again — a 'monotonic' queue — turns a repeated question about a moving window into one pass.", realWorld: ["Live dashboards (the worst latency in the last 5 minutes), trading (the highest price in a rolling window), sensor alarms on a moving average."], foundations: "Amortised cost: one minute may pop many, but across the whole log each minute is pushed once and popped at most once, so the total is 2n operations." },
    js: `function worstInEachStretch(delays, k) {
  const q = [], out = [];            // q holds positions; their delays fall front to back
  let head = 0;
  for (let i = 0; i < delays.length; i++) {
    if (head < q.length && q[head] <= i - k) head++;               // slid out of the stretch
    while (q.length > head && delays[q[q.length - 1]] <= delays[i]) q.pop();
    q.push(i);
    if (i >= k - 1) out.push(delays[q[head]]);
  }
  return out;
}`,
    py: `from collections import deque

def worst_in_each_stretch(delays, k):
    q, out = deque(), []
    for i, d in enumerate(delays):
        if q and q[0] <= i - k:
            q.popleft()
        while q and delays[q[-1]] <= d:
            q.pop()
        q.append(i)
        if i >= k - 1:
            out.append(delays[q[0]])
    return out` },

  // ── 2 · the warehouse robot (grid shortest path — breadth first) ──
  { id: "warehouse-robot", title: "The warehouse robot's shortest trip", aka: "Shortest Path in a Grid", lc: "shortest-path-in-binary-matrix", diff: "medium",
    pattern: "graphs-bfs-and-dfs", concepts: ["graphs-bfs-and-dfs", "matrix-and-grids"], covers: ["shortest-path-in-binary-matrix", "rotting-oranges", "01-matrix", "walls-and-gates", "nearest-exit-from-entrance-in-maze"],
    scenario: ["A picking robot starts at the top-left corner of a warehouse floor and has to reach the packing desk at the bottom-right. The floor is a grid: `.` is open floor, `#` is a shelf. The robot moves one square up, down, left or right per step.", "The warehouse wants the fewest steps — and to know when the desk can't be reached at all, because someone parked a shelf in the way."],
    statement: ["Write `fewestSteps(floor)`: `floor` is a list of equal-length strings. Return the fewest steps from the top-left square to the bottom-right square, or −1 if there's no way through (or either corner is a shelf).", "Standing on the desk already (a 1×1 floor) is 0 steps."],
    constraints: ["1 ≤ rows, columns ≤ 200"], fn: "fewestSteps", params: ["floor"],
    explain: ["Around the shelf: 4 steps.", "Walled off: −1."],
    tests: [{ args: [["..#", "...", "#.."]] }, { args: [[".#", "#."]] }, { args: [["."]] }, { args: [["...", "...", "..."]] }, { args: [["#.", ".."]] }, { args: [[".....", "####.", ".....", ".####", "....."]] }, { args: [["..", ".#"]] }],
    oracle: (g) => { const R = g.length, C = g[0].length; if (g[0][0] === "#" || g[R - 1][C - 1] === "#") return -1; const d = g.map(r => [...r].map(() => Infinity)); d[0][0] = 0; let changed = true; while (changed) { changed = false; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { if (g[r][c] === "#") continue; for (const [a, b] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) if (a >= 0 && b >= 0 && a < R && b < C && d[a][b] + 1 < d[r][c]) { d[r][c] = d[a][b] + 1; changed = true; } } } return d[R - 1][C - 1] === Infinity ? -1 : d[R - 1][C - 1]; },
    idea: ["**Trying every route** explodes — the number of paths grows exponentially with the floor.", "**The turn.** Spread out from the start one step at a time: first every square 1 step away, then every square 2 away… The first time the desk is reached, that ring's number is the answer — no shorter route can exist, because every shorter ring was already searched.", "Mark a square the moment it joins a ring so it's never added twice; a queue keeps the rings in order."],
    time: "O(rows·cols)", space: "O(rows·cols)",
    walk: [W("Every route", "exponential"), W("Rings outward with a queue", "O(rows·cols)")],
    teach: { learn: "Breadth-first search: on a map where every step costs the same, exploring in rings gives shortest paths for free.", realWorld: ["Robot and game pathfinding on tiles, 'how many hops' in a network, the spread of an outage through neighbouring racks."], foundations: "A grid is a graph — each open square a node, each legal move an edge. BFS visits nodes in order of distance, so each node's first visit is its shortest distance; every node and edge is touched once." },
    js: `function fewestSteps(floor) {
  const R = floor.length, C = floor[0].length;
  if (floor[0][0] === "#" || floor[R - 1][C - 1] === "#") return -1;
  const seen = floor.map((row) => Array(row.length).fill(false));
  let ring = [[0, 0]], steps = 0;
  seen[0][0] = true;
  while (ring.length) {
    const next = [];
    for (const [r, c] of ring) {
      if (r === R - 1 && c === C - 1) return steps;
      for (const [a, b] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
        if (a < 0 || b < 0 || a >= R || b >= C || seen[a][b] || floor[a][b] === "#") continue;
        seen[a][b] = true;
        next.push([a, b]);
      }
    }
    ring = next;
    steps++;
  }
  return -1;
}`,
    py: `def fewest_steps(floor):
    R, C = len(floor), len(floor[0])
    if floor[0][0] == "#" or floor[R - 1][C - 1] == "#":
        return -1
    seen = {(0, 0)}
    ring, steps = [(0, 0)], 0
    while ring:
        nxt = []
        for r, c in ring:
            if (r, c) == (R - 1, C - 1):
                return steps
            for a, b in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
                if 0 <= a < R and 0 <= b < C and (a, b) not in seen and floor[a][b] != "#":
                    seen.add((a, b))
                    nxt.append((a, b))
        ring = nxt
        steps += 1
    return -1` },

  // ── 3 · dry land after a flood (connected regions — flood fill) ──
  { id: "dry-land-after-the-flood", title: "Dry land after the flood", aka: "Number of Islands", lc: "number-of-islands", diff: "medium",
    pattern: "graphs-bfs-and-dfs", concepts: ["graphs-bfs-and-dfs", "matrix-and-grids"], covers: ["number-of-islands", "max-area-of-island", "flood-fill", "number-of-closed-islands", "count-sub-islands", "surrounded-regions"],
    scenario: ["After a river floods, a drone photographs the valley as a grid: `1` where the ground stayed dry, `0` where it's under water. Rescue teams are sent one per separate patch of dry ground — two dry squares belong to the same patch if you can walk between them through dry squares, moving up, down, left or right.", "How many teams?"],
    statement: ["Write `dryPatches(map)`: `map` is a list of equal-length strings of `0` and `1`. Return how many separate patches of `1`s there are (sides touching, not corners)."],
    constraints: ["1 ≤ rows, columns ≤ 300"], fn: "dryPatches", params: ["map"],
    explain: ["Three patches: top-left, the middle square, bottom-right.", "Corners touching don't join."],
    tests: [{ args: [["110", "010", "001"]] }, { args: [["101", "010", "101"]] }, { args: [["000"]] }, { args: [["1"]] }, { args: [["11111", "10001", "10101", "10001", "11111"]] }, { args: [["1100", "0110", "0011", "1001"]] }],
    oracle: (m) => { const R = m.length, C = m[0].length, id = m.map(r => [...r].map((x, j) => 0)); let k = 0; const lab = m.map((r, i) => [...r].map((x, j) => (x === "1" ? i * C + j : -1))); let ch = true; while (ch) { ch = false; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { if (lab[r][c] < 0) continue; for (const [a, b] of [[r + 1, c], [r, c + 1], [r - 1, c], [r, c - 1]]) if (a >= 0 && b >= 0 && a < R && b < C && lab[a][b] >= 0 && lab[a][b] < lab[r][c]) { lab[r][c] = lab[a][b]; ch = true; } } } void id; void k; return new Set(lab.flat().filter(x => x >= 0)).size; },
    idea: ["**The turn.** Every time you step on a dry square nobody has visited, that's a new patch — count it, then walk over the whole patch (every dry neighbour, and theirs…) marking it visited, so none of its squares starts another count.", "A stack or recursion does the walking; every square is visited once."],
    time: "O(rows·cols)", space: "O(rows·cols)",
    walk: [W("Count then merge by hand", "messy"), W("Count, then flood the patch", "O(rows·cols)")],
    teach: { learn: "Counting connected components: start a search from every unvisited node; each start is one component.", realWorld: ["Image segmentation (blobs in a scan), clustering servers that can reach each other, finding regions on a map or a spreadsheet."], foundations: "Reachability is an equivalence relation (reflexive, symmetric, transitive), so it splits the dry squares into disjoint classes; one search per class finds them all in linear time." },
    js: `function dryPatches(map) {
  const R = map.length, C = map[0].length;
  const seen = map.map((row) => Array(row.length).fill(false));
  let patches = 0;
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    if (map[r][c] !== "1" || seen[r][c]) continue;
    patches++;
    const stack = [[r, c]];
    seen[r][c] = true;
    while (stack.length) {
      const [y, x] = stack.pop();
      for (const [a, b] of [[y - 1, x], [y + 1, x], [y, x - 1], [y, x + 1]]) {
        if (a < 0 || b < 0 || a >= R || b >= C || seen[a][b] || map[a][b] !== "1") continue;
        seen[a][b] = true;
        stack.push([a, b]);
      }
    }
  }
  return patches;
}`,
    py: `def dry_patches(map):
    R, C = len(map), len(map[0])
    seen = set()
    patches = 0
    for r in range(R):
        for c in range(C):
            if map[r][c] != "1" or (r, c) in seen:
                continue
            patches += 1
            stack = [(r, c)]
            seen.add((r, c))
            while stack:
                y, x = stack.pop()
                for a, b in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                    if 0 <= a < R and 0 <= b < C and (a, b) not in seen and map[a][b] == "1":
                        seen.add((a, b))
                        stack.append((a, b))
    return patches` },

  // ── 4 · the deploy order (topological sort, smallest first) ──
  { id: "deploy-order", title: "The order to deploy the services", aka: "Course Schedule II", lc: "course-schedule-ii", diff: "medium",
    pattern: "topological-sort", concepts: ["topological-sort"], covers: ["course-schedule-ii", "course-schedule", "parallel-courses", "alien-dictionary", "find-all-possible-recipes-from-given-supplies"],
    scenario: ["A release has `n` services, numbered 0 to n − 1. Some must be live before others start: `[a, b]` means *b needs a running first*. The release tool deploys one service at a time, and when several are ready it always picks the lowest number, so two runs of the release produce the same order.", "If the needs go round in a circle, nothing in the circle can ever start — the tool must say so instead of hanging."],
    statement: ["Write `deployOrder(n, needs)`: return the order the tool deploys every service, or `[]` if some services can never start."],
    constraints: ["1 ≤ n ≤ 2000", "0 ≤ needs.length ≤ 5000"], fn: "deployOrder", params: ["n", "needs"],
    explain: ["0 first; then 1 and 2 are ready — 1 is lower; 3 waits for both.", "0 needs 1 and 1 needs 0: a circle."],
    tests: [{ args: [4, [[0, 1], [0, 2], [1, 3], [2, 3]]] }, { args: [2, [[0, 1], [1, 0]]] }, { args: [3, []] }, { args: [5, [[4, 0], [3, 0], [2, 4], [1, 3]]] }, { args: [3, [[0, 1], [1, 2], [2, 1]]] }, { args: [6, [[5, 2], [5, 0], [4, 0], [4, 1], [2, 3], [3, 1]]] }],
    oracle: (n, needs) => { const done = new Set(), out = []; while (out.length < n) { let pick = -1; for (let v = 0; v < n; v++) if (!done.has(v) && needs.every(([a, b]) => b !== v || done.has(a))) { pick = v; break; } if (pick < 0) return []; done.add(pick); out.push(pick); } return out; },
    idea: ["**Re-scanning** every service for 'is it ready?' after each deploy is O(n·(n + needs)).", "**The turn.** Count, for each service, how many services it still waits on. The ready ones (count 0) go in a pile that always hands back the lowest number — a min-heap. Deploy the lowest; each service waiting on it drops its count; any that hit 0 join the pile.", "If the pile empties before every service is deployed, the rest wait on each other: a circle → `[]`."],
    time: "O((n + needs) log n)", space: "O(n + needs)",
    walk: [W("Re-scan for ready ones", "O(n·(n + e))"), W("Wait counts + a lowest-first pile", "O((n + e) log n)")],
    teach: { learn: "Topological ordering (Kahn's way): repeatedly take something with nothing left to wait on. A heap makes the choice deterministic.", realWorld: ["Build systems and package managers (what compiles first), database migrations, spreadsheet recalculation, task schedulers like Airflow."], foundations: "A dependency graph has an order exactly when it has no directed cycle (it's a DAG); every DAG has at least one node with no incoming edge, which is why the 'ready' pile is never empty until the end — unless there's a cycle." },
    js: `function deployOrder(n, needs) {
  const waits = Array(n).fill(0), after = Array.from({ length: n }, () => []);
  for (const [a, b] of needs) { waits[b]++; after[a].push(b); }
  const heap = [];                                       // a small min-heap of ready services
  const push = (v) => { heap.push(v); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p] <= heap[i]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l] < heap[m]) m = l; if (r < heap.length && heap[r] < heap[m]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  for (let v = 0; v < n; v++) if (!waits[v]) push(v);
  const order = [];
  while (heap.length) {
    const v = pop();
    order.push(v);
    for (const w of after[v]) if (--waits[w] === 0) push(w);
  }
  return order.length === n ? order : [];
}`,
    py: `import heapq

def deploy_order(n, needs):
    waits = [0] * n
    after = [[] for _ in range(n)]
    for a, b in needs:
        waits[b] += 1
        after[a].append(b)
    ready = [v for v in range(n) if waits[v] == 0]
    heapq.heapify(ready)
    order = []
    while ready:
        v = heapq.heappop(ready)
        order.append(v)
        for w in after[v]:
            waits[w] -= 1
            if waits[w] == 0:
                heapq.heappush(ready, w)
    return order if len(order) == n else []` },

  // ── 5 · the cheapest delivery (Dijkstra) ──
  { id: "cheapest-delivery", title: "The cheapest delivery across town", aka: "Network Delay Time", lc: "network-delay-time", diff: "medium",
    pattern: "shortest-paths-and-spanning-trees", concepts: ["shortest-paths-and-spanning-trees", "heaps-and-priority-queues"], covers: ["network-delay-time", "path-with-maximum-probability", "path-with-minimum-effort", "cheapest-flights-within-k-stops", "number-of-ways-to-arrive-at-destination"],
    scenario: ["A courier company has `n` depots, 0 to n − 1, and roads between some of them, each with a toll. Roads go both ways and cost the same each way. A parcel starts at depot 0 and has to reach depot n − 1.", "Fewer roads isn't always cheaper: three cheap roads can beat one expensive one."],
    statement: ["Write `cheapestDelivery(n, roads)`: `roads` holds `[a, b, toll]`. Return the smallest total toll from depot 0 to depot n − 1, or −1 if it can't get there."],
    constraints: ["1 ≤ n ≤ 10⁴", "0 ≤ roads.length ≤ 5·10⁴", "1 ≤ toll ≤ 10⁴"], fn: "cheapestDelivery", params: ["n", "roads"],
    explain: ["0→1→2→3 costs 1 + 1 + 1 = 3, cheaper than 0→3 at 10.", "Depot 2 is cut off."],
    tests: [{ args: [4, [[0, 3, 10], [0, 1, 1], [1, 2, 1], [2, 3, 1]]] }, { args: [3, [[0, 1, 5]]] }, { args: [1, []] }, { args: [5, [[0, 1, 4], [0, 2, 1], [2, 1, 2], [1, 3, 1], [2, 3, 5], [3, 4, 3]]] }, { args: [3, [[0, 1, 2], [1, 2, 2], [0, 2, 4]]] }, { args: [6, [[0, 1, 7], [0, 2, 9], [0, 5, 14], [1, 2, 10], [1, 3, 15], [2, 3, 11], [2, 5, 2], [3, 4, 6], [4, 5, 9]]] }],
    oracle: (n, roads) => { const d = Array(n).fill(Infinity); d[0] = 0; for (let i = 0; i < n; i++) for (const [a, b, w] of roads) { if (d[a] + w < d[b]) d[b] = d[a] + w; if (d[b] + w < d[a]) d[a] = d[b] + w; } return d[n - 1] === Infinity ? -1 : d[n - 1]; },
    idea: ["**Rings of roads** (breadth first) count roads, not tolls — wrong when tolls differ.", "**The turn.** Always settle the cheapest depot you can reach that isn't settled yet: nothing can make it cheaper later, because every other route already costs more to get started. A min-heap of (cost so far, depot) hands you that depot.", "Pop the cheapest; if it's stale (you already settled that depot cheaper), skip it; otherwise offer each neighbour the cost + toll."],
    time: "O(roads · log n)", space: "O(n + roads)",
    walk: [W("Every route", "exponential"), W("Relax every road n times", "O(n·roads)"), W("Cheapest-first with a heap", "O(roads · log n)")],
    teach: { learn: "Dijkstra's algorithm: with no negative costs, settling the cheapest frontier node first gives exact shortest paths.", realWorld: ["Map routing, network packet routing (OSPF), the cheapest currency-conversion or shipping chain, game AI."], foundations: "The greedy choice is safe because tolls are positive: any other route to the settled depot passes through a frontier depot that already costs at least as much. With negative tolls it breaks — then Bellman–Ford (the middle stop) is the tool." },
    js: `function cheapestDelivery(n, roads) {
  const next = Array.from({ length: n }, () => []);
  for (const [a, b, t] of roads) { next[a].push([b, t]); next[b].push([a, t]); }
  const best = Array(n).fill(Infinity);
  best[0] = 0;
  const heap = [[0, 0]];                                  // [cost, depot], smallest cost on top
  const up = (i) => { while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const down = (i) => { for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) return; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } };
  while (heap.length) {
    const [cost, v] = heap[0];
    const last = heap.pop();
    if (heap.length) { heap[0] = last; down(0); }
    if (cost > best[v]) continue;                         // a stale entry
    if (v === n - 1) return cost;
    for (const [w, t] of next[v]) if (cost + t < best[w]) { best[w] = cost + t; heap.push([best[w], w]); up(heap.length - 1); }
  }
  return -1;
}`,
    py: `import heapq

def cheapest_delivery(n, roads):
    nxt = [[] for _ in range(n)]
    for a, b, t in roads:
        nxt[a].append((b, t))
        nxt[b].append((a, t))
    best = [float("inf")] * n
    best[0] = 0
    heap = [(0, 0)]
    while heap:
        cost, v = heapq.heappop(heap)
        if cost > best[v]:
            continue
        if v == n - 1:
            return cost
        for w, t in nxt[v]:
            if cost + t < best[w]:
                best[w] = cost + t
                heapq.heappush(heap, (best[w], w))
    return -1` },

  // ── 6 · change from the machine (DP — unbounded coins) ──
  { id: "fewest-coins-for-change", title: "Fewest coins for the change", aka: "Coin Change", lc: "coin-change", diff: "medium",
    pattern: "dynamic-programming", concepts: ["dynamic-programming"], covers: ["coin-change", "coin-change-ii", "perfect-squares", "minimum-cost-for-tickets", "combination-sum-iv"],
    scenario: ["A ticket machine in another country has coins of odd sizes — say 1, 7 and 10. A customer is owed 14. Handing out the biggest coin first gives 10 + 1 + 1 + 1 + 1: five coins. Two 7s would have done it with two.", "The machine wants the fewest coins every time, and to refuse an amount it can't make at all."],
    statement: ["Write `fewestCoins(coins, amount)`: the fewest coins (any number of each kind) that add up to exactly `amount`, or −1 if no mix does. `amount = 0` needs 0 coins."],
    constraints: ["1 ≤ coins.length ≤ 12", "1 ≤ each coin ≤ 10⁴", "0 ≤ amount ≤ 10⁴"], fn: "fewestCoins", params: ["coins", "amount"],
    explain: ["7 + 7.", "Only even coins can't make an odd amount."],
    tests: [{ args: [[1, 7, 10], 14] }, { args: [[2, 4], 7] }, { args: [[3], 0] }, { args: [[1, 5, 10, 25], 63] }, { args: [[5, 9], 23] }, { args: [[186, 419, 83, 408], 6249] }, { args: [[2], 1] }],
    oracle: (coins, amount) => { const memo = new Map(); const f = (a) => { if (a === 0) return 0; if (a < 0) return Infinity; if (memo.has(a)) return memo.get(a); let b = Infinity; for (const c of coins) b = Math.min(b, f(a - c) + 1); memo.set(a, b); return b; }; let r = Infinity; for (let a = 0; a <= amount; a++) r = f(a); return r === Infinity ? -1 : r; },
    idea: ["**Biggest coin first** is wrong for coin sets like 1, 7, 10 (five coins for 14, when two will do).", "**Trying every mix** repeats the same sub-question — 'fewest for 7?' — thousands of times.", "**The turn.** Answer every amount from 0 up, once: the fewest for `a` is 1 + the fewest for `a − c`, over every coin `c` that fits. Each answer only needs smaller ones, which are already known."],
    time: "O(amount · coins)", space: "O(amount)",
    walk: [W("Biggest coin first", "fast but wrong"), W("Every mix", "exponential"), W("Every amount once, from 0 up", "O(amount · coins)")],
    teach: { learn: "Dynamic programming: when a problem's answer is built from the answers to smaller copies of itself, and those copies repeat, compute each once in an order where its parts are ready.", realWorld: ["Making change, cutting stock with the least waste, the cheapest mix of cloud instance sizes, budget allocation."], foundations: "Optimal substructure: the last coin of a best answer leaves a best answer for the rest. Greedy works only for 'canonical' coin systems (like 1, 5, 10, 25); DP works for all." },
    js: `function fewestCoins(coins, amount) {
  const best = Array(amount + 1).fill(Infinity);
  best[0] = 0;
  for (let a = 1; a <= amount; a++)
    for (const c of coins) if (c <= a && best[a - c] + 1 < best[a]) best[a] = best[a - c] + 1;
  return best[amount] === Infinity ? -1 : best[amount];
}`,
    py: `def fewest_coins(coins, amount):
    best = [0] + [float("inf")] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a and best[a - c] + 1 < best[a]:
                best[a] = best[a - c] + 1
    return -1 if best[amount] == float("inf") else best[amount]` },

  // ── 7 · did you mean (DP — edit distance) ──
  { id: "did-you-mean", title: "How far is the typo from the word", aka: "Edit Distance", lc: "edit-distance", diff: "hard",
    pattern: "dynamic-programming", concepts: ["dynamic-programming", "string-matching-and-rolling-hashes"], covers: ["edit-distance", "delete-operation-for-two-strings", "longest-common-subsequence", "one-edit-distance", "minimum-ascii-delete-sum-for-two-strings"],
    scenario: ["A shop's search box gets `heloh` and wants to suggest `hello`. It ranks suggestions by how many single-letter fixes turn what was typed into the product name — a fix is adding one letter, removing one, or swapping one letter for another.", "It runs this against thousands of names for every keystroke, so the count must be exact and quick."],
    statement: ["Write `fixesBetween(typed, word)`: the fewest single-letter insertions, deletions or substitutions that turn `typed` into `word`."],
    constraints: ["0 ≤ lengths ≤ 500", "lowercase letters"], fn: "fixesBetween", params: ["typed", "word"],
    explain: ["Swap the o for an l and the last h for an o: 2 fixes.", "From nothing: add every letter."],
    tests: [{ args: ["heloh", "hello"] }, { args: ["", "abc"] }, { args: ["same", "same"] }, { args: ["kitten", "sitting"] }, { args: ["intention", "execution"] }, { args: ["abc", ""] }, { args: ["sunday", "saturday"] }],
    oracle: (a, b) => { const memo = new Map(); const f = (i, j) => { if (i === a.length) return b.length - j; if (j === b.length) return a.length - i; const k = i * 1000 + j; if (memo.has(k)) return memo.get(k); const r = a[i] === b[j] ? f(i + 1, j + 1) : 1 + Math.min(f(i + 1, j), f(i, j + 1), f(i + 1, j + 1)); memo.set(k, r); return r; }; return f(0, 0); },
    idea: ["**The turn.** Compare the two words from their ends. If the last letters match, they cost nothing: the answer is the answer for both words without them. If not, one fix is spent, and it was one of three: remove the typed letter, add the word's letter, or swap one for the other — take the cheapest of the three smaller questions.", "Lay the smaller questions out as a table — rows for prefixes of `typed`, columns for prefixes of `word` — and fill it row by row; each cell needs only its left, upper and upper-left neighbours. Keeping two rows is enough."],
    time: "O(m·n)", space: "O(n)",
    walk: [W("Try every sequence of fixes", "exponential"), W("A full table of prefixes", "O(m·n) space"), W("Two rows of the table", "O(n) space")],
    teach: { learn: "Two-sequence dynamic programming: the answer for two strings is built from the answers for their prefixes.", realWorld: ["Spell-check and 'did you mean', diff tools, DNA sequence alignment, fuzzy matching of names and addresses."], foundations: "Levenshtein distance is a true metric (zero only for equal strings, symmetric, triangle inequality), which is why it can rank suggestions and prune a search tree (BK-trees)." },
    js: `function fixesBetween(typed, word) {
  let prev = Array.from({ length: word.length + 1 }, (_, j) => j);
  for (let i = 1; i <= typed.length; i++) {
    const row = [i];
    for (let j = 1; j <= word.length; j++)
      row[j] = typed[i - 1] === word[j - 1] ? prev[j - 1] : 1 + Math.min(prev[j], row[j - 1], prev[j - 1]);
    prev = row;
  }
  return prev[word.length];
}`,
    py: `def fixes_between(typed, word):
    prev = list(range(len(word) + 1))
    for i in range(1, len(typed) + 1):
        row = [i]
        for j in range(1, len(word) + 1):
            if typed[i - 1] == word[j - 1]:
                row.append(prev[j - 1])
            else:
                row.append(1 + min(prev[j], row[j - 1], prev[j - 1]))
        prev = row
    return prev[len(word)]` },

  // ── 8 · water on the roofs (two pointers) ──
  { id: "water-on-the-roofs", title: "How much rain stays on the roofs", aka: "Trapping Rain Water", lc: "trapping-rain-water", diff: "hard",
    pattern: "two-pointers", concepts: ["two-pointers", "stacks-and-monotonic-stacks", "prefix-sums"], covers: ["trapping-rain-water", "container-with-most-water", "largest-rectangle-in-histogram"],
    scenario: ["A street of terraced houses has flat roofs of different heights, each one unit wide, side by side. After a storm, water pools on a roof wherever there's a taller roof somewhere to its left *and* somewhere to its right to hold it in. It spills off both ends of the street.", "The city wants the total water sitting on the roofs, to size the drains."],
    statement: ["Write `pooledWater(heights)`: the total units of water held, where the water above roof `i` reaches the lower of the tallest roof on its left and the tallest on its right."],
    constraints: ["1 ≤ heights.length ≤ 2·10⁴", "0 ≤ height ≤ 10⁵"], fn: "pooledWater", params: ["heights"],
    explain: ["Between the 3 and the 2 the water stands at 2: 2 + 1 + 2 = 5.", "A rising street holds nothing."],
    tests: [{ args: [[3, 0, 1, 0, 2, 1]] }, { args: [[1, 2, 3, 4]] }, { args: [[5]] }, { args: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]] }, { args: [[4, 2, 0, 3, 2, 5]] }, { args: [[2, 0, 2]] }, { args: [[5, 4, 1, 2]] }],
    oracle: (h) => h.reduce((s, x, i) => s + Math.max(0, Math.min(Math.max(...h.slice(0, i + 1)), Math.max(...h.slice(i))) - x), 0),
    idea: ["**For every roof, scan both ways** for the tallest — O(n²).", "**Precompute** the tallest-so-far from the left and from the right in two passes — O(n) time, O(n) space.", "**The turn.** Walk in from both ends at once. Whichever side's tallest-so-far is lower decides the water on that side's next roof — the other side is already known to be at least as tall. Move that side inward; keep two numbers, not two lists."],
    time: "O(n)", space: "O(1)",
    walk: [W("Scan both ways per roof", "O(n²)"), W("Tallest-so-far lists", "O(n) space"), W("Two ends closing in", "O(1) space")],
    teach: { learn: "Two pointers moving toward each other, each move justified by what the other side guarantees.", realWorld: ["Terrain and flood modelling, histogram analysis, capacity planning where the 'walls' are peaks of load."], foundations: "Water at i = min(maxLeft(i), maxRight(i)) − h(i). Whichever running maximum is smaller is the binding one, so that side's answer is final without knowing the rest — an invariant argument." },
    js: `function pooledWater(heights) {
  let l = 0, r = heights.length - 1, tallL = 0, tallR = 0, water = 0;
  while (l < r) {
    if (heights[l] < heights[r]) {
      tallL = Math.max(tallL, heights[l]);
      water += tallL - heights[l++];
    } else {
      tallR = Math.max(tallR, heights[r]);
      water += tallR - heights[r--];
    }
  }
  return water;
}`,
    py: `def pooled_water(heights):
    l, r = 0, len(heights) - 1
    tall_l = tall_r = water = 0
    while l < r:
        if heights[l] < heights[r]:
            tall_l = max(tall_l, heights[l])
            water += tall_l - heights[l]
            l += 1
        else:
            tall_r = max(tall_r, heights[r])
            water += tall_r - heights[r]
            r -= 1
    return water` },

  // ── 9 · rooms for the meetings (intervals + a heap of end times) ──
  { id: "rooms-for-the-day", title: "How many rooms the day needs", aka: "Meeting Rooms II", lc: "meeting-rooms-ii", diff: "medium",
    pattern: "intervals", concepts: ["intervals", "heaps-and-priority-queues", "sorting"], covers: ["meeting-rooms-ii", "car-pooling", "my-calendar-ii", "minimum-number-of-arrows-to-burst-balloons", "divide-intervals-into-minimum-number-of-groups"],
    scenario: ["A coworking space takes bookings as `[start, end)` in minutes. A room is free again exactly at a meeting's end, so a meeting ending at 10 and one starting at 10 can share it.", "Before the day starts, the manager wants to know how many rooms to unlock — the least that fits every booking."],
    statement: ["Write `roomsNeeded(bookings)`: the fewest rooms so that no two overlapping bookings share one."],
    constraints: ["1 ≤ bookings.length ≤ 10⁴", "0 ≤ start < end ≤ 10⁶"], fn: "roomsNeeded", params: ["bookings"],
    explain: ["[0,30) overlaps both others; [5,10) and [15,20) don't overlap each other.", "Back to back can share."],
    tests: [{ args: [[[0, 30], [5, 10], [15, 20]]] }, { args: [[[7, 10], [10, 12]]] }, { args: [[[1, 5]]] }, { args: [[[1, 4], [2, 5], [3, 6], [4, 7]]] }, { args: [[[9, 10], [4, 9], [4, 17]]] }, { args: [[[1, 2], [1, 2], [1, 2]]] }],
    oracle: (b) => { let best = 0; for (const [s] of b) best = Math.max(best, b.filter(([x, y]) => x <= s && s < y).length); return best; },
    idea: ["**The turn.** The rooms needed is the most bookings running at the same moment. Turn every booking into two events — +1 at its start, −1 at its end — sort them by time (an end before a start at the same minute, so back-to-back rooms are reused), and sweep, keeping a running count. Its peak is the answer.", "The same works with a min-heap of end times: sort by start, free every room whose end ≤ this start, then take one."],
    time: "O(n log n)", space: "O(n)",
    walk: [W("Check every pair", "O(n²)"), W("Sort, then a heap of end times", "O(n log n)"), W("A sweep over start / end events", "O(n log n)")],
    teach: { learn: "The sweep line: replace intervals with start and end events, sort them, and walk time forward keeping a count.", realWorld: ["Room and resource booking, peak concurrent users, how many servers a batch of jobs needs, car-pool capacity."], foundations: "For intervals on a line, the fewest groups with no overlap inside a group equals the largest number overlapping at one point (interval graphs are 'perfect') — so the peak isn't just a lower bound, it's achievable." },
    js: `function roomsNeeded(bookings) {
  const events = [];
  for (const [s, e] of bookings) { events.push([s, 1]); events.push([e, -1]); }
  events.sort((a, b) => a[0] - b[0] || a[1] - b[1]);        // an end (−1) before a start at the same minute
  let now = 0, peak = 0;
  for (const [, d] of events) { now += d; peak = Math.max(peak, now); }
  return peak;
}`,
    py: `def rooms_needed(bookings):
    events = []
    for s, e in bookings:
        events.append((s, 1))
        events.append((e, -1))
    events.sort()
    now = peak = 0
    for _, d in events:
        now += d
        peak = max(peak, now)
    return peak` },

  // ── 10 · the top searches (counting + a ranked pick) ──
  { id: "top-searches-today", title: "Today's top searches", aka: "Top K Frequent Words", lc: "top-k-frequent-words", diff: "medium",
    pattern: "heaps-and-priority-queues", concepts: ["heaps-and-priority-queues", "arrays-and-hashing", "sorting"], covers: ["top-k-frequent-words", "top-k-frequent-elements", "sort-characters-by-frequency", "k-closest-points-to-origin"],
    scenario: ["A news site shows the day's `k` most searched words. Two words searched equally often are shown in alphabetical order, so the list never flickers between refreshes.", "The log has millions of searches but only a few thousand different words."],
    statement: ["Write `topSearches(words, k)`: the `k` most frequent words, most frequent first; ties alphabetical."],
    constraints: ["1 ≤ k ≤ number of different words"], fn: "topSearches", params: ["words", "k"],
    explain: ["rain ×3, sun ×2, then snow and wind ×1 — snow comes first alphabetically.", "All tied: alphabetical."],
    tests: [{ args: [["rain", "sun", "rain", "wind", "snow", "sun", "rain"], 3] }, { args: [["b", "a", "c"], 2] }, { args: [["x"], 1] }, { args: [["the", "day", "is", "sunny", "the", "the", "the", "sunny", "is", "is"], 4] }, { args: [["i", "love", "leetcode", "i", "love", "coding"], 2] }, { args: [["aa", "a", "aa", "a", "b"], 3] }],
    oracle: (w, k) => { const c = {}; for (const x of w) c[x] = (c[x] || 0) + 1; return Object.keys(c).sort((a, b) => c[b] - c[a] || (a < b ? -1 : 1)).slice(0, k); },
    idea: ["**Count first:** one pass with a table from word to count.", "**Then rank.** Sorting every distinct word is O(d log d). The turn: you only need `k` of them — keep a heap of size `k` whose top is the *weakest* of the current best (fewest searches, alphabetically last); a stronger word pushes it out. O(d log k).", "For a few thousand words a sort is fine and clearer; the heap wins when d is huge and k is small."],
    time: "O(n + d log k)", space: "O(d)",
    walk: [W("Count by re-scanning", "O(n·d)"), W("Count, then sort all", "O(n + d log d)"), W("Count, then a heap of k", "O(n + d log k)")],
    teach: { learn: "Count with a hash table, then select the top k with a bounded heap — a pairing that answers most 'top N' questions.", realWorld: ["Trending topics, the most frequent errors in a log, heavy hitters in network traffic, leaderboard snapshots."], foundations: "A heap keeps its smallest element on top in O(log k) per change; capping it at k means it never holds more than k. For streams too big to count exactly, sketches (Count-Min) approximate the same answer." },
    js: `function topSearches(words, k) {
  const count = new Map();
  for (const w of words) count.set(w, (count.get(w) || 0) + 1);
  return [...count.keys()]
    .sort((a, b) => count.get(b) - count.get(a) || (a < b ? -1 : a > b ? 1 : 0))
    .slice(0, k);
}`,
    py: `from collections import Counter

def top_searches(words, k):
    count = Counter(words)
    return sorted(count, key=lambda w: (-count[w], w))[:k]` },

  // ── 11 · how many names start like this (a prefix tree) ──
  { id: "names-starting-with", title: "How many names start like this", aka: "Implement Trie (Prefix Tree)", lc: "implement-trie-prefix-tree", diff: "medium",
    pattern: "tries", concepts: ["tries"], covers: ["implement-trie-prefix-tree", "count-prefixes-of-a-given-string", "sum-of-prefix-scores-of-strings", "search-suggestions-system", "design-add-and-search-words-data-structure"],
    scenario: ["A contacts app shows, as you type, how many saved names begin with what you've typed so far. The phone has tens of thousands of contacts and people type fast, so it can't read every name on every keystroke.", "Given the saved names and a list of typed beginnings, it wants the count for each."],
    statement: ["Write `countStarting(names, typed)`: for each string in `typed`, how many entries in `names` start with it (a name saved twice counts twice)."],
    constraints: ["1 ≤ names.length ≤ 2·10⁴", "lowercase letters"], fn: "countStarting", params: ["names", "typed"],
    explain: ["an → ana, anna, andy; ann → anna; b → bob; z → nothing.", ""],
    tests: [{ args: [["ana", "anna", "andy", "bob"], ["an", "ann", "b", "z"]] }, { args: [["x", "x"], ["x", "xy"]] }, { args: [["sam"], ["sam", "s", "samuel"]] }, { args: [["car", "card", "care", "cart", "cat", "dog"], ["car", "ca", "c", "d", "cart", "carts"]] }],
    oracle: (n, t) => t.map((p) => n.filter((x) => x.startsWith(p)).length),
    idea: ["**Checking every name** per keystroke is O(names · length).", "**The turn.** Store the names letter by letter in a tree where names sharing a beginning share a branch, and keep at each branch point a count of how many names pass through it. Then a typed beginning is answered by walking down its letters and reading the count — the time depends on what was typed, not on how many contacts there are."],
    time: "O(total letters + typed letters)", space: "O(total letters)",
    walk: [W("Check every name", "O(names · length) per query"), W("Sort, then binary search the range", "O(log names) per query"), W("A prefix tree with counts", "O(typed length) per query")],
    teach: { learn: "A trie (prefix tree): shared beginnings stored once, with per-node counts answering prefix questions in time proportional to the prefix.", realWorld: ["Autocomplete, IP routing tables (longest-prefix match), spell-check dictionaries, T9 and search suggestions."], foundations: "Each node is a prefix; the count at a node is the number of strings in its subtree. Sorting + binary search gives the same counts in O(log n) — the trie trades memory for independence from n." },
    js: `function countStarting(names, typed) {
  const root = { kids: {}, n: 0 };
  for (const name of names) {
    let node = root;
    for (const ch of name) { node = node.kids[ch] ||= { kids: {}, n: 0 }; node.n++; }
  }
  return typed.map((p) => {
    let node = root;
    for (const ch of p) { node = node.kids[ch]; if (!node) return 0; }
    return node.n;
  });
}`,
    py: `def count_starting(names, typed):
    root = {}
    for name in names:
        node = root
        for ch in name:
            node = node.setdefault(ch, {"#": 0})
            node["#"] += 1
    out = []
    for p in typed:
        node = root
        for ch in p:
            node = node.get(ch)
            if node is None:
                break
        out.append(0 if node is None else node["#"])
    return out` },

  // ── 12 · the biggest square tiles (number theory) ──
  { id: "biggest-square-tiles", title: "The biggest square tiles", aka: "Greatest Common Divisor", lc: "find-greatest-common-divisor-of-array", diff: "easy",
    pattern: "math-and-geometry", concepts: ["number-theory"], covers: ["find-greatest-common-divisor-of-array", "greatest-common-divisor-of-strings", "water-and-jug-problem", "x-of-a-kind-in-a-deck-of-cards", "fraction-addition-and-subtraction"],
    scenario: ["A tiler has a rectangular floor of `w` × `h` centimetres and wants to cover it with identical square tiles, no cutting, the biggest squares that work — fewer tiles, fewer joints.", "A 12 × 18 floor takes 6 cm tiles: 2 rows of 3. A 7 × 5 floor only works with 1 cm tiles."],
    statement: ["Write `squareTiles(w, h)`: return `[side, count]` — the largest whole-centimetre side that divides both `w` and `h`, and how many such tiles cover the floor."],
    constraints: ["1 ≤ w, h ≤ 10⁹"], fn: "squareTiles", params: ["w", "h"],
    explain: ["6 cm tiles, 2 × 3 of them.", "Only 1 cm divides both."],
    tests: [{ args: [12, 18] }, { args: [7, 5] }, { args: [10, 10] }, { args: [1, 1000] }, { args: [270, 192] }, { args: [1000000000, 999999999] }, { args: [48, 180] }],
    oracle: (w, h) => { let g = 1; for (let s = Math.min(w, h, 100000); s >= 1; s--) if (w % s === 0 && h % s === 0) { g = s; break; } if (Math.min(w, h) > 100000) { let a = w, b = h; while (b) [a, b] = [b, a % b]; g = a; } return [g, (w / g) * (h / g)]; },
    idea: ["**Try every side** from the smaller length down — up to 10⁹ tries.", "**The turn (Euclid, ~300 BC).** Any square side that divides both `w` and `h` also divides `w − h` — and so `w mod h`. So replace the bigger number by the remainder and repeat; the numbers shrink fast (at least halving every two steps) until one is 0. The other is the answer."],
    time: "O(log min(w, h))", space: "O(1)",
    walk: [W("Try every side", "O(min(w, h))"), W("Euclid's remainders", "O(log min(w, h))")],
    teach: { learn: "The greatest common divisor and Euclid's algorithm — the oldest algorithm still in daily use.", realWorld: ["Reducing fractions, aspect ratios (1920 × 1080 → 16:9), gear and schedule alignment (with its partner, the least common multiple), RSA key maths."], foundations: "gcd(a, b) = gcd(b, a mod b), because the common divisors of (a, b) and (b, a mod b) are the same set. Lamé's theorem bounds the steps by about 5 × the number of digits." },
    js: `function squareTiles(w, h) {
  let a = w, b = h;
  while (b) [a, b] = [b, a % b];
  return [a, (w / a) * (h / a)];
}`,
    py: `def square_tiles(w, h):
    a, b = w, h
    while b:
        a, b = b, a % b
    return [a, (w // a) * (h // a)]` },

  // ── 13 · courier routes around closed blocks (counting paths — DP over a grid) ──
  { id: "routes-around-roadworks", title: "Routes around the roadworks", aka: "Unique Paths II", lc: "unique-paths-ii", diff: "medium",
    pattern: "dynamic-programming", concepts: ["dynamic-programming", "combinatorics-and-probability", "matrix-and-grids"], covers: ["unique-paths-ii", "unique-paths", "minimum-path-sum", "dungeon-game", "number-of-paths-with-max-score"],
    scenario: ["A courier in a grid city only ever rides east or south (the one-way system), from the north-west corner to the south-east one. Some blocks are closed for roadworks (`#`). Every different route is a different chance to dodge traffic, so dispatch wants to know how many there are.", "With no roadworks a 3 × 3 city has 6 routes — you choose which 2 of the 4 moves go east."],
    statement: ["Write `routesAround(city)`: `city` is a list of equal-length strings, `.` open, `#` closed. Return the number of east/south routes from the top-left to the bottom-right square (0 if either is closed)."],
    constraints: ["1 ≤ rows, columns ≤ 100", "the answer fits in 2 · 10⁹"], fn: "routesAround", params: ["city"],
    explain: ["The closed middle block leaves 2 routes.", "A closed start: none."],
    tests: [{ args: [["...", ".#.", "..."]] }, { args: [["#.", ".."]] }, { args: [["...", "...", "..."]] }, { args: [["."]] }, { args: [[".....", ".#...", "...#.", "#...."]] }, { args: [["..", "##", ".."]] }],
    oracle: (g) => { const R = g.length, C = g[0].length; const f = (r, c) => (r >= R || c >= C || g[r][c] === "#" ? 0 : r === R - 1 && c === C - 1 ? 1 : f(r + 1, c) + f(r, c + 1)); return f(0, 0); },
    idea: ["**Counting by walking every route** doubles with each step.", "**The turn.** The routes into a square are the routes into the square above it plus the routes into the square to its left — nothing else can lead there. A closed square has 0. Fill the counts row by row; one row of numbers is enough."],
    time: "O(rows·cols)", space: "O(cols)",
    walk: [W("Walk every route", "exponential"), W("Counts per square, row by row", "O(rows·cols)")],
    teach: { learn: "Counting with dynamic programming: when every path into a cell comes through a few neighbours, the counts add.", realWorld: ["Counting network paths for redundancy, probability of reaching a state in a board game, lattice models in finance (binomial option pricing)."], foundations: "With no closed blocks the answer is the binomial coefficient C(rows + cols − 2, rows − 1) — choosing which moves go south. Pascal's rule C(n, k) = C(n−1, k−1) + C(n−1, k) is exactly the 'above plus left' step." },
    js: `function routesAround(city) {
  const C = city[0].length;
  const row = Array(C).fill(0);
  row[0] = 1;
  for (const line of city)
    for (let c = 0; c < C; c++) row[c] = line[c] === "#" ? 0 : row[c] + (c ? row[c - 1] : 0);
  return row[C - 1];
}`,
    py: `def routes_around(city):
    C = len(city[0])
    row = [1] + [0] * (C - 1)
    for line in city:
        for c in range(C):
            row[c] = 0 if line[c] == "#" else row[c] + (row[c - 1] if c else 0)
    return row[C - 1]` },

  // ── 14 · the last token (game theory — winning and losing positions) ──
  { id: "last-token-wins", title: "Who takes the last token", aka: "Nim Game", lc: "nim-game", diff: "medium",
    pattern: "dynamic-programming", concepts: ["game-theory", "dynamic-programming"], covers: ["nim-game", "stone-game-iv", "divisor-game", "can-i-win", "predict-the-winner"],
    scenario: ["Two people share a pile of `n` tokens. They take turns; on a turn you must take one of the allowed amounts in `moves` (say 1, 3 or 4) — never more than is left. Whoever takes the last token wins; whoever can't move loses.", "You move first. Both of you play perfectly. Should you take the bet?"],
    statement: ["Write `firstPlayerWins(n, moves)`: `true` if the player to move first can force a win from a pile of `n`, else `false`."],
    constraints: ["0 ≤ n ≤ 10⁴", "1 ≤ moves.length ≤ 10", "1 ≤ each move ≤ 100"], fn: "firstPlayerWins", params: ["n", "moves"],
    explain: ["Take 3 and leave 2: whatever they take (1), you take the last.", "With moves 1–3, a pile of 4 loses: whatever you take, they finish it."],
    tests: [{ args: [5, [1, 3, 4]] }, { args: [4, [1, 2, 3]] }, { args: [0, [1]] }, { args: [7, [1, 3, 4]] }, { args: [17, [2, 5]] }, { args: [100, [1, 2, 3]] }, { args: [1, [2]] }, { args: [30, [1, 4, 9]] }],
    oracle: (n, moves) => { const memo = new Map(); const win = (k) => { if (memo.has(k)) return memo.get(k); const r = moves.some((m) => m <= k && !win(k - m)); memo.set(k, r); return r; }; for (let k = 0; k <= n; k++) win(k); return win(n); },
    idea: ["**The turn.** A pile is *winning* for the player to move if some allowed move leaves the other player a *losing* pile. A pile with no legal move is losing. That defines every pile from the bottom up: 0 is losing, then 1, 2, 3… each looks only at smaller piles.", "Fill a table of win / lose from 0 to n."],
    time: "O(n · moves)", space: "O(n)",
    walk: [W("Play out every game", "exponential"), W("Win / lose for every pile, bottom up", "O(n · moves)")],
    teach: { learn: "Winning and losing positions: in a two-player game of perfect information with no draws, every position is one or the other, decided by its successors.", realWorld: ["Game AI and puzzle solvers, adversarial planning (minimax), negotiation and auction strategy, the theory behind combinatorial games."], foundations: "Zermelo's theorem: finite perfect-information games have a determined outcome. The Sprague–Grundy theorem extends this to sums of games — every position gets a number (its 'nimber'), and positions combine by XOR." },
    js: `function firstPlayerWins(n, moves) {
  const wins = Array(n + 1).fill(false);
  for (let k = 1; k <= n; k++) wins[k] = moves.some((m) => m <= k && !wins[k - m]);
  return wins[n];
}`,
    py: `def first_player_wins(n, moves):
    wins = [False] * (n + 1)
    for k in range(1, n + 1):
        wins[k] = any(m <= k and not wins[k - m] for m in moves)
    return wins[n]` },

  // ── 15 · replay the ledger (simulation with rules) ──
  { id: "replay-the-ledger", title: "Replay the bank's ledger", aka: "Simple Bank System", lc: "simple-bank-system", diff: "medium",
    pattern: "state-machines-and-parsing", concepts: ["simulation", "state-machines-and-parsing"], covers: ["simple-bank-system", "design-an-atm-machine", "design-parking-system", "baseball-game", "crawler-log-folder"],
    scenario: ["A small bank's overnight job replays the day's commands against the opening balances. Accounts are numbered 1 to n. Each command is one of `deposit a x`, `withdraw a x` or `transfer a b x`.", "A command that names an account that doesn't exist, or would take an account below zero, is refused and changes nothing — the job keeps going and reports which commands it refused."],
    statement: ["Write `replayLedger(balances, commands)`: `balances[i]` is account i + 1's opening balance; each command is a string. Return `[finalBalances, refused]` where `refused` lists the positions (from 0) of the refused commands."],
    constraints: ["1 ≤ n ≤ 10⁵", "0 ≤ amounts ≤ 10¹²"], fn: "replayLedger", params: ["balances", "commands"],
    explain: ["The withdraw of 30 from account 2 (holding 20) is refused.", ""],
    tests: [{ args: [[10, 20], ["deposit 1 5", "withdraw 2 30", "transfer 1 2 15"]] }, { args: [[0], ["withdraw 1 1", "deposit 2 5", "deposit 1 3"]] }, { args: [[100, 0, 50], ["transfer 1 3 100", "transfer 3 2 150", "transfer 2 4 1", "withdraw 2 150"]] }, { args: [[5], []] }, { args: [[7, 7], ["transfer 1 1 7", "transfer 2 1 8", "withdraw 1 14"]] }],
    oracle: (b0, cmds) => { const b = [...b0], bad = []; cmds.forEach((c, i) => { const [op, ...r] = c.split(" "); const v = r.map(Number); const ok = (a) => a >= 1 && a <= b.length; if (op === "deposit" && ok(v[0])) b[v[0] - 1] += v[1]; else if (op === "withdraw" && ok(v[0]) && b[v[0] - 1] >= v[1]) b[v[0] - 1] -= v[1]; else if (op === "transfer" && ok(v[0]) && ok(v[1]) && b[v[0] - 1] >= v[2]) { b[v[0] - 1] -= v[2]; b[v[1] - 1] += v[2]; } else bad.push(i); }); return [b, bad]; },
    idea: ["There's no trick to find — the work is getting **every rule** right, in the right order: parse the command, check every account it names exists, check the source can cover it, and only then change anything.", "**Check everything first, then write** — so a refused transfer can never leave half its change behind. (A transfer to the same account is allowed and changes nothing.)"],
    time: "O(commands)", space: "O(n)",
    walk: [W("Change as you go", "half-done transfers"), W("Validate, then apply", "O(commands)")],
    teach: { learn: "Simulation: model the system's state and apply each event by its rules — the skill is a clear order of checks and no partial updates.", realWorld: ["Payment ledgers, inventory and order systems, replaying an event log to rebuild state (event sourcing), interpreters."], foundations: "Atomicity: an operation either happens completely or not at all — the 'A' in a database's ACID. Validating before mutating is the in-memory version of a transaction." },
    js: `function replayLedger(balances, commands) {
  const b = [...balances], refused = [];
  const has = (a) => Number.isInteger(a) && a >= 1 && a <= b.length;
  commands.forEach((line, i) => {
    const [op, ...rest] = line.split(" ");
    const v = rest.map(Number);
    if (op === "deposit" && has(v[0])) b[v[0] - 1] += v[1];
    else if (op === "withdraw" && has(v[0]) && b[v[0] - 1] >= v[1]) b[v[0] - 1] -= v[1];
    else if (op === "transfer" && has(v[0]) && has(v[1]) && b[v[0] - 1] >= v[2]) { b[v[0] - 1] -= v[2]; b[v[1] - 1] += v[2]; }
    else refused.push(i);
  });
  return [b, refused];
}`,
    py: `def replay_ledger(balances, commands):
    b = list(balances)
    refused = []
    has = lambda a: 1 <= a <= len(b)
    for i, line in enumerate(commands):
        op, *rest = line.split(" ")
        v = [int(x) for x in rest]
        if op == "deposit" and has(v[0]):
            b[v[0] - 1] += v[1]
        elif op == "withdraw" and has(v[0]) and b[v[0] - 1] >= v[1]:
            b[v[0] - 1] -= v[1]
        elif op == "transfer" and has(v[0]) and has(v[1]) and b[v[0] - 1] >= v[2]:
            b[v[0] - 1] -= v[2]
            b[v[1] - 1] += v[2]
        else:
            refused.append(i)
    return [b, refused]` },

  // ── 16 · the label printer's spiral (matrix walking) ──
  { id: "spiral-label-printer", title: "The label printer's spiral", aka: "Spiral Matrix", lc: "spiral-matrix", diff: "medium",
    pattern: "math-and-geometry", concepts: ["matrix-and-grids"], covers: ["spiral-matrix", "spiral-matrix-ii", "rotate-image", "set-matrix-zeroes", "diagonal-traverse"],
    scenario: ["A label printer's head starts at the top-left of a sheet of cells and prints along the top edge, then down the right edge, back along the bottom, up the left — and keeps winding inward until every cell is printed once.", "Given the sheet's contents, what order does it print them in?"],
    statement: ["Write `printOrder(sheet)`: `sheet` is a list of equal-length rows. Return every value in clockwise spiral order from the top-left."],
    constraints: ["1 ≤ rows, columns ≤ 100"], fn: "printOrder", params: ["sheet"],
    explain: ["Top 1 2 3, down 6 9, back 8 7, up 4, then 5.", ""],
    tests: [{ args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]] }, { args: [[[1, 2, 3, 4]]] }, { args: [[[1], [2], [3]]] }, { args: [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]] }, { args: [[[7]]] }, { args: [[[1, 2], [3, 4], [5, 6], [7, 8]]] }],
    oracle: (m) => { const R = m.length, C = m[0].length, seen = m.map(r => r.map(() => false)), out = []; let r = 0, c = 0, d = 0; const D = [[0, 1], [1, 0], [0, -1], [-1, 0]]; for (let k = 0; k < R * C; k++) { out.push(m[r][c]); seen[r][c] = true; let [a, b] = [r + D[d][0], c + D[d][1]]; if (a < 0 || b < 0 || a >= R || b >= C || seen[a][b]) { d = (d + 1) % 4; [a, b] = [r + D[d][0], c + D[d][1]]; } r = a; c = b; } return out; },
    idea: ["**The turn.** Keep four edges — top, bottom, left, right — of the part not yet printed. Print the top row left to right and move the top edge down; the right column top to bottom and move the right edge in; then the bottom row (if any rows are left) and the left column (if any columns are left). Stop when the edges cross.", "The 'if any are left' checks are where single rows and columns go wrong."],
    time: "O(rows·cols)", space: "O(1) beyond the output",
    walk: [W("Walk and turn at visited cells", "O(rows·cols) extra"), W("Four shrinking edges", "O(1) extra")],
    teach: { learn: "Walking a matrix by boundaries: keep the invariant 'the unprinted part is the rectangle inside these four edges'.", realWorld: ["Image processing (rotations, borders), printing and plotting heads, rendering tiles in order, memory layouts for matrices."], foundations: "A loop invariant — a statement true before and after each pass — is how you prove such a walk visits every cell once: each pass removes one ring and the invariant still describes what's left." },
    js: `function printOrder(sheet) {
  const out = [];
  let top = 0, bottom = sheet.length - 1, left = 0, right = sheet[0].length - 1;
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) out.push(sheet[top][c]);
    top++;
    for (let r = top; r <= bottom; r++) out.push(sheet[r][right]);
    right--;
    if (top <= bottom) { for (let c = right; c >= left; c--) out.push(sheet[bottom][c]); bottom--; }
    if (left <= right) { for (let r = bottom; r >= top; r--) out.push(sheet[r][left]); left++; }
  }
  return out;
}`,
    py: `def print_order(sheet):
    out = []
    top, bottom, left, right = 0, len(sheet) - 1, 0, len(sheet[0]) - 1
    while top <= bottom and left <= right:
        for c in range(left, right + 1):
            out.append(sheet[top][c])
        top += 1
        for r in range(top, bottom + 1):
            out.append(sheet[r][right])
        right -= 1
        if top <= bottom:
            for c in range(right, left - 1, -1):
                out.append(sheet[bottom][c])
            bottom -= 1
        if left <= right:
            for r in range(bottom, top - 1, -1):
                out.append(sheet[r][left])
            left += 1
    return out` },

  // ── 17 · the cable you can't lose (bridges in a graph) ──
  { id: "cables-you-cant-lose", title: "The cables you can't afford to lose", aka: "Critical Connections in a Network", lc: "critical-connections-in-a-network", diff: "hard",
    pattern: "graphs-bfs-and-dfs", concepts: ["graph-structure", "graphs-bfs-and-dfs"], covers: ["critical-connections-in-a-network", "find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree", "minimum-number-of-days-to-disconnect-island"],
    scenario: ["A campus network links `n` buildings (0 to n − 1) with cables, each joining two buildings. Today every building can reach every other, possibly through others. The facilities team wants the list of cables where a single cut — a digger, a rat — would leave some buildings unable to reach the rest.", "Those cables get a second, redundant run. Every other cable already has a way around it."],
    statement: ["Write `cablesYouCantLose(n, cables)`: return every cable `[a, b]` whose removal disconnects the network, each written smaller building first, the list sorted."],
    constraints: ["2 ≤ n ≤ 10⁵", "n − 1 ≤ cables.length ≤ 10⁵", "the network starts connected; no cable repeats"], fn: "cablesYouCantLose", params: ["n", "cables"],
    explain: ["0, 1 and 2 form a loop — any one cable has a way round; the cable to 3 doesn't.", "A chain: every cable matters."],
    tests: [{ args: [4, [[0, 1], [1, 2], [2, 0], [1, 3]]] }, { args: [3, [[0, 1], [1, 2]]] }, { args: [2, [[0, 1]]] }, { args: [5, [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 2]]] }, { args: [6, [[0, 1], [1, 2], [2, 0], [1, 3], [3, 4], [4, 5], [5, 3]]] }, { args: [7, [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [4, 5], [4, 6]]] }],
    oracle: (n, cables) => { const ok = (skip) => { const adj = Array.from({ length: n }, () => []); cables.forEach(([a, b], i) => { if (i !== skip) { adj[a].push(b); adj[b].push(a); } }); const seen = new Set([0]), st = [0]; while (st.length) for (const w of adj[st.pop()]) if (!seen.has(w)) { seen.add(w); st.push(w); } return seen.size === n; }; return cables.map((c, i) => [c, i]).filter(([, i]) => !ok(i)).map(([[a, b]]) => [Math.min(a, b), Math.max(a, b)]).sort((x, y) => x[0] - y[0] || x[1] - y[1]); },
    idea: ["**Cut each cable and re-check** the whole network: O(cables · (n + cables)).", "**The turn.** Walk the network depth first, stamping each building with the time you first reach it. For each building, also work out the *earliest* stamp it can get back to using the walk's own cables downward plus one cable that jumps back up. If a child can't get back to its parent's stamp or earlier without the cable between them, that cable is the only way — a bridge.", "One walk, every building and cable once."],
    time: "O(n + cables)", space: "O(n + cables)",
    walk: [W("Cut each cable, re-check", "O(e · (n + e))"), W("One depth-first walk with 'earliest reachable' stamps", "O(n + e)")],
    teach: { learn: "Bridges (and their cousins, articulation points) found in one depth-first walk — Tarjan's low-link idea.", realWorld: ["Network and power-grid resilience, finding single points of failure in a service mesh, road networks before closures."], foundations: "In a depth-first walk every non-tree edge joins a node to one of its ancestors, so 'the lowest stamp reachable from this subtree' tells you exactly whether the subtree has a way around its tree edge." },
    js: `function cablesYouCantLose(n, cables) {
  const adj = Array.from({ length: n }, () => []);
  cables.forEach(([a, b], i) => { adj[a].push([b, i]); adj[b].push([a, i]); });
  const stamp = Array(n).fill(-1), low = Array(n).fill(0), out = [];
  let clock = 0;
  // an explicit stack so a long chain can't overflow the call stack
  const stack = [[0, -1, 0]];
  stamp[0] = low[0] = clock++;
  while (stack.length) {
    const top = stack[stack.length - 1], [v, viaEdge] = top;
    if (top[2] < adj[v].length) {
      const [w, e] = adj[v][top[2]++];
      if (e === viaEdge) continue;
      if (stamp[w] === -1) { stamp[w] = low[w] = clock++; stack.push([w, e, 0]); }
      else low[v] = Math.min(low[v], stamp[w]);
    } else {
      stack.pop();
      if (stack.length) {
        const u = stack[stack.length - 1][0];
        low[u] = Math.min(low[u], low[v]);
        if (low[v] > stamp[u]) out.push([Math.min(u, v), Math.max(u, v)]);
      }
    }
  }
  return out.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
}`,
    py: `def cables_you_cant_lose(n, cables):
    adj = [[] for _ in range(n)]
    for i, (a, b) in enumerate(cables):
        adj[a].append((b, i))
        adj[b].append((a, i))
    stamp, low, out = [-1] * n, [0] * n, []
    clock = 1
    stamp[0] = low[0] = 0
    stack = [[0, -1, 0]]
    while stack:
        top = stack[-1]
        v, via = top[0], top[1]
        if top[2] < len(adj[v]):
            w, e = adj[v][top[2]]
            top[2] += 1
            if e == via:
                continue
            if stamp[w] == -1:
                stamp[w] = low[w] = clock
                clock += 1
                stack.append([w, e, 0])
            else:
                low[v] = min(low[v], stamp[w])
        else:
            stack.pop()
            if stack:
                u = stack[-1][0]
                low[u] = min(low[u], low[v])
                if low[v] > stamp[u]:
                    out.append([min(u, v), max(u, v)])
    return sorted(out)` },

  // ── 18 · placing the interns (bipartite matching — augmenting paths) ──
  { id: "placing-the-interns", title: "Placing the interns", aka: "Maximum Bipartite Matching", lc: "maximum-number-of-accepted-invitations", diff: "hard",
    pattern: "graphs-bfs-and-dfs", concepts: ["network-flow-and-matching", "graphs-bfs-and-dfs"], covers: ["maximum-number-of-accepted-invitations", "maximum-students-taking-exam", "campus-bikes-ii", "minimum-xor-sum-of-two-arrays"],
    scenario: ["A company has `m` interns and `t` teams, each team taking at most one intern this term. Each intern listed the teams they'd be happy on. HR wants as many interns placed as possible — on a team they listed.", "Placing greedily fails: give the first intern their first choice, and you may have taken the only team the next intern would accept. Sometimes the fix is to move someone already placed."],
    statement: ["Write `mostPlaced(t, wants)`: `wants[i]` lists the teams (0 to t − 1) intern `i` accepts. Return the largest number of interns that can be placed, one per team."],
    constraints: ["1 ≤ interns, teams ≤ 200"], fn: "mostPlaced", params: ["t", "wants"],
    explain: ["Intern 0 takes team 1 so intern 1 can have team 0, and intern 2 gets team 2.", "Both want only team 0."],
    tests: [{ args: [3, [[0, 1], [0], [1, 2]]] }, { args: [1, [[0], [0]]] }, { args: [2, [[], [1]]] }, { args: [4, [[0, 1, 2, 3], [0], [0], [1]]] }, { args: [3, [[2], [0, 2], [0, 1, 2], [1]]] }, { args: [5, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0]]] }],
    oracle: (t, wants) => { let best = 0; const used = Array(t).fill(false); const go = (i, placed) => { if (placed + (wants.length - i) <= best) return; if (i === wants.length) { best = Math.max(best, placed); return; } for (const team of wants[i]) if (!used[team]) { used[team] = true; go(i + 1, placed + 1); used[team] = false; } go(i + 1, placed); }; go(0, 0); return best; },
    idea: ["**Greedy first choices** can block a later intern for good.", "**The turn.** Place interns one at a time. For the next intern, try each team they accept: if it's free, take it; if it's taken, ask the intern holding it to *move* to another team they accept — recursively, never revisiting a team in this attempt. A successful chain of moves (an 'augmenting path') places one more intern without unplacing anyone.", "When no chain exists for an intern, they can't be added without losing someone — and the total so far is still the best possible."],
    time: "O(interns · edges)", space: "O(interns + teams)",
    walk: [W("Greedy first choice", "fast, sometimes wrong"), W("Every assignment", "exponential"), W("Augmenting chains of moves", "O(V · E)")],
    teach: { learn: "Bipartite matching by augmenting paths (Kuhn's algorithm) — the gateway to network flow.", realWorld: ["Assigning interns, shifts, reviewers to papers, ride requests to drivers, jobs to machines; residency matching variants."], foundations: "Berge's lemma: a matching is maximum exactly when no augmenting path exists. König's theorem ties it to covers; max-flow / min-cut generalises it (each intern a unit of flow from a source, each team a unit to a sink)." },
    js: `function mostPlaced(t, wants) {
  const holder = Array(t).fill(-1);                       // team → the intern placed there
  const tryPlace = (i, seen) => {
    for (const team of wants[i]) {
      if (seen[team]) continue;
      seen[team] = true;
      if (holder[team] === -1 || tryPlace(holder[team], seen)) { holder[team] = i; return true; }
    }
    return false;
  };
  let placed = 0;
  for (let i = 0; i < wants.length; i++) if (tryPlace(i, Array(t).fill(false))) placed++;
  return placed;
}`,
    py: `def most_placed(t, wants):
    holder = [-1] * t

    def try_place(i, seen):
        for team in wants[i]:
            if seen[team]:
                continue
            seen[team] = True
            if holder[team] == -1 or try_place(holder[team], seen):
                holder[team] = i
                return True
        return False

    return sum(1 for i in range(len(wants)) if try_place(i, [False] * t))` },
];
