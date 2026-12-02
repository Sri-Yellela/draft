// ⭐ 47s P4 · batch v3 — scenario items for the twelve concepts that had none (docs/COVERAGE.md §1: union-find, segment / Fenwick
// trees, search trees, linked lists, designing data structures, backtracking, binary search, trees, divide and conquer, greedy,
// bit manipulation, geometry). The owner's 12-01 format, draft's own words: a SCENARIO that never names the idea · the TASK ·
// what it teaches, where it is used and its foundations (opened with the solution) · CODE on every item.
// ⛔ No LeetCode text — `aka` / `lc` / `covers` are the reference only. No model wrote any of this (D190).
// Every expected answer comes from a slow, obviously-correct `oracle` (buildProblems.mjs fills them); a design item's answers come
// from a slow reference class run through `designCase`. checkProblems.mjs then runs the JS and Python solutions against them.
const W = (name, time, line = "") => ({ name, time, line });

/** A level-order array (LeetCode's layout, nulls for gaps) → [{ val, adj: [neighbour indexes] }] — for the oracles only. */
function levelNodes(arr) {
  if (!arr.length || arr[0] === null) return [];
  const nodes = [{ val: arr[0], adj: [] }], q = [0];
  let i = 1;
  while (q.length && i < arr.length) {
    const p = q.shift();
    for (let s = 0; s < 2 && i < arr.length; s++, i++) {
      if (arr[i] === null) continue;
      const c = nodes.length;
      nodes.push({ val: arr[i], adj: [p] });
      nodes[p].adj.push(c);
      q.push(c);
    }
  }
  return nodes;
}

/** A design item's test from a slow reference class: the constructor's answer is null, then each call's (undefined → null). */
function designCase(Make, ops, args) {
  let o = null;
  const expected = ops.map((op, i) => {
    if (i === 0) { o = new Make(...args[0]); return null; }
    const r = o[op](...args[i]);
    return r === undefined ? null : r;
  });
  return { ops, args, expected };
}

class SlowTimeStore {
  constructor() { this.e = []; }
  set(key, value, t) { this.e.push([key, value, t]); }
  get(key, t) { let best = null; for (const x of this.e) if (x[0] === key && x[2] <= t && (!best || x[2] > best[2])) best = x; return best ? best[1] : ""; }
}

