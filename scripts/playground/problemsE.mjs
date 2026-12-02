// ⭐ 47s P4 · batch v4 — the EASY rung for the concepts that had only medium / hard scenario items (docs/COVERAGE.md §1: a concept
// is covered once it has scenario items at easy, medium and hard). The owner's 12-01 format, draft's own words: a scenario that
// never names the idea · the task · what it teaches, where it's used, its foundations · code on every item. No LeetCode text
// (`aka` / `lc` / `covers` are references only); no model (D190). Every expected answer comes from a slow `oracle`.
import { toTree, fromTree } from "../../shared/playgroundHarness.js";

const W = (name, time, line = "") => ({ name, time, line });
const T = (learn, realWorld, foundations) => ({ learn, realWorld: [realWorld], foundations });

export const PROBLEMS_E = [
  // ── 1 · arrays and hashing ──
  { id: "first-badge-seen-twice", title: "The first badge seen twice", aka: "Contains Duplicate", lc: "contains-duplicate", diff: "easy",
    pattern: "arrays-and-hashing", concepts: ["arrays-and-hashing"], covers: ["contains-duplicate", "first-letter-to-appear-twice"],
    scenario: ["An office door logs every badge that taps in, in order. Security suspects a cloned badge and wants the first moment any badge number shows up for a second time — the earliest repeat in the log."],
    statement: ["Write `firstRepeat(ids)`: return the first value whose second appearance comes earliest in `ids`, or `−1` if no value repeats."],
    constraints: ["1 ≤ ids.length ≤ 10⁵"], fn: "firstRepeat", params: ["ids"],
    explain: ["1 is the first badge to come back (at position 3); 5 comes back later.", "No badge repeats."],
    tests: [{ args: [[3, 1, 4, 1, 5, 9, 2, 6, 5]] }, { args: [[1, 2, 3]] }, { args: [[7, 7]] }, { args: [[2, 5, 5, 2]] }, { args: [[0]] }, { args: [[-1, -2, -3, -2, -1]] }],
    oracle: (a) => { for (let j = 0; j < a.length; j++) if (a.slice(0, j).includes(a[j])) return a[j]; return -1; },
    idea: ["**For each tap, look back through the whole log**: O(n²).", "**The turn.** Remember every badge you have seen in a set: 'have I seen this?' is then one look-up, and the first yes is the answer."],
    time: "O(n)", space: "O(n)", walk: [W("Look back every time", "O(n²)"), W("Remember what you've seen", "O(n)")],
    teach: T("A set answers 'have I seen this before?' in constant time on average — the trade of memory for speed behind most counting and de-duplication.", "Fraud and clone detection, de-duplicating event streams, spotting repeated requests (idempotency keys), and cache look-ups.", "A hash function spreads keys across buckets; with a good spread and a bounded load factor, each look-up touches O(1) entries on average."),
    js: `function firstRepeat(ids) {
  const seen = new Set();
  for (const id of ids) {
    if (seen.has(id)) return id;
    seen.add(id);
  }
  return -1;
}`,
    py: `def first_repeat(ids):
    seen = set()
    for i in ids:
        if i in seen:
            return i
        seen.add(i)
    return -1` },

  // ── 2 · two pointers / sorting ──
  { id: "merge-two-rosters", title: "Merge two rosters", aka: "Merge Sorted Array", lc: "merge-sorted-array", diff: "easy",
    pattern: "two-pointers", concepts: ["two-pointers", "sorting"], covers: ["merge-sorted-array", "merge-strings-alternately"],
    scenario: ["Two clinics each keep their appointment times for tomorrow in order. They are merging their front desks, and the new desk needs one list of every appointment, still in order — and it needs it every morning, so re-sorting from scratch is wasteful."],
    statement: ["Write `mergeRosters(a, b)`: `a` and `b` are each sorted (smallest first). Return one sorted list of all their values."],
    constraints: ["0 ≤ a.length, b.length ≤ 10⁵"], fn: "mergeRosters", params: ["a", "b"],
    explain: ["Take the smaller front each time: 1, 2, 3, 4, 5.", "An empty roster adds nothing."],
    tests: [{ args: [[1, 3, 5], [2, 4]] }, { args: [[], [1]] }, { args: [[1, 1], [1]] }, { args: [[-5, 0, 9], [-6, 10]] }, { args: [[2], []] }, { args: [[1, 2, 3], [4, 5, 6]] }],
    oracle: (a, b) => [...a, ...b].sort((x, y) => x - y),
    idea: ["**Join and sort**: O((n + m) log(n + m)) — and it ignores that both lists are already in order.", "**The turn.** Keep a finger at the front of each list; take the smaller value, move that finger. When one list runs out, the rest of the other follows as it is."],
    time: "O(n + m)", space: "O(n + m)", walk: [W("Join and sort", "O((n+m) log(n+m))"), W("Two fingers, take the smaller", "O(n + m)")],
    teach: T("Two fingers walking two sorted lists merge them in one pass — the step that makes merge sort work, and the reason sorted inputs are worth keeping sorted.", "Merging sorted log files and database runs (external sort), combining calendars, and the merge step in LSM-tree storage engines.", "Each step outputs the smallest remaining value, so the output is sorted by induction; every value is taken exactly once, so the cost is n + m."),
    js: `function mergeRosters(a, b) {
  const out = [];
  let i = 0, j = 0;
  while (i < a.length && j < b.length) out.push(a[i] <= b[j] ? a[i++] : b[j++]);
  while (i < a.length) out.push(a[i++]);
  while (j < b.length) out.push(b[j++]);
  return out;
}`,
    py: `def merge_rosters(a, b):
    out, i, j = [], 0, 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i]); i += 1
        else:
            out.append(b[j]); j += 1
    return out + a[i:] + b[j:]` },

  // ── 3 · sliding window ──
  { id: "best-run-of-days", title: "The best run of days", aka: "Maximum Average Subarray I", lc: "maximum-average-subarray-i", diff: "easy",
    pattern: "sliding-window", concepts: ["sliding-window"], covers: ["maximum-average-subarray-i", "defuse-the-bomb"],
    scenario: ["A café tracks its takings day by day. For a promotion it wants to quote its best stretch of exactly `k` days in a row — the highest total over any `k` consecutive days."],
    statement: ["Write `bestStretch(sales, k)`: return the largest sum of any `k` consecutive values in `sales`."],
    constraints: ["1 ≤ k ≤ sales.length ≤ 10⁵", "−10⁴ ≤ sales[i] ≤ 10⁴"], fn: "bestStretch", params: ["sales", "k"],
    explain: ["12 − 5 − 6 + 50 = 51 is the best four days.", "One day, one total."],
    tests: [{ args: [[1, 12, -5, -6, 50, 3], 4] }, { args: [[5], 1] }, { args: [[3, 3, 3], 3] }, { args: [[-1, -2, -3], 2] }, { args: [[0, 4, 0, 3, 2], 1] }, { args: [[2, 1, 5, 1, 3, 2], 3] }],
    oracle: (s, k) => Math.max(...Array.from({ length: s.length - k + 1 }, (_, i) => s.slice(i, i + k).reduce((a, b) => a + b, 0))),
    idea: ["**Add up every stretch from scratch**: O(n·k).", "**The turn.** Moving the stretch one day on adds the new day and drops the oldest — the total changes by two numbers, not k."],
    time: "O(n)", space: "O(1)", walk: [W("Every stretch from scratch", "O(n·k)"), W("Slide: add the new day, drop the old", "O(n)")],
    teach: T("A fixed-length window over a sequence can be updated in O(1) as it slides: add what enters, subtract what leaves.", "Rolling totals and moving averages in dashboards, rate limiting over the last k requests, and signal smoothing.", "sum(i+1 … i+k) = sum(i … i+k−1) + x[i+k] − x[i]: each step reuses the previous total exactly."),
    js: `function bestStretch(sales, k) {
  let total = 0;
  for (let i = 0; i < k; i++) total += sales[i];
  let best = total;
  for (let i = k; i < sales.length; i++) {
    total += sales[i] - sales[i - k];
    best = Math.max(best, total);
  }
  return best;
}`,
    py: `def best_stretch(sales, k):
    total = sum(sales[:k])
    best = total
    for i in range(k, len(sales)):
        total += sales[i] - sales[i - k]
        best = max(best, total)
    return best` },

  // ── 4 · prefix sums ──
  { id: "balance-point", title: "The balance point", aka: "Find Pivot Index", lc: "find-pivot-index", diff: "easy",
    pattern: "prefix-sums", concepts: ["prefix-sums"], covers: ["find-pivot-index", "find-the-middle-index-in-array", "left-and-right-sum-differences"],
    scenario: ["A shelf of weights is loaded from left to right. The installer needs the bracket under one shelf slot so that the weight to its left equals the weight to its right (the slot's own weight sits on the bracket). If several slots work she uses the leftmost."],
    statement: ["Write `balancePoint(weights)`: return the leftmost index `i` where the sum of everything before `i` equals the sum of everything after it, or `−1` if there is none."],
    constraints: ["1 ≤ weights.length ≤ 10⁴", "−1000 ≤ weights[i] ≤ 1000"], fn: "balancePoint", params: ["weights"],
    explain: ["Left of index 3: 1 + 7 + 3 = 11; right: 5 + 6 = 11.", "No slot balances."],
    tests: [{ args: [[1, 7, 3, 6, 5, 6]] }, { args: [[1, 2, 3]] }, { args: [[2, 1, -1]] }, { args: [[0]] }, { args: [[1, -1, 1]] }, { args: [[5, 5, 0, 10]] }],
    oracle: (w) => { const s = (a) => a.reduce((x, y) => x + y, 0); for (let i = 0; i < w.length; i++) if (s(w.slice(0, i)) === s(w.slice(i + 1))) return i; return -1; },
    idea: ["**Add both sides for every slot**: O(n²).", "**The turn.** Know the total once. Walking left to right, keep the running left sum; the right side is then total − left − this slot."],
    time: "O(n)", space: "O(1)", walk: [W("Add both sides each time", "O(n²)"), W("Total once, running left sum", "O(n)")],
    teach: T("A running (prefix) sum plus the total gives any left / right split in O(1) — no re-adding.", "Load balancing and splitting work evenly, finding a fair split point in budgets, and centre-of-mass checks.", "right(i) = total − left(i) − x[i]; prefix sums make every range sum a subtraction: sum(a … b) = P[b + 1] − P[a]."),
    js: `function balancePoint(weights) {
  const total = weights.reduce((a, b) => a + b, 0);
  let left = 0;
  for (let i = 0; i < weights.length; i++) {
    if (left === total - left - weights[i]) return i;
    left += weights[i];
  }
  return -1;
}`,
    py: `def balance_point(weights):
    total, left = sum(weights), 0
    for i, w in enumerate(weights):
        if left == total - left - w:
            return i
        left += w
    return -1` },

  // ── 5 · stacks ──
  { id: "typed-with-backspaces", title: "Typed with backspaces", aka: "Backspace String Compare", lc: "backspace-string-compare", diff: "easy",
    pattern: "stacks-and-monotonic-stacks", concepts: ["stacks-and-monotonic-stacks"], covers: ["backspace-string-compare", "removing-stars-from-a-string", "crawler-log-folder"],
    scenario: ["A kiosk records every key a customer presses, and `#` is the backspace key. Two customers say they typed the same voucher code. Support wants to check whether what actually ended up on screen was the same for both."],
    statement: ["Write `sameAfterEdits(s, t)`: in each string `#` deletes the character before it (nothing, if the screen is empty). Return whether the two final texts are equal."],
    constraints: ["1 ≤ s.length, t.length ≤ 200"], fn: "sameAfterEdits", params: ["s", "t"],
    explain: ["Both end as \"ac\".", "Both end empty."],
    tests: [{ args: ["ab#c", "ad#c"] }, { args: ["ab##", "c#d#"] }, { args: ["a#c", "b"] }, { args: ["#a", "a"] }, { args: ["xy#z", "xzz#"] }, { args: ["a", "aa#a"] }],
    oracle: (s, t) => { const run = (x) => { let out = ""; for (const ch of x) out = ch === "#" ? out.slice(0, -1) : out + ch; return out; }; return run(s) === run(t); },
    idea: ["**Rebuild the text by copying strings** on every key: O(n²) copying.", "**The turn.** Keep the screen as a pile you add to and take from the top: a letter goes on, a backspace takes the last one off. Each key is O(1)."],
    time: "O(n + m)", space: "O(n + m)", walk: [W("Copy the text on each key", "O(n²)"), W("Add to the top, take from the top", "O(n + m)")],
    teach: T("Undo-the-last is the defining move of a last-in, first-out pile: whatever was added most recently is what a backspace removes.", "Text editors' undo, browser back history, parsing nested brackets and expressions, and the call stack itself.", "A LIFO structure supports push and pop in O(1); replaying the keys on it gives exactly the final text. (Walking both strings from the end with a skip count does it in O(1) extra room.)"),
    js: `function sameAfterEdits(s, t) {
  const screen = (x) => {
    const out = [];
    for (const ch of x) { if (ch === "#") out.pop(); else out.push(ch); }
    return out.join("");
  };
  return screen(s) === screen(t);
}`,
    py: `def same_after_edits(s, t):
    def screen(x):
        out = []
        for ch in x:
            if ch == "#":
                if out:
                    out.pop()
            else:
                out.append(ch)
        return "".join(out)
    return screen(s) == screen(t)` },

  // ── 6 · queues ──
  { id: "calls-in-the-last-three-seconds", title: "Calls in the last three seconds", aka: "Number of Recent Calls", lc: "number-of-recent-calls", diff: "easy",
    pattern: "queues-and-ring-buffers", concepts: ["queues-and-ring-buffers", "sliding-window"], covers: ["number-of-recent-calls", "design-hit-counter"],
    scenario: ["An API gateway logs the millisecond each request arrives, in order. Its rate limiter needs, at each request, how many requests arrived in the last 3,000 ms — including this one."],
    statement: ["Write `recentCounts(times)`: `times` strictly increase. For each `t`, count the times in `[t − 3000, t]`. Return those counts in order."],
    constraints: ["1 ≤ times.length ≤ 10⁴", "1 ≤ times[i] ≤ 10⁹"], fn: "recentCounts", params: ["times"],
    explain: ["At 3001 the window is [1, 3001]: three requests. At 3002 it is [2, 3002]: 100, 3001, 3002.", "A single request counts itself."],
    tests: [{ args: [[1, 100, 3001, 3002]] }, { args: [[5]] }, { args: [[1, 2, 3]] }, { args: [[1, 3001, 6001, 9001]] }, { args: [[1000, 2000, 3000, 4000, 5000, 6000, 7000]] }, { args: [[1, 3002, 3003, 6004]] }],
    oracle: (ts) => ts.map((t) => ts.filter((x) => x >= t - 3000 && x <= t).length),
    idea: ["**Count the whole log each time**: O(n²).", "**The turn.** Times only grow, so an old request that falls out of the window never comes back. Keep the requests in a queue; at each new one, drop from the front everything older than t − 3000. The queue's length is the answer."],
    time: "O(n)", space: "O(window)", walk: [W("Count the whole log", "O(n²)"), W("A queue that drops from the front", "O(n)")],
    teach: T("A first-in, first-out queue is the natural shape of 'the last N seconds': new arrivals join the back, expired ones leave the front.", "Rate limiters (sliding-log), 'requests per minute' monitors, and network packet buffers.", "Each time enters and leaves the queue at most once, so n arrivals cost O(n) in total — amortised O(1) each."),
    js: `function recentCounts(times) {
  const out = [];
  let head = 0;
  for (let i = 0; i < times.length; i++) {
    while (times[head] < times[i] - 3000) head++;
    out.push(i - head + 1);
  }
  return out;
}`,
    py: `from collections import deque

def recent_counts(times):
    q, out = deque(), []
    for t in times:
        q.append(t)
        while q[0] < t - 3000:
            q.popleft()
        out.append(len(q))
    return out` },

  // ── 7 · heaps ──
  { id: "kth-loudest-so-far", title: "The k-th loudest so far", aka: "Kth Largest Element in a Stream", lc: "kth-largest-element-in-a-stream", diff: "easy",
    pattern: "heaps-and-priority-queues", concepts: ["heaps-and-priority-queues"], covers: ["kth-largest-element-in-a-stream"],
    scenario: ["A noise monitor near a stadium keeps readings all night. The council's rule is about the `k`-th loudest reading so far, so after every new reading the display must show the current `k`-th loudest — instantly, all night."],
    statement: ["Write `kthAfterEach(k, start, adds)`: begin with the readings in `start`; after adding each value of `adds` in turn, record the `k`-th largest reading so far. Return the recorded values. There are always at least `k` readings after each add."],
    constraints: ["1 ≤ k ≤ 10⁴", "0 ≤ start.length ≤ 10⁴", "1 ≤ adds.length ≤ 10⁴"], fn: "kthAfterEach", params: ["k", "start", "adds"],
    explain: ["The third loudest after each add: 4, 5, 5, 8, 8.", "k = 1 is simply the loudest so far."],
    tests: [{ args: [3, [4, 5, 8, 2], [3, 5, 10, 9, 4]] }, { args: [1, [], [-3, -2, -4, 0, 4]] }, { args: [2, [0], [-1, 1, -2, -4, 3]] }, { args: [1, [5], [1]] }, { args: [4, [7, 7, 7], [7, 1, 9, 9, 2]] }],
    oracle: (k, start, adds) => { const all = [...start]; return adds.map((v) => { all.push(v); return [...all].sort((a, b) => b - a)[k - 1]; }); },
    idea: ["**Sort everything after every reading**: O(n log n) per reading.", "**The turn.** Only the k loudest matter. Keep exactly those k, arranged so the quietest of them is on top: a new reading louder than it replaces it; the top is always the answer.", "Each update is O(log k)."],
    time: "O((n + m) log k)", space: "O(k)", walk: [W("Sort after every reading", "O(n log n) each"), W("Keep the k loudest, quietest on top", "O(log k) each")],
    teach: T("A min-ordered 'top-k' keeper (a binary heap holding k items) answers 'the k-th largest so far' in O(1) and updates in O(log k).", "Leaderboards, top-k trending items, alarm thresholds on percentiles, and scheduling the next job by priority.", "A binary heap is a complete tree stored in an array where each parent is no larger than its children; insert and remove-top restore that by sifting along one root-to-leaf path, O(log k)."),
    js: `function kthAfterEach(k, start, adds) {
  const h = [];                                   // a min-heap of the k largest
  const up = (i) => { while (i > 0) { const p = (i - 1) >> 1; if (h[p] <= h[i]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } };
  const down = (i) => {
    for (;;) {
      let m = i; const l = 2 * i + 1, r = l + 1;
      if (l < h.length && h[l] < h[m]) m = l;
      if (r < h.length && h[r] < h[m]) m = r;
      if (m === i) return;
      [h[m], h[i]] = [h[i], h[m]]; i = m;
    }
  };
  const add = (v) => {
    if (h.length < k) { h.push(v); up(h.length - 1); }
    else if (v > h[0]) { h[0] = v; down(0); }
  };
  start.forEach(add);
  return adds.map((v) => { add(v); return h[0]; });
}`,
    py: `import heapq

def kth_after_each(k, start, adds):
    h = []
    def add(v):
        if len(h) < k:
            heapq.heappush(h, v)
        elif v > h[0]:
            heapq.heapreplace(h, v)
    for v in start:
        add(v)
    out = []
    for v in adds:
        add(v)
        out.append(h[0])
    return out` },

  // ── 8 · tries ──
  { id: "how-many-start-with", title: "How many start with it", aka: "Counting Words With a Given Prefix", lc: "counting-words-with-a-given-prefix", diff: "easy",
    pattern: "tries", concepts: ["tries"], covers: ["counting-words-with-a-given-prefix", "count-prefixes-of-a-given-string", "longest-common-prefix"],
    scenario: ["A shop's search box suggests how many products match while you type. The catalogue has thousands of product codes, and each keystroke asks: how many codes begin with what has been typed so far?"],
    statement: ["Write `prefixCounts(words, queries)`: for each query, count the words that begin with it. Return the counts in order."],
    constraints: ["1 ≤ words.length, queries.length ≤ 10⁴", "lower-case letters"], fn: "prefixCounts", params: ["words", "queries"],
    explain: ["\"at\" starts attention and attend; \"pa\" starts pay; \"p\" starts pay and practice; nothing starts with \"x\".", "One word, two queries."],
    tests: [{ args: [["pay", "attention", "practice", "attend"], ["at", "pa", "p", "x"]] }, { args: [["a"], ["a", "b"]] }, { args: [["leetcode", "win", "loops", "success"], ["code"]] }, { args: [["apple", "app", "apply"], ["app", "appl", "apple", "b"]] }, { args: [["ab", "ab", "abc"], ["ab", "abc", "abcd"]] }],
    oracle: (words, qs) => qs.map((q) => words.filter((w) => w.startsWith(q)).length),
    idea: ["**Check every word against every query**: O(words · queries · length).", "**The turn.** Build one tree of letters from the words, where each node is a beginning ('a', 'ap', 'app' …) and remembers how many words pass through it. A query walks its letters down the tree; the count at the end is the answer."],
    time: "O(total letters + query letters)", space: "O(total letters)", walk: [W("Every word × every query", "O(W · Q · L)"), W("A tree of beginnings with counts", "O(L) per query")],
    teach: T("Sharing common beginnings in one tree of letters turns 'how many start with this?' into a walk of the query's length, however many words there are.", "Autocomplete and search-as-you-type, IP routing tables (longest matching prefix), spell checkers and T9 keyboards.", "Each word adds one path of length L; a node's count is the number of words whose path goes through it, so the answer is read in O(|query|)."),
    js: `function prefixCounts(words, queries) {
  const root = { kids: new Map(), n: 0 };
  for (const w of words) {
    let node = root;
    for (const ch of w) {
      if (!node.kids.has(ch)) node.kids.set(ch, { kids: new Map(), n: 0 });
      node = node.kids.get(ch);
      node.n++;
    }
  }
  return queries.map((q) => {
    let node = root;
    for (const ch of q) { node = node.kids.get(ch); if (!node) return 0; }
    return node.n;
  });
}`,
    py: `def prefix_counts(words, queries):
    root = {}
    for w in words:
        node = root
        for ch in w:
            node = node.setdefault(ch, {"#": 0})
            node["#"] += 1
    out = []
    for q in queries:
        node = root
        for ch in q:
            node = node.get(ch)
            if node is None:
                break
        out.append(node["#"] if node is not None else 0)
    return out` },

  // ── 9 · linked lists ──
  { id: "merge-two-queues-of-orders", title: "Merge two queues of orders", aka: "Merge Two Sorted Lists", lc: "merge-two-sorted-lists", diff: "easy",
    pattern: "linked-lists-and-fast-slow-pointers", concepts: ["linked-lists-and-fast-slow-pointers", "two-pointers"], covers: ["merge-two-sorted-lists"],
    scenario: ["A kitchen's two order printers each keep their tickets as a chain, oldest first, every ticket pointing at the next. At closing the chains are joined into one chain by time, re-using the same tickets — no reprinting."],
    statement: ["Write `mergeChains(a, b)`: `a` and `b` are the first nodes of two chains sorted smallest first. Link their nodes into one sorted chain and return its first node."],
    constraints: ["0 ≤ lengths ≤ 50"], fn: "mergeChains", params: ["a", "b"], argTypes: ["list", "list"], returnType: "list",
    explain: ["1, 1, 2, 3, 4, 4.", "Two empty chains make an empty chain."],
    tests: [{ args: [[1, 2, 4], [1, 3, 4]] }, { args: [[], []] }, { args: [[], [0]] }, { args: [[5], [1, 2, 3]] }, { args: [[1, 1, 1], [1]] }, { args: [[-3, 0, 8], [-2, 9]] }],
    oracle: (a, b) => [...a, ...b].sort((x, y) => x - y),
    idea: ["**Copy both into an array, sort, rebuild**: O((n + m) log(n + m)) and new nodes.", "**The turn.** Start from a placeholder node; repeatedly hang the smaller of the two fronts on the end and move that chain on. When one runs out, hang the rest of the other."],
    time: "O(n + m)", space: "O(1)", walk: [W("Copy, sort, rebuild", "O((n+m) log(n+m))"), W("Hang the smaller front, from a placeholder", "O(n + m), no new nodes")],
    teach: T("A placeholder ('dummy') head removes the special case of an empty result, and relinking nodes moves data without copying it.", "Merging sorted streams, k-way merges in databases and search indexes, and memory-tight systems that reuse buffers.", "The merged chain stays sorted because each step appends the smallest remaining node; relinking touches each node once."),
    js: `function mergeChains(a, b) {
  const start = { val: 0, next: null };
  let tail = start;
  while (a && b) {
    if (a.val <= b.val) { tail.next = a; a = a.next; } else { tail.next = b; b = b.next; }
    tail = tail.next;
  }
  tail.next = a || b;
  return start.next;
}`,
    py: `def merge_chains(a, b):
    start = tail = ListNode(0)
    while a and b:
        if a.val <= b.val:
            tail.next, a = a, a.next
        else:
            tail.next, b = b, b.next
        tail = tail.next
    tail.next = a or b
    return start.next` },

  // ── 10 · trees ──
  { id: "mirror-the-chart", title: "Mirror the chart", aka: "Invert Binary Tree", lc: "invert-binary-tree", diff: "easy",
    pattern: "trees-and-tree-traversal", concepts: ["trees-and-tree-traversal"], covers: ["invert-binary-tree", "symmetric-tree", "same-tree"],
    scenario: ["A design team is localising an org-chart app for a right-to-left language. Every manager's two reports have to swap sides, all the way down, so the whole chart reads as its mirror image."],
    statement: ["Write `mirrorChart(root)`: swap the left and right branches of every node and return the root."],
    constraints: ["0 ≤ nodes ≤ 100"], fn: "mirrorChart", params: ["root"], argTypes: ["tree"], returnType: "tree",
    explain: ["Every pair swaps: 4 keeps its place, 7 and 2 swap, and so on down.", "A single report moves to the other side."],
    tests: [{ args: [[4, 2, 7, 1, 3, 6, 9]] }, { args: [[1, 2]] }, { args: [[]] }, { args: [[2, 1, 3]] }, { args: [[1, null, 2, 3]] }, { args: [[5, 4, null, 3, null, 2]] }],
    oracle: (arr) => { const flip = (n) => { if (n) { [n.left, n.right] = [flip(n.right), flip(n.left)]; } return n; }; return fromTree(flip(toTree(arr))); },
    idea: ["**The whole chart mirrored** is each subtree mirrored, with the two sides swapped. So: mirror the left, mirror the right, then swap them — or walk the chart level by level and swap at every node."],
    time: "O(n)", space: "O(h)", walk: [W("Swap at every node, children first", "O(n)")],
    teach: T("Many tree operations are 'do it to each child, then combine' — the shape of the tree is the shape of the code.", "Right-to-left layout in UI frameworks, mirroring scene graphs in graphics, and checking symmetry in parse trees and molecules.", "Structural induction: if mirroring works for every smaller tree, swapping the mirrored children mirrors the whole. Each node is touched once."),
    js: `function mirrorChart(root) {
  if (!root) return null;
  const left = mirrorChart(root.left);
  root.left = mirrorChart(root.right);
  root.right = left;
  return root;
}`,
    py: `def mirror_chart(root):
    if not root:
        return None
    left = mirror_chart(root.left)
    root.left = mirror_chart(root.right)
    root.right = left
    return root` },

  // ── 11 · ordered trees ──
  { id: "nearest-locker-number", title: "The nearest locker number", aka: "Closest Binary Search Tree Value", lc: "closest-binary-search-tree-value", diff: "easy",
    pattern: "binary-search-trees-and-balanced-trees", concepts: ["binary-search-trees-and-balanced-trees"], covers: ["closest-binary-search-tree-value", "search-in-a-binary-search-tree"],
    scenario: ["A gym keeps its free locker numbers in an ordered tree (lower numbers in each left branch, higher in each right). A member asks for a locker as close as possible to the number they like; if two are equally close, they get the lower one."],
    statement: ["Write `closestLocker(root, target)`: return the value in the tree closest to `target` (ties → the smaller value)."],
    constraints: ["1 ≤ nodes ≤ 10⁴", "values distinct"], fn: "closestLocker", params: ["root", "target"], argTypes: ["tree", "json"],
    explain: ["4 is the closest to 4 — it's there.", "3.6 is 0.4 from 4 and 0.6 from 3."],
    tests: [{ args: [[4, 2, 5, 1, 3], 4] }, { args: [[4, 2, 5, 1, 3], 3.6] }, { args: [[1], 0] }, { args: [[10, 5, 15, 2, 7, null, 20], 12] }, { args: [[10, 5, 15], 12.5] }, { args: [[8, 3, 10, 1, 6, null, 14, null, null, 4, 7, 13], 5] }],
    oracle: (arr, t) => arr.filter((v) => v !== null).sort((a, b) => Math.abs(a - t) - Math.abs(b - t) || a - b)[0],
    idea: ["**Look at every locker**: O(n).", "**The turn.** At each node, the closer of the two sides must be the one toward the target — the other side moves away. Walk down one path, remembering the closest seen."],
    time: "O(h)", space: "O(1)", walk: [W("Every locker", "O(n)"), W("One path down, remembering the best", "O(h)")],
    teach: T("An ordered tree lets you discard half of what's left at every step: one root-to-leaf path holds both neighbours of any target.", "Nearest-time and nearest-price look-ups in sorted maps (floor / ceiling), allocating the nearest free slot, and range indexes.", "The predecessor and successor of a target both lie on the search path for it, so checking every node on that path finds the closest."),
    js: `function closestLocker(root, target) {
  let best = root.val;
  for (let n = root; n; n = target < n.val ? n.left : n.right) {
    const d = Math.abs(n.val - target), b = Math.abs(best - target);
    if (d < b || (d === b && n.val < best)) best = n.val;
  }
  return best;
}`,
    py: `def closest_locker(root, target):
    best, n = root.val, root
    while n:
        d, b = abs(n.val - target), abs(best - target)
        if d < b or (d == b and n.val < best):
            best = n.val
        n = n.left if target < n.val else n.right
    return best` },

  // ── 12 · search on a sorted run ──
  { id: "first-broken-build", title: "The first broken build", aka: "First Bad Version", lc: "first-bad-version", diff: "easy",
    pattern: "binary-search", concepts: ["binary-search"], covers: ["first-bad-version", "search-insert-position", "guess-number-higher-or-lower"],
    scenario: ["A release pipeline built version after version overnight. At some point a change broke the build, and every version after that is broken too. Running a version's tests takes ten minutes, so the team wants to find the first broken one with as few test runs as possible."],
    statement: ["Write `firstBroken(builds)`: `builds` is a list of 0s followed by 1s (1 = broken). Return the index of the first 1, or `−1` if every build passed. Aim to look at as few entries as you can."],
    constraints: ["1 ≤ builds.length ≤ 10⁵"], fn: "firstBroken", params: ["builds"],
    explain: ["Builds 3 and 4 are broken; 3 is the first.", "One build, broken."],
    tests: [{ args: [[0, 0, 0, 1, 1]] }, { args: [[1]] }, { args: [[0]] }, { args: [[0, 0, 0, 0]] }, { args: [[1, 1, 1]] }, { args: [[0, 1]] }, { args: [[0, 0, 0, 0, 0, 0, 1]] }],
    oracle: (b) => b.indexOf(1),
    idea: ["**Test every version in order**: up to n test runs.", "**The turn.** Test the middle version. Broken? The first broken one is there or earlier. Fine? It's later. Each test halves what's left — about log₂ n runs."],
    time: "O(log n)", space: "O(1)", walk: [W("Test in order", "O(n)"), W("Test the middle, keep one half", "O(log n)")],
    teach: T("A yes / no answer that flips once along a sorted run can be found by halving — the same move as finding a word in a dictionary.", "git bisect, finding the first failing config or data partition, and the first timestamp past a threshold.", "The invariant 'the boundary is in [lo, hi]' holds after each test, and the range halves, so ⌈log₂(n + 1)⌉ tests suffice."),
    js: `function firstBroken(builds) {
  let lo = 0, hi = builds.length;          // the first 1 is in [lo, hi]; hi = length means none
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (builds[mid] === 1) hi = mid; else lo = mid + 1;
  }
  return lo < builds.length ? lo : -1;
}`,
    py: `def first_broken(builds):
    lo, hi = 0, len(builds)
    while lo < hi:
        mid = (lo + hi) // 2
        if builds[mid] == 1:
            hi = mid
        else:
            lo = mid + 1
    return lo if lo < len(builds) else -1` },

  // ── 13 · greedy ──
  { id: "change-at-the-stall", title: "Change at the lemonade stall", aka: "Lemonade Change", lc: "lemonade-change", diff: "easy",
    pattern: "greedy-algorithms", concepts: ["greedy-algorithms", "simulation"], covers: ["lemonade-change"],
    scenario: ["A street stall sells a drink for $5 and starts the day with an empty till. Customers pay with a $5, $10 or $20 note, one at a time, and must get exact change from what's in the till.", "The owner wants to know, before opening, whether a given queue of customers can all be served."],
    statement: ["Write `canGiveChange(bills)`: each value is 5, 10 or 20, in queue order. Return whether every customer can be given correct change."],
    constraints: ["1 ≤ bills.length ≤ 10⁵"], fn: "canGiveChange", params: ["bills"],
    explain: ["The 20 gets a 10 and a 5 back.", "The second 20 finds only one 5 left."],
    tests: [{ args: [[5, 5, 5, 10, 20]] }, { args: [[5, 5, 10, 10, 20]] }, { args: [[10]] }, { args: [[5, 5, 5, 5, 20, 20]] }, { args: [[5, 10, 5, 20]] }, { args: [[5, 5, 5, 20, 5, 10]] }, { args: [[5, 5, 10, 20, 5, 5, 5, 20]] }],
    oracle: (bills) => {
      // try every way of making change for each $20 (a 10 + 5, or three 5s)
      const go = (i, fives, tens) => {
        if (i === bills.length) return true;
        const b = bills[i];
        if (b === 5) return go(i + 1, fives + 1, tens);
        if (b === 10) return fives > 0 && go(i + 1, fives - 1, tens + 1);
        return (tens > 0 && fives > 0 && go(i + 1, fives - 1, tens - 1)) || (fives >= 3 && go(i + 1, fives - 3, tens));
      };
      return go(0, 0, 0);
    },
    idea: ["**Try every way of making change** for every $20: it branches, exponential in the worst case.", "**The turn.** $5 notes are the only ones that help with both $10 and $20 change, so they are the precious ones. For a $20, hand back a $10 + $5 when you can, and three $5s only when you must."],
    time: "O(n)", space: "O(1)", walk: [W("Try every way of making change", "exponential"), W("Keep the $5s: give a $10 first", "O(n)")],
    teach: T("A greedy rule is right when you can show the choice it makes is never worse than the alternative — here, spending a $10 instead of two $5s never hurts later.", "Cash handling and coin systems (most real coin sets make greedy change optimal), and resource allocation that keeps the most flexible units in reserve.", "Exchange argument: any serving order that pays a $20 with three $5s while holding a $10 can swap to $10 + $5 and keep strictly more $5s, which only widens later options."),
    js: `function canGiveChange(bills) {
  let fives = 0, tens = 0;
  for (const b of bills) {
    if (b === 5) fives++;
    else if (b === 10) { if (!fives) return false; fives--; tens++; }
    else if (tens && fives) { tens--; fives--; }
    else if (fives >= 3) fives -= 3;
    else return false;
  }
  return true;
}`,
    py: `def can_give_change(bills):
    fives = tens = 0
    for b in bills:
        if b == 5:
            fives += 1
        elif b == 10:
            if not fives:
                return False
            fives, tens = fives - 1, tens + 1
        elif tens and fives:
            tens, fives = tens - 1, fives - 1
        elif fives >= 3:
            fives -= 3
        else:
            return False
    return True` },

  // ── 14 · intervals ──
  { id: "seat-ranges-on-the-ticket", title: "Seat ranges on the ticket", aka: "Summary Ranges", lc: "summary-ranges", diff: "easy",
    pattern: "intervals", concepts: ["intervals"], covers: ["summary-ranges", "missing-ranges"],
    scenario: ["A theatre prints a group booking on one ticket. Instead of listing every seat number, it prints runs: seats 0, 1, 2, 4, 5, 7 become \"0->2\", \"4->5\", \"7\"."],
    statement: ["Write `seatRanges(seats)`: `seats` are distinct and sorted. Return the shortest list of runs that covers them exactly, as strings `\"a->b\"` (a run of more than one) or `\"a\"` (a single seat)."],
    constraints: ["0 ≤ seats.length ≤ 20"], fn: "seatRanges", params: ["seats"],
    explain: ["0–2, 4–5 and 7 alone.", "No seats, no runs."],
    tests: [{ args: [[0, 1, 2, 4, 5, 7]] }, { args: [[]] }, { args: [[0, 2, 3, 4, 6, 8, 9]] }, { args: [[-1]] }, { args: [[1, 3]] }, { args: [[-3, -2, -1, 5]] }],
    oracle: (s) => { const out = []; let i = 0; while (i < s.length) { let j = i; while (j + 1 < s.length && s[j + 1] === s[j] + 1) j++; out.push(i === j ? `${s[i]}` : `${s[i]}->${s[j]}`); i = j + 1; } return out; },
    idea: ["Walk the seats once. Start a run at a seat; extend it while the next seat is exactly one more; when the chain breaks, close the run and start the next."],
    time: "O(n)", space: "O(1) beyond the answer", walk: [W("One pass, extend each run", "O(n)")],
    teach: T("Merging consecutive values into runs is interval thinking at its simplest: each run is a [start, end] that grows while the next value touches it.", "Printing page ranges, compressing ID lists, run-length encoding, and free-block lists in memory allocators.", "Because the values are sorted and distinct, a run ends exactly where s[j + 1] ≠ s[j] + 1 — a single comparison per value."),
    js: `function seatRanges(seats) {
  const out = [];
  for (let i = 0; i < seats.length; ) {
    let j = i;
    while (j + 1 < seats.length && seats[j + 1] === seats[j] + 1) j++;
    out.push(i === j ? String(seats[i]) : seats[i] + "->" + seats[j]);
    i = j + 1;
  }
  return out;
}`,
    py: `def seat_ranges(seats):
    out, i = [], 0
    while i < len(seats):
        j = i
        while j + 1 < len(seats) and seats[j + 1] == seats[j] + 1:
            j += 1
        out.append(str(seats[i]) if i == j else "%d->%d" % (seats[i], seats[j]))
        i = j + 1
    return out` },

  // ── 15 · matrices ──
  { id: "both-diagonals", title: "Both diagonals of the tile", aka: "Matrix Diagonal Sum", lc: "matrix-diagonal-sum", diff: "easy",
    pattern: "matrix-and-grids", concepts: ["matrix-and-grids"], covers: ["matrix-diagonal-sum", "transpose-matrix", "toeplitz-matrix"],
    scenario: ["A tiler prices a square mosaic by the values of the tiles on its two diagonals — the ones a laser cutter crosses when it cuts the X. The centre tile of an odd-sized square is cut once and counted once."],
    statement: ["Write `diagonalTotal(grid)`: `grid` is n × n. Return the sum of both diagonals, counting the centre (when n is odd) once."],
    constraints: ["1 ≤ n ≤ 100"], fn: "diagonalTotal", params: ["grid"],
    explain: ["1 + 5 + 9 + 3 + 7 = 25 (5 once).", "Eight tiles, all 1."],
    tests: [{ args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]] }, { args: [[[1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1]]] }, { args: [[[5]]] }, { args: [[[1, 2], [3, 4]]] }, { args: [[[7, 3, 1, 9], [3, 4, 6, 9], [6, 9, 6, 6], [9, 5, 8, 5]]] }],
    oracle: (g) => { let s = 0; g.forEach((row, i) => row.forEach((v, j) => { if (i === j || i + j === g.length - 1) s += v; })); return s; },
    idea: ["**Look at every tile** and keep the diagonal ones: O(n²).", "**The turn.** Row i crosses the diagonals at columns i and n − 1 − i — two look-ups per row, one when they're the same column."],
    time: "O(n)", space: "O(1)", walk: [W("Every tile", "O(n²)"), W("Two cells per row", "O(n)")],
    teach: T("Index arithmetic — (i, i) and (i, n − 1 − i) — turns 'find these cells' into direct look-ups instead of a scan.", "Image processing kernels, chessboard and game-board logic, and spreadsheet range formulas.", "The main diagonal is i = j and the anti-diagonal i + j = n − 1; they meet only when n is odd, at the centre."),
    js: `function diagonalTotal(grid) {
  const n = grid.length;
  let s = 0;
  for (let i = 0; i < n; i++) {
    s += grid[i][i];
    if (i !== n - 1 - i) s += grid[i][n - 1 - i];
  }
  return s;
}`,
    py: `def diagonal_total(grid):
    n, s = len(grid), 0
    for i in range(n):
        s += grid[i][i]
        if i != n - 1 - i:
            s += grid[i][n - 1 - i]
    return s` },

  // ── 16 · dynamic programming ──
  { id: "cheapest-way-up", title: "The cheapest way up", aka: "Min Cost Climbing Stairs", lc: "min-cost-climbing-stairs", diff: "easy",
    pattern: "dynamic-programming", concepts: ["dynamic-programming"], covers: ["min-cost-climbing-stairs", "climbing-stairs", "n-th-tribonacci-number"],
    scenario: ["A climbing gym charges per hold: stepping onto hold `i` costs `cost[i]`. From any hold you may move up one or two holds, and you may start on the first or the second. The top is just past the last hold and is free.", "A member wants the cheapest way to the top."],
    statement: ["Write `cheapestClimb(cost)`: return the minimum total cost to go from below the first hold to past the last, paying for each hold you step on, moving up one or two holds at a time, starting at hold 0 or 1."],
    constraints: ["2 ≤ cost.length ≤ 1000", "0 ≤ cost[i] ≤ 999"], fn: "cheapestClimb", params: ["cost"],
    explain: ["Start on hold 1 (15) and jump two to the top.", "The cheap holds, skipping the 100s: 6."],
    tests: [{ args: [[10, 15, 20]] }, { args: [[1, 100, 1, 1, 1, 100, 1, 1, 100, 1]] }, { args: [[0, 0]] }, { args: [[5, 1]] }, { args: [[1, 2, 3, 4, 5, 6]] }, { args: [[3, 9, 1, 9, 9, 1, 9, 1]] }],
    oracle: (c) => { const go = (i) => (i >= c.length ? 0 : c[i] + Math.min(go(i + 1), go(i + 2))); return Math.min(go(0), go(1)); },
    idea: ["**Try every route**: each hold branches two ways — exponential.", "**The turn.** The cheapest way onward from hold i doesn't depend on how you got there. So work from the top down: best(i) = cost[i] + min(best(i + 1), best(i + 2)), each worked out once."],
    time: "O(n)", space: "O(1)", walk: [W("Every route", "O(2ⁿ)"), W("Each hold's best, once, from the top", "O(n)")],
    teach: T("When the best answer from a point onward doesn't depend on the path to it, compute it once per point and reuse it — the core of dynamic programming.", "Cost-minimising routes and schedules, resource planning over stages, and spell-check edit costs.", "Optimal substructure plus overlapping sub-problems: the recurrence has n distinct states, so evaluating each once gives O(n) instead of the 2ⁿ paths."),
    js: `function cheapestClimb(cost) {
  let a = 0, b = 0;                         // best from hold i+1 and i+2 (past the top = 0)
  for (let i = cost.length - 1; i >= 0; i--) {
    const here = cost[i] + Math.min(a, b);
    b = a; a = here;
  }
  return Math.min(a, b);
}`,
    py: `def cheapest_climb(cost):
    a = b = 0
    for c in reversed(cost):
        a, b = c + min(a, b), a
    return min(a, b)` },

  // ── 17 · math ──
  { id: "spreadsheet-column-number", title: "The spreadsheet column number", aka: "Excel Sheet Column Number", lc: "excel-sheet-column-number", diff: "easy",
    pattern: "math-and-geometry", concepts: ["math-and-geometry"], covers: ["excel-sheet-column-number", "excel-sheet-column-title"],
    scenario: ["An import tool reads spreadsheet column labels — A, B, …, Z, then AA, AB, … — and needs each label's position so it can index the data. Column A is 1, Z is 26, AA is 27."],
    statement: ["Write `columnNumber(label)`: `label` is upper-case letters. Return its column position (A = 1)."],
    constraints: ["1 ≤ label.length ≤ 7"], fn: "columnNumber", params: ["label"],
    explain: ["AB comes after the 26 single letters: 26 + 2 = 28.", "ZY = 26 × 26 + 25 = 701."],
    tests: [{ args: ["AB"] }, { args: ["ZY"] }, { args: ["A"] }, { args: ["Z"] }, { args: ["AAA"] }, { args: ["ZZZ"] }, { args: ["BA"] }],
    oracle: (label) => { const next = (s) => { const a = s.split(""); let i = a.length - 1; while (i >= 0 && a[i] === "Z") { a[i] = "A"; i--; } if (i < 0) return "A" + a.join(""); a[i] = String.fromCharCode(a[i].charCodeAt(0) + 1); return a.join(""); }; let s = "A", n = 1; while (s !== label) { s = next(s); n++; } return n; },
    idea: ["**Count labels from A until you reach this one**: fine for short labels, hopeless for long ones.", "**The turn.** It's base 26 with digits 1–26 instead of 0–25: read left to right, total = total × 26 + (letter's place)."],
    time: "O(length)", space: "O(1)", walk: [W("Count up from A", "O(answer)"), W("Read it as base 26, digits 1–26", "O(length)")],
    teach: T("Positional number systems need not start at zero: 'bijective base 26' has digits 1–26 and no zero, which is why there is no column '0'.", "Spreadsheet references, generated IDs and short codes, and converting between number bases in parsers and encoders.", "A label c₁c₂…cₖ is Σ v(cᵢ)·26^(k−i) with v(A) = 1 … v(Z) = 26; Horner's rule evaluates it with one multiply and add per letter."),
    js: `function columnNumber(label) {
  let n = 0;
  for (const ch of label) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n;
}`,
    py: `def column_number(label):
    n = 0
    for ch in label:
        n = n * 26 + (ord(ch) - 64)
    return n` },

  // ── 18 · simulation ──
  { id: "the-scorekeepers-sheet", title: "The scorekeeper's sheet", aka: "Baseball Game", lc: "baseball-game", diff: "easy",
    pattern: "simulation", concepts: ["simulation", "stacks-and-monotonic-stacks"], covers: ["baseball-game", "final-value-of-variable-after-performing-operations"],
    scenario: ["A pub quiz scorekeeper writes rounds on a sheet. A number is a round's score. `+` records a round worth the last two rounds added; `D` records double the last round; `C` crosses out the last round as if it never happened.", "At the end, the team's score is the total of every round still on the sheet."],
    statement: ["Write `scoreSheet(ops)`: each entry is an integer string, `\"+\"`, `\"D\"` or `\"C\"`. Return the total of the rounds left at the end. Every `+`, `D` and `C` has the rounds it needs."],
    constraints: ["1 ≤ ops.length ≤ 1000"], fn: "scoreSheet", params: ["ops"],
    explain: ["5, (2 crossed out), 10, 15 → 30.", "5, −2, (4 crossed out), −4, 9, 5, 14 → 27."],
    tests: [{ args: [["5", "2", "C", "D", "+"]] }, { args: [["5", "-2", "4", "C", "D", "9", "+", "+"]] }, { args: [["1", "C"]] }, { args: [["3"]] }, { args: [["1", "2", "+", "+", "D", "C", "C"]] }],
    oracle: (ops) => { let sheet = []; for (const o of ops) { if (o === "C") sheet = sheet.slice(0, -1); else if (o === "D") sheet = [...sheet, 2 * sheet[sheet.length - 1]]; else if (o === "+") sheet = [...sheet, sheet[sheet.length - 1] + sheet[sheet.length - 2]]; else sheet = [...sheet, Number(o)]; } return sheet.reduce((a, b) => a + b, 0); },
    idea: ["Do exactly what the sheet says, in order: keep the rounds still on it as a list, add to the end, look at or remove the last ones. Total at the end."],
    time: "O(n)", space: "O(n)", walk: [W("Follow the sheet, last-in first-out", "O(n)")],
    teach: T("Simulation means modelling the rules exactly; picking the right container (here, one you only change at its end) makes every rule O(1).", "Undo logs, event replay, interpreters for small command languages, and accounting adjustments that reverse the last entry.", "Every rule touches only the most recent entries, so a last-in, first-out list supports each in O(1) and the total in one pass."),
    js: `function scoreSheet(ops) {
  const sheet = [];
  for (const o of ops) {
    if (o === "C") sheet.pop();
    else if (o === "D") sheet.push(2 * sheet[sheet.length - 1]);
    else if (o === "+") sheet.push(sheet[sheet.length - 1] + sheet[sheet.length - 2]);
    else sheet.push(Number(o));
  }
  return sheet.reduce((a, b) => a + b, 0);
}`,
    py: `def score_sheet(ops):
    sheet = []
    for o in ops:
        if o == "C":
            sheet.pop()
        elif o == "D":
            sheet.append(2 * sheet[-1])
        elif o == "+":
            sheet.append(sheet[-1] + sheet[-2])
        else:
            sheet.append(int(o))
    return sum(sheet)` },

  // ── 19 · combinatorics ──
  { id: "row-of-the-number-triangle", title: "A row of the number triangle", aka: "Pascal's Triangle II", lc: "pascals-triangle-ii", diff: "easy",
    pattern: "combinatorics-and-probability", concepts: ["combinatorics-and-probability", "dynamic-programming"], covers: ["pascals-triangle-ii", "pascals-triangle"],
    scenario: ["A pinball machine drops balls through rows of pegs; at each peg a ball goes left or right. The designer wants, for the `k`-th row of slots, how many different peg-paths lead to each slot — row 0 is a single slot reached one way, and each slot below adds the two slots above it."],
    statement: ["Write `triangleRow(k)`: return row `k` (row 0 = `[1]`), where each entry is the sum of the two entries above it (a missing one counts as 0)."],
    constraints: ["0 ≤ k ≤ 33"], fn: "triangleRow", params: ["k"],
    explain: ["Row 3: 1 3 3 1.", "Row 0 is a single 1."],
    tests: [{ args: [3] }, { args: [0] }, { args: [1] }, { args: [5] }, { args: [10] }, { args: [20] }],
    oracle: (k) => { let row = [1]; for (let r = 1; r <= k; r++) row = Array.from({ length: r + 1 }, (_, i) => (row[i - 1] || 0) + (row[i] || 0)); return row; },
    idea: ["**Build every row** to row k: O(k²) time and a whole triangle of space.", "**The turn.** Keep one row and update it in place from the right end leftward, so each entry still sees the old values it needs."],
    time: "O(k²)", space: "O(k)", walk: [W("Every row", "O(k²) space"), W("One row, updated right to left", "O(k) space")],
    teach: T("Each entry counts paths — it is the binomial coefficient C(k, i) — and a row can be rolled forward in place if you update in the right direction.", "Probability of outcomes in coin flips and A/B tests, the binomial distribution, combinations in lottery and quality sampling.", "C(k, i) = C(k − 1, i − 1) + C(k − 1, i) (a path to slot i came from one of two pegs above); updating right-to-left keeps the old C(k − 1, i − 1) available."),
    js: `function triangleRow(k) {
  const row = new Array(k + 1).fill(0);
  row[0] = 1;
  for (let r = 1; r <= k; r++) for (let i = r; i > 0; i--) row[i] += row[i - 1];
  return row;
}`,
    py: `def triangle_row(k):
    row = [1] + [0] * k
    for r in range(1, k + 1):
        for i in range(r, 0, -1):
            row[i] += row[i - 1]
    return row` },

  // ── 20 · game theory ──
  { id: "the-number-game", title: "The number game", aka: "Divisor Game", lc: "divisor-game", diff: "easy",
    pattern: "game-theory", concepts: ["game-theory", "number-theory"], covers: ["divisor-game", "nim-game"],
    scenario: ["Two kids play a game on a car journey. A number `n` is called out. On your turn you pick any `x` with `0 < x < n` that divides `n` exactly, and the number becomes `n − x`. If you can't move, you lose. The older one always goes first and both play perfectly.", "Their parent wants to know, for a given starting number, whether the first player wins."],
    statement: ["Write `firstPlayerWins(n)`: return whether the player who moves first wins with perfect play by both."],
    constraints: ["1 ≤ n ≤ 1000"], fn: "firstPlayerWins", params: ["n"],
    explain: ["From 2 the first player takes 1, leaving 1: the other can't move.", "From 3 the only move is 1, leaving 2 — a win for the other player."],
    tests: [{ args: [2] }, { args: [3] }, { args: [1] }, { args: [4] }, { args: [7] }, { args: [10] }, { args: [25] }, { args: [30] }, { args: [999] }],
    oracle: (n) => { const win = [false, false]; for (let m = 2; m <= n; m++) { win[m] = false; for (let x = 1; x < m; x++) if (m % x === 0 && !win[m - x]) { win[m] = true; break; } } return !!win[n]; },
    idea: ["**Work out every number's result** from 1 up: a position wins if some move leads to a losing one. O(n²).", "**The turn.** Look at that table and a pattern jumps out: even numbers win. From an even number take 1 (always allowed) and hand over an odd one; every divisor of an odd number is odd, so the other player must hand back an even one. You always move from even numbers — and 1 is odd, so you never get stuck."],
    time: "O(1)", space: "O(1)", walk: [W("Win / lose table from 1 up", "O(n²)"), W("The parity pattern", "O(1)")],
    teach: T("In a two-player game with perfect play, a position wins if any move leads to a losing position — and computing that table often reveals a simple rule you can then prove.", "Game AI (minimax), combinatorial game puzzles, and reasoning about turn-based protocols where each side plays optimally.", "Backward induction labels positions win / lose; the parity argument is an invariant: the player on an even number can always keep the other on odd numbers, and the losing position 1 is odd."),
    js: `function firstPlayerWins(n) {
  return n % 2 === 0;
}`,
    py: `def first_player_wins(n):
    return n % 2 == 0` },
];
