// ⭐ 47s P4 · batch v6 — the last missing rungs (docs/COVERAGE.md §1) so every runnable concept has scenario items at easy,
// medium and hard. The owner's 12-01 format, draft's own words: a scenario that never names the idea · the task · what it
// teaches, where it's used, its foundations · code on every item. No LeetCode text; no model (D190). Every expected answer
// comes from a slow `oracle` written a different way (a design item's from a slow reference class through `designCase`).
import { fromTree } from "../../shared/playgroundHarness.js";

const W = (name, time, line = "") => ({ name, time, line });
const T = (learn, realWorld, foundations) => ({ learn, realWorld: [realWorld], foundations });

function designCase(Make, ops, args) {
  let o = null;
  const expected = ops.map((op, i) => {
    if (i === 0) { o = new Make(...args[0]); return null; }
    const r = o[op](...args[i]);
    return r === undefined ? null : r;
  });
  return { ops, args, expected };
}
class SlowLot { constructor(b, m, s) { this.left = [0, b, m, s]; } park(kind) { if (this.left[kind] > 0) { this.left[kind]--; return true; } return false; } }
class SlowUsage {
  constructor(cap) { this.cap = cap; this.e = new Map(); this.tick = 0; }
  get(k) { const x = this.e.get(k); if (!x) return -1; x.f++; x.t = ++this.tick; return x.v; }
  put(k, v) {
    const x = this.e.get(k);
    if (x) { x.v = v; x.f++; x.t = ++this.tick; return; }
    if (this.e.size >= this.cap) { let worst = null; for (const [key, y] of this.e) if (!worst || y.f < worst[1].f || (y.f === worst[1].f && y.t < worst[1].t)) worst = [key, y]; this.e.delete(worst[0]); }
    this.e.set(k, { v, f: 1, t: ++this.tick });
  }
}
const HEAP_JS = `class Heap {
  constructor(less) { this.a = []; this.less = less; }
  get size() { return this.a.length; }
  push(v) {
    const a = this.a; a.push(v);
    for (let i = a.length - 1; i > 0; ) { const p = (i - 1) >> 1; if (!this.less(a[i], a[p])) break; [a[i], a[p]] = [a[p], a[i]]; i = p; }
  }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      for (let i = 0; ; ) {
        const l = 2 * i + 1, r = l + 1; let m = i;
        if (l < a.length && this.less(a[l], a[m])) m = l;
        if (r < a.length && this.less(a[r], a[m])) m = r;
        if (m === i) break;
        [a[i], a[m]] = [a[m], a[i]]; i = m;
      }
    }
    return top;
  }
}`;

