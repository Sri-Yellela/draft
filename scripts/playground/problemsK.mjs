// ⭐ 47s P4 · batch v10 — DEPTH: the rungs the thin concepts still lacked (shell hard, data wrangling hard, functions easy and
// hard) and combination items that take the covered-but-not-deep concepts to ⭐ (docs/COVERAGE.md §4: ⭐ = covered, ≥ 5 scenario
// items, ≥ 2 of them combinations). The owner's 12-01 format, draft's own words; no LeetCode text; no model (D190). Every answer
// comes from a slow `oracle` written a different way, or a slow reference class through `designCase`.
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
class SlowTally { constructor(s) { this.s = s; this.v = s; } next() { const r = this.v; this.v = r + 1; return r; } down() { this.v = this.v - 1; return this.v; } reset() { this.v = this.s; return this.v; } }
class SlowTable {
  constructor(n) { this.n = n; this.eating = []; this.queue = []; }
  forks(p) { return [p, (p + 1) % this.n]; }
  free(p) { const [a, b] = this.forks(p); return !this.eating.some((q) => this.forks(q).includes(a) || this.forks(q).includes(b)); }
  request(p) { if (this.free(p)) { this.eating.push(p); return true; } this.queue.push(p); return false; }
  done(p) { this.eating = this.eating.filter((q) => q !== p); const started = []; for (const q of [...this.queue]) if (this.free(q)) { this.eating.push(q); this.queue = this.queue.filter((x) => x !== q); started.push(q); } return started; }
}
class SlowBarrier { constructor(k) { this.k = k; this.w = []; } arrive(id) { this.w.push(id); if (this.w.length === this.k) { const out = this.w; this.w = []; return out; } return []; } }