export const PROBLEMS_D = [
  // ── 1 · merging duplicate customers (union-find) ──
  { id: "one-customer-many-records", title: "One customer, many records", aka: "Accounts Merge", lc: "accounts-merge", diff: "medium",
    pattern: "union-find", concepts: ["union-find"], covers: ["accounts-merge", "number-of-provinces", "number-of-operations-to-make-network-connected", "most-stones-removed-with-same-row-or-column"],
    scenario: ["A shop's CRM has grown a record every time someone signed up, checked out as a guest or changed their email. Each record is a list of email addresses. Two records that share any address belong to the same person — and that chains: if record A shares an address with B, and B with C, all three are one customer.", "Marketing wants to know how many real customers there are before it sends anything."],
    statement: ["Write `countCustomers(records)`: `records[i]` is a list of email addresses. Return how many distinct customers there are once every pair of records sharing an address is treated as the same customer (directly or through a chain)."],
    constraints: ["1 ≤ records.length ≤ 1000", "1 ≤ records[i].length ≤ 10"], fn: "countCustomers", params: ["records"],
    explain: ["Records 0 and 2 share b@x, so they are one customer; record 1 is another.", "A single record is a single customer."],
    tests: [{ args: [[["a@x", "b@x"], ["c@x"], ["b@x", "d@x"]]] }, { args: [[["p@q"]]] }, { args: [[["a"], ["b"], ["c"]]] }, { args: [[["a", "b"], ["c", "d"], ["b", "c"], ["e"]]] },
      { args: [[["a"], ["a"], ["a"]]] }, { args: [[["x", "y"], ["y", "z"], ["z", "x"], ["w", "v"], ["v"]]] }, { args: [[["m", "n"], ["o"], ["p", "m"], ["o", "q"], ["r"], ["q", "s", "n"]]] }],
    oracle: (recs) => {
      const seen = new Array(recs.length).fill(false), share = (a, b) => a.some((e) => b.includes(e));
      let groups = 0;
      for (let s = 0; s < recs.length; s++) {
        if (seen[s]) continue;
        groups++; seen[s] = true;
        const todo = [s];
        while (todo.length) { const i = todo.pop(); for (let j = 0; j < recs.length; j++) if (!seen[j] && share(recs[i], recs[j])) { seen[j] = true; todo.push(j); } }
      }
      return groups;
    },
    idea: ["**Compare every pair of records** and walk the chains: O(n²·m²) comparisons before you even follow a chain.", "**The turn.** Give each record a 'who speaks for me' pointer, starting with itself. The first time you meet an address, remember which record owns it. The next time, the two records' speakers are joined: point one at the other, and the customer count drops by one.", "**Finding a speaker** follows pointers to the top, and shortens the path as it goes, so later look-ups are almost free."],
    time: "O(total addresses · α(n))", space: "O(n + addresses)", trade: "The trade: keep a pointer per record, never re-compare",
    walk: [W("Compare every pair, walk the chains", "O(n²·m²)"), W("An address → owner table, then a walk", "O(total addresses + edges)"), W("Joined speakers with shortening", "≈ O(total addresses)")],
    teach: { learn: "Keeping 'which group am I in' as a pointer to a representative — and joining groups by moving one pointer — answers 'are these connected?' as the connections arrive, without rebuilding anything.",
      realWorld: ["Identity resolution in CRMs and ad platforms, de-duplicating customer and patient records, clustering photos of the same face, Kruskal's cheapest wiring, and network partition detection."],
      foundations: "An equivalence relation (reflexive, symmetric, transitive) splits a set into classes; the structure keeps one representative per class. With path shortening and joining the smaller under the larger, m operations cost O(m·α(n)), where α — the inverse Ackermann function — is at most 4 for any real input." },
    js: `function countCustomers(records) {
  const speaker = records.map((_, i) => i);
  const find = (x) => {
    while (speaker[x] !== x) { speaker[x] = speaker[speaker[x]]; x = speaker[x]; }
    return x;
  };
  const owner = new Map();
  let groups = records.length;
  records.forEach((emails, i) => {
    for (const e of emails) {
      if (!owner.has(e)) { owner.set(e, i); continue; }
      const a = find(owner.get(e)), b = find(i);
      if (a !== b) { speaker[a] = b; groups--; }
    }
  });
  return groups;
}`,
    py: `def count_customers(records):
    speaker = list(range(len(records)))
    def find(x):
        while speaker[x] != x:
            speaker[x] = speaker[speaker[x]]
            x = speaker[x]
        return x
    owner = {}
    groups = len(records)
    for i, emails in enumerate(records):
        for e in emails:
            if e not in owner:
                owner[e] = i
                continue
            a, b = find(owner[e]), find(i)
            if a != b:
                speaker[a] = b
                groups -= 1
    return groups` },

  // ── 2 · how many later trades were cheaper (Fenwick tree over ranks) ──
  { id: "cheaper-later", title: "Cheaper later", aka: "Count of Smaller Numbers After Self", lc: "count-of-smaller-numbers-after-self", diff: "hard",
    pattern: "segment-trees-and-fenwick-trees", concepts: ["segment-trees-and-fenwick-trees"], covers: ["count-of-smaller-numbers-after-self", "create-sorted-array-through-instructions"],
    scenario: ["A fare-comparison site records the price of a flight every time someone searches, all through the day. For each search it wants a regret score: how many of the searches that came after it saw a strictly cheaper price.", "There are hundreds of thousands of searches a day, so asking every later search, for every search, is out."],
    statement: ["Write `cheaperLater(prices)`: return a list where entry `i` is how many `j > i` have `prices[j] < prices[i]`."],
    constraints: ["1 ≤ prices.length ≤ 10⁵", "−10⁴ ≤ prices[i] ≤ 10⁴"], fn: "cheaperLater", params: ["prices"],
    explain: ["After 5 came 2 and 1 (cheaper) and 6 (not): 2. After 2: only 1. After 6: 1. After 1: nothing.", "One search has no later ones."],
    tests: [{ args: [[5, 2, 6, 1]] }, { args: [[-1]] }, { args: [[-1, -1]] }, { args: [[3, 3, 1, 2]] }, { args: [[1, 2, 3, 4]] }, { args: [[4, 3, 2, 1]] }, { args: [[7, 1, 7, 1, 7]] }, { args: [[0, -3, 5, -3, 2, 9, -8]] }],
    oracle: (p) => p.map((v, i) => p.slice(i + 1).filter((w) => w < v).length),
    idea: ["**Ask every later search** for every search: O(n²).", "**The turn.** Walk from the END of the day. Keep a tally of the prices already seen — they are exactly the 'later' ones. For each price, the answer is how many tallied prices are below it.", "**Make the tally fast:** replace each price by its rank among the distinct prices, and keep counts in a binary indexed table where 'how many below rank r' and 'add one at rank r' each touch only log n cells."],
    time: "O(n log n)", space: "O(n)", trade: "The trade: rank the values once, then count with prefix sums that update in log n",
    walk: [W("Ask every later search", "O(n²)"), W("Insert into a sorted list from the end", "O(n²) worst — inserts shift"), W("Ranks + a binary indexed tally", "O(n log n)")],
    teach: { learn: "When the question is 'how many so far are below x', a binary indexed (Fenwick) tree keeps running prefix counts that update and answer in O(log n). Turning values into ranks ('coordinate compression') lets it work on any numbers.",
      realWorld: ["Rank and percentile tracking in live leaderboards, counting inversions to compare two rankings (Kendall tau), order-book depth in trading, and range-count queries in analytics databases."],
      foundations: "Index i in the table covers the range ending at i whose length is i's lowest set bit (i & −i). Any prefix splits into at most log₂ n such ranges, and any single index sits in at most log₂ n of them." },
    js: `function cheaperLater(prices) {
  const sorted = [...new Set(prices)].sort((a, b) => a - b);
  const rank = new Map(sorted.map((v, i) => [v, i + 1]));
  const tally = new Array(sorted.length + 1).fill(0);
  const add = (i) => { for (; i < tally.length; i += i & -i) tally[i]++; };
  const below = (i) => { let s = 0; for (; i > 0; i -= i & -i) s += tally[i]; return s; };
  const out = new Array(prices.length);
  for (let i = prices.length - 1; i >= 0; i--) {
    const r = rank.get(prices[i]);
    out[i] = below(r - 1);
    add(r);
  }
  return out;
}`,
    py: `def cheaper_later(prices):
    ranks = {v: i + 1 for i, v in enumerate(sorted(set(prices)))}
    tally = [0] * (len(ranks) + 1)
    def add(i):
        while i < len(tally):
            tally[i] += 1
            i += i & -i
    def below(i):
        s = 0
        while i > 0:
            s += tally[i]
            i -= i & -i
        return s
    out = [0] * len(prices)
    for i in range(len(prices) - 1, -1, -1):
        r = ranks[prices[i]]
        out[i] = below(r - 1)
        add(r)
    return out` },

  // ── 3 · the k-th lowest ticket in an ordered tree ──
  { id: "kth-lowest-ticket", title: "The k-th lowest ticket", aka: "Kth Smallest Element in a BST", lc: "kth-smallest-element-in-a-bst", diff: "medium",
    pattern: "binary-search-trees-and-balanced-trees", concepts: ["binary-search-trees-and-balanced-trees", "trees-and-tree-traversal"], covers: ["kth-smallest-element-in-a-bst", "binary-search-tree-iterator"],
    scenario: ["A raffle keeps its ticket numbers in an ordered tree: everything in a node's left branch is lower than the node, everything in its right branch is higher. The prize for third place goes to the third-lowest ticket.", "The tree holds tens of thousands of tickets, and the organisers want to stop as soon as they have the answer rather than list every ticket."],
    statement: ["Write `kthLowest(root, k)`: `root` is the top of a tree where every left branch holds lower values and every right branch higher ones. Return the `k`-th lowest value (k = 1 is the lowest)."],
    constraints: ["1 ≤ k ≤ nodes ≤ 10⁴", "values distinct"], fn: "kthLowest", params: ["root", "k"], argTypes: ["tree", "json"],
    explain: ["The values in order are 1, 2, 3, 4 — the first is 1.", "In order: 1, 2, 3, 4, 5, 6 — the third is 3."],
    tests: [{ args: [[3, 1, 4, null, 2], 1] }, { args: [[5, 3, 6, 2, 4, null, null, 1], 3] }, { args: [[2, 1, 3], 3] }, { args: [[1, null, 2, null, 3], 2] }, { args: [[8, 4, 12, 2, 6, 10, 14], 5] }, { args: [[1], 1] }, { args: [[50, 30, 70, 20, 40, 60, 80], 7] }],
    oracle: (arr, k) => levelNodes(arr).map((n) => n.val).sort((a, b) => a - b)[k - 1],
    idea: ["**List every ticket and sort**: O(n log n), and it reads the whole tree.", "**The turn.** In this tree, 'left branch, then the node, then the right branch' visits the values in increasing order. So walk in that order and count; stop at the k-th.", "**Without the call stack:** keep the path of nodes you went left through; pop one, count it, then go into its right branch."],
    time: "O(h + k)", space: "O(h)", trade: "The trade: use the order the tree already keeps, and stop early",
    walk: [W("List all, sort", "O(n log n)"), W("Visit in order, count, stop", "O(h + k)")],
    teach: { learn: "An in-order walk of an ordered tree reads its values sorted — so 'the k-th smallest' needs only h + k steps, not a sort. Keeping the path yourself makes the walk pausable (an iterator).",
      realWorld: ["Database indexes (B-trees) answering 'the 100th row by price', order statistics in schedulers, and the sorted maps behind TreeMap / std::map and their iterators."],
      foundations: "The ordering invariant (left < node < right) makes in-order traversal yield a sorted sequence by induction on the tree. Keeping a count of nodes in each branch would answer any k in O(h) — the order-statistic tree." },
    js: `function kthLowest(root, k) {
  const path = [];
  let node = root;
  while (node || path.length) {
    while (node) { path.push(node); node = node.left; }
    node = path.pop();
    if (--k === 0) return node.val;
    node = node.right;
  }
  return -1;
}`,
    py: `def kth_lowest(root, k):
    path, node = [], root
    while node or path:
        while node:
            path.append(node)
            node = node.left
        node = path.pop()
        k -= 1
        if k == 0:
            return node.val
        node = node.right
    return -1` },

  // ── 4 · first, last, second, second-last… (linked list: middle, reverse, weave) ──
  { id: "both-ends-playlist", title: "Both ends of the playlist", aka: "Reorder List", lc: "reorder-list", diff: "medium",
    pattern: "linked-lists-and-fast-slow-pointers", concepts: ["linked-lists-and-fast-slow-pointers"], covers: ["reorder-list", "middle-of-the-linked-list", "palindrome-linked-list"],
    scenario: ["A DJ's set is a chain of tracks, each pointing at the next. To keep the energy up she wants to alternate between the opening and the closing of the set: first track, last track, second track, second-to-last, and so on until they meet.", "The set is a chain, not an array — there is no 'jump to track 37', only 'next' — and the venue's player has no room for a second copy of it."],
    statement: ["Write `alternateEnds(head)`: given the first node of a chain `L0 → L1 → … → Ln`, relink it as `L0 → Ln → L1 → Ln−1 → L2 → …` using the same nodes, and return the first node."],
    constraints: ["0 ≤ length ≤ 5 · 10⁴"], fn: "alternateEnds", params: ["head"], argTypes: ["list"], returnType: "list",
    explain: ["1, then 4 (the last), then 2, then 3.", "With an odd length the middle track ends the set."],
    tests: [{ args: [[1, 2, 3, 4]] }, { args: [[1, 2, 3, 4, 5]] }, { args: [[]] }, { args: [[7]] }, { args: [[1, 2]] }, { args: [[1, 2, 3, 4, 5, 6]] }, { args: [[9, 8, 7]] }],
    oracle: (a) => { const out = []; for (let i = 0, j = a.length - 1; i <= j; i++, j--) { out.push(a[i]); if (i !== j) out.push(a[j]); } return out; },
    idea: ["**Copy the chain into an array**, then relink from both ends: O(n) time but O(n) extra room — the player doesn't have it.", "**The turn.** Three small moves on the chain itself: (1) find the middle with two walkers, one taking two steps for every one of the other; (2) cut there and reverse the second half; (3) weave the two halves together, one node from each.", "Each move is one pass and needs only a few pointers."],
    time: "O(n)", space: "O(1)", trade: "The trade: three simple passes instead of one copy",
    walk: [W("Copy to an array, relink", "O(n) time, O(n) room"), W("Find the middle, reverse the back, weave", "O(n) time, O(1) room")],
    teach: { learn: "Fast and slow walkers find the middle of a chain in one pass; reversing a chain in place needs three pointers; and a hard reshuffle often splits into those standard moves.",
      realWorld: ["Rearranging buffers in place on memory-tight devices, interleaving playback queues, and the same middle-finding trick in merge sort on linked lists and cycle detection."],
      foundations: "When the fast walker (2 steps) reaches the end, the slow one (1 step) has gone half as far — the middle. Reversal is an invariant: everything behind `prev` is already reversed, everything from `cur` on is untouched." },
    js: `function alternateEnds(head) {
  if (!head || !head.next) return head;
  let slow = head, fast = head;
  while (fast.next && fast.next.next) { slow = slow.next; fast = fast.next.next; }
  let back = slow.next, prev = null;
  slow.next = null;
  while (back) { const nx = back.next; back.next = prev; prev = back; back = nx; }
  let a = head, b = prev;
  while (b) { const an = a.next, bn = b.next; a.next = b; b.next = an; a = an; b = bn; }
  return head;
}`,
    py: `def alternate_ends(head):
    if not head or not head.next:
        return head
    slow = fast = head
    while fast.next and fast.next.next:
        slow, fast = slow.next, fast.next.next
    back, prev = slow.next, None
    slow.next = None
    while back:
        back.next, prev, back = prev, back, back.next
    a, b = head, prev
    while b:
        an, bn = a.next, b.next
        a.next, b.next = b, an
        a, b = an, bn
    return head` },

  // ── 5 · a settings store that remembers every version (design: versions + search by time) ──
  { id: "settings-as-of", title: "Settings as of any moment", aka: "Time Based Key-Value Store", lc: "time-based-key-value-store", diff: "medium",
    pattern: "designing-data-structures", concepts: ["designing-data-structures", "binary-search"], covers: ["time-based-key-value-store", "snapshot-array"], kind: "design", fn: "TimeStore",
    scenario: ["A feature-flag service never forgets: every change to a flag is kept with the moment it was made. When an incident review asks 'what was `checkout_v2` set to at 14:07?', the service must answer with the value in force at that moment — the latest change at or before it.", "Some flags change thousands of times a day, so reading every change on every question is too slow."],
    statement: ["Build `TimeStore()`: `set(key, value, t)` records that `key` became `value` at time `t`; `get(key, t)` returns the value set most recently at or before `t`, or `\"\"` if there was none.", "For each key, the times given to `set` strictly increase."],
    constraints: ["1 ≤ t ≤ 10⁷", "at most 2 · 10⁵ calls"],
    starterJs: "class TimeStore {\n  constructor() {\n  }\n  set(key, value, t) {}\n  get(key, t) {}\n}\n", starterPy: "class TimeStore:\n    def __init__(self):\n        pass\n    def set(self, key, value, t): pass\n    def get(self, key, t): pass\n",
    explain: ["At time 3 the flag still reads 'on' (set at 1); from 4 it reads 'off'.", "Asking before the first change gives the empty string."],
    tests: [
      designCase(SlowTimeStore, ["TimeStore", "set", "get", "get", "set", "get", "get"], [[], ["flag", "on", 1], ["flag", 1], ["flag", 3], ["flag", "off", 4], ["flag", 4], ["flag", 5]]),
      designCase(SlowTimeStore, ["TimeStore", "set", "get", "get"], [[], ["a", "x", 10], ["a", 9], ["b", 10]]),
      designCase(SlowTimeStore, ["TimeStore", "set", "set", "set", "get", "get", "get", "get"], [[], ["k", "v1", 5], ["k", "v2", 10], ["k", "v3", 20], ["k", 4], ["k", 10], ["k", 15], ["k", 99]]),
      designCase(SlowTimeStore, ["TimeStore", "set", "set", "get", "get", "set", "get"], [[], ["p", "1", 2], ["q", "2", 3], ["p", 3], ["q", 2], ["p", "3", 7], ["p", 6]]),
    ],
    idea: ["**Keep every change in one list** and scan it per question: O(changes) each time.", "**The turn.** For one key the changes already arrive in time order. Keep each key's changes as its own list; a question is then 'the last entry whose time ≤ t' in a sorted list — halve the range until one entry is left.", "set is O(1) (append); get is O(log c) for a key with c changes."],
    time: "set O(1) · get O(log c)", space: "O(changes)", trade: "The trade: lean on the order the writes already arrive in",
    walk: [W("One list, scan per question", "O(changes) per get"), W("A list per key, halve the range", "O(log c) per get")],
    teach: { learn: "Designing the store around how it is written (appends in time order) makes reads cheap: per-key sorted lists turn 'as of time t' into a search for the last entry ≤ t.",
      realWorld: ["Feature-flag and config history, multi-version concurrency control in databases (Postgres, Spanner read at a timestamp), event sourcing, and time-travel queries in data warehouses."],
      foundations: "Searching for the last element ≤ t in a sorted list keeps an invariant — everything left of lo is ≤ t, everything right of hi is > t — and halves the gap each step, so it ends in ⌈log₂(c + 1)⌉ steps." },
    js: `class TimeStore {
  constructor() { this.m = new Map(); }
  set(key, value, t) {
    if (!this.m.has(key)) this.m.set(key, []);
    this.m.get(key).push([t, value]);
  }
  get(key, t) {
    const a = this.m.get(key);
    if (!a) return "";
    let lo = 0, hi = a.length - 1, ans = "";
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (a[mid][0] <= t) { ans = a[mid][1]; lo = mid + 1; } else hi = mid - 1;
    }
    return ans;
  }
}`,
    py: `import bisect

class TimeStore:
    def __init__(self):
        self.times, self.values = {}, {}
    def set(self, key, value, t):
        self.times.setdefault(key, []).append(t)
        self.values.setdefault(key, []).append(value)
    def get(self, key, t):
        ts = self.times.get(key)
        if not ts:
            return ""
        i = bisect.bisect_right(ts, t)
        return self.values[key][i - 1] if i else ""` },

  // ── 6 · every way to spend a budget exactly (backtracking) ──
  { id: "spend-it-exactly", title: "Spend it exactly", aka: "Combination Sum", lc: "combination-sum", diff: "medium",
    pattern: "backtracking", concepts: ["backtracking"], covers: ["combination-sum"],
    scenario: ["A company gives each team a quarterly perks budget, and the perks catalogue sells vouchers in a few fixed amounts — buy as many of each as you like. The finance team wants every way to spend the budget exactly, with nothing left over, so teams can pick one.", "Two ways that use the same vouchers in a different order are the same way."],
    statement: ["Write `budgetCombos(amounts, budget)`: `amounts` are distinct voucher values. Return every combination (each amount may repeat) that adds up to exactly `budget`, each combination listed smallest first. The order of the combinations doesn't matter."],
    constraints: ["1 ≤ amounts.length ≤ 30", "2 ≤ amounts[i] ≤ 40, distinct", "1 ≤ budget ≤ 40"], fn: "budgetCombos", params: ["amounts", "budget"], compare: "unordered-deep",
    explain: ["2 + 2 + 3 = 7 and 7 = 7.", "There are three ways to make 8 from 2, 3 and 5."],
    tests: [{ args: [[2, 3, 6, 7], 7] }, { args: [[2, 3, 5], 8] }, { args: [[2], 1] }, { args: [[1], 2] }, { args: [[3, 4, 5], 12] }, { args: [[7, 3, 2], 18] }, { args: [[8, 7, 4, 3], 11] }],
    oracle: (amounts, budget) => {
      // a different route: build the combinations for every total from 0 up, one amount at a time (smallest amounts first)
      const ways = Array.from({ length: budget + 1 }, (_, s) => (s === 0 ? [[]] : []));
      for (const a of [...amounts].sort((x, y) => x - y)) for (let s = a; s <= budget; s++) for (const w of ways[s - a]) ways[s].push([...w, a]);
      return ways[budget];
    },
    idea: ["**Try every multiset** of vouchers up to the budget: far too many, most of them overshoot.", "**The turn.** Build a combination one voucher at a time, always taking amounts in non-decreasing order (so each combination is made once). Whenever the remaining budget drops below the next amount, stop that branch — sorted amounts mean nothing further can fit.", "Choose, go deeper, then undo the choice and try the next one."],
    time: "O(answers · budget) roughly", space: "O(budget / min amount) for the current pick", trade: "The trade: prune a branch the moment it can't fit",
    walk: [W("Every multiset", "exponential, mostly waste"), W("Choose · explore · undo, in order, with pruning", "proportional to the answers")],
    teach: { learn: "Choose, explore, un-choose: a systematic search that builds partial answers and abandons one as soon as it can't succeed. Fixing an order on the choices removes duplicate answers without a set.",
      realWorld: ["Configuration and bundle builders (every way to meet a spec), test-case generation, puzzle and constraint solvers, and the exact-change step in payment and vending systems."],
      foundations: "The search space is a tree of partial picks; pruning cuts whole sub-trees. Counting the combinations (not listing them) is the unbounded-knapsack count, solvable in O(n · budget) by summing over amounts." },
    js: `function budgetCombos(amounts, budget) {
  const a = [...amounts].sort((x, y) => x - y), out = [], pick = [];
  const go = (start, left) => {
    if (left === 0) { out.push([...pick]); return; }
    for (let i = start; i < a.length && a[i] <= left; i++) {
      pick.push(a[i]);
      go(i, left - a[i]);
      pick.pop();
    }
  };
  go(0, budget);
  return out;
}`,
    py: `def budget_combos(amounts, budget):
    a, out, pick = sorted(amounts), [], []
    def go(start, left):
        if left == 0:
            out.append(pick[:])
            return
        for i in range(start, len(a)):
            if a[i] > left:
                break
            pick.append(a[i])
            go(i, left - a[i])
            pick.pop()
    go(0, budget)
    return out` },

  // ── 7 · the slowest steady rate that still makes the truck (search on the answer) ──
  { id: "slowest-rate-that-makes-it", title: "The slowest rate that makes the truck", aka: "Koko Eating Bananas", lc: "koko-eating-bananas", diff: "medium",
    pattern: "binary-search", concepts: ["binary-search"], covers: ["koko-eating-bananas", "capacity-to-ship-packages-within-d-days", "minimum-number-of-days-to-make-m-bouquets", "split-array-largest-sum"],
    scenario: ["A packing line has crates of orders to pack before the truck leaves in `h` hours. The packer works at a steady `k` orders an hour, and each hour works on one crate only: if a crate has fewer than `k` orders left, it's finished early and the rest of that hour is idle.", "Running faster costs more in overtime and errors, so the supervisor wants the slowest steady rate that still gets every crate packed in time."],
    statement: ["Write `slowestRate(piles, h)`: `piles[i]` is the number of orders in crate `i`. At rate `k`, crate `i` takes `⌈piles[i] / k⌉` hours. Return the smallest whole `k` for which the total is at most `h`."],
    constraints: ["1 ≤ piles.length ≤ h ≤ 10⁹", "1 ≤ piles[i] ≤ 10⁹"], fn: "slowestRate", params: ["piles", "h"],
    explain: ["At 4 an hour: 1 + 2 + 2 + 3 = 8 hours. At 3 it would take 10.", "With as many hours as crates, the rate must clear the biggest crate in one hour."],
    tests: [{ args: [[3, 6, 7, 11], 8] }, { args: [[30, 11, 23, 4, 20], 5] }, { args: [[30, 11, 23, 4, 20], 6] }, { args: [[1], 1] }, { args: [[5, 5, 5], 15] }, { args: [[9, 8, 7], 4] }, { args: [[312, 11, 90], 20] }],
    oracle: (piles, h) => { for (let k = 1; ; k++) if (piles.reduce((s, p) => s + Math.ceil(p / k), 0) <= h) return k; },
    idea: ["**Try every rate from 1 up** and total the hours: O(max · n).", "**The turn.** If a rate works, every faster rate works too; if it fails, every slower one fails. So the rates line up as fail … fail, work … work — and you want the first 'work'. Test the middle rate, keep the half that still holds the boundary, repeat.", "Each test is one O(n) pass; there are about log₂(max pile) tests."],
    time: "O(n log max)", space: "O(1)", trade: "The trade: search over the answers, not over the data",
    walk: [W("Every rate from 1", "O(max · n)"), W("Halve the range of rates", "O(n log max)")],
    teach: { learn: "When 'does this answer work?' is easy to check and the answers are monotone (once it works, bigger always works), you can halve the range of possible answers instead of searching the data — 'binary search on the answer'.",
      realWorld: ["Capacity planning (the smallest fleet, the fewest servers, the lowest throughput that meets a deadline), rate limiting, tuning a threshold, and git bisect finding the first bad commit."],
      foundations: "A monotone predicate P over an ordered range has one boundary; keeping the invariant 'P(lo − 1) is false, P(hi) is true' and halving the gap finds it in ⌈log₂(range)⌉ checks." },
    js: `function slowestRate(piles, h) {
  let lo = 1, hi = Math.max(...piles);
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    let hours = 0;
    for (const p of piles) hours += Math.ceil(p / mid);
    if (hours <= h) hi = mid; else lo = mid + 1;
  }
  return lo;
}`,
    py: `def slowest_rate(piles, h):
    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        hours = sum((p + mid - 1) // mid for p in piles)
        if hours <= h:
            hi = mid
        else:
            lo = mid + 1
    return lo` },

  // ── 8 · the longest chain of hand-offs in an org chart (tree diameter) ──
  { id: "longest-handoff-chain", title: "The longest chain of hand-offs", aka: "Diameter of Binary Tree", lc: "diameter-of-binary-tree", diff: "medium",
    pattern: "trees-and-tree-traversal", concepts: ["trees-and-tree-traversal"], covers: ["diameter-of-binary-tree"],
    scenario: ["In a small company's reporting chart every manager has at most two direct reports. A request that has to travel from one person to another goes up the chart to their lowest shared manager and back down, one hand-off per line.", "Operations wants the worst case: the most hand-offs any request between two people could take."],
    statement: ["Write `longestHandoff(root)`: return the largest number of lines (edges) on the path between any two people in the chart. The path need not pass through the top."],
    constraints: ["1 ≤ nodes ≤ 10⁴"], fn: "longestHandoff", params: ["root"], argTypes: ["tree"],
    explain: ["4 → 2 → 1 → 3 is three hand-offs.", "Two people, one line."],
    tests: [{ args: [[1, 2, 3, 4, 5]] }, { args: [[1, 2]] }, { args: [[1]] }, { args: [[1, 2, null, 3, null, 4]] }, { args: [[1, 2, 3, null, null, 4, 5, 6, null, null, 7]] }, { args: [[1, 2, 3, 4, 5, 6, 7, 8, null, null, null, null, null, null, 9]] }],
    oracle: (arr) => {
      const nodes = levelNodes(arr);
      let best = 0;
      for (let s = 0; s < nodes.length; s++) {
        const dist = new Array(nodes.length).fill(-1), q = [s];
        dist[s] = 0;
        while (q.length) { const u = q.shift(); for (const v of nodes[u].adj) if (dist[v] < 0) { dist[v] = dist[u] + 1; best = Math.max(best, dist[v]); q.push(v); } }
      }
      return best;
    },
    idea: ["**From every person, find the farthest person**: O(n²).", "**The turn.** The longest path bends at exactly one manager: it goes down that manager's deepest left line and deepest right line. So in one walk from the bottom up, each manager reports its depth (1 + its deeper side) and, on the way, checks left depth + right depth as a candidate.", "One pass, every node visited once."],
    time: "O(n)", space: "O(h)", trade: "The trade: each node reports one number upward and checks one candidate",
    walk: [W("Farthest from everyone", "O(n²)"), W("Depths from the bottom up, best bend on the way", "O(n)")],
    teach: { learn: "A post-order walk — children first, then the node — lets each node combine its children's answers. Here each returns its depth while the real answer (the best bend) is tracked on the side.",
      realWorld: ["Worst-case latency in hierarchical networks and org charts, the longest dependency chain in a build, and phylogenetic tree analysis (the most distant species)."],
      foundations: "Every path in a tree has a unique highest node; the longest path through a node is its two deepest child depths added. Taking the maximum over all nodes covers every path once." },
    js: `function longestHandoff(root) {
  let best = 0;
  const depth = (n) => {
    if (!n) return 0;
    const l = depth(n.left), r = depth(n.right);
    best = Math.max(best, l + r);
    return 1 + Math.max(l, r);
  };
  depth(root);
  return best;
}`,
    py: `def longest_handoff(root):
    best = 0
    def depth(n):
        nonlocal best
        if not n:
            return 0
        l, r = depth(n.left), depth(n.right)
        best = max(best, l + r)
        return 1 + max(l, r)
    depth(root)
    return best` },

  // ── 9 · surprising pairs in a ranking (divide and conquer: count while merging) ──
  { id: "surprising-pairs", title: "Surprising pairs", aka: "Reverse Pairs", lc: "reverse-pairs", diff: "hard",
    pattern: "divide-and-conquer", concepts: ["divide-and-conquer", "sorting"], covers: ["reverse-pairs", "count-of-range-sum"],
    scenario: ["A quality team has a model's confidence scores for a long run of test cases, in the order they were run. They flag a pair of cases as surprising when an earlier case scored more than twice a later one — a sign the model drifted during the run.", "The run has fifty thousand cases, so comparing every pair takes over a billion checks."],
    statement: ["Write `surprisingPairs(scores)`: return how many pairs `i < j` have `scores[i] > 2 × scores[j]`."],
    constraints: ["1 ≤ scores.length ≤ 5 · 10⁴", "−2³¹ ≤ scores[i] ≤ 2³¹ − 1"], fn: "surprisingPairs", params: ["scores"],
    explain: ["3 > 2 × 1 (positions 1 and 4) and 3 > 2 × 1 (positions 3 and 4).", "(2, 1), (4, 1) and (3, 1)."],
    tests: [{ args: [[1, 3, 2, 3, 1]] }, { args: [[2, 4, 3, 5, 1]] }, { args: [[5]] }, { args: [[-5, -5]] }, { args: [[10, 1, 1, 1]] }, { args: [[1, 2, 3, 4]] }, { args: [[9, 4, 2, 1, 0, -1]] }, { args: [[2147483647, 2147483647, 2147483647, 2147483647, 2147483647, 2147483647]] }],
    oracle: (a) => { let c = 0; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] > 2 * a[j]) c++; return c; },
    idea: ["**Check every pair**: O(n²).", "**The turn.** Split the run in half. The pairs are: inside the left half, inside the right half, and across — an earlier case on the left, a later one on the right. Count the first two by doing the same thing to each half. For the across pairs, sort each half first: then, walking the left half upward, the boundary in the right half only ever moves forward.", "Merging the two sorted halves keeps the next level sorted for free."],
    time: "O(n log n)", space: "O(n)", trade: "The trade: sort while you count, so the across-pairs are a single sweep",
    walk: [W("Every pair", "O(n²)"), W("Split, count each half, count across while merging", "O(n log n)")],
    teach: { learn: "Divide and conquer: solve each half, then the part that spans both — and choose the work at each level (here, sorting) so the spanning part is linear. It's merge sort carrying a counter.",
      realWorld: ["Counting inversions to compare rankings (search results, recommendation lists, Kendall tau), detecting drift in ordered logs, and external sorting of data too big for memory."],
      foundations: "The running time obeys T(n) = 2T(n/2) + O(n), which the master theorem solves as O(n log n). Sortedness makes the across-pair count monotone, so one sweep suffices." },
    js: `function surprisingPairs(scores) {
  const a = [...scores];
  const sortCount = (lo, hi) => {
    if (hi - lo <= 1) return 0;
    const mid = (lo + hi) >> 1;
    let count = sortCount(lo, mid) + sortCount(mid, hi);
    for (let i = lo, j = mid; i < mid; i++) {
      while (j < hi && a[i] > 2 * a[j]) j++;
      count += j - mid;
    }
    const merged = [];
    let i = lo, j = mid;
    while (i < mid || j < hi) merged.push(j >= hi || (i < mid && a[i] <= a[j]) ? a[i++] : a[j++]);
    for (let k = 0; k < merged.length; k++) a[lo + k] = merged[k];
    return count;
  };
  return sortCount(0, a.length);
}`,
    py: `def surprising_pairs(scores):
    a = list(scores)
    def sort_count(lo, hi):
        if hi - lo <= 1:
            return 0
        mid = (lo + hi) // 2
        count = sort_count(lo, mid) + sort_count(mid, hi)
        j = mid
        for i in range(lo, mid):
            while j < hi and a[i] > 2 * a[j]:
                j += 1
            count += j - mid
        a[lo:hi] = sorted(a[lo:hi])
        return count
    return sort_count(0, len(a))` },

  // ── 10 · where to start the delivery loop (greedy: reset on a deficit) ──
  { id: "where-to-start-the-loop", title: "Where to start the loop", aka: "Gas Station", lc: "gas-station", diff: "medium",
    pattern: "greedy-algorithms", concepts: ["greedy-algorithms", "prefix-sums"], covers: ["gas-station"],
    scenario: ["An electric delivery van runs a fixed loop of depots. At depot `i` it can charge `fuel[i]` units; driving on to the next depot uses `cost[i]`. It starts with an empty battery and must come all the way round.", "Dispatch wants to know which depot to start from — or to hear plainly that no start works today."],
    statement: ["Write `loopStart(fuel, cost)`: return the index of the depot to start from so the van completes the loop without the battery going below zero, or `−1` if no start works. When several starts work, return the lowest index."],
    constraints: ["1 ≤ n ≤ 10⁵", "0 ≤ fuel[i], cost[i] ≤ 10⁴"], fn: "loopStart", params: ["fuel", "cost"],
    explain: ["From depot 3: +4 −1, +5 −2, +1 −3, +2 −4, +3 −5 — never below zero.", "The loop needs 10 and the depots give 9: no start works."],
    tests: [{ args: [[1, 2, 3, 4, 5], [3, 4, 5, 1, 2]] }, { args: [[2, 3, 4], [3, 4, 3]] }, { args: [[5], [4]] }, { args: [[3, 1, 1], [1, 2, 2]] }, { args: [[4, 5, 2, 6, 5, 3], [3, 2, 7, 3, 2, 9]] }, { args: [[1, 2], [2, 1]] }, { args: [[2, 2, 2], [2, 2, 2]] }, { args: [[0, 0, 7, 0], [1, 1, 1, 1]] }],
    oracle: (fuel, cost) => {
      const n = fuel.length;
      for (let s = 0; s < n; s++) { let tank = 0, ok = true; for (let k = 0; k < n; k++) { const i = (s + k) % n; tank += fuel[i] - cost[i]; if (tank < 0) { ok = false; break; } } if (ok) return s; }
      return -1;
    },
    idea: ["**Try every start** and drive the loop: O(n²).", "**The turn.** Drive once from depot 0. If the battery goes negative arriving after depot i, then no depot between the start and i can be the start either — each of them would arrive at i with even less. So restart the count at i + 1.", "Separately, if total charge is less than total cost, nothing works; otherwise the last restart point works."],
    time: "O(n)", space: "O(1)", trade: "The trade: one failure rules out a whole stretch of starts",
    walk: [W("Every start, drive the loop", "O(n²)"), W("One drive, restart after a deficit", "O(n)")],
    teach: { learn: "A greedy argument earns its keep by ruling out choices in bulk: one deficit proves every start before it fails. The proof, not the code, is the hard part.",
      realWorld: ["Route planning for EVs and delivery rounds, cash-flow scheduling (where to start a budget cycle so the balance never dips), and circular buffer start points in streaming."],
      foundations: "Let D(i) be the running sum of fuel − cost. Starting just after the index where D is lowest makes every partial sum non-negative — possible exactly when the total D(n) ≥ 0." },
    js: `function loopStart(fuel, cost) {
  let total = 0, tank = 0, start = 0;
  for (let i = 0; i < fuel.length; i++) {
    const d = fuel[i] - cost[i];
    total += d;
    tank += d;
    if (tank < 0) { start = i + 1; tank = 0; }
  }
  return total < 0 ? -1 : start;
}`,
    py: `def loop_start(fuel, cost):
    total = tank = start = 0
    for i, (f, c) in enumerate(zip(fuel, cost)):
        total += f - c
        tank += f - c
        if tank < 0:
            start, tank = i + 1, 0
    return -1 if total < 0 else start` },

  // ── 11 · how many switches to flip (bits) ──
  { id: "switches-to-flip", title: "Switches to flip", aka: "Minimum Bit Flips to Convert Number", lc: "minimum-bit-flips-to-convert-number", diff: "easy",
    pattern: "bit-manipulation", concepts: ["bit-manipulation"], covers: ["minimum-bit-flips-to-convert-number", "hamming-distance", "number-of-1-bits"],
    scenario: ["A theatre's lighting desk stores each scene as one number: switch 0 is the lowest binary digit, switch 1 the next, and so on, with 1 meaning on. Going from the current scene to the next, the operator flips only the switches that differ.", "The cue sheet should say how many flips each change takes."],
    statement: ["Write `switchFlips(a, b)`: return how many binary digits differ between the non-negative integers `a` and `b`."],
    constraints: ["0 ≤ a, b ≤ 10⁹"], fn: "switchFlips", params: ["a", "b"],
    explain: ["1010 → 0111: three digits differ.", "011 → 100: all three differ."],
    tests: [{ args: [10, 7] }, { args: [3, 4] }, { args: [0, 0] }, { args: [1, 0] }, { args: [1023, 0] }, { args: [123456789, 987654321] }, { args: [1000000000, 999999999] }],
    oracle: (a, b) => { const x = a.toString(2), y = b.toString(2), n = Math.max(x.length, y.length), p = x.padStart(n, "0"), q = y.padStart(n, "0"); let c = 0; for (let i = 0; i < n; i++) if (p[i] !== q[i]) c++; return c; },
    idea: ["**Write both in binary** and compare digit by digit: fine, but it builds strings.", "**The turn.** `a XOR b` has a 1 exactly where they differ — so count its 1s. `x & (x − 1)` clears the lowest 1, so the loop runs once per differing switch."],
    time: "O(number of 1s)", space: "O(1)", trade: "The trade: let XOR find the differences in one step",
    walk: [W("Compare binary strings", "O(bits)"), W("XOR, then clear the lowest 1 until zero", "O(set bits)")],
    teach: { learn: "XOR marks where two bit patterns differ, and x & (x − 1) drops the lowest set bit — two tricks that turn bit questions into a few machine operations.",
      realWorld: ["Hamming distance in error-correcting codes and DNA comparison, comparing perceptual image hashes, feature flags and permission masks, and population count in database bitmap indexes."],
      foundations: "x − 1 flips the lowest 1 of x and every 0 below it; AND with x keeps everything above, so exactly one 1 disappears. Hamming distance is a metric: d(a, c) ≤ d(a, b) + d(b, c)." },
    js: `function switchFlips(a, b) {
  let x = a ^ b, flips = 0;
  while (x) { x &= x - 1; flips++; }
  return flips;
}`,
    py: `def switch_flips(a, b):
    x, flips = a ^ b, 0
    while x:
        x &= x - 1
        flips += 1
    return flips` },

  // ── 12 · the most survey stakes on one straight line (geometry: normalised slopes) ──
  { id: "stakes-on-one-line", title: "Stakes on one line", aka: "Max Points on a Line", lc: "max-points-on-a-line", diff: "hard",
    pattern: "math-and-geometry", concepts: ["math-and-geometry", "number-theory"], covers: ["max-points-on-a-line"],
    scenario: ["A surveyor has driven stakes into a field at whole-number coordinates. A fence must run in one straight line, and every stake it passes through saves an anchor post.", "She wants the largest number of stakes any single straight line passes through — and floating-point slopes have already given her two different answers for the same field."],
    statement: ["Write `mostOnOneLine(points)`: `points[i] = [x, y]`, all different. Return the largest number of points that lie on one straight line."],
    constraints: ["1 ≤ points.length ≤ 300", "−10⁴ ≤ x, y ≤ 10⁴"], fn: "mostOnOneLine", params: ["points"],
    explain: ["All three lie on y = x.", "Four of the six lie on one line."],
    tests: [{ args: [[[1, 1], [2, 2], [3, 3]]] }, { args: [[[1, 1], [3, 2], [5, 3], [4, 1], [2, 3], [1, 4]]] }, { args: [[[0, 0]]] }, { args: [[[0, 0], [1, 1]]] }, { args: [[[0, 0], [0, 1], [0, 2], [1, 0], [2, 0]]] },
      { args: [[[-1, -1], [1, 1], [2, 2], [0, 5], [-3, -3]]] }, { args: [[[0, 0], [94911151, 94911150], [94911152, 94911151]]] }],
    oracle: (pts) => {
      if (pts.length <= 2) return pts.length;
      let best = 2;
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        let c = 0;
        for (const p of pts) if (BigInt(pts[j][0] - pts[i][0]) * BigInt(p[1] - pts[i][1]) === BigInt(pts[j][1] - pts[i][1]) * BigInt(p[0] - pts[i][0])) c++;
        best = Math.max(best, c);
      }
      return best;
    },
    idea: ["**Every pair defines a line; count the points on it**: O(n³).", "**The turn.** Fix one stake. Every other stake is on a line through it, identified by its direction. Group the others by direction; the biggest group (plus the fixed stake) is the best line through it.", "**Directions without rounding:** keep (dx, dy) divided by their greatest common divisor, with a fixed sign, as an exact key — floats would split one line into two."],
    time: "O(n² log C)", space: "O(n)", trade: "The trade: an exact key per direction, never a float",
    walk: [W("Every pair, count the rest", "O(n³)"), W("Fix a point, group the rest by float slope", "O(n²) — but wrong on near-equal slopes"), W("Fix a point, group by reduced (dx, dy)", "O(n² log C)")],
    teach: { learn: "Geometry in code is mostly about exactness: represent a direction as a reduced integer pair (or compare with cross products) and equality stops depending on rounding.",
      realWorld: ["Line detection in computer vision (the Hough transform), GIS and survey software, collinearity checks in CAD, and robust geometric predicates in mapping and game engines."],
      foundations: "Two directions (dx₁, dy₁) and (dx₂, dy₂) are the same line through a point exactly when dx₁·dy₂ = dx₂·dy₁; dividing each pair by its gcd and fixing the sign makes that a unique key. Doubles carry 53 bits, so slopes of large coordinates can round to the same value." },
    js: `function mostOnOneLine(points) {
  const g = (a, b) => (b === 0 ? Math.abs(a) : g(b, a % b));
  let best = Math.min(points.length, 1);
  for (let i = 0; i < points.length; i++) {
    const seen = new Map();
    for (let j = i + 1; j < points.length; j++) {
      let dx = points[j][0] - points[i][0], dy = points[j][1] - points[i][1];
      const d = g(dx, dy);
      dx /= d; dy /= d;
      if (dx < 0 || (dx === 0 && dy < 0)) { dx = -dx; dy = -dy; }
      const key = dx + "/" + dy;
      const c = (seen.get(key) || 1) + 1;
      seen.set(key, c);
      best = Math.max(best, c);
    }
  }
  return best;
}`,
    py: `from math import gcd

def most_on_one_line(points):
    best = min(len(points), 1)
    for i in range(len(points)):
        seen = {}
        for j in range(i + 1, len(points)):
            dx, dy = points[j][0] - points[i][0], points[j][1] - points[i][1]
            d = gcd(dx, dy)
            dx, dy = dx // d, dy // d
            if dx < 0 or (dx == 0 and dy < 0):
                dx, dy = -dx, -dy
            seen[(dx, dy)] = seen.get((dx, dy), 1) + 1
            best = max(best, seen[(dx, dy)])
    return best` },
];