export const PROBLEMS_G = [
  // ══ EASY ══
  { id: "where-the-trip-ends", title: "Where the trip ends", aka: "Destination City", lc: "destination-city", diff: "easy",
    pattern: "topological-sort", concepts: ["topological-sort", "arrays-and-hashing"], covers: ["destination-city", "find-the-town-judge"],
    scenario: ["A travel agent's printer jammed and the tickets of a one-way trip came out shuffled. Each ticket is [from, to]. The trip never visits a city twice, so it has exactly one city you fly into and never leave: the destination."],
    statement: ["Write `lastStop(tickets)`: return the city that appears as a `to` and never as a `from`."],
    constraints: ["1 ≤ tickets.length ≤ 100"], fn: "lastStop", params: ["tickets"],
    explain: ["London → New York → Lima → Sao Paulo.", "B → C → D → A: A."],
    tests: [{ args: [[["London", "New York"], ["New York", "Lima"], ["Lima", "Sao Paulo"]]] }, { args: [[["B", "C"], ["D", "B"], ["C", "A"]]] }, { args: [[["A", "Z"]]] }, { args: [[["x", "y"], ["w", "x"], ["y", "z"], ["v", "w"]]] }],
    oracle: (t) => { for (const [, to] of t) if (!t.some(([f]) => f === to)) return to; return ""; },
    idea: ["**For each arrival city, check every ticket** for a departure: O(n²).", "**The turn.** Put every departure city in a set; the arrival city not in the set is the end. In dependency terms, it's the one stop with nothing after it."],
    time: "O(n)", space: "O(n)", walk: [W("Check every ticket per city", "O(n²)"), W("A set of departures", "O(n)")],
    teach: T("In any chain of 'this comes before that', the end is the item that nothing comes after — the first thing an ordering by dependencies looks for (from the other end).", "Finding the final step in a workflow, the leaf services in a call chain, and sinks in data pipelines.", "A path's last vertex has out-degree 0; every other vertex on it has out-degree exactly 1. Counting out-degrees (here, a set of sources) identifies it in one pass."),
    js: `function lastStop(tickets) {
  const leaves = new Set(tickets.map((t) => t[0]));
  for (const [, to] of tickets) if (!leaves.has(to)) return to;
  return "";
}`,
    py: `def last_stop(tickets):
    leaves = {f for f, _ in tickets}
    for _, to in tickets:
        if to not in leaves:
            return to
    return ""` },

  { id: "in-the-same-group", title: "In the same group?", aka: "Find if Path Exists in Graph", lc: "find-if-path-exists-in-graph", diff: "easy",
    pattern: "union-find", concepts: ["union-find"], covers: ["find-if-path-exists-in-graph", "number-of-provinces"],
    scenario: ["A messaging app links users who have chatted. Two users are in the same circle if they are linked directly or through a chain of links. Moderation asks a batch of questions: are these two in the same circle?"],
    statement: ["Write `sameCircle(n, links, asks)`: users are `0 … n−1`, `links[i] = [a, b]` links two users, `asks[j] = [x, y]`. Return, for each ask, whether `x` and `y` are in the same circle."],
    constraints: ["1 ≤ n ≤ 10⁴", "0 ≤ links.length, asks.length ≤ 10⁴"], fn: "sameCircle", params: ["n", "links", "asks"],
    explain: ["0–1 linked; 1 and 2 not; 3–2 linked.", "A user is always in their own circle."],
    tests: [{ args: [4, [[0, 1], [2, 3]], [[0, 1], [1, 2], [3, 2]]] }, { args: [1, [], [[0, 0]]] }, { args: [5, [[0, 1], [1, 2], [3, 4]], [[0, 2], [2, 4], [3, 4], [0, 0]]] }, { args: [6, [[0, 5], [5, 4], [1, 2]], [[0, 4], [4, 1], [2, 1], [3, 3], [3, 0]]] }],
    oracle: (n, links, asks) => asks.map(([x, y]) => { const seen = new Set([x]), todo = [x]; while (todo.length) { const u = todo.pop(); for (const [a, b] of links) for (const [p, q] of [[a, b], [b, a]]) if (p === u && !seen.has(q)) { seen.add(q); todo.push(q); } } return seen.has(y); }),
    idea: ["**Explore from x for every ask**: O(asks · links).", "**The turn.** Join the circles once, as the links come: each user points at a representative, joining two circles moves one pointer. An ask is then 'same representative?' — almost O(1)."],
    time: "O((links + asks) · α(n))", space: "O(n)", walk: [W("Explore per ask", "O(asks · links)"), W("Join once, compare representatives", "≈ O(links + asks)")],
    teach: T("When many 'are these connected?' questions follow one set of links, build the groups once with union-find and answer each in near-constant time.", "Social-graph circles, network connectivity checks, de-duplicating records, and grouping pixels in image segmentation.", "Representatives with path shortening make each find near-O(1) (inverse Ackermann); 'same group' is find(x) === find(y)."),
    js: `function sameCircle(n, links, asks) {
  const rep = Array.from({ length: n }, (_, i) => i);
  const find = (x) => { while (rep[x] !== x) { rep[x] = rep[rep[x]]; x = rep[x]; } return x; };
  for (const [a, b] of links) rep[find(a)] = find(b);
  return asks.map(([x, y]) => find(x) === find(y));
}`,
    py: `def same_circle(n, links, asks):
    rep = list(range(n))
    def find(x):
        while rep[x] != x:
            rep[x] = rep[rep[x]]
            x = rep[x]
        return x
    for a, b in links:
        rep[find(a)] = find(b)
    return [find(x) == find(y) for x, y in asks]` },

  { id: "fewest-hops-between-stations", title: "Fewest hops between stations", aka: "Shortest Path in an Unweighted Network", lc: "open-the-lock", diff: "easy",
    pattern: "shortest-paths-and-spanning-trees", concepts: ["shortest-paths-and-spanning-trees", "graphs-bfs-and-dfs"], covers: ["minimum-genetic-mutation", "open-the-lock"],
    scenario: ["A metro map links stations by direct lines (both ways). A rider asks the journey planner for the fewest hops from one station to another, counting each ride between neighbouring stations as one hop."],
    statement: ["Write `fewestHops(n, lines, start, goal)`: stations are `0 … n−1`, `lines[i] = [a, b]` joins two stations. Return the fewest hops from `start` to `goal`, or `−1` if it can't be reached."],
    constraints: ["1 ≤ n ≤ 10⁴"], fn: "fewestHops", params: ["n", "lines", "start", "goal"],
    explain: ["0 → 4 → 3 → 5.", "Station 2 has no lines."],
    tests: [{ args: [6, [[0, 1], [1, 2], [2, 3], [0, 4], [4, 3], [3, 5]], 0, 5] }, { args: [3, [[0, 1]], 0, 2] }, { args: [1, [], 0, 0] }, { args: [4, [[0, 1], [1, 2], [2, 3], [3, 0]], 0, 2] }, { args: [7, [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [4, 5], [5, 6], [2, 6]], 1, 6] }],
    oracle: (n, lines, start, goal) => { const d = new Array(n).fill(Infinity); d[start] = 0; for (let r = 0; r < n; r++) for (const [a, b] of lines) { if (d[a] + 1 < d[b]) d[b] = d[a] + 1; if (d[b] + 1 < d[a]) d[a] = d[b] + 1; } return d[goal] === Infinity ? -1 : d[goal]; },
    idea: ["**Try every route**: exponential.", "**The turn.** Visit stations in rings: first the start, then everything one hop away, then everything two hops away … The first time `to` appears, that ring number is the answer, because every shorter ring has already been searched."],
    time: "O(n + lines)", space: "O(n)", walk: [W("Every route", "exponential"), W("Rings outward from the start", "O(n + lines)")],
    teach: T("When every step costs the same, exploring in rings (breadth first) finds shortest paths with no priority queue — the simplest shortest-path algorithm.", "Journey planners counting changes, social 'degrees of separation', network hop counts, and puzzle solvers (fewest moves).", "Ring k holds exactly the stations at distance k: by induction, a station first reached from ring k − 1 can't be reached in fewer than k hops."),
    js: `function fewestHops(n, lines, start, goal) {
  const next = Array.from({ length: n }, () => []);
  for (const [a, b] of lines) { next[a].push(b); next[b].push(a); }
  const dist = new Array(n).fill(-1);
  dist[start] = 0;
  const ring = [start];
  for (let h = 0; h < ring.length; h++) {
    const u = ring[h];
    if (u === goal) return dist[u];
    for (const v of next[u]) if (dist[v] < 0) { dist[v] = dist[u] + 1; ring.push(v); }
  }
  return -1;
}`,
    py: `from collections import deque

def fewest_hops(n, lines, start, goal):
    nxt = [[] for _ in range(n)]
    for a, b in lines:
        nxt[a].append(b)
        nxt[b].append(a)
    dist = [-1] * n
    dist[start] = 0
    q = deque([start])
    while q:
        u = q.popleft()
        if u == goal:
            return dist[u]
        for v in nxt[u]:
            if dist[v] < 0:
                dist[v] = dist[u] + 1
                q.append(v)
    return -1` },

  { id: "can-everyone-get-a-shift", title: "Can everyone get a shift?", aka: "Bipartite Matching (perfect)", lc: "maximum-number-of-accepted-invitations", diff: "easy",
    pattern: "network-flow-and-matching", concepts: ["network-flow-and-matching", "backtracking"], covers: ["maximum-number-of-accepted-invitations"],
    scenario: ["A café has a handful of weekend shifts and a few part-timers. Each part-timer has said which shifts they could do. Each shift needs one person and nobody does two. Can everyone be given one of the shifts they offered?"],
    statement: ["Write `everyoneGetsOne(offers, shifts)`: `offers[i]` lists the shift numbers (0 … shifts−1) person `i` could do. Return whether every person can get a different shift from their own list."],
    constraints: ["1 ≤ offers.length ≤ 200", "1 ≤ shifts ≤ 200"], fn: "everyoneGetsOne", params: ["offers", "shifts"],
    explain: ["0 → shift 1, 1 → shift 0, 2 → shift 2.", "Two people, one shift between them."],
    tests: [{ args: [[[0, 1], [0], [1, 2]], 3] }, { args: [[[0], [0]], 1] }, { args: [[[0, 1], [0, 1], [0, 1]], 2] }, { args: [[[]], 1] }, { args: [[[2], [0, 2], [1]], 3] }, { args: [[[1], [0, 1]], 2] }, { args: [[[0, 1, 2], [0], [0, 1], [3]], 4] }],
    oracle: (offers, shifts) => { const used = new Array(shifts).fill(false); const go = (i) => { if (i === offers.length) return true; for (const s of offers[i]) if (!used[s]) { used[s] = true; if (go(i + 1)) return true; used[s] = false; } return false; }; return go(0); },
    idea: ["**Try every assignment**: exponential in the worst case.", "**The turn.** Seat people one at a time. If someone's shifts are all taken, see whether the person holding one of them could move to another of THEIR shifts — and so on down the chain. Each person's chain search is one walk; if no chain frees a shift, the answer is no."],
    time: "O(people · edges)", space: "O(people + shifts)", walk: [W("Every assignment", "exponential"), W("Seat each, re-route along a chain if blocked", "O(V · E)")],
    teach: T("Matching people to slots is solved by 'augmenting paths': when a slot is taken, ask its holder to move along a chain, freeing one slot at the end.", "Shift rostering, assigning reviewers to papers, students to projects, and ad slots to bidders.", "Berge's lemma: a matching is maximum iff no augmenting path exists. Each search either grows the matching by one or proves this person can't be seated, so n searches decide it."),
    js: `function everyoneGetsOne(offers, shifts) {
  const holder = new Array(shifts).fill(-1);
  const seat = (p, tried) => {
    for (const s of offers[p]) {
      if (tried[s]) continue;
      tried[s] = true;
      if (holder[s] < 0 || seat(holder[s], tried)) { holder[s] = p; return true; }
    }
    return false;
  };
  for (let p = 0; p < offers.length; p++) if (!seat(p, new Array(shifts).fill(false))) return false;
  return true;
}`,
    py: `def everyone_gets_one(offers, shifts):
    holder = [-1] * shifts
    def seat(p, tried):
        for s in offers[p]:
            if tried[s]:
                continue
            tried[s] = True
            if holder[s] < 0 or seat(holder[s], tried):
                holder[s] = p
                return True
        return False
    for p in range(len(offers)):
        if not seat(p, [False] * shifts):
            return False
    return True` },

  { id: "the-hub-airport", title: "The hub airport", aka: "Find Center of Star Graph", lc: "find-center-of-star-graph", diff: "easy",
    pattern: "graph-structure", concepts: ["graph-structure"], covers: ["find-center-of-star-graph", "find-the-town-judge"],
    scenario: ["A small airline's routes all go through one hub: every route joins the hub to another airport, and there are no other routes. Given the list of routes, which airport is the hub?"],
    statement: ["Write `hubOf(routes)`: `routes[i] = [a, b]`. Every route includes the hub and the routes reach every other airport once. Return the hub."],
    constraints: ["2 ≤ routes.length ≤ 10⁵"], fn: "hubOf", params: ["routes"],
    explain: ["2 is on every route.", "1 is on every route."],
    tests: [{ args: [[[1, 2], [2, 3], [4, 2]]] }, { args: [[[1, 2], [5, 1], [1, 3], [1, 4]]] }, { args: [[[3, 1], [3, 2]]] }, { args: [[[7, 9], [9, 8], [9, 6], [9, 5], [4, 9]]] }],
    oracle: (r) => { const deg = new Map(); for (const [a, b] of r) { deg.set(a, (deg.get(a) || 0) + 1); deg.set(b, (deg.get(b) || 0) + 1); } return [...deg].find(([, d]) => d === r.length)[0]; },
    idea: ["**Count every airport's routes**: O(n).", "**The turn.** The hub is on every route — so it's the airport the first two routes share. Two look-ups."],
    time: "O(1)", space: "O(1)", walk: [W("Count degrees", "O(n)"), W("The airport the first two routes share", "O(1)")],
    teach: T("Knowing the shape of a network (here, a star) turns a counting job into a constant-time observation — structure is information.", "Spotting hub-and-spoke layouts in airline and logistics networks, central servers in network maps, and single points of failure.", "In a star with k ≥ 2 edges the centre has degree k and every leaf degree 1, so any two edges intersect exactly at the centre."),
    js: `function hubOf(routes) {
  const [a, b] = routes[0];
  return a === routes[1][0] || a === routes[1][1] ? a : b;
}`,
    py: `def hub_of(routes):
    a, b = routes[0]
    return a if a in routes[1] else b` },

  { id: "how-many-scored-lower", title: "How many scored lower", aka: "How Many Numbers Are Smaller Than the Current Number", lc: "how-many-numbers-are-smaller-than-the-current-number", diff: "easy",
    pattern: "segment-trees-and-fenwick-trees", concepts: ["segment-trees-and-fenwick-trees", "prefix-sums"], covers: ["how-many-numbers-are-smaller-than-the-current-number", "rank-transform-of-an-array"],
    scenario: ["A school prints each pupil's result slip with one extra line: how many classmates scored strictly lower. Scores are whole numbers from 0 to 100, and the class is large."],
    statement: ["Write `lowerThanEach(scores)`: for each score, return how many other scores are strictly lower. Every score is between 0 and 100."],
    constraints: ["2 ≤ scores.length ≤ 500", "0 ≤ scores[i] ≤ 100"], fn: "lowerThanEach", params: ["scores"],
    explain: ["8 is above 1, 2, 2, 3 — four.", "Equal scores are not lower."],
    tests: [{ args: [[8, 1, 2, 2, 3]] }, { args: [[7, 7, 7, 7]] }, { args: [[6, 5, 4, 8]] }, { args: [[0, 100]] }, { args: [[100, 0, 50, 50, 99]] }],
    oracle: (s) => s.map((x) => s.filter((y) => y < x).length),
    idea: ["**Compare each pupil with every other**: O(n²).", "**The turn.** Scores are bounded (0–100). Count how many pupils got each score, then run a total from 0 upward: the total before score x is how many scored lower. (When values aren't bounded or keep changing, the same running counts live in a binary indexed tree.)"],
    time: "O(n + 101)", space: "O(101)", walk: [W("Compare with everyone", "O(n²)"), W("Count per score, running total", "O(n + range)")],
    teach: T("Counting by value plus a running total answers 'how many are below x?' for all x at once — the static version of what a Fenwick tree does under updates.", "Percentile ranks on result slips and dashboards, histogram equalisation in images, and counting sort.", "Let c[v] be how many scored v; then lower(x) = Σ_{v < x} c[v] = P[x], a prefix sum. A Fenwick tree stores the same prefix sums so that a changed count costs O(log range)."),
    js: `function lowerThanEach(scores) {
  const count = new Array(102).fill(0);
  for (const s of scores) count[s + 1]++;
  for (let v = 1; v < 102; v++) count[v] += count[v - 1];
  return scores.map((s) => count[s]);
}`,
    py: `def lower_than_each(scores):
    count = [0] * 102
    for s in scores:
        count[s + 1] += 1
    for v in range(1, 102):
        count[v] += count[v - 1]
    return [count[s] for s in scores]` },

  { id: "car-park-barrier", title: "The car-park barrier", aka: "Design Parking System", lc: "design-parking-system", diff: "easy",
    pattern: "designing-data-structures", concepts: ["designing-data-structures"], covers: ["design-parking-system", "design-hashset"], kind: "design", fn: "CarPark",
    scenario: ["A car park has a fixed number of big, medium and small bays. The barrier at the entrance only opens for a car if a bay of its size is free; a car never takes a bay of another size. Write the barrier's logic."],
    statement: ["Build `CarPark(big, medium, small)`: `arrive(kind)` (1 big, 2 medium, 3 small) returns `true` and fills a bay if one of that size is free, else `false`."],
    constraints: ["0 ≤ big, medium, small ≤ 1000", "at most 1000 calls"],
    starterJs: "class CarPark {\n  constructor(big, medium, small) {\n  }\n  arrive(kind) {}\n}\n", starterPy: "class CarPark:\n    def __init__(self, big, medium, small):\n        pass\n    def arrive(self, kind): pass\n",
    explain: ["One big and one medium bay; no small ones; the big bay is then full.", "No bays at all."],
    tests: [
      designCase(class { constructor(...a) { this.s = new SlowLot(...a); } arrive(k) { return this.s.park(k); } }, ["CarPark", "arrive", "arrive", "arrive", "arrive"], [[1, 1, 0], [1], [2], [3], [1]]),
      designCase(class { constructor(...a) { this.s = new SlowLot(...a); } arrive(k) { return this.s.park(k); } }, ["CarPark", "arrive", "arrive"], [[0, 0, 0], [1], [3]]),
      designCase(class { constructor(...a) { this.s = new SlowLot(...a); } arrive(k) { return this.s.park(k); } }, ["CarPark", "arrive", "arrive", "arrive", "arrive", "arrive"], [[2, 0, 1], [1], [3], [1], [1], [3]]),
      designCase(class { constructor(...a) { this.s = new SlowLot(...a); } arrive(k) { return this.s.park(k); } }, ["CarPark", "arrive", "arrive", "arrive"], [[0, 3, 0], [2], [2], [1]]),
    ],
    idea: ["Keep one counter of free bays per size; an arrival checks its size's counter and takes one if it's above zero."],
    time: "O(1) per arrival", space: "O(1)", walk: [W("A free-bay counter per size", "O(1)")],
    teach: T("A design question is first 'what state must I keep?': here three counters are the whole state, and each operation reads and updates one.", "Barrier and turnstile controllers, seat and inventory holds, and connection-pool limits per class of client.", "The invariant 'counter = free bays of that size' holds after every call because an arrival decrements only when it parks; capacity is never exceeded."),
    js: `class CarPark {
  constructor(big, medium, small) { this.free = [0, big, medium, small]; }
  arrive(kind) {
    if (this.free[kind] === 0) return false;
    this.free[kind]--;
    return true;
  }
}`,
    py: `class CarPark:
    def __init__(self, big, medium, small):
        self.free = [0, big, medium, small]
    def arrive(self, kind):
        if self.free[kind] == 0:
            return False
        self.free[kind] -= 1
        return True` },

  { id: "times-on-the-led-clock", title: "Times on the LED clock", aka: "Binary Watch", lc: "binary-watch", diff: "easy",
    pattern: "backtracking", concepts: ["backtracking", "bit-manipulation"], covers: ["binary-watch", "letter-case-permutation", "subsets"],
    scenario: ["A designer's clock shows the hour with 4 LEDs (8, 4, 2, 1) and the minute with 6 (32, 16, 8, 4, 2, 1). A shop window display has `lit` LEDs on, and a curious passer-by wants every time it could be showing. Hours run 0–11, minutes 0–59."],
    statement: ["Write `ledTimes(lit)`: return every time `\"h:mm\"` (hour without a leading zero, minutes with two digits) that uses exactly `lit` lit LEDs. The order doesn't matter."],
    constraints: ["0 ≤ lit ≤ 10"], fn: "ledTimes", params: ["lit"], compare: "unordered",
    explain: ["One LED: one of the four hour LEDs or one of the six minute LEDs.", "No LEDs: midnight."],
    tests: [{ args: [1] }, { args: [0] }, { args: [9] }, { args: [2] }, { args: [8] }, { args: [5] }],
    oracle: (lit) => { const ones = (x) => x.toString(2).split("").filter((c) => c === "1").length, out = []; for (let h = 0; h < 12; h++) for (let m = 0; m < 60; m++) if (ones(h) + ones(m) === lit) out.push(`${h}:${String(m).padStart(2, "0")}`); return out; },
    idea: ["Choose which LEDs are on: walk the ten LEDs in order, deciding on / off for each while counting how many are left to light. Prune as soon as the hour passes 11 or the minutes pass 59."],
    time: "O(C(10, lit))", space: "O(10)", walk: [W("Choose LEDs, prune impossible times", "O(C(10, lit))")],
    teach: T("Choosing k of n items is the classic small backtracking search: decide each item in turn and abandon a branch as soon as it breaks a rule.", "Generating configurations and test inputs, enumerating feature-flag combinations, and puzzle solvers.", "There are C(10, lit) ways to light lit LEDs; pruning invalid hours and minutes early skips whole branches. Equivalently, count bits of every valid (h, m) — 720 checks."),
    js: `function ledTimes(lit) {
  const weight = [8, 4, 2, 1, 32, 16, 8, 4, 2, 1], out = [];
  const go = (i, left, h, m) => {
    if (h > 11 || m > 59) return;
    if (left === 0) { out.push(h + ":" + String(m).padStart(2, "0")); return; }
    if (i === weight.length) return;
    if (i < 4) go(i + 1, left - 1, h + weight[i], m); else go(i + 1, left - 1, h, m + weight[i]);
    go(i + 1, left, h, m);
  };
  go(0, lit, 0, 0);
  return out;
}`,
    py: `def led_times(lit):
    weight = [8, 4, 2, 1, 32, 16, 8, 4, 2, 1]
    out = []
    def go(i, left, h, m):
        if h > 11 or m > 59:
            return
        if left == 0:
            out.append("%d:%02d" % (h, m))
            return
        if i == len(weight):
            return
        if i < 4:
            go(i + 1, left - 1, h + weight[i], m)
        else:
            go(i + 1, left - 1, h, m + weight[i])
        go(i + 1, left, h, m)
    go(0, lit, 0, 0)
    return out` },

  { id: "balance-the-sorted-list", title: "Hang a sorted list evenly", aka: "Convert Sorted Array to Binary Search Tree", lc: "convert-sorted-array-to-binary-search-tree", diff: "easy",
    pattern: "divide-and-conquer", concepts: ["divide-and-conquer", "binary-search-trees-and-balanced-trees"], covers: ["convert-sorted-array-to-binary-search-tree", "convert-sorted-list-to-binary-search-tree"],
    scenario: ["A library's catalogue numbers are sorted. To look them up quickly they're hung in an ordered tree (lower numbers to the left, higher to the right) that should be as shallow as possible. The rule: the middle number goes at the top — the left one of the two middles when the count is even — and each half is hung the same way below it."],
    statement: ["Write `hangEvenly(nums)`: `nums` is sorted and distinct. Build the tree by that rule (top = `nums[⌊(lo + hi) / 2⌋]`) and return its root."],
    constraints: ["0 ≤ nums.length ≤ 10⁴"], fn: "hangEvenly", params: ["nums"], returnType: "tree",
    explain: ["0 at the top; −10 and 5 below it; −3 and 9 below them.", "1 at the top (the left middle), 3 to its right."],
    tests: [{ args: [[-10, -3, 0, 5, 9]] }, { args: [[1, 3]] }, { args: [[]] }, { args: [[1]] }, { args: [[1, 2, 3, 4, 5, 6, 7]] }, { args: [[2, 4, 6, 8, 10, 12]] }],
    oracle: (nums) => {
      // build breadth first from ranges — a different route to the same shape
      if (!nums.length) return [];
      const mk = (lo, hi) => ({ val: nums[(lo + hi) >> 1], left: null, right: null, lo, hi });
      const root = mk(0, nums.length - 1), q = [root];
      while (q.length) { const n = q.shift(), mid = (n.lo + n.hi) >> 1; if (n.lo <= mid - 1) { n.left = mk(n.lo, mid - 1); q.push(n.left); } if (mid + 1 <= n.hi) { n.right = mk(mid + 1, n.hi); q.push(n.right); } }
      return fromTree(root);
    },
    idea: ["Split the list at its middle: that value is the top; the left half becomes the left branch and the right half the right branch — the same job on each half, until a half is empty."],
    time: "O(n)", space: "O(log n)", walk: [W("Middle on top, the same for each half", "O(n)")],
    teach: T("Divide and conquer builds a balanced structure directly: the middle splits the problem into two halves of the same kind, so the depth is ⌈log₂(n + 1)⌉.", "Bulk-loading B-trees and search indexes, building balanced decision trees, and k-d trees for spatial look-ups.", "Each level halves the range, so the height is O(log n); every value becomes exactly one node, so the work is O(n). The in-order walk returns the list, so the ordering rule holds."),
    js: `function hangEvenly(nums) {
  const build = (lo, hi) => {
    if (lo > hi) return null;
    const mid = (lo + hi) >> 1;
    return { val: nums[mid], left: build(lo, mid - 1), right: build(mid + 1, hi) };
  };
  return build(0, nums.length - 1);
}`,
    py: `def hang_evenly(nums):
    def build(lo, hi):
        if lo > hi:
            return None
        mid = (lo + hi) // 2
        return TreeNode(nums[mid], build(lo, mid - 1), build(mid + 1, hi))
    return build(0, len(nums) - 1)` },

  { id: "capitals-done-right", title: "Capitals done right", aka: "Detect Capital", lc: "detect-capital", diff: "easy",
    pattern: "state-machines-and-parsing", concepts: ["state-machines-and-parsing"], covers: ["detect-capital", "check-if-all-as-appears-before-all-bs", "check-if-a-string-contains-all-binary-codes-of-size-k"],
    scenario: ["A style checker for product names allows three shapes only: ALL CAPITALS (\"USA\"), all lower case (\"tea\"), or a capital first and the rest lower (\"Google\"). Anything else — \"FlaG\", \"gO\" — is flagged."],
    statement: ["Write `capitalsOk(word)`: return whether `word` (letters only) has one of the three allowed shapes."],
    constraints: ["1 ≤ word.length ≤ 100"], fn: "capitalsOk", params: ["word"],
    explain: ["All capitals.", "A capital in the middle."],
    tests: [{ args: ["USA"] }, { args: ["FlaG"] }, { args: ["leetcode"] }, { args: ["Google"] }, { args: ["g"] }, { args: ["gO"] }, { args: ["GG"] }, { args: ["Gg"] }],
    oracle: (w) => w === w.toUpperCase() || w === w.toLowerCase() || w === w[0].toUpperCase() + w.slice(1).toLowerCase(),
    idea: ["Read the word once with a tiny machine. After the first letter you're in one of three states — 'all caps so far', 'capital then lower', 'all lower' — and each next letter either keeps the state or breaks the rule."],
    time: "O(n)", space: "O(1)", walk: [W("One pass, three states", "O(n)")],
    teach: T("A finite-state machine turns a shape rule into a table of 'state + next character → next state', checked in one pass with no backtracking.", "Input validation (identifiers, postcodes, phone numbers), lexers in compilers, and protocol parsers.", "The three allowed shapes are a regular language — ^[A-Z]+$ | ^[a-z]+$ | ^[A-Z][a-z]*$ — so a machine with a constant number of states accepts exactly those words."),
    js: `function capitalsOk(word) {
  const up = (c) => c >= "A" && c <= "Z";
  let state = up(word[0]) ? "first-cap" : "lower";
  for (let i = 1; i < word.length; i++) {
    const u = up(word[i]);
    if (state === "first-cap") state = u ? "caps" : "title";
    else if (state === "caps" && !u) return false;
    else if ((state === "title" || state === "lower") && u) return false;
  }
  return true;
}`,
    py: `def capitals_ok(word):
    state = "first-cap" if word[0].isupper() else "lower"
    for ch in word[1:]:
        u = ch.isupper()
        if state == "first-cap":
            state = "caps" if u else "title"
        elif state == "caps" and not u:
            return False
        elif state in ("title", "lower") and u:
            return False
    return True` },

  // ══ MEDIUM ══
  { id: "most-water-through-the-pipes", title: "The most water through the pipes", aka: "Maximum Flow (Edmonds–Karp)", lc: "maximum-number-of-accepted-invitations", diff: "medium",
    pattern: "network-flow-and-matching", concepts: ["network-flow-and-matching", "graphs-bfs-and-dfs"], covers: ["maximum-number-of-accepted-invitations"],
    scenario: ["A town's water network is a set of one-way pipes between junctions, each with a capacity in litres a second. Water enters at the reservoir and leaves at the treatment plant; at every other junction, what flows in must flow out.", "The engineers want the most water a second the network can carry from the reservoir to the plant."],
    statement: ["Write `mostFlow(n, pipes, source, sink)`: junctions are `0 … n−1`, `pipes[i] = [from, to, capacity]` (parallel pipes add up). Return the largest total flow from `source` to `sink`."],
    constraints: ["2 ≤ n ≤ 100", "0 ≤ pipes.length ≤ 1000", "1 ≤ capacity ≤ 10⁴"], fn: "mostFlow", params: ["n", "pipes", "source", "sink"],
    explain: ["3 along 0→1, 2 along 0→2; 1→3 carries 2, 2→3 carries 3 (1 of it from 1→2).", "One pipe of 7."],
    tests: [{ args: [4, [[0, 1, 3], [0, 2, 2], [1, 2, 1], [1, 3, 2], [2, 3, 3]], 0, 3] }, { args: [2, [[0, 1, 7]], 0, 1] }, { args: [3, [[0, 1, 5]], 0, 2] },
      { args: [6, [[0, 1, 16], [0, 2, 13], [1, 2, 10], [2, 1, 4], [1, 3, 12], [3, 2, 9], [2, 4, 14], [4, 3, 7], [3, 5, 20], [4, 5, 4]], 0, 5] }, { args: [4, [[0, 1, 1], [0, 1, 2], [1, 3, 5], [0, 2, 1], [2, 3, 1]], 0, 3] }],
    oracle: (n, pipes, s, t) => {
      // max flow = min cut: try every split of the junctions with the source on one side and the sink on the other
      let best = Infinity;
      for (let mask = 0; mask < 1 << n; mask++) {
        if (!(mask >> s & 1) || (mask >> t & 1)) continue;
        let cut = 0;
        for (const [u, v, c] of pipes) if ((mask >> u & 1) && !(mask >> v & 1)) cut += c;
        best = Math.min(best, cut);
      }
      return best;
    },
    idea: ["**Push water along any route** until none is left: can get stuck below the best — an early choice may need undoing.", "**The turn.** Keep a 'leftover' network: each pipe's spare capacity, plus a reverse pipe for every litre already sent (sending it back undoes it). While the leftover network has a route from source to sink, push its bottleneck along it. Finding the route with the fewest pipes each time (rings outward) bounds the rounds."],
    time: "O(V · E²)", space: "O(V²)", walk: [W("Push along any route, never undo", "can stop short"), W("Leftover network with undo pipes, shortest route each time", "O(V · E²)")],
    teach: T("Max flow is found by repeatedly pushing along an augmenting path in the residual network, whose reverse edges let earlier choices be undone.", "Network and pipeline capacity, matching and assignment, image segmentation (min cut), and airline crew scheduling.", "Max-flow min-cut theorem: the largest flow equals the smallest total capacity of pipes you must cut to separate source from sink. Edmonds–Karp's shortest augmenting paths make the number of rounds O(V · E)."),
    js: `function mostFlow(n, pipes, source, sink) {
  const cap = Array.from({ length: n }, () => new Array(n).fill(0));
  for (const [u, v, c] of pipes) cap[u][v] += c;
  let total = 0;
  for (;;) {
    const from = new Array(n).fill(-1);
    from[source] = source;
    const ring = [source];
    for (let h = 0; h < ring.length && from[sink] < 0; h++) {
      const u = ring[h];
      for (let v = 0; v < n; v++) if (from[v] < 0 && cap[u][v] > 0) { from[v] = u; ring.push(v); }
    }
    if (from[sink] < 0) return total;
    let push = Infinity;
    for (let v = sink; v !== source; v = from[v]) push = Math.min(push, cap[from[v]][v]);
    for (let v = sink; v !== source; v = from[v]) { cap[from[v]][v] -= push; cap[v][from[v]] += push; }
    total += push;
  }
}`,
    py: `from collections import deque

def most_flow(n, pipes, source, sink):
    cap = [[0] * n for _ in range(n)]
    for u, v, c in pipes:
        cap[u][v] += c
    total = 0
    while True:
        frm = [-1] * n
        frm[source] = source
        q = deque([source])
        while q and frm[sink] < 0:
            u = q.popleft()
            for v in range(n):
                if frm[v] < 0 and cap[u][v] > 0:
                    frm[v] = u
                    q.append(v)
        if frm[sink] < 0:
            return total
        push, v = float("inf"), sink
        while v != source:
            push = min(push, cap[frm[v]][v])
            v = frm[v]
        v = sink
        while v != source:
            cap[frm[v]][v] -= push
            cap[v][frm[v]] += push
            v = frm[v]
        total += push` },

  { id: "repeat-the-pattern", title: "Repeat the pattern until it fits", aka: "Repeated String Match", lc: "repeated-string-match", diff: "medium",
    pattern: "string-matching-and-rolling-hashes", concepts: ["string-matching-and-rolling-hashes"], covers: ["repeated-string-match", "find-the-index-of-the-first-occurrence-in-a-string", "shortest-palindrome"],
    scenario: ["A wallpaper roll repeats one strip of pattern `a` over and over. A customer brings a photo of a stretch of wallpaper `b` and asks how few repeats of the strip it takes to contain that stretch — or whether this roll can't have produced it at all."],
    statement: ["Write `repeatsToFit(a, b)`: return the fewest copies of `a` joined end to end that contain `b`, or `−1` if no number of copies does."],
    constraints: ["1 ≤ a.length, b.length ≤ 10⁴"], fn: "repeatsToFit", params: ["a", "b"],
    explain: ["abcd·abcd·abcd contains cdabcdab.", "aa needs two copies of a."],
    tests: [{ args: ["abcd", "cdabcdab"] }, { args: ["a", "aa"] }, { args: ["a", "a"] }, { args: ["abc", "wxyz"] }, { args: ["abc", "cabcabca"] }, { args: ["aa", "a"] }, { args: ["abab", "aba"] }, { args: ["aaac", "aac"] }],
    oracle: (a, b) => { for (let k = 1; k <= Math.ceil(b.length / a.length) + 2; k++) if (a.repeat(k).includes(b)) return k; return -1; },
    idea: ["**Keep adding copies and searching** — but when do you stop?", "**The turn.** b can only start inside the first copy, so once the joined text is at least |b| long, one more copy covers every possible start. So try k = ⌈|b| / |a|⌉ and k + 1, each with a linear-time search (here, a failure table that never re-reads text)."],
    time: "O(|a| + |b|)", space: "O(|b|)", walk: [W("Add copies, search each time", "unbounded without the stopping rule"), W("Two candidates, one linear search each", "O(|a| + |b|)")],
    teach: T("A failure table (KMP) lets a search slide the pattern without re-reading the text: when a match breaks, it jumps to the longest prefix that is also a suffix of what matched.", "Text search in editors and grep, DNA motif search, and intrusion-detection signatures in network traffic.", "Any occurrence of b starts at an offset < |a| in the repeated text, so ⌈|b|/|a|⌉ + 1 copies suffice if any do. KMP's table makes the search O(n + m) because the text pointer never moves back."),
    js: `function repeatsToFit(a, b) {
  const fail = new Array(b.length).fill(0);
  for (let i = 1, k = 0; i < b.length; i++) {
    while (k && b[i] !== b[k]) k = fail[k - 1];
    if (b[i] === b[k]) k++;
    fail[i] = k;
  }
  const contains = (text) => {
    for (let i = 0, k = 0; i < text.length; i++) {
      while (k && text[i] !== b[k]) k = fail[k - 1];
      if (text[i] === b[k]) k++;
      if (k === b.length) return true;
    }
    return false;
  };
  const k = Math.ceil(b.length / a.length);
  if (contains(a.repeat(k))) return k;
  if (contains(a.repeat(k + 1))) return k + 1;
  return -1;
}`,
    py: `def repeats_to_fit(a, b):
    fail = [0] * len(b)
    k = 0
    for i in range(1, len(b)):
        while k and b[i] != b[k]:
            k = fail[k - 1]
        if b[i] == b[k]:
            k += 1
        fail[i] = k
    def contains(text):
        k = 0
        for ch in text:
            while k and ch != b[k]:
                k = fail[k - 1]
            if ch == b[k]:
                k += 1
            if k == len(b):
                return True
        return False
    k = -(-len(b) // len(a))
    if contains(a * k):
        return k
    if contains(a * (k + 1)):
        return k + 1
    return -1` },

  // ══ HARD ══
  { id: "an-unknown-alphabet", title: "An unknown alphabet", aka: "Alien Dictionary", lc: "alien-dictionary", diff: "hard",
    pattern: "topological-sort", concepts: ["topological-sort", "graphs-bfs-and-dfs"], covers: ["alien-dictionary", "course-schedule-ii", "sort-items-by-groups-respecting-dependencies"],
    scenario: ["Archaeologists found a glossary in an unknown script, transcribed letter by letter into Latin letters, and they are fairly sure it is in alphabetical order for its own alphabet. Comparing neighbouring words tells you which letter comes first wherever they first differ.", "They want an alphabet consistent with the glossary — the one that's earliest in our A–Z order when several fit — or to hear that the glossary can't be in order for any alphabet."],
    statement: ["Write `alphabetOf(words)`: return a string of every letter that appears, in an order under which `words` is sorted; when several orders work, the one that is smallest in ordinary alphabetical order. Return `\"\"` if none works (including a word followed by its own prefix)."],
    constraints: ["1 ≤ words.length ≤ 100", "lower-case letters"], fn: "alphabetOf", params: ["words"],
    explain: ["t before f, w before e, r before t, e before r: w e r t f.", "z before x, then x before z — impossible."],
    tests: [{ args: [["wrt", "wrf", "er", "ett", "rftt"]] }, { args: [["z", "x"]] }, { args: [["z", "x", "z"]] }, { args: [["abc", "ab"]] }, { args: [["ab", "adc"]] }, { args: [["baa", "abcd", "abca", "cab", "cad"]] }, { args: [["z", "z"]] }],
    oracle: (words) => {
      const letters = [...new Set(words.join(""))].sort(), rules = [];
      for (let i = 0; i + 1 < words.length; i++) { const [x, y] = [words[i], words[i + 1]]; let j = 0; while (j < x.length && j < y.length && x[j] === y[j]) j++; if (j === Math.min(x.length, y.length)) { if (x.length > y.length) return ""; } else rules.push([x[j], y[j]]); }
      // every order in A–Z order of orders, the first that obeys every rule
      const used = new Set(), pick = [];
      const go = () => { if (pick.length === letters.length) return rules.every(([a, b]) => pick.indexOf(a) < pick.indexOf(b)) ? pick.join("") : null; for (const c of letters) if (!used.has(c)) { used.add(c); pick.push(c); const r = go(); if (r !== null) return r; pick.pop(); used.delete(c); } return null; };
      return go() ?? "";
    },
    idea: ["**Try every ordering of the letters**: factorial.", "**The turn.** Each neighbouring pair of words gives one rule — the first differing letters, earlier before later. The rules form a 'must come before' network; an alphabet is an order that respects every arrow. Repeatedly take, among the letters with no unplaced letter before them, the A–Z-smallest. If letters remain but none is free, the rules loop: no alphabet."],
    time: "O(total letters + 26 log 26)", space: "O(26²)", walk: [W("Every ordering", "O(k!)"), W("Rules from neighbours, take the smallest free letter", "O(total letters)")],
    teach: T("Ordering by 'must come before' rules is a topological sort: repeatedly take something with nothing left before it. Choosing the smallest free item each time gives the lexicographically smallest valid order.", "Build systems and package managers (install order), course and task scheduling, spreadsheet recalculation order, and inferring orderings from sorted data.", "A valid order exists iff the rule network has no cycle (Kahn's algorithm empties it exactly then). Always taking the smallest available item yields the lexicographically smallest topological order."),
    js: `function alphabetOf(words) {
  const letters = new Set(words.join("")), after = new Map(), before = new Map();
  for (const c of letters) { after.set(c, new Set()); before.set(c, 0); }
  for (let i = 0; i + 1 < words.length; i++) {
    const x = words[i], y = words[i + 1];
    let j = 0;
    while (j < x.length && j < y.length && x[j] === y[j]) j++;
    if (j === x.length || j === y.length) { if (x.length > y.length) return ""; continue; }
    if (!after.get(x[j]).has(y[j])) { after.get(x[j]).add(y[j]); before.set(y[j], before.get(y[j]) + 1); }
  }
  const free = [...letters].filter((c) => before.get(c) === 0);
  let out = "";
  while (free.length) {
    free.sort();
    const c = free.shift();
    out += c;
    for (const d of after.get(c)) { before.set(d, before.get(d) - 1); if (before.get(d) === 0) free.push(d); }
  }
  return out.length === letters.size ? out : "";
}`,
    py: `import heapq

def alphabet_of(words):
    letters = set("".join(words))
    after = {c: set() for c in letters}
    before = {c: 0 for c in letters}
    for x, y in zip(words, words[1:]):
        j = 0
        while j < len(x) and j < len(y) and x[j] == y[j]:
            j += 1
        if j == len(x) or j == len(y):
            if len(x) > len(y):
                return ""
            continue
        if y[j] not in after[x[j]]:
            after[x[j]].add(y[j])
            before[y[j]] += 1
    free = [c for c in letters if before[c] == 0]
    heapq.heapify(free)
    out = []
    while free:
        c = heapq.heappop(free)
        out.append(c)
        for d in after[c]:
            before[d] -= 1
            if before[d] == 0:
                heapq.heappush(free, d)
    return "".join(out) if len(out) == len(letters) else ""` },

  { id: "islands-as-the-tide-drops", title: "Islands as the tide drops", aka: "Number of Islands II", lc: "number-of-islands-ii", diff: "hard",
    pattern: "union-find", concepts: ["union-find", "matrix-and-grids"], covers: ["number-of-islands-ii", "number-of-islands", "making-a-large-island"],
    scenario: ["A tide-watching app shows a bay as an `m × n` grid, all water at high tide. As the tide drops, cells of sand appear one at a time. Sand cells touching up, down, left or right are one island. After every new cell the app shows the island count — for a large bay, live."],
    statement: ["Write `islandsAfterEach(m, n, cells)`: start with all water; `cells[i] = [r, c]` turns that cell to sand (a cell may appear twice). Return the number of islands after each cell."],
    constraints: ["1 ≤ m, n ≤ 10⁴", "1 ≤ m · n ≤ 10⁴", "1 ≤ cells.length ≤ 10⁴"], fn: "islandsAfterEach", params: ["m", "n", "cells"],
    explain: ["(0,0) → 1; (0,1) joins it → 1; (1,2) alone → 2; (2,1) alone → 3.", "One cell, one island."],
    tests: [{ args: [3, 3, [[0, 0], [0, 1], [1, 2], [2, 1]]] }, { args: [1, 1, [[0, 0]]] }, { args: [2, 2, [[0, 0], [1, 1], [0, 1]]] }, { args: [3, 3, [[0, 0], [0, 1], [0, 0], [2, 2], [1, 1], [2, 1]]] }, { args: [2, 3, [[0, 0], [0, 2], [1, 1], [0, 1], [1, 0], [1, 2]]] }],
    oracle: (m, n, cells) => {
      const land = Array.from({ length: m }, () => new Array(n).fill(false));
      return cells.map(([r, c]) => {
        land[r][c] = true;
        const seen = land.map((row) => row.map(() => false));
        let count = 0;
        for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) if (land[i][j] && !seen[i][j]) { count++; const todo = [[i, j]]; seen[i][j] = true; while (todo.length) { const [a, b] = todo.pop(); for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) if (x >= 0 && y >= 0 && x < m && y < n && land[x][y] && !seen[x][y]) { seen[x][y] = true; todo.push([x, y]); } } }
        return count;
      });
    },
    idea: ["**Recount the whole bay after every cell**: O(cells · m · n).", "**The turn.** A new sand cell is one more island — then it joins each sand neighbour's island, and every join of two different islands is one fewer. Keep islands as union-find groups, so each join is near-O(1)."],
    time: "O(cells · α(mn))", space: "O(mn)", walk: [W("Recount after each cell", "O(k · m · n)"), W("New cell +1, each join of two islands −1", "≈ O(k)")],
    teach: T("Union-find shines when connections only ever get added: keep a running count, +1 for each new item and −1 for each union of two different groups.", "Live connectivity as a network grows, percolation simulations, merging regions in image processing, and clustering streamed points.", "Each cell adds one set; each successful union reduces the set count by one; so count = additions − successful unions, maintained in O(α) per operation."),
    js: `function islandsAfterEach(m, n, cells) {
  const rep = new Array(m * n).fill(-1);          // -1 = water
  const find = (x) => { while (rep[x] !== x) { rep[x] = rep[rep[x]]; x = rep[x]; } return x; };
  let count = 0;
  return cells.map(([r, c]) => {
    const id = r * n + c;
    if (rep[id] >= 0) return count;
    rep[id] = id; count++;
    for (const [x, y] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
      if (x < 0 || y < 0 || x >= m || y >= n || rep[x * n + y] < 0) continue;
      const a = find(id), b = find(x * n + y);
      if (a !== b) { rep[a] = b; count--; }
    }
    return count;
  });
}`,
    py: `def islands_after_each(m, n, cells):
    rep = [-1] * (m * n)
    def find(x):
        while rep[x] != x:
            rep[x] = rep[rep[x]]
            x = rep[x]
        return x
    count, out = 0, []
    for r, c in cells:
        i = r * n + c
        if rep[i] < 0:
            rep[i] = i
            count += 1
            for x, y in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= x < m and 0 <= y < n and rep[x * n + y] >= 0:
                    a, b = find(i), find(x * n + y)
                    if a != b:
                        rep[a] = b
                        count -= 1
        out.append(count)
    return out` },

  { id: "wading-across-at-low-water", title: "Wading across at low water", aka: "Swim in Rising Water", lc: "swim-in-rising-water", diff: "hard",
    pattern: "shortest-paths-and-spanning-trees", concepts: ["shortest-paths-and-spanning-trees", "heaps-and-priority-queues", "matrix-and-grids"], covers: ["swim-in-rising-water", "path-with-minimum-effort", "path-with-maximum-minimum-value"],
    scenario: ["A field guide maps a marsh as a grid of how deep each cell floods (in cm). A hiker in waders can cross cells up to a depth `d` and moves up, down, left or right. To get from the top-left to the bottom-right she'll buy the shallowest waders that work. What depth must they be rated for?"],
    statement: ["Write `lowestWaders(grid)`: return the smallest `d` such that there's a path from `(0, 0)` to `(n−1, n−1)` through cells all with value ≤ `d`."],
    constraints: ["1 ≤ n ≤ 50", "0 ≤ grid[i][j] < n², all distinct"], fn: "lowestWaders", params: ["grid"],
    explain: ["Every path has to cross 3 (the end cell).", "The spiral forces depth 16."],
    tests: [{ args: [[[0, 2], [1, 3]]] }, { args: [[[0, 1, 2, 3, 4], [24, 23, 22, 21, 5], [12, 13, 14, 15, 16], [11, 17, 18, 19, 20], [10, 9, 8, 7, 6]]] }, { args: [[[0]]] }, { args: [[[3, 2], [0, 1]]] }, { args: [[[0, 1, 4], [5, 2, 3], [8, 7, 6]]] }],
    oracle: (g) => {
      const n = g.length;
      for (let d = 0; ; d++) {
        if (g[0][0] > d) continue;
        const seen = g.map((r) => r.map(() => false)), todo = [[0, 0]];
        seen[0][0] = true;
        while (todo.length) { const [a, b] = todo.pop(); if (a === n - 1 && b === n - 1) return d; for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) if (x >= 0 && y >= 0 && x < n && y < n && !seen[x][y] && g[x][y] <= d) { seen[x][y] = true; todo.push([x, y]); } }
      }
    },
    idea: ["**Try every depth from 0 up** and search for a path each time: O(n² · n²).", "**The turn.** A path's cost is its deepest cell, and you want the path with the smallest such cost. Grow outward from the start always taking the reachable cell with the smallest depth next (a priority queue), tracking the deepest cell taken so far — the moment the far corner is taken, that's the answer. It's the shortest-path algorithm with 'max' in place of '+'."],
    time: "O(n² log n)", space: "O(n²)", walk: [W("Every depth, a search each", "O(n⁴)"), W("Search on the answer + a search each", "O(n² log n)"), W("Shallowest-next growth, max instead of sum", "O(n² log n)")],
    teach: T("Dijkstra's idea works for any path cost that never decreases as the path grows — here 'the deepest cell so far' (a bottleneck / minimax path) instead of a sum.", "Route planning by worst segment (flood depth, road grade, link bandwidth), minimum-effort hiking routes, and network paths limited by their weakest link.", "Because max(cost, next) ≥ cost, the first time a cell is popped its bottleneck value is optimal — the same exchange argument as Dijkstra's. Equivalently, it's the minimax path in a minimum spanning tree."),
    js: `${HEAP_JS}
function lowestWaders(grid) {
  const n = grid.length, seen = grid.map((r) => r.map(() => false));
  const heap = new Heap((x, y) => x[0] < y[0]);
  heap.push([grid[0][0], 0, 0]);
  seen[0][0] = true;
  for (;;) {
    const [d, a, b] = heap.pop();
    if (a === n - 1 && b === n - 1) return d;
    for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) {
      if (x < 0 || y < 0 || x >= n || y >= n || seen[x][y]) continue;
      seen[x][y] = true;
      heap.push([Math.max(d, grid[x][y]), x, y]);
    }
  }
}`,
    py: `import heapq

def lowest_waders(grid):
    n = len(grid)
    seen = [[False] * n for _ in range(n)]
    heap = [(grid[0][0], 0, 0)]
    seen[0][0] = True
    while True:
        d, a, b = heapq.heappop(heap)
        if a == n - 1 and b == n - 1:
            return d
        for x, y in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
            if 0 <= x < n and 0 <= y < n and not seen[x][y]:
                seen[x][y] = True
                heapq.heappush(heap, (max(d, grid[x][y]), x, y))` },

  { id: "cache-that-keeps-the-favourites", title: "A cache that keeps the favourites", aka: "LFU Cache", lc: "lfu-cache", diff: "hard",
    pattern: "designing-data-structures", concepts: ["designing-data-structures", "arrays-and-hashing", "linked-lists-and-fast-slow-pointers"], covers: ["lfu-cache", "lru-cache", "all-oone-data-structure"], kind: "design", fn: "UsageCache",
    scenario: ["A map app caches map tiles on the phone. When the cache is full, it evicts the tile used the fewest times — the city centre stays, the field you once scrolled past goes. Between tiles used equally often, the one used least recently goes first. Both reading a tile and storing one count as a use, and both must be instant."],
    statement: ["Build `UsageCache(capacity)`: `get(key)` returns the value or `−1`; `put(key, value)` stores it. When a put of a new key finds the cache full, first evict the key with the fewest uses, breaking ties by least recent use. Both calls in O(1)."],
    constraints: ["1 ≤ capacity ≤ 10⁴", "at most 2 · 10⁵ calls"],
    starterJs: "class UsageCache {\n  constructor(capacity) {\n  }\n  get(key) {}\n  put(key, value) {}\n}\n", starterPy: "class UsageCache:\n    def __init__(self, capacity):\n        pass\n    def get(self, key): pass\n    def put(self, key, value): pass\n",
    explain: ["3 evicts 2 (1 was used twice); 4 then evicts 1 (used twice, but less recently than 3).", "Capacity one: each new key evicts the last."],
    tests: [
      designCase(SlowUsage, ["UsageCache", "put", "put", "get", "put", "get", "get", "put", "get", "get", "get"], [[2], [1, 1], [2, 2], [1], [3, 3], [2], [3], [4, 4], [1], [3], [4]]),
      designCase(SlowUsage, ["UsageCache", "put", "get", "put", "get", "get"], [[1], [1, 10], [1], [2, 20], [1], [2]]),
      designCase(SlowUsage, ["UsageCache", "put", "put", "put", "get", "get", "put", "get", "get", "get"], [[2], [1, 1], [2, 2], [1, 5], [1], [2], [3, 3], [1], [2], [3]]),
      designCase(SlowUsage, ["UsageCache", "put", "put", "get", "get", "put", "get", "get", "get", "put", "get"], [[3], [1, 1], [2, 2], [2], [2], [3, 3], [1], [3], [3], [4, 4], [1]]),
    ],
    idea: ["**Scan every key for the least used** on each eviction: O(n).", "**The turn.** Group keys by use count; within a count, keep them in recency order (an insertion-ordered set — a linked list underneath). Remember the smallest count in use. A use moves a key from its count's group to the next one (O(1)); an eviction removes the oldest key of the smallest group (O(1)). A new key starts at count 1, which becomes the smallest."],
    time: "O(1) per call", space: "O(capacity)", walk: [W("Scan for the least used", "O(n) per eviction"), W("Groups by count, recency inside, the smallest count remembered", "O(1)")],
    teach: T("Two levels of grouping — by frequency, then by recency within it — plus 'the smallest frequency in use' make LFU's eviction O(1).", "CDN and tile caches, database buffer pools (LFU / LRU-K), and recommendation 'popular recently' lists.", "The smallest count only changes when its group empties after a use (it rises by one) or a new key arrives (it becomes 1), so it is maintained in O(1) without a search."),
    js: `class UsageCache {
  constructor(capacity) { this.cap = capacity; this.val = new Map(); this.uses = new Map(); this.byUses = new Map(); this.least = 0; }
  bump(key) {
    const u = this.uses.get(key), group = this.byUses.get(u);
    group.delete(key);
    if (!group.size) { this.byUses.delete(u); if (this.least === u) this.least = u + 1; }
    this.uses.set(key, u + 1);
    if (!this.byUses.has(u + 1)) this.byUses.set(u + 1, new Set());
    this.byUses.get(u + 1).add(key);
  }
  get(key) {
    if (!this.val.has(key)) return -1;
    this.bump(key);
    return this.val.get(key);
  }
  put(key, value) {
    if (this.val.has(key)) { this.val.set(key, value); this.bump(key); return; }
    if (this.val.size >= this.cap) {
      const group = this.byUses.get(this.least), old = group.values().next().value;
      group.delete(old);
      if (!group.size) this.byUses.delete(this.least);
      this.val.delete(old); this.uses.delete(old);
    }
    this.val.set(key, value); this.uses.set(key, 1);
    if (!this.byUses.has(1)) this.byUses.set(1, new Set());
    this.byUses.get(1).add(key);
    this.least = 1;
  }
}`,
    py: `from collections import OrderedDict, defaultdict

class UsageCache:
    def __init__(self, capacity):
        self.cap, self.val, self.uses = capacity, {}, {}
        self.by_uses = defaultdict(OrderedDict)
        self.least = 0
    def _bump(self, key):
        u = self.uses[key]
        del self.by_uses[u][key]
        if not self.by_uses[u]:
            del self.by_uses[u]
            if self.least == u:
                self.least = u + 1
        self.uses[key] = u + 1
        self.by_uses[u + 1][key] = None
    def get(self, key):
        if key not in self.val:
            return -1
        self._bump(key)
        return self.val[key]
    def put(self, key, value):
        if key in self.val:
            self.val[key] = value
            self._bump(key)
            return
        if len(self.val) >= self.cap:
            old, _ = self.by_uses[self.least].popitem(last=False)
            if not self.by_uses[self.least]:
                del self.by_uses[self.least]
            del self.val[old]
            del self.uses[old]
        self.val[key] = value
        self.uses[key] = 1
        self.by_uses[1][key] = None
        self.least = 1` },

  { id: "smallest-team-for-the-job", title: "The smallest team for the job", aka: "Smallest Sufficient Team", lc: "smallest-sufficient-team", diff: "hard",
    pattern: "bit-manipulation", concepts: ["bit-manipulation", "dynamic-programming"], covers: ["smallest-sufficient-team", "shortest-path-visiting-all-nodes", "partition-to-k-equal-sum-subsets"],
    scenario: ["A consultancy staffs a project that needs a list of skills. Each available consultant has some of them. Staffing costs per head, so the partner wants the smallest team whose skills together cover every required skill. There are at most 16 required skills and up to 60 consultants."],
    statement: ["Write `smallestTeam(needed, people)`: `needed` lists required skills; `people[i]` lists consultant `i`'s skills. Return the size of the smallest team covering every needed skill (one always exists)."],
    constraints: ["1 ≤ needed.length ≤ 16", "1 ≤ people.length ≤ 60"], fn: "smallestTeam", params: ["needed", "people"],
    explain: ["One java person and the nodejs + reactjs person.", "Two consultants cover all six skills."],
    tests: [{ args: [["java", "nodejs", "reactjs"], [["java"], ["nodejs"], ["nodejs", "reactjs"]]] },
      { args: [["algorithms", "math", "java", "reactjs", "csharp", "aws"], [["algorithms", "math", "java"], ["algorithms", "math", "reactjs"], ["java", "csharp", "aws"], ["reactjs", "csharp"], ["csharp", "math"], ["aws", "java"]]] },
      { args: [["a"], [["a"]]] }, { args: [["a", "b", "c", "d"], [["a"], ["b"], ["c"], ["d"], ["a", "b"], ["c", "d"]]] }, { args: [["a", "b", "c", "d", "e"], [["a", "e"], ["b"], ["c", "d"], ["b", "c"], ["a"], ["d", "e", "b"]]] }],
    oracle: (needed, people) => { const n = people.length; let best = Infinity; for (let mask = 1; mask < 1 << n; mask++) { const have = new Set(); let size = 0; for (let i = 0; i < n; i++) if (mask >> i & 1) { size++; people[i].forEach((s) => have.add(s)); } if (size < best && needed.every((s) => have.has(s))) best = size; } return best; },
    idea: ["**Try every team**: 2⁶⁰ — impossible.", "**The turn.** Only which skills are covered matters, and 16 skills make 2¹⁶ = 65,536 possible 'covered sets', each one number. Work out the fewest people to reach each covered set: start from 'nothing covered' with 0 people; for each set reached, adding consultant i reaches set | skills(i) with one more person."],
    time: "O(2^k · people)", space: "O(2^k)", walk: [W("Every team", "O(2^people)"), W("Fewest people per covered-skills mask", "O(2^skills · people)")],
    teach: T("When one dimension is small (≤ 20), encode subsets of it as bitmasks and run dynamic programming over all 2^k masks — 'bitmask DP'.", "Team and crew staffing, set-cover style feature selection, and the travelling-salesman DP over visited sets.", "Set cover is NP-hard in general, but its cost here is exponential only in the number of skills k, not people: there are 2^k states and each transition is an OR."),
    js: `function smallestTeam(needed, people) {
  const id = new Map(needed.map((s, i) => [s, i])), full = (1 << needed.length) - 1;
  const masks = people.map((p) => p.reduce((m, s) => (id.has(s) ? m | (1 << id.get(s)) : m), 0));
  const fewest = new Array(full + 1).fill(Infinity);
  fewest[0] = 0;
  for (let have = 0; have <= full; have++) {
    if (fewest[have] === Infinity) continue;
    for (const m of masks) { const next = have | m; if (fewest[have] + 1 < fewest[next]) fewest[next] = fewest[have] + 1; }
  }
  return fewest[full];
}`,
    py: `def smallest_team(needed, people):
    idx = {s: i for i, s in enumerate(needed)}
    full = (1 << len(needed)) - 1
    masks = []
    for p in people:
        m = 0
        for s in p:
            if s in idx:
                m |= 1 << idx[s]
        masks.append(m)
    inf = float("inf")
    fewest = [inf] * (full + 1)
    fewest[0] = 0
    for have in range(full + 1):
        if fewest[have] == inf:
            continue
        for m in masks:
            nxt = have | m
            if fewest[have] + 1 < fewest[nxt]:
                fewest[nxt] = fewest[have] + 1
    return fewest[full]` },
];