export const PROBLEMS_K = [
  // ══ the thin concepts' missing rungs ══
  { id: "busiest-visitors-each-hour", title: "The busiest visitors each hour", aka: "access-log top-k per hour (awk | sort | head)", lc: "word-frequency", diff: "hard",
    pattern: "shell-scripting", concepts: ["shell-scripting", "sorting", "arrays-and-hashing"], covers: ["word-frequency", "top-k-frequent-elements"],
    scenario: ["An on-call engineer would pipe a web server's access log through awk, sort, uniq and head to see who hammered the site each hour. Each line looks like `2026-01-01T10:15:02 1.2.3.4 GET /path`. Here there's no shell: produce the same report in code."],
    statement: ["Write `topPerHour(lines, k)`: the hour is a line's first 13 characters (`2026-01-01T10`), the visitor its second field. For each hour (in order), return its `k` most frequent visitors as `[hour, visitor, count]` — by count, then by visitor."],
    constraints: ["0 ≤ lines.length ≤ 10⁵", "1 ≤ k"], fn: "topPerHour", params: ["lines", "k"],
    explain: ["10:00 — a.a visited twice, b.b once; 11:00 — c.c once.", "k = 1 keeps only each hour's busiest."],
    tests: [{ args: [["2026-01-01T10:01:00 a.a GET /", "2026-01-01T10:20:00 b.b GET /x", "2026-01-01T10:59:59 a.a GET /y", "2026-01-01T11:00:00 c.c GET /"], 2] },
      { args: [["2026-01-01T10:01:00 a.a GET /", "2026-01-01T10:20:00 b.b GET /x", "2026-01-01T10:59:59 b.b GET /y"], 1] }, { args: [[], 3] },
      { args: [["2026-02-01T09:00:00 z GET /", "2026-02-01T09:00:01 y GET /", "2026-02-01T09:00:02 x GET /", "2026-02-01T08:30:00 z GET /"], 2] }],
    oracle: (lines, k) => { const hours = [...new Set(lines.map((l) => l.slice(0, 13)))].sort(); return hours.flatMap((h) => { const ips = lines.filter((l) => l.slice(0, 13) === h).map((l) => l.split(" ")[1]); return [...new Set(ips)].map((ip) => [h, ip, ips.filter((x) => x === ip).length]).sort((a, b) => b[2] - a[2] || (a[1] < b[1] ? -1 : 1)).slice(0, k); }); },
    idea: ["The pipeline, step by step: pull out (hour, visitor) per line (awk), count each pair (sort | uniq -c), then per hour sort by count and keep the top k (sort -k … | head). In code: a map hour → (visitor → count), then one sort per hour."],
    time: "O(n + Σ v log v)", space: "O(distinct pairs)", walk: [W("Group by hour, count, sort, take k", "O(n + Σ v log v)")],
    teach: T("Shell report one-liners are group-by-and-rank queries: extract the key fields, count per group, sort within each group, cut to the top k.", "Incident response on access logs, abuse and bot detection, and quick per-period leaderboards from raw text.", "Sorting each group separately costs Σ vᵢ log vᵢ ≤ V log V; a size-k heap per group would make it Σ vᵢ log k."),
    js: `function topPerHour(lines, k) {
  const byHour = new Map();
  for (const l of lines) {
    const hour = l.slice(0, 13), ip = l.split(" ")[1];
    if (!byHour.has(hour)) byHour.set(hour, new Map());
    const m = byHour.get(hour);
    m.set(ip, (m.get(ip) || 0) + 1);
  }
  const out = [];
  for (const hour of [...byHour.keys()].sort())
    for (const [ip, c] of [...byHour.get(hour)].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, k)) out.push([hour, ip, c]);
  return out;
}`,
    py: `def top_per_hour(lines, k):
    by_hour = {}
    for l in lines:
        hour, ip = l[:13], l.split(" ")[1]
        m = by_hour.setdefault(hour, {})
        m[ip] = m.get(ip, 0) + 1
    out = []
    for hour in sorted(by_hour):
        for ip, c in sorted(by_hour[hour].items(), key=lambda x: (-x[1], x[0]))[:k]:
            out.append([hour, ip, c])
    return out` },

  { id: "revenue-with-running-totals", title: "Revenue with running totals and ranks", aka: "group by + cumulative sum + rank (the pandas window set)", lc: "reshape-data-pivot", diff: "hard",
    pattern: "data-wrangling", concepts: ["data-wrangling", "prefix-sums", "sorting"], covers: ["reshape-data-pivot", "method-chaining", "modify-columns"],
    scenario: ["A subscription business has order rows `{ customer, month, amount }` (months like \"2026-03\"). The board pack wants, for every customer and month they bought in: that month's total, their running total up to that month, and their rank that month among all customers (by the month's total, highest first; equal totals share a rank)."],
    statement: ["Write `revenueReport(orders)`: return `[customer, month, monthTotal, runningTotal, rankInMonth]` for every (customer, month) with orders, sorted by customer then month. Ranks are dense (1, 2, 2, 3)."],
    constraints: ["0 ≤ orders.length ≤ 10⁵"], fn: "revenueReport", params: ["orders"],
    explain: ["Ann: 30 in Jan (rank 1), then 5 more in Feb (running 35, rank 2).", "Two customers tie in March."],
    tests: [{ args: [[{ customer: "Ann", month: "2026-01", amount: 10 }, { customer: "Ann", month: "2026-01", amount: 20 }, { customer: "Bo", month: "2026-01", amount: 15 }, { customer: "Ann", month: "2026-02", amount: 5 }, { customer: "Bo", month: "2026-02", amount: 9 }]] },
      { args: [[{ customer: "X", month: "2026-03", amount: 7 }, { customer: "Y", month: "2026-03", amount: 7 }, { customer: "Z", month: "2026-03", amount: 3 }]] }, { args: [[]] },
      { args: [[{ customer: "C", month: "2026-05", amount: 1 }, { customer: "C", month: "2026-01", amount: 2 }, { customer: "D", month: "2026-05", amount: 4 }]] }],
    oracle: (orders) => {
      const pairs = [...new Set(orders.map((o) => o.customer + "|" + o.month))].map((k) => k.split("|")).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] < b[1] ? -1 : 1));
      const total = (c, m) => orders.filter((o) => o.customer === c && o.month === m).reduce((s, o) => s + o.amount, 0);
      return pairs.map(([c, m]) => {
        const run = orders.filter((o) => o.customer === c && o.month <= m).reduce((s, o) => s + o.amount, 0);
        const others = [...new Set(pairs.filter(([, mm]) => mm === m).map(([cc]) => total(cc, m)))];
        return [c, m, total(c, m), run, others.filter((t) => t > total(c, m)).length + 1];
      });
    },
    idea: ["Three passes, the way a data-frame chain does it: (1) group by (customer, month) and sum; (2) within each customer, sort by month and keep a running sum (a cumulative window); (3) within each month, rank the totals densely (a ranking window). Then sort the output by customer and month."],
    time: "O(n log n)", space: "O(n)", walk: [W("Group, cumulative per customer, dense rank per month", "O(n log n)")],
    teach: T("Window operations — a cumulative sum partitioned by customer, a rank partitioned by month — add per-row context without collapsing the rows, unlike a plain group-by.", "Board packs and finance reporting, cohort and retention analysis, and leaderboards over time.", "groupby + cumsum is a prefix sum within each partition; a dense rank counts the distinct values above you plus one. Both are O(n log n) with the sorts they need."),
    js: `function revenueReport(orders) {
  const total = new Map();
  for (const o of orders) { const k = o.customer + "\\u0000" + o.month; total.set(k, (total.get(k) || 0) + o.amount); }
  const rows = [...total].map(([k, t]) => { const [c, m] = k.split("\\u0000"); return [c, m, t]; });
  rows.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] < b[1] ? -1 : 1));
  const byMonth = new Map();
  for (const [, m, t] of rows) { if (!byMonth.has(m)) byMonth.set(m, new Set()); byMonth.get(m).add(t); }
  const rank = new Map([...byMonth].map(([m, s]) => [m, new Map([...s].sort((x, y) => y - x).map((t, i) => [t, i + 1]))]));
  let running = 0, who = null;
  return rows.map(([c, m, t]) => {
    if (c !== who) { who = c; running = 0; }
    running += t;
    return [c, m, t, running, rank.get(m).get(t)];
  });
}`,
    py: `def revenue_report(orders):
    total = {}
    for o in orders:
        k = (o["customer"], o["month"])
        total[k] = total.get(k, 0) + o["amount"]
    rows = sorted([c, m, t] for (c, m), t in total.items())
    by_month = {}
    for _, m, t in rows:
        by_month.setdefault(m, set()).add(t)
    rank = {m: {t: i + 1 for i, t in enumerate(sorted(s, reverse=True))} for m, s in by_month.items()}
    out, running, who = [], 0, None
    for c, m, t in rows:
        if c != who:
            who, running = c, 0
        running += t
        out.append([c, m, t, running, rank[m][t]])
    return out` },

  { id: "the-raffle-ticket-tally", title: "The raffle ticket tally", aka: "Counter II", lc: "counter-ii", diff: "easy",
    pattern: "functions-and-closures", concepts: ["functions-and-closures", "designing-data-structures"], covers: ["counter-ii", "counter", "create-hello-world-function"], kind: "design", fn: "Tally",
    scenario: ["A raffle stall's tally hands out ticket numbers starting from `start`. 'Next' gives the current number and moves on; a mistake can be undone one step with 'down'; 'reset' goes back to the starting number. Each stall has its own tally — they mustn't share a count."],
    statement: ["Build `Tally(start)`: `next()` returns the current number, then adds one; `down()` subtracts one and returns the new number; `reset()` sets it back to `start` and returns it."],
    constraints: ["−1000 ≤ start ≤ 1000", "at most 1000 calls"],
    starterJs: "class Tally {\n  constructor(start) {\n  }\n  next() {}\n  down() {}\n  reset() {}\n}\n", starterPy: "class Tally:\n    def __init__(self, start):\n        pass\n    def next(self): pass\n    def down(self): pass\n    def reset(self): pass\n",
    explain: ["10, 11, then back to 11 after down, then reset.", "Negative starts work the same."],
    tests: [designCase(SlowTally, ["Tally", "next", "next", "down", "reset", "next"], [[10], [], [], [], [], []]), designCase(SlowTally, ["Tally", "down", "down", "next"], [[-2], [], [], []]),
      designCase(SlowTally, ["Tally", "reset", "next", "next", "next", "down", "down"], [[0], [], [], [], [], [], []]), designCase(SlowTally, ["Tally", "next"], [[5], []])],
    idea: ["The tally's whole state is two numbers — where it started and where it is — kept privately per tally (in JavaScript, a closure or an object; in Python, an object)."],
    time: "O(1) per call", space: "O(1)", walk: [W("Private state per tally", "O(1)")],
    teach: T("A closure (or an object) bundles state with the functions that change it, so every tally has its own private count.", "Counters and ID generators, rate-limit buckets per user, and React's useState (state captured per component).", "Each Tally keeps (start, value); next is post-increment, down pre-decrement. Independence comes from each instance (or closure) holding its own variables."),
    js: `class Tally {
  constructor(start) { this.start = start; this.value = start; }
  next() { return this.value++; }
  down() { return --this.value; }
  reset() { this.value = this.start; return this.value; }
}`,
    py: `class Tally:
    def __init__(self, start):
        self.start = self.value = start
    def next(self):
        self.value += 1
        return self.value - 1
    def down(self):
        self.value -= 1
        return self.value
    def reset(self):
        self.value = self.start
        return self.value` },

  { id: "wait-for-the-pause", title: "Wait for the pause", aka: "Debounce (with a maximum wait)", lc: "debounce", diff: "hard",
    pattern: "functions-and-closures", concepts: ["functions-and-closures", "simulation"], covers: ["debounce", "throttle", "timeout-cancellation", "promise-time-limit", "design-cancellable-function"],
    scenario: ["A search box should only query the server once the user pauses typing for `wait` ms — but a user who never pauses must still get results at least every `maxWait` ms after their first unanswered keystroke. When it fires, it sends the most recent text. The keystrokes and their times are given; there are no real timers."],
    statement: ["Write `fires(calls, wait, maxWait)`: `calls` are `[time, text]` in time order. A pending send fires at `min(lastCall + wait, firstPendingCall + maxWait)`, sending the latest text, and the next call after it starts a new pending send. A send due at the same moment as a call fires before that call. Return the sends as `[time, text]`."],
    constraints: ["0 ≤ calls.length ≤ 10⁴", "1 ≤ wait ≤ maxWait"], fn: "fires", params: ["calls", "wait", "maxWait"],
    explain: ["Typing every 30 ms: no pause, so the maximum wait forces a send at 120.", "A pause of 50 lets each burst send once."],
    tests: [{ args: [[[0, "a"], [30, "ab"], [60, "abc"], [90, "abcd"]], 50, 120] }, { args: [[[0, "x"], [10, "xy"], [100, "z"]], 50, 500] }, { args: [[], 10, 20] }, { args: [[[0, "p"]], 5, 5] },
      { args: [[[0, "a"], [40, "b"], [80, "c"], [120, "d"], [160, "e"], [200, "f"]], 50, 100] }, { args: [[[0, "a"], [50, "b"], [60, "c"]], 50, 1000] }],
    oracle: (calls, wait, maxWait) => {
      // tick through every millisecond: a due send fires before the calls at that moment
      const out = [];
      let first = null, last = null, text = null, i = 0;
      const end = (calls.length ? calls[calls.length - 1][0] : 0) + maxWait + 1;
      for (let t = 0; t <= end; t++) {
        if (first !== null && t === Math.min(last + wait, first + maxWait)) { out.push([t, text]); first = last = text = null; }
        while (i < calls.length && calls[i][0] === t) { if (first === null) first = t; last = t; text = calls[i][1]; i++; }
      }
      return out;
    },
    idea: ["Walk the calls in time order, keeping the pending send (when it started, the last call, the latest text). Before each call, check whether the pending send's due time — the earlier of 'idle for wait' and 'pending for maxWait' — has already arrived; if so, record it and clear it. Then add the call. At the end, flush what's pending."],
    time: "O(n)", space: "O(1) besides the answer", walk: [W("One pass with the pending send's due time", "O(n)")],
    teach: T("Debouncing collapses a burst of events into one, trailing call; a maximum wait bounds how long a never-ending burst can starve it. With time as an input, the timer logic is a pure function you can test.", "Search-as-you-type, autosave, window-resize handlers, and coalescing noisy sensor or webhook events.", "The pending send's due time is min(last + wait, first + maxWait); each call moves 'last' later but never 'first', so a send is guaranteed within maxWait of the first pending call."),
    js: `function fires(calls, wait, maxWait) {
  const out = [];
  let first = null, last = null, text = null;
  const due = () => Math.min(last + wait, first + maxWait);
  for (const [t, v] of calls) {
    if (first !== null && due() <= t) { out.push([due(), text]); first = null; }
    if (first === null) first = t;
    last = t; text = v;
  }
  if (first !== null) out.push([due(), text]);
  return out;
}`,
    py: `def fires(calls, wait, max_wait):
    out = []
    first = last = text = None
    for t, v in calls:
        if first is not None and min(last + wait, first + max_wait) <= t:
            out.append([min(last + wait, first + max_wait), text])
            first = None
        if first is None:
            first = t
        last, text = t, v
    if first is not None:
        out.append([min(last + wait, first + max_wait), text])
    return out` },

  // ══ combinations that deepen the covered concepts ══
  { id: "how-many-separate-networks", title: "How many separate networks", aka: "Number of Connected Components in an Undirected Graph", lc: "number-of-connected-components-in-an-undirected-graph", diff: "medium",
    pattern: "union-find", concepts: ["union-find", "graph-structure"], covers: ["number-of-connected-components-in-an-undirected-graph", "number-of-provinces", "count-the-number-of-complete-components"],
    scenario: ["After a storm, a regional grid's switching stations are linked only by the lines that survived. Engineers need to know how many separate islands of the grid exist now — each needs its own restart."],
    statement: ["Write `separateNetworks(n, lines)`: stations are `0 … n−1`, `lines[i] = [a, b]` joins two. Return how many separate groups there are."],
    constraints: ["1 ≤ n ≤ 2000", "0 ≤ lines.length ≤ 5000"], fn: "separateNetworks", params: ["n", "lines"],
    explain: ["{0,1,2} and {3,4}.", "Five stations, no lines."],
    tests: [{ args: [5, [[0, 1], [1, 2], [3, 4]]] }, { args: [5, []] }, { args: [1, []] }, { args: [4, [[0, 1], [1, 2], [2, 3], [3, 0]]] }, { args: [6, [[0, 1], [2, 3], [4, 5], [1, 2]]] }],
    oracle: (n, lines) => { const seen = new Array(n).fill(false); let c = 0; for (let s = 0; s < n; s++) { if (seen[s]) continue; c++; const todo = [s]; seen[s] = true; while (todo.length) { const u = todo.pop(); for (const [a, b] of lines) for (const [p, q] of [[a, b], [b, a]]) if (p === u && !seen[q]) { seen[q] = true; todo.push(q); } } } return c; },
    idea: ["Start with n groups. Each line that joins two different groups merges them — one fewer. Union-find answers 'different groups?' in near-constant time."],
    time: "O((n + lines) · α(n))", space: "O(n)", walk: [W("Explore from each unvisited station", "O(n + lines)"), W("n groups, −1 per merging line", "≈ O(n + lines)")],
    teach: T("Counting components is 'start with n, subtract one per successful union' — the same structure question as connectivity, answered incrementally.", "Power-grid and network partition analysis, clustering, and counting islands of related records.", "Components = n − (number of unions that joined two different sets); each find is O(α(n)) with path shortening."),
    js: `function separateNetworks(n, lines) {
  const rep = Array.from({ length: n }, (_, i) => i);
  const find = (x) => { while (rep[x] !== x) { rep[x] = rep[rep[x]]; x = rep[x]; } return x; };
  let groups = n;
  for (const [a, b] of lines) { const x = find(a), y = find(b); if (x !== y) { rep[x] = y; groups--; } }
  return groups;
}`,
    py: `def separate_networks(n, lines):
    rep = list(range(n))
    def find(x):
        while rep[x] != x:
            rep[x] = rep[rep[x]]
            x = rep[x]
        return x
    groups = n
    for a, b in lines:
        x, y = find(a), find(b)
        if x != y:
            rep[x] = y
            groups -= 1
    return groups` },

  { id: "is-it-one-clean-tree", title: "Is it one clean tree?", aka: "Graph Valid Tree", lc: "graph-valid-tree", diff: "medium",
    pattern: "graph-structure", concepts: ["graph-structure", "union-find"], covers: ["graph-valid-tree", "redundant-connection"],
    scenario: ["A family-history site imports a list of parent–child links between people. Before drawing it as one family tree it must check: are all the people connected, with no loop anywhere (nobody their own ancestor through a cycle)?"],
    statement: ["Write `isOneTree(n, links)`: people `0 … n−1`, `links[i] = [a, b]` (undirected). Return whether the links form a single tree: connected, with no cycle."],
    constraints: ["1 ≤ n ≤ 2000", "0 ≤ links.length ≤ 5000"], fn: "isOneTree", params: ["n", "links"],
    explain: ["Five people, four links, all connected, no loop.", "1–2–3 loop."],
    tests: [{ args: [5, [[0, 1], [0, 2], [0, 3], [1, 4]]] }, { args: [5, [[0, 1], [1, 2], [2, 3], [1, 3], [1, 4]]] }, { args: [1, []] }, { args: [3, [[0, 1]]] }, { args: [4, [[0, 1], [2, 3]]] }, { args: [2, [[0, 1], [0, 1]]] }],
    oracle: (n, links) => { if (links.length !== n - 1) return false; const seen = new Set([0]), todo = [0]; while (todo.length) { const u = todo.pop(); for (const [a, b] of links) for (const [p, q] of [[a, b], [b, a]]) if (p === u && !seen.has(q)) { seen.add(q); todo.push(q); } } return seen.size === n; },
    idea: ["A tree on n people has exactly n − 1 links and is connected — or equivalently, n − 1 links and no cycle. Join links with union-find: a link whose ends are already connected is a cycle."],
    time: "O(links · α(n))", space: "O(n)", walk: [W("Count links, then check connectivity", "O(n + links)"), W("Union-find, fail on the first cycle", "≈ O(links)")],
    teach: T("Trees are pinned down by counting: with n nodes, any two of 'connected', 'acyclic' and 'n − 1 edges' imply the third.", "Validating imported hierarchies (family trees, org charts, category trees), and checking spanning trees in network design.", "A connected graph with n − 1 edges is acyclic; an acyclic graph with n − 1 edges is connected. Union-find detects the first edge inside one component — a cycle."),
    js: `function isOneTree(n, links) {
  if (links.length !== n - 1) return false;
  const rep = Array.from({ length: n }, (_, i) => i);
  const find = (x) => { while (rep[x] !== x) { rep[x] = rep[rep[x]]; x = rep[x]; } return x; };
  for (const [a, b] of links) { const x = find(a), y = find(b); if (x === y) return false; rep[x] = y; }
  return true;
}`,
    py: `def is_one_tree(n, links):
    if len(links) != n - 1:
        return False
    rep = list(range(n))
    def find(x):
        while rep[x] != x:
            rep[x] = rep[rep[x]]
            x = rep[x]
        return x
    for a, b in links:
        x, y = find(a), find(b)
        if x == y:
            return False
        rep[x] = y
    return True` },

  { id: "cheapest-trip-with-few-changes", title: "The cheapest trip with few changes", aka: "Cheapest Flights Within K Stops", lc: "cheapest-flights-within-k-stops", diff: "medium",
    pattern: "shortest-paths-and-spanning-trees", concepts: ["shortest-paths-and-spanning-trees", "dynamic-programming"], covers: ["cheapest-flights-within-k-stops", "network-delay-time"],
    scenario: ["A travel site sells one-way flights between cities, each with a price. A traveller wants the cheapest way from `start` to `goal`, but will only change planes at most `k` times."],
    statement: ["Write `cheapestTrip(n, flights, start, goal, k)`: cities `0 … n−1`, `flights[i] = [from, to, price]`. Return the cheapest total price using at most `k + 1` flights, or `−1`."],
    constraints: ["1 ≤ n ≤ 100", "0 ≤ k < n"], fn: "cheapestTrip", params: ["n", "flights", "start", "goal", "k"],
    explain: ["0 → 1 → 3 with one change costs 700.", "No changes allowed: only the direct flight."],
    tests: [{ args: [4, [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]], 0, 3, 1] }, { args: [3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 0] }, { args: [3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 1] },
      { args: [3, [[0, 1, 5]], 0, 2, 2] }, { args: [5, [[0, 1, 5], [1, 2, 5], [0, 3, 2], [3, 1, 2], [1, 4, 1], [4, 2, 1]], 0, 2, 2] }],
    oracle: (n, flights, start, goal, k) => { let best = Infinity; const go = (u, cost, legs) => { if (u === goal) { best = Math.min(best, cost); return; } if (legs === k + 1) return; for (const [a, b, p] of flights) if (a === u) go(b, cost + p, legs + 1); }; go(start, 0, 0); return best === Infinity ? -1 : best; },
    idea: ["**Every route with at most k + 1 flights**: exponential.", "**The turn.** Relax every flight k + 1 times, but each round only from the prices known at the START of the round (a copy) — so round r finds the cheapest trips with at most r flights. That's Bellman–Ford, limited to k + 1 rounds."],
    time: "O(k · flights)", space: "O(n)", walk: [W("Every route", "exponential"), W("k + 1 rounds of relaxation from a copy", "O(k · flights)")],
    teach: T("Bellman–Ford's rounds have a meaning — after r rounds you know the best paths with ≤ r edges — so limiting the rounds limits the hops. Relaxing from a copy keeps a round from chaining several edges.", "Fare search with a maximum number of connections, routing with hop limits (BGP, TTL), and multi-stage planning.", "best_r(v) = min(best_{r−1}(v), min over (u, v) of best_{r−1}(u) + w); r = k + 1 rounds give the answer. Dijkstra on (city, stops) states also works."),
    js: `function cheapestTrip(n, flights, start, goal, k) {
  let price = new Array(n).fill(Infinity);
  price[start] = 0;
  for (let round = 0; round <= k; round++) {
    const next = [...price];
    for (const [a, b, p] of flights) if (price[a] + p < next[b]) next[b] = price[a] + p;
    price = next;
  }
  return price[goal] === Infinity ? -1 : price[goal];
}`,
    py: `def cheapest_trip(n, flights, start, goal, k):
    inf = float("inf")
    price = [inf] * n
    price[start] = 0
    for _ in range(k + 1):
        nxt = price[:]
        for a, b, p in flights:
            if price[a] + p < nxt[b]:
                nxt[b] = price[a] + p
        price = nxt
    return -1 if price[goal] == inf else price[goal]` },

  { id: "most-applicants-placed", title: "The most applicants placed", aka: "Maximum Bipartite Matching", lc: "maximum-number-of-accepted-invitations", diff: "medium",
    pattern: "network-flow-and-matching", concepts: ["network-flow-and-matching", "graphs-bfs-and-dfs"], covers: ["maximum-number-of-accepted-invitations", "maximum-students-taking-exam"],
    scenario: ["A placement scheme has applicants and host companies; each applicant lists the hosts they'd accept, and each host takes one applicant. Not everyone can be placed — what's the most that can?"],
    statement: ["Write `mostPlaced(likes, hosts)`: `likes[i]` lists the hosts (0 … hosts−1) applicant `i` accepts. Return the largest number of applicants who can each get a different host from their list."],
    constraints: ["1 ≤ applicants, hosts ≤ 200"], fn: "mostPlaced", params: ["likes", "hosts"],
    explain: ["Three applicants, but the first two only want host 0: two can be placed.", "Everyone placed."],
    tests: [{ args: [[[0], [0], [0, 1]], 2] }, { args: [[[0, 1], [1, 2], [2]], 3] }, { args: [[[]], 1] }, { args: [[[0], [0], [0]], 1] }, { args: [[[1, 2], [0], [0, 3], [3]], 4] }, { args: [[[0, 1, 2], [0, 1], [0], [3], [3]], 4] }],
    oracle: (likes, hosts) => { const used = new Array(hosts).fill(false); const go = (i) => { if (i === likes.length) return 0; let best = go(i + 1); for (const h of likes[i]) if (!used[h]) { used[h] = true; best = Math.max(best, 1 + go(i + 1)); used[h] = false; } return best; }; return go(0); },
    idea: ["**Try every placement**: exponential.", "**The turn.** Place applicants one at a time; when all their hosts are taken, try to move the holder of one of them to another host on the holder's list, along a chain (an augmenting path). Each success adds one placement."],
    time: "O(applicants · links)", space: "O(hosts)", walk: [W("Every placement", "exponential"), W("Augmenting chains, one per applicant", "O(V · E)")],
    teach: T("Maximum matching grows one augmenting path at a time — the matching special case of max flow with unit capacities.", "Job and school placement, reviewer assignment, ad allocation, and ride matching.", "Berge: a matching is maximum iff it has no augmenting path. König: in a bipartite graph the maximum matching equals the minimum vertex cover."),
    js: `function mostPlaced(likes, hosts) {
  const holder = new Array(hosts).fill(-1);
  const place = (a, tried) => {
    for (const h of likes[a]) {
      if (tried[h]) continue;
      tried[h] = true;
      if (holder[h] < 0 || place(holder[h], tried)) { holder[h] = a; return true; }
    }
    return false;
  };
  let placed = 0;
  for (let a = 0; a < likes.length; a++) if (place(a, new Array(hosts).fill(false))) placed++;
  return placed;
}`,
    py: `def most_placed(likes, hosts):
    holder = [-1] * hosts
    def place(a, tried):
        for h in likes[a]:
            if tried[h]:
                continue
            tried[h] = True
            if holder[h] < 0 or place(holder[h], tried):
                holder[h] = a
                return True
        return False
    return sum(1 for a in range(len(likes)) if place(a, [False] * hosts))` },

  { id: "fewest-cables-to-cut", title: "The fewest cables to cut", aka: "Minimum Edge Cut (edge-disjoint paths)", lc: "critical-connections-in-a-network", diff: "hard",
    pattern: "network-flow-and-matching", concepts: ["network-flow-and-matching", "graph-structure"], covers: ["critical-connections-in-a-network", "minimum-number-of-days-to-disconnect-island"],
    scenario: ["A security review asks how robust the link between two data centres `a` and `b` is: what's the fewest network cables an attacker would have to cut to separate them completely? Cables run both ways."],
    statement: ["Write `fewestCuts(n, cables, a, b)`: sites `0 … n−1`, `cables[i] = [u, v]` (undirected, parallel cables allowed). Return the fewest cables whose removal leaves no path from `a` to `b`."],
    constraints: ["2 ≤ n ≤ 100", "0 ≤ cables.length ≤ 500", "a ≠ b"], fn: "fewestCuts", params: ["n", "cables", "a", "b"],
    explain: ["Two separate routes from 0 to 3: two cuts.", "Already separated: none."],
    tests: [{ args: [4, [[0, 1], [1, 3], [0, 2], [2, 3]], 0, 3] }, { args: [3, [[0, 1]], 0, 2] }, { args: [2, [[0, 1], [0, 1], [0, 1]], 0, 1] }, { args: [5, [[0, 1], [1, 2], [2, 4], [0, 3], [3, 2], [1, 3]], 0, 4] }, { args: [6, [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 5]], 0, 5] }],
    oracle: (n, cables, a, b) => {
      // the fewest cables whose removal separates a from b: try removal sets of growing size
      const linked = (keep) => { const seen = new Set([a]), todo = [a]; while (todo.length) { const u = todo.pop(); keep.forEach(([x, y]) => { for (const [p, q] of [[x, y], [y, x]]) if (p === u && !seen.has(q)) { seen.add(q); todo.push(q); } }); } return seen.has(b); };
      const m = cables.length;
      for (let size = 0; size <= m; size++) { const pick = (start, left, gone) => { if (!left) return !linked(cables.filter((_, i) => !gone.has(i))); for (let i = start; i < m; i++) { gone.add(i); if (pick(i + 1, left - 1, gone)) return true; gone.delete(i); } return false; }; if (pick(0, size, new Set())) return size; }
      return m;
    },
    idea: ["**Try every set of cables to cut**: exponential.", "**The turn.** The fewest cuts equals the most routes from a to b that share no cable (Menger). Give every cable capacity 1 in both directions and push flow from a to b: each augmenting path is one more cable-disjoint route; the max flow is the answer."],
    time: "O(V · E²)", space: "O(V²)", walk: [W("Every cut set", "exponential"), W("Unit-capacity max flow", "O(V · E²)")],
    teach: T("Robustness questions become flow questions: the minimum number of edges separating two nodes equals the maximum number of edge-disjoint paths between them.", "Network resilience and redundancy audits, supply-chain risk, and finding bottlenecks in communication networks.", "Menger's theorem (the unit-capacity case of max-flow min-cut). An undirected cable is two opposite arcs of capacity 1."),
    js: `function fewestCuts(n, cables, a, b) {
  const cap = Array.from({ length: n }, () => new Array(n).fill(0));
  for (const [u, v] of cables) { cap[u][v]++; cap[v][u]++; }
  let flow = 0;
  for (;;) {
    const from = new Array(n).fill(-1);
    from[a] = a;
    const ring = [a];
    for (let h = 0; h < ring.length && from[b] < 0; h++) {
      const u = ring[h];
      for (let v = 0; v < n; v++) if (from[v] < 0 && cap[u][v] > 0) { from[v] = u; ring.push(v); }
    }
    if (from[b] < 0) return flow;
    for (let v = b; v !== a; v = from[v]) { cap[from[v]][v]--; cap[v][from[v]]++; }
    flow++;
  }
}`,
    py: `from collections import deque

def fewest_cuts(n, cables, a, b):
    cap = [[0] * n for _ in range(n)]
    for u, v in cables:
        cap[u][v] += 1
        cap[v][u] += 1
    flow = 0
    while True:
        frm = [-1] * n
        frm[a] = a
        q = deque([a])
        while q and frm[b] < 0:
            u = q.popleft()
            for v in range(n):
                if frm[v] < 0 and cap[u][v] > 0:
                    frm[v] = u
                    q.append(v)
        if frm[b] < 0:
            return flow
        v = b
        while v != a:
            cap[frm[v]][v] -= 1
            cap[v][frm[v]] += 1
            v = frm[v]
        flow += 1` },

  { id: "split-into-catalogue-words", title: "Split into catalogue words", aka: "Word Break", lc: "word-break", diff: "medium",
    pattern: "tries", concepts: ["tries", "dynamic-programming"], covers: ["word-break", "word-break-ii", "concatenated-words"],
    scenario: ["A marketplace's search box receives queries with no spaces — 'redwoodtable' — and wants to know whether the query can be split entirely into words from the product catalogue, so it can search them separately."],
    statement: ["Write `canSplit(text, words)`: return whether `text` can be cut into a sequence of one or more words from `words` (each word may be used any number of times)."],
    constraints: ["1 ≤ text.length ≤ 300", "1 ≤ words.length ≤ 1000"], fn: "canSplit", params: ["text", "words"],
    explain: ["red · wood · table.", "No split uses only these words."],
    tests: [{ args: ["redwoodtable", ["red", "wood", "table", "redwood"]] }, { args: ["catsandog", ["cats", "dog", "sand", "and", "cat"]] }, { args: ["applepenapple", ["apple", "pen"]] }, { args: ["a", ["b"]] }, { args: ["aaaaaaa", ["aaaa", "aaa"]] }, { args: ["cars", ["car", "ca", "rs"]] }],
    oracle: (text, words) => { const go = (s) => s === "" || words.some((w) => s.startsWith(w) && go(s.slice(w.length))); return go(text); },
    idea: ["**Try every split**: exponential when words overlap.", "**The turn.** ok[i] = the first i letters can be split. From every i that is ok, walk the catalogue's letter tree along text[i …]; each word ending you pass marks that position ok. The letter tree means each start only follows letters that can still form a word."],
    time: "O(n · L)", space: "O(n + total letters)", walk: [W("Every split", "exponential"), W("ok[] positions, walking a letter tree from each", "O(n · max word length)")],
    teach: T("Combining a tree of letters (which words start here?) with dynamic programming over positions (can the prefix be split?) turns a branching search into one pass.", "Tokenising text without spaces (hashtags, URLs, Chinese / Thai segmentation), query understanding, and compound-word splitting.", "ok[0] = true; ok[j] = true if some ok[i] and text[i … j) is a word. Each position extends along at most L tree edges."),
    js: `function canSplit(text, words) {
  const root = {};
  for (const w of words) { let n = root; for (const ch of w) n = n[ch] ||= {}; n.$ = true; }
  const ok = new Array(text.length + 1).fill(false);
  ok[0] = true;
  for (let i = 0; i < text.length; i++) {
    if (!ok[i]) continue;
    for (let j = i, n = root; j < text.length && (n = n[text[j]]); j++) if (n.$) ok[j + 1] = true;
  }
  return ok[text.length];
}`,
    py: `def can_split(text, words):
    root = {}
    for w in words:
        n = root
        for ch in w:
            n = n.setdefault(ch, {})
        n["$"] = True
    ok = [False] * (len(text) + 1)
    ok[0] = True
    for i in range(len(text)):
        if not ok[i]:
            continue
        n = root
        for j in range(i, len(text)):
            n = n.get(text[j])
            if n is None:
                break
            if "$" in n:
                ok[j + 1] = True
    return ok[len(text)]` },

  { id: "longest-repeated-passage", title: "The longest repeated passage", aka: "Longest Duplicate Substring", lc: "longest-duplicate-substring", diff: "hard",
    pattern: "string-matching-and-rolling-hashes", concepts: ["string-matching-and-rolling-hashes", "binary-search"], covers: ["longest-duplicate-substring", "longest-repeating-substring"],
    scenario: ["A plagiarism checker looks inside a single long essay for the longest passage that appears at least twice (the two copies may overlap). Comparing every pair of passages is hopeless for book-length texts."],
    statement: ["Write `longestRepeat(text)`: return the length of the longest substring that occurs at least twice in `text` (overlaps allowed), or 0."],
    constraints: ["1 ≤ text.length ≤ 3 · 10⁴", "lower-case letters"], fn: "longestRepeat", params: ["text"],
    explain: ["\"ana\" appears twice in banana (overlapping).", "No letter repeats."],
    tests: [{ args: ["banana"] }, { args: ["abcd"] }, { args: ["aaaaa"] }, { args: ["abcabcab"] }, { args: ["mississippi"] }, { args: ["a"] }, { args: ["abababbab"] }],
    oracle: (s) => { for (let len = s.length - 1; len > 0; len--) { const seen = new Set(); for (let i = 0; i + len <= s.length; i++) { const t = s.slice(i, i + len); if (seen.has(t)) return len; seen.add(t); } } return 0; },
    idea: ["**Every length, every pair**: O(n³).", "**The turn.** If some passage of length L repeats, so does one of every shorter length — so the answer can be found by halving the range of lengths. To test one length in O(n), slide a rolling hash over the text and look for a repeated hash (checking the actual letters on a match, so a collision can't fool it)."],
    time: "O(n log n) expected", space: "O(n)", walk: [W("Every length, every pair", "O(n³)"), W("Halve the length, rolling hash per length", "O(n log n)")],
    teach: T("Two ideas combine: a monotone yes / no over lengths (search on the answer) and a rolling hash that tests one length in linear time.", "Plagiarism and duplicate-content detection, compression (finding long repeats), and genome repeat analysis.", "A polynomial hash updates in O(1) per step: h' = (h − c·B^(L−1))·B + c'. Verifying matches makes the result exact; a suffix array gives O(n log n) deterministically."),
    js: `function longestRepeat(text) {
  const n = text.length, B = 131, M = 1000000007;
  const repeatsAt = (L) => {
    if (L === 0) return true;
    let h = 0, pow = 1;
    for (let i = 0; i < L; i++) { h = (h * B + text.charCodeAt(i)) % M; if (i) pow = (pow * B) % M; }
    const seen = new Map([[h, [0]]]);
    for (let i = 1; i + L <= n; i++) {
      h = ((h - text.charCodeAt(i - 1) * pow % M + M) % M * B + text.charCodeAt(i + L - 1)) % M;
      const starts = seen.get(h);
      if (starts) { const t = text.substr(i, L); if (starts.some((s) => text.substr(s, L) === t)) return true; starts.push(i); }
      else seen.set(h, [i]);
    }
    return false;
  };
  let lo = 0, hi = n - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (repeatsAt(mid)) lo = mid; else hi = mid - 1; }
  return lo;
}`,
    py: `def longest_repeat(text):
    n, B, M = len(text), 131, 1000000007
    def repeats_at(L):
        if L == 0:
            return True
        h = 0
        for i in range(L):
            h = (h * B + ord(text[i])) % M
        pow_ = pow(B, L - 1, M)
        seen = {h: [0]}
        for i in range(1, n - L + 1):
            h = ((h - ord(text[i - 1]) * pow_) * B + ord(text[i + L - 1])) % M
            starts = seen.get(h)
            if starts is not None:
                t = text[i:i + L]
                if any(text[s:s + L] == t for s in starts):
                    return True
                starts.append(i)
            else:
                seen[h] = [i]
        return False
    lo, hi = 0, n - 1
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if repeats_at(mid):
            lo = mid
        else:
            hi = mid - 1
    return lo` },

  { id: "either-end-of-the-row", title: "Either end of the row", aka: "Predict the Winner", lc: "predict-the-winner", diff: "medium",
    pattern: "game-theory", concepts: ["game-theory", "dynamic-programming"], covers: ["predict-the-winner", "stone-game"],
    scenario: ["Two players face a row of number cards. Taking turns, each takes the card from either end of the row and adds it to their score. Both play perfectly. A quiz app wants to know whether the first player can finish with at least as many points as the second."],
    statement: ["Write `firstCanWin(cards)`: return whether the first player's total can be ≥ the second's under perfect play."],
    constraints: ["1 ≤ cards.length ≤ 20", "0 ≤ cards[i] ≤ 10⁷"], fn: "firstCanWin", params: ["cards"],
    explain: ["Whatever the first player takes, the second can grab the 5.", "Taking 1 first lets the first player later reach 233."],
    tests: [{ args: [[1, 5, 2]] }, { args: [[1, 5, 233, 7]] }, { args: [[7]] }, { args: [[2, 2]] }, { args: [[3, 9, 1, 2]] }, { args: [[1, 2, 99, 3, 4, 50]] }],
    oracle: (c) => { const lead = (i, j) => (i > j ? 0 : Math.max(c[i] - lead(i + 1, j), c[j] - lead(i, j - 1))); return lead(0, c.length - 1) >= 0; },
    idea: ["Score a row i … j by the lead the player to move can force: lead(i, j) = max(card[i] − lead(i + 1, j), card[j] − lead(i, j − 1)). There are only n² rows, so fill the table by length."],
    time: "O(n²)", space: "O(n)", walk: [W("Play out every game", "O(2ⁿ)"), W("The forced lead for each sub-row", "O(n²)")],
    teach: T("In a two-player zero-sum game, 'my best lead from here' turns both players' choices into one recurrence over the positions left — here every contiguous sub-row.", "Game AI and puzzle solving, adversarial planning, and negotiation models with alternating offers.", "Negamax over intervals: lead(i, i) = card[i]; the first player can't lose iff lead(0, n − 1) ≥ 0. (With an even count the first player can always force a tie or better by a parity argument.)"),
    js: `function firstCanWin(cards) {
  const n = cards.length, lead = [...cards];      // lead[i] = best lead on the row i … i + len − 1
  for (let len = 2; len <= n; len++)
    for (let i = 0; i + len - 1 < n; i++) lead[i] = Math.max(cards[i] - lead[i + 1], cards[i + len - 1] - lead[i]);
  return lead[0] >= 0;
}`,
    py: `def first_can_win(cards):
    n = len(cards)
    lead = list(cards)
    for length in range(2, n + 1):
        for i in range(n - length + 1):
            lead[i] = max(cards[i] - lead[i + 1], cards[i + length - 1] - lead[i])
    return lead[0] >= 0` },

  { id: "piles-of-matches", title: "Piles of matches", aka: "Nim", lc: "nim-game", diff: "easy",
    pattern: "game-theory", concepts: ["game-theory", "bit-manipulation"], covers: ["nim-game", "game-of-nim"],
    scenario: ["A pub game: several piles of matches. On your turn take any number (at least one) from a single pile. Whoever takes the last match wins. Given the piles, does the player who moves first win with perfect play?"],
    statement: ["Write `firstWinsPiles(piles)`: return whether the first player wins."],
    constraints: ["1 ≤ piles.length ≤ 7", "0 ≤ piles[i] ≤ 7"], fn: "firstWinsPiles", params: ["piles"],
    explain: ["XOR of 1, 2, 3 is 0: the second player wins.", "One non-empty pile: take it all."],
    tests: [{ args: [[1, 2, 3]] }, { args: [[4]] }, { args: [[1, 1]] }, { args: [[0, 0]] }, { args: [[3, 4, 5]] }, { args: [[7, 7, 7]] }, { args: [[2, 5, 6, 1]] }],
    oracle: (piles) => { const memo = new Map(); const win = (p) => { const k = [...p].sort().join(","); if (memo.has(k)) return memo.get(k); let w = false; for (let i = 0; i < p.length && !w; i++) for (let t = 1; t <= p[i] && !w; t++) { const q = [...p]; q[i] -= t; if (!win(q)) w = true; } memo.set(k, w); return w; }; return win(piles); },
    idea: ["**Search every game position**: exponential in the piles.", "**The turn.** XOR all the pile sizes. If the result is 0, every move makes it non-zero and the opponent can always restore 0 — so the player to move loses. Otherwise there is always a move that makes it 0."],
    time: "O(n)", space: "O(1)", walk: [W("Search the game tree", "exponential"), W("XOR of the piles", "O(n)")],
    teach: T("Nim is solved by bits: a position is losing exactly when the XOR of the pile sizes is zero — Sprague–Grundy theory extends this to many games.", "Combinatorial game design, puzzle AI, and impartial-game analysis.", "From XOR = 0 any move changes one pile and so makes XOR ≠ 0; from XOR = s ≠ 0, the pile with the top bit of s can be reduced to (pile XOR s) < pile, making XOR = 0."),
    js: `function firstWinsPiles(piles) {
  return piles.reduce((x, p) => x ^ p, 0) !== 0;
}`,
    py: `def first_wins_piles(piles):
    x = 0
    for p in piles:
        x ^= p
    return x != 0` },

  { id: "the-repeating-decimal", title: "The repeating decimal", aka: "Fraction to Recurring Decimal", lc: "fraction-to-recurring-decimal", diff: "medium",
    pattern: "number-theory", concepts: ["number-theory", "math-and-geometry", "arrays-and-hashing"], covers: ["fraction-to-recurring-decimal", "add-strings"],
    scenario: ["A maths-homework app shows fractions as decimals, with the repeating part in brackets — 1/3 is 0.(3), 1/6 is 0.1(6). It must handle negatives and large numbers exactly, never rounding."],
    statement: ["Write `asDecimal(num, den)`: return `num / den` as a string; if the decimal repeats, put the repeating part in brackets."],
    constraints: ["−2³¹ ≤ num, den ≤ 2³¹ − 1", "den ≠ 0"], fn: "asDecimal", params: ["num", "den"],
    explain: ["1 / 6 = 0.1666…", "Divides exactly."],
    tests: [{ args: [1, 6] }, { args: [2, 1] }, { args: [4, 333] }, { args: [-50, 8] }, { args: [0, -5] }, { args: [1, 7] }, { args: [-1, -2147483648] }, { args: [22, 7] }],
    oracle: (num, den) => {
      // long division with exact big integers, remembering each remainder's position in a list
      let n = BigInt(num), d = BigInt(den), sign = (n < 0n) !== (d < 0n) && n !== 0n ? "-" : "";
      if (n < 0n) n = -n; if (d < 0n) d = -d;
      let out = sign + (n / d).toString(), r = n % d;
      if (r === 0n) return out;
      const rems = [], digits = [];
      while (r !== 0n && !rems.some((x) => x === r)) { rems.push(r); r *= 10n; digits.push((r / d).toString()); r %= d; }
      if (r === 0n) return out + "." + digits.join("");
      const at = rems.findIndex((x) => x === r);
      return out + "." + digits.slice(0, at).join("") + "(" + digits.slice(at).join("") + ")";
    },
    idea: ["Do long division. Each step's remainder decides everything after it — so the moment a remainder repeats, the digits since its first appearance repeat forever. Remember each remainder's position in a map."],
    time: "O(den)", space: "O(den)", walk: [W("Long division, remembering remainders", "O(den)")],
    teach: T("A fraction's decimal repeats because there are only den possible remainders; detecting the first repeated remainder finds the cycle exactly.", "Exact arithmetic in calculators and spreadsheets, rational-number libraries, and teaching tools.", "By the pigeonhole principle a remainder repeats within den steps; the period length divides φ(den′), where den′ is den with its factors 2 and 5 removed."),
    js: `function asDecimal(num, den) {
  if (num === 0) return "0";
  let out = (num < 0) !== (den < 0) ? "-" : "";
  let n = Math.abs(num), d = Math.abs(den);
  out += Math.floor(n / d);
  let r = n % d;
  if (r === 0) return out;
  out += ".";
  const at = new Map();
  while (r !== 0) {
    if (at.has(r)) return out.slice(0, at.get(r)) + "(" + out.slice(at.get(r)) + ")";
    at.set(r, out.length);
    r *= 10;
    out += Math.floor(r / d);
    r %= d;
  }
  return out;
}`,
    py: `def as_decimal(num, den):
    if num == 0:
        return "0"
    out = "-" if (num < 0) != (den < 0) else ""
    n, d = abs(num), abs(den)
    out += str(n // d)
    r = n % d
    if r == 0:
        return out
    out += "."
    at = {}
    while r:
        if r in at:
            return out[:at[r]] + "(" + out[at[r]:] + ")"
        at[r] = len(out)
        r *= 10
        out += str(r // d)
        r %= d
    return out` },

  { id: "routes-through-the-grid-city", title: "Routes through a grid city", aka: "Unique Paths", lc: "unique-paths", diff: "easy",
    pattern: "combinatorics-and-probability", concepts: ["combinatorics-and-probability", "dynamic-programming"], covers: ["unique-paths", "unique-paths-ii"],
    scenario: ["A cycle courier in a grid-plan city only ever rides east or south (the one-way system). From the top-left corner of an `m × n` block plan to the bottom-right, how many different routes are there?"],
    statement: ["Write `gridRoutes(m, n)`: return the number of paths from the top-left to the bottom-right cell of an `m × n` grid moving only right or down."],
    constraints: ["1 ≤ m, n ≤ 16"], fn: "gridRoutes", params: ["m", "n"],
    explain: ["3 × 7: 28 routes.", "One row: one route."],
    tests: [{ args: [3, 7] }, { args: [3, 2] }, { args: [1, 1] }, { args: [1, 9] }, { args: [16, 16] }, { args: [10, 4] }],
    oracle: (m, n) => { const g = Array.from({ length: m }, () => new Array(n).fill(1)); for (let i = 1; i < m; i++) for (let j = 1; j < n; j++) g[i][j] = g[i - 1][j] + g[i][j - 1]; return g[m - 1][n - 1]; },
    idea: ["**Add up from the neighbours**: each cell's count is the cell above plus the cell to the left — O(m·n).", "**The turn.** Every route is m − 1 'downs' and n − 1 'rights' in some order, so the count is the number of ways to place the downs: C(m + n − 2, m − 1)."],
    time: "O(min(m, n))", space: "O(1)", walk: [W("Counts from the neighbours", "O(m · n)"), W("A binomial coefficient", "O(min(m, n))")],
    teach: T("Counting lattice paths is choosing positions: a route is a sequence of moves, and the binomial coefficient counts the arrangements.", "Probability on grids and random walks, combinatorial counts in routing, and Pascal's-triangle style recurrences.", "C(a, b) = a! / (b!(a − b)!), computed as a running product res·(a − b + i)/i that stays an integer at every step."),
    js: `function gridRoutes(m, n) {
  const a = m + n - 2, b = Math.min(m, n) - 1;
  let res = 1;
  for (let i = 1; i <= b; i++) res = (res * (a - b + i)) / i;
  return Math.round(res);
}`,
    py: `def grid_routes(m, n):
    a, b = m + n - 2, min(m, n) - 1
    res = 1
    for i in range(1, b + 1):
        res = res * (a - b + i) // i
    return res` },

  { id: "ways-to-nest-brackets", title: "Ways to nest the brackets", aka: "Catalan numbers (Generate Parentheses / Unique BSTs)", lc: "unique-binary-search-trees", diff: "medium",
    pattern: "combinatorics-and-probability", concepts: ["combinatorics-and-probability", "dynamic-programming"], covers: ["unique-binary-search-trees", "generate-parentheses"],
    scenario: ["A typesetting test generates every way to write `n` pairs of correctly nested brackets — '(())()', '()(())' … — and needs to know in advance how many there will be to size its buffers."],
    statement: ["Write `nestings(n)`: return how many strings of `n` opening and `n` closing brackets are correctly nested."],
    constraints: ["0 ≤ n ≤ 19"], fn: "nestings", params: ["n"],
    explain: ["((())) (()()) (())() ()(()) ()()().", "The empty string is one nesting."],
    tests: [{ args: [3] }, { args: [0] }, { args: [1] }, { args: [4] }, { args: [8] }, { args: [12] }],
    oracle: (n) => { let c = 0; const go = (open, close) => { if (open === n && close === n) { c++; return; } if (open < n) go(open + 1, close); if (close < open) go(open, close + 1); }; go(0, 0); return c; },
    idea: ["**Generate them all** and count: fine for small n, then too many.", "**The turn.** Look at the bracket that matches the very first '(': inside it is a nesting of k pairs, after it one of n − 1 − k. So count(n) = Σ count(k) · count(n − 1 − k), built up from count(0) = 1."],
    time: "O(n²)", space: "O(n)", walk: [W("Generate and count", "O(Catalan(n) · n)"), W("Split at the first bracket's match", "O(n²)")],
    teach: T("Many structures — nested brackets, binary trees, triangulations, monotone paths — are counted by the same Catalan numbers, via the same 'split at the first piece' recurrence.", "Counting parse trees and expression bracketings, enumerating tree shapes, and buffer sizing for generators.", "Cₙ = Σ_{k=0}^{n−1} C_k · C_{n−1−k}, C₀ = 1; in closed form Cₙ = C(2n, n) / (n + 1)."),
    js: `function nestings(n) {
  const c = new Array(n + 1).fill(0);
  c[0] = 1;
  for (let m = 1; m <= n; m++) for (let k = 0; k < m; k++) c[m] += c[k] * c[m - 1 - k];
  return c[n];
}`,
    py: `def nestings(n):
    c = [1] + [0] * n
    for m in range(1, n + 1):
        for k in range(m):
            c[m] += c[k] * c[m - 1 - k]
    return c[n]` },

  { id: "philosophers-and-forks", title: "Philosophers and forks", aka: "The Dining Philosophers", lc: "the-dining-philosophers", diff: "medium",
    pattern: "concurrency", concepts: ["concurrency", "designing-data-structures"], covers: ["the-dining-philosophers"], kind: "design", fn: "Table",
    scenario: ["`n` philosophers sit at a round table with one fork between each pair. Philosopher `p` needs fork `p` and fork `(p + 1) mod n` to eat. A waiter grants both forks at once or makes them wait — never one fork alone, which is how deadlock happens. When someone finishes, the waiter seats waiting philosophers in the order they asked, if their forks are free."],
    statement: ["Build `Table(n)`: `request(p)` returns `true` if p starts eating now (both forks free), else `false` (p waits); `done(p)` releases p's forks and returns the waiting philosophers who start eating now, in the order they asked."],
    constraints: ["2 ≤ n ≤ 100", "a philosopher requests only when not eating or waiting"],
    starterJs: "class Table {\n  constructor(n) {\n  }\n  request(p) {}\n  done(p) {}\n}\n", starterPy: "class Table:\n    def __init__(self, n):\n        pass\n    def request(self, p): pass\n    def done(self, p): pass\n",
    explain: ["0 eats; 1 shares fork 1 with 0 and waits; 2 eats too. When 0 is done, 1 still needs fork 2.", "When 2 also finishes, 1 can eat."],
    tests: [
      designCase(SlowTable, ["Table", "request", "request", "request", "done", "done"], [[5], [0], [1], [2], [0], [2]]),
      designCase(SlowTable, ["Table", "request", "request", "done"], [[2], [0], [1], [0]]),
      designCase(SlowTable, ["Table", "request", "request", "request", "request", "done", "done"], [[4], [1], [2], [0], [3], [1], [3]]),
      designCase(SlowTable, ["Table", "request", "request", "request", "done", "request", "done"], [[3], [0], [1], [2], [0], [0], [1]]),
    ],
    idea: ["Keep which forks are in use and a FIFO list of waiting philosophers. A request succeeds only if both forks are free (take both at once). A finish frees both forks, then scans the waiting list in order and seats everyone whose two forks are now free."],
    time: "O(waiting) per finish", space: "O(n)", walk: [W("Grant both forks atomically, FIFO wake-ups", "O(waiting) per finish")],
    teach: T("Deadlock needs hold-and-wait: granting both resources atomically (a waiter / monitor) removes it, and serving waiters in order limits starvation.", "Database lock managers, resource allocation in operating systems, and avoiding deadlock in microservices that lock several rows or files.", "Coffman's four conditions — mutual exclusion, hold and wait, no pre-emption, circular wait — are all needed for deadlock; atomic acquisition breaks hold-and-wait (ordering the forks would break circular wait)."),
    js: `class Table {
  constructor(n) { this.n = n; this.busy = new Array(n).fill(false); this.waiting = []; }
  freeFor(p) { return !this.busy[p] && !this.busy[(p + 1) % this.n]; }
  take(p) { this.busy[p] = this.busy[(p + 1) % this.n] = true; }
  request(p) {
    if (this.freeFor(p)) { this.take(p); return true; }
    this.waiting.push(p);
    return false;
  }
  done(p) {
    this.busy[p] = this.busy[(p + 1) % this.n] = false;
    const started = [];
    this.waiting = this.waiting.filter((q) => { if (this.freeFor(q)) { this.take(q); started.push(q); return false; } return true; });
    return started;
  }
}`,
    py: `class Table:
    def __init__(self, n):
        self.n, self.busy, self.waiting = n, [False] * n, []
    def _free(self, p):
        return not self.busy[p] and not self.busy[(p + 1) % self.n]
    def _take(self, p):
        self.busy[p] = self.busy[(p + 1) % self.n] = True
    def request(self, p):
        if self._free(p):
            self._take(p)
            return True
        self.waiting.append(p)
        return False
    def done(self, p):
        self.busy[p] = self.busy[(p + 1) % self.n] = False
        started, still = [], []
        for q in self.waiting:
            if self._free(q):
                self._take(q)
                started.append(q)
            else:
                still.append(q)
        self.waiting = still
        return started` },

  { id: "wait-until-the-team-is-here", title: "Wait until the whole team is here", aka: "A cyclic barrier", lc: "building-h2o", diff: "medium",
    pattern: "concurrency", concepts: ["concurrency", "queues-and-ring-buffers"], covers: ["building-h2o", "print-in-order"], kind: "design", fn: "Barrier",
    scenario: ["A parallel simulation runs each step on `k` worker threads, and no worker may start step t + 1 until all `k` have finished step t. Workers report in any order; the barrier holds them until the k-th arrives, releases all k together, and then resets for the next step."],
    statement: ["Build `Barrier(k)`: `arrive(id)` returns `[]` while fewer than `k` workers are waiting; the k-th arrival returns the ids of all k (in arrival order) and the barrier empties for the next round."],
    constraints: ["1 ≤ k ≤ 100", "at most 10⁴ arrivals"],
    starterJs: "class Barrier {\n  constructor(k) {\n  }\n  arrive(id) {}\n}\n", starterPy: "class Barrier:\n    def __init__(self, k):\n        pass\n    def arrive(self, id): pass\n",
    explain: ["The third arrival releases all three.", "k = 1 releases each worker at once."],
    tests: [designCase(SlowBarrier, ["Barrier", "arrive", "arrive", "arrive", "arrive"], [[3], [7], [2], [9], [4]]), designCase(SlowBarrier, ["Barrier", "arrive", "arrive"], [[1], [5], [6]]),
      designCase(SlowBarrier, ["Barrier", "arrive", "arrive", "arrive", "arrive", "arrive"], [[2], [1], [2], [3], [4], [5]]), designCase(SlowBarrier, ["Barrier", "arrive", "arrive", "arrive"], [[4], [1], [2], [3]])],
    idea: ["Keep the waiting workers in arrival order. Each arrival joins; when there are k, hand back all of them and start an empty round. In a threaded version: a lock, a count, and a condition variable everyone waits on until the count reaches k (plus a generation number so the barrier can be reused)."],
    time: "O(1) amortised per arrival", space: "O(k)", walk: [W("A waiting list, released at k", "O(1) amortised")],
    teach: T("A barrier synchronises phases: nobody moves to the next step until everyone has finished this one; making it cyclic needs a fresh round (a generation) after each release.", "Parallel simulations and scientific computing (step-by-step physics), map-reduce stages, and multiplayer game ticks.", "With a generation counter, late wake-ups from round g can't be confused with round g + 1; each arrival is O(1), each release O(k)."),
    js: `class Barrier {
  constructor(k) { this.k = k; this.waiting = []; }
  arrive(id) {
    this.waiting.push(id);
    if (this.waiting.length < this.k) return [];
    const released = this.waiting;
    this.waiting = [];
    return released;
  }
}`,
    py: `class Barrier:
    def __init__(self, k):
        self.k, self.waiting = k, []
    def arrive(self, id):
        self.waiting.append(id)
        if len(self.waiting) < self.k:
            return []
        released, self.waiting = self.waiting, []
        return released` },
];
