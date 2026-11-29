// ⭐ 47q · cdx-03b — the Playground's problems 29–56 (patterns 15–28), draft's own words. Built by buildProblems.mjs.
const W = (name, time, line) => ({ name, time, line });

export const PROBLEMS_B = [
  // ── 15 · tries ──
  { id: "shared-start", title: "The start every word shares", aka: "Longest Common Prefix", lc: "longest-common-prefix", diff: "easy", pattern: "tries",
    statement: ["Return the longest beginning that every word in the list shares, or \"\" if they share none."],
    constraints: ["1 ≤ words.length ≤ 200"], fn: "sharedStart", params: ["words"],
    tests: [{ args: [["planet", "plane", "plan"]], expected: "plan" }, { args: [["sun", "moon"]], expected: "" }, { args: [["solo"]], expected: "solo" }, { args: [["", "a"]], expected: "" }, { args: [["ab", "abc", "abcd"]], expected: "ab" }],
    idea: ["Walk the first word's letters by position.", "At each position, every other word must have the same letter there.", "Stop at the first mismatch or the end of the shortest word. (A trie answers the same question by following the single-child path from the root.)"],
    time: "O(total letters)", space: "O(1)", walk: [W("Build a trie", "O(total letters)", "Follow the root's path while it has one child."), W("Compare column by column", "O(total letters)", "No structure needed.")],
    js: `function sharedStart(words) {
  let i = 0;
  while (i < words[0].length && words.every(w => w[i] === words[0][i])) i++;
  return words[0].slice(0, i);
}`,
    py: `def shared_start(words):
    i = 0
    while i < len(words[0]) and all(i < len(w) and w[i] == words[0][i] for w in words):
        i += 1
    return words[0][:i]` },
  { id: "word-tree", title: "Build a word tree", aka: "Implement Trie (Prefix Tree)", lc: "implement-trie-prefix-tree", diff: "medium", pattern: "tries", kind: "design", fn: "WordTree",
    statement: ["Build `WordTree()` with `insert(word)`, `search(word)` (true if that exact word was inserted) and `startsWith(prefix)` (true if any inserted word begins with it)."],
    constraints: ["words are lowercase, 1–2000 letters", "at most 3 · 10⁴ calls"],
    starterJs: "class WordTree {\n  constructor() {\n  }\n  insert(word) {}\n  search(word) {}\n  startsWith(prefix) {}\n}\n", starterPy: "class WordTree:\n    def __init__(self):\n        pass\n    def insert(self, word): pass\n    def search(self, word): pass\n    def startsWith(self, prefix): pass\n",
    tests: [{ ops: ["WordTree", "insert", "search", "search", "startsWith", "insert", "search"], args: [[], ["card"], ["card"], ["car"], ["car"], ["car"], ["car"]], expected: [null, null, true, false, true, null, true] },
      { ops: ["WordTree", "search", "startsWith"], args: [[], ["a"], ["a"]], expected: [null, false, false] },
      { ops: ["WordTree", "insert", "insert", "startsWith", "search", "startsWith"], args: [[], ["sun"], ["sung"], ["sung"], ["su"], ["x"]], expected: [null, null, null, true, false, false] }],
    idea: ["Each node maps a letter to a child node and marks whether a word ends there.", "insert walks down, creating children as needed, and marks the last node.", "search and startsWith walk the same path; search also needs the end mark."],
    time: "O(length) per call", space: "O(total letters)", walk: [W("A list of words", "O(n · length)", "Compare against every word."), W("A trie", "O(length)", "Shared beginnings are stored once.")],
    js: `class WordTree {
  constructor() { this.root = {}; }
  insert(word) { let n = this.root; for (const c of word) n = n[c] ||= {}; n.end = true; }
  find(s) { let n = this.root; for (const c of s) { n = n[c]; if (!n) return null; } return n; }
  search(word) { return !!this.find(word)?.end; }
  startsWith(prefix) { return !!this.find(prefix); }
}`,
    py: `class WordTree:
    def __init__(self):
        self.root = {}
    def insert(self, word):
        n = self.root
        for c in word:
            n = n.setdefault(c, {})
        n["$"] = True
    def _find(self, s):
        n = self.root
        for c in s:
            if c not in n:
                return None
            n = n[c]
        return n
    def search(self, word):
        n = self._find(word)
        return bool(n and n.get("$"))
    def startsWith(self, prefix):
        return self._find(prefix) is not None` },

  // ── 16 · segment trees and Fenwick trees ──
  { id: "running-totals", title: "Running totals", aka: "Running Sum of 1d Array", lc: "running-sum-of-1d-array", diff: "easy", pattern: "segment-trees-and-fenwick-trees",
    statement: ["Return a list where position i holds the sum of nums[0] … nums[i]. (This running total is the idea a Fenwick tree speeds up when numbers change.)"],
    constraints: ["1 ≤ nums.length ≤ 1000"], fn: "runningTotals", params: ["nums"],
    tests: [{ args: [[2, 5, -1, 4]], expected: [2, 7, 6, 10] }, { args: [[1, 1, 1]], expected: [1, 2, 3] }, { args: [[9]], expected: [9] }, { args: [[0, 0, 5]], expected: [0, 0, 5] }, { args: [[-3, 3, -3]], expected: [-3, 0, -3] }],
    idea: ["Carry a total as you walk, and write it at each position."],
    time: "O(n)", space: "O(n)", walk: [W("Re-add for each position", "O(n²)", "Sum from the start every time."), W("Carry the total", "O(n)", "Each step adds one number.")],
    js: `function runningTotals(nums) {
  let t = 0;
  return nums.map(x => (t += x));
}`,
    py: `def running_totals(nums):
    out, t = [], 0
    for x in nums:
        t += x
        out.append(t)
    return out` },
  { id: "changing-range-totals", title: "Range totals that change", aka: "Range Sum Query - Mutable", lc: "range-sum-query-mutable", diff: "medium", pattern: "segment-trees-and-fenwick-trees", kind: "design", fn: "ChangingTotals",
    statement: ["`ChangingTotals(nums)`, then any mix of `set(i, value)` (change one number) and `total(lo, hi)` (sum of nums[lo] … nums[hi]). Both should be fast."],
    constraints: ["1 ≤ nums.length ≤ 3 · 10⁴", "at most 3 · 10⁴ calls"],
    starterJs: "class ChangingTotals {\n  constructor(nums) {\n  }\n  set(i, value) {}\n  total(lo, hi) {}\n}\n", starterPy: "class ChangingTotals:\n    def __init__(self, nums):\n        pass\n    def set(self, i, value): pass\n    def total(self, lo, hi): pass\n",
    tests: [{ ops: ["ChangingTotals", "total", "set", "total"], args: [[[2, 4, 6]], [0, 2], [1, 10], [0, 2]], expected: [null, 12, null, 18] },
      { ops: ["ChangingTotals", "total", "set", "total", "total"], args: [[[5]], [0, 0], [0, -1], [0, 0], [0, 0]], expected: [null, 5, null, -1, -1] },
      { ops: ["ChangingTotals", "set", "set", "total", "total"], args: [[[1, 2, 3, 4, 5]], [0, 10], [4, 0], [0, 4], [1, 3]], expected: [null, null, null, 19, 9] }],
    idea: ["A Fenwick tree stores partial sums so that both a prefix sum and an update touch only O(log n) cells.", "set works out the change (value − old) and adds it up the tree.", "total(lo, hi) = prefix(hi) − prefix(lo − 1)."],
    time: "O(log n) per call", space: "O(n)", walk: [W("Plain array", "O(n) total", "Loop the range on each total."), W("Prefix sums", "O(n) set", "Fast totals, slow changes."), W("Fenwick tree", "O(log n) both", "Balanced between the two.")],
    js: `class ChangingTotals {
  constructor(nums) { this.n = nums.length; this.a = [...nums]; this.t = new Array(this.n + 1).fill(0); nums.forEach((x, i) => this.add(i, x)); }
  add(i, d) { for (i++; i <= this.n; i += i & -i) this.t[i] += d; }
  prefix(i) { let s = 0; for (i++; i > 0; i -= i & -i) s += this.t[i]; return s; }
  set(i, value) { this.add(i, value - this.a[i]); this.a[i] = value; }
  total(lo, hi) { return this.prefix(hi) - this.prefix(lo - 1); }
}`,
    py: `class ChangingTotals:
    def __init__(self, nums):
        self.n, self.a, self.t = len(nums), list(nums), [0] * (len(nums) + 1)
        for i, x in enumerate(nums):
            self._add(i, x)
    def _add(self, i, d):
        i += 1
        while i <= self.n:
            self.t[i] += d
            i += i & -i
    def _prefix(self, i):
        s, i = 0, i + 1
        while i > 0:
            s += self.t[i]
            i -= i & -i
        return s
    def set(self, i, value):
        self._add(i, value - self.a[i])
        self.a[i] = value
    def total(self, lo, hi):
        return self._prefix(hi) - self._prefix(lo - 1)` },

  // ── 17 · backtracking ──
  { id: "root-to-leaf-paths", title: "Every path from the root", aka: "Binary Tree Paths", lc: "binary-tree-paths", diff: "easy", pattern: "backtracking",
    statement: ["Return every path from the root to a leaf, written like \"1->2->5\". Any order."],
    constraints: ["1 ≤ nodes ≤ 100"], fn: "rootToLeafPaths", params: ["root"], argTypes: ["tree"], compare: "unordered",
    tests: [{ args: [[4, 2, 7, null, 3]], expected: ["4->2->3", "4->7"] }, { args: [[1]], expected: ["1"] }, { args: [[1, 2, 3, 4, 5, 6, 7]], expected: ["1->2->4", "1->2->5", "1->3->6", "1->3->7"] }, { args: [[1, null, 2, null, 3]], expected: ["1->2->3"] }],
    idea: ["Walk down, adding each node to the path you carry.", "At a leaf, record the path.", "Returning from a call un-chooses that node — the backtracking step."],
    time: "O(n · height)", space: "O(height)", walk: [W("Depth-first with a carried path", "O(n · height)", "Choose a child, explore, un-choose.")],
    js: `function rootToLeafPaths(root) {
  const out = [], path = [];
  const go = (n) => {
    if (!n) return;
    path.push(n.val);
    if (!n.left && !n.right) out.push(path.join("->"));
    go(n.left); go(n.right);
    path.pop();
  };
  go(root);
  return out;
}`,
    py: `def root_to_leaf_paths(root):
    out, path = [], []
    def go(n):
        if not n:
            return
        path.append(str(n.val))
        if not n.left and not n.right:
            out.append("->".join(path))
        go(n.left)
        go(n.right)
        path.pop()
    go(root)
    return out` },
  { id: "every-subset", title: "Every subset", aka: "Subsets", lc: "subsets", diff: "medium", pattern: "backtracking",
    statement: ["Given distinct numbers, return every subset (including the empty one). Any order, and the numbers inside a subset in any order."],
    constraints: ["1 ≤ nums.length ≤ 10"], fn: "everySubset", params: ["nums"], compare: "unordered-deep",
    tests: [{ args: [[1, 2, 3]], expected: [[], [1], [2], [3], [1, 2], [1, 3], [2, 3], [1, 2, 3]] }, { args: [[0]], expected: [[], [0]] }, { args: [[5, 9]], expected: [[], [5], [9], [5, 9]] }],
    idea: ["For each number you either take it or leave it.", "Recurse through the numbers, recording the current pick at every step.", "Pop the number after exploring with it — un-choose."],
    time: "O(n · 2ⁿ)", space: "O(n)", walk: [W("Bit masks", "O(n · 2ⁿ)", "Each number 0…2ⁿ−1 picks a subset."), W("Choose / explore / un-choose", "O(n · 2ⁿ)", "The backtracking shape.")],
    js: `function everySubset(nums) {
  const out = [], pick = [];
  const go = (i) => {
    out.push([...pick]);
    for (let j = i; j < nums.length; j++) { pick.push(nums[j]); go(j + 1); pick.pop(); }
  };
  go(0);
  return out;
}`,
    py: `def every_subset(nums):
    out, pick = [], []
    def go(i):
        out.append(pick[:])
        for j in range(i, len(nums)):
            pick.append(nums[j])
            go(j + 1)
            pick.pop()
    go(0)
    return out` },

  // ── 18 · divide and conquer ──
  { id: "the-majority", title: "The number that's in charge", aka: "Majority Element", lc: "majority-element", diff: "easy", pattern: "divide-and-conquer",
    statement: ["One number appears more than half the time in `nums`. Return it."],
    constraints: ["1 ≤ nums.length ≤ 5 · 10⁴"], fn: "majority", params: ["nums"],
    tests: [{ args: [[4, 1, 4, 4, 2]], expected: 4 }, { args: [[7]], expected: 7 }, { args: [[2, 2, 1, 1, 2]], expected: 2 }, { args: [[3, 3, 4]], expected: 3 }, { args: [[6, 5, 5]], expected: 5 }],
    idea: ["Split the list in half: the majority of the whole must be the majority of at least one half.", "Solve both halves, and if they disagree count which of the two wins overall.", "(A one-pass vote, keeping a candidate and a count, also works in O(1) space.)"],
    time: "O(n log n)", space: "O(log n)", walk: [W("Count in a table", "O(n)", "Pick the count above n ⁄ 2."), W("Divide and conquer", "O(n log n)", "Halves agree, or a count settles it.")],
    js: `function majority(nums, lo = 0, hi = nums.length - 1) {
  if (lo === hi) return nums[lo];
  const mid = (lo + hi) >> 1, a = majority(nums, lo, mid), b = majority(nums, mid + 1, hi);
  if (a === b) return a;
  let ca = 0, cb = 0;
  for (let i = lo; i <= hi; i++) { if (nums[i] === a) ca++; else if (nums[i] === b) cb++; }
  return ca >= cb ? a : b;
}`,
    py: `def majority(nums, lo=0, hi=None):
    if hi is None:
        hi = len(nums) - 1
    if lo == hi:
        return nums[lo]
    mid = (lo + hi) // 2
    a, b = majority(nums, lo, mid), majority(nums, mid + 1, hi)
    if a == b:
        return a
    part = nums[lo:hi + 1]
    return a if part.count(a) >= part.count(b) else b` },
  { id: "raise-to-a-power", title: "Raise to a power quickly", aka: "Pow(x, n)", lc: "powx-n", diff: "medium", pattern: "divide-and-conquer",
    statement: ["Return x raised to the power n, where n is a whole number that can be negative. Use about log n multiplications."],
    constraints: ["−100 < x < 100", "−2³¹ ≤ n < 2³¹"], fn: "power", params: ["x", "n"], compare: "float",
    tests: [{ args: [2, 10], expected: 1024 }, { args: [2, -2], expected: 0.25 }, { args: [1.5, 3], expected: 3.375 }, { args: [5, 0], expected: 1 }, { args: [-2, 3], expected: -8 }, { args: [1, 2147483647], expected: 1 }],
    idea: ["xⁿ = (x^(n/2))² when n is even, and one more x when n is odd.", "Halve n each step; for negative n, use 1 ⁄ x and −n."],
    time: "O(log n)", space: "O(1)", walk: [W("Multiply n times", "O(n)", "Too slow for big n."), W("Square and halve", "O(log n)", "Each step halves the power.")],
    js: `function power(x, n) {
  if (n < 0) { x = 1 / x; n = -n; }
  let out = 1;
  while (n > 0) { if (n % 2 === 1) out *= x; x *= x; n = Math.floor(n / 2); }
  return out;
}`,
    py: `def power(x, n):
    if n < 0:
        x, n = 1 / x, -n
    out = 1
    while n:
        if n % 2:
            out *= x
        x *= x
        n //= 2
    return out` },

  // ── 19 · graphs ──
  { id: "fill-a-region", title: "Fill a region", aka: "Flood Fill", lc: "flood-fill", diff: "easy", pattern: "graphs-bfs-and-dfs",
    statement: ["`grid` is a picture of numbers. Starting at (r, c), repaint that cell and every cell joined to it up, down, left or right with the same number, to `colour`. Return the picture."],
    constraints: ["1 ≤ rows, cols ≤ 50"], fn: "fillRegion", params: ["grid", "r", "c", "colour"],
    tests: [{ args: [[[1, 1, 0], [1, 0, 0], [1, 1, 1]], 0, 0, 7], expected: [[7, 7, 0], [7, 0, 0], [7, 7, 7]] }, { args: [[[3, 3], [3, 3]], 1, 1, 3], expected: [[3, 3], [3, 3]] }, { args: [[[0]], 0, 0, 5], expected: [[5]] }, { args: [[[1, 2], [2, 1]], 0, 1, 9], expected: [[1, 9], [2, 1]] }],
    idea: ["Remember the starting number; if it already equals the new colour, nothing changes.", "Depth-first from the start: repaint, then visit the four neighbours that still hold the old number."],
    time: "O(cells)", space: "O(cells)", walk: [W("Depth-first", "O(cells)", "Each cell is repainted once.")],
    js: `function fillRegion(grid, r, c, colour) {
  const old = grid[r][c];
  if (old === colour) return grid;
  const go = (i, j) => {
    if (i < 0 || j < 0 || i >= grid.length || j >= grid[0].length || grid[i][j] !== old) return;
    grid[i][j] = colour;
    go(i + 1, j); go(i - 1, j); go(i, j + 1); go(i, j - 1);
  };
  go(r, c);
  return grid;
}`,
    py: `def fill_region(grid, r, c, colour):
    old = grid[r][c]
    if old == colour:
        return grid
    stack = [(r, c)]
    while stack:
        i, j = stack.pop()
        if 0 <= i < len(grid) and 0 <= j < len(grid[0]) and grid[i][j] == old:
            grid[i][j] = colour
            stack += [(i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)]
    return grid` },
  { id: "count-the-islands", title: "Count the islands", aka: "Number of Islands", lc: "number-of-islands", diff: "medium", pattern: "graphs-bfs-and-dfs",
    statement: ["`grid` holds \"1\" for land and \"0\" for water. Land cells joined up, down, left or right form one island. How many islands are there?"],
    constraints: ["1 ≤ rows, cols ≤ 300"], fn: "countIslands", params: ["grid"],
    tests: [{ args: [[["1", "1", "0", "0"], ["0", "1", "0", "1"], ["0", "0", "0", "1"]]], expected: 2 }, { args: [[["0"]]], expected: 0 }, { args: [[["1", "0", "1", "0", "1"]]], expected: 3 }, { args: [[["1", "1"], ["1", "1"]]], expected: 1 }, { args: [[["1", "0"], ["0", "1"]]], expected: 2 }],
    idea: ["Scan every cell. Each time you meet unvisited land, that's a new island.", "Sink the whole island (turn its land to water) with a depth-first walk so it isn't counted again."],
    time: "O(cells)", space: "O(cells)", walk: [W("Depth-first sinking", "O(cells)", "Every cell is visited a constant number of times."), W("Union-find", "O(cells · α)", "Join neighbours, count the groups.")],
    js: `function countIslands(grid) {
  let n = 0;
  const sink = (i, j) => {
    if (i < 0 || j < 0 || i >= grid.length || j >= grid[0].length || grid[i][j] !== "1") return;
    grid[i][j] = "0";
    sink(i + 1, j); sink(i - 1, j); sink(i, j + 1); sink(i, j - 1);
  };
  for (let i = 0; i < grid.length; i++) for (let j = 0; j < grid[0].length; j++) if (grid[i][j] === "1") { n++; sink(i, j); }
  return n;
}`,
    py: `def count_islands(grid):
    n = 0
    for i in range(len(grid)):
        for j in range(len(grid[0])):
            if grid[i][j] == "1":
                n += 1
                stack = [(i, j)]
                while stack:
                    a, b = stack.pop()
                    if 0 <= a < len(grid) and 0 <= b < len(grid[0]) and grid[a][b] == "1":
                        grid[a][b] = "0"
                        stack += [(a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)]
    return n` },

  // ── 20 · topological sort ──
  { id: "the-trusted-one", title: "Who does everyone trust?", aka: "Find the Town Judge", lc: "find-the-town-judge", diff: "easy", pattern: "topological-sort",
    statement: ["People are numbered 1 to n. Each pair [a, b] in `trust` means a trusts b. One person may be trusted by everyone else while trusting nobody.", "Return that person's number, or −1 if there isn't one."],
    constraints: ["1 ≤ n ≤ 1000"], fn: "trustedOne", params: ["n", "trust"],
    tests: [{ args: [3, [[1, 3], [2, 3]]], expected: 3 }, { args: [3, [[1, 3], [2, 3], [3, 1]]], expected: -1 }, { args: [1, []], expected: 1 }, { args: [2, []], expected: -1 }, { args: [4, [[1, 3], [1, 4], [2, 3], [2, 4], [4, 3]]], expected: 3 }],
    idea: ["Count edges in and out for each person — the same in-degree counting a topological sort starts from.", "The one we want has n − 1 coming in and 0 going out: score in − out = n − 1."],
    time: "O(n + edges)", space: "O(n)", walk: [W("Check everyone against everyone", "O(n²)", "Test each candidate."), W("Degree counts", "O(n + edges)", "One pass over the edges.")],
    js: `function trustedOne(n, trust) {
  const score = new Array(n + 1).fill(0);
  for (const [a, b] of trust) { score[a]--; score[b]++; }
  for (let i = 1; i <= n; i++) if (score[i] === n - 1) return i;
  return -1;
}`,
    py: `def trusted_one(n, trust):
    score = [0] * (n + 1)
    for a, b in trust:
        score[a] -= 1
        score[b] += 1
    for i in range(1, n + 1):
        if score[i] == n - 1:
            return i
    return -1` },
  { id: "course-order", title: "An order to take the courses", aka: "Course Schedule II", lc: "course-schedule-ii", diff: "medium", pattern: "topological-sort",
    statement: ["Courses are numbered 0 to n − 1. A pair [a, b] means you must take b before a. Return an order that takes every course, or [] if it's impossible (a loop of prerequisites).", "When several courses are free at once, take the smallest number first — so the answer is unique."],
    constraints: ["1 ≤ n ≤ 2000"], fn: "courseOrder", params: ["n", "prereqs"],
    tests: [{ args: [4, [[1, 0], [2, 0], [3, 1], [3, 2]]], expected: [0, 1, 2, 3] }, { args: [2, [[0, 1], [1, 0]]], expected: [] }, { args: [1, []], expected: [0] }, { args: [3, [[0, 2]]], expected: [1, 2, 0] }, { args: [3, [[0, 1], [1, 2], [2, 0]]], expected: [] }],
    idea: ["Count each course's unmet prerequisites (its in-degree).", "Repeatedly take the smallest course with none left, and lower the count of everything that needed it.", "If you can't take all n, there's a loop."],
    time: "O((n + edges) log n)", space: "O(n + edges)", walk: [W("Depth-first ordering", "O(n + edges)", "Reverse post-order, with loop detection."), W("Kahn's algorithm", "O(n + edges)", "Take whatever has no unmet prerequisite.")],
    js: `function courseOrder(n, prereqs) {
  const need = new Array(n).fill(0), next = Array.from({ length: n }, () => []);
  for (const [a, b] of prereqs) { need[a]++; next[b].push(a); }
  const free = [], out = [];
  for (let i = 0; i < n; i++) if (!need[i]) free.push(i);
  while (free.length) {
    free.sort((x, y) => x - y);
    const c = free.shift();
    out.push(c);
    for (const d of next[c]) if (--need[d] === 0) free.push(d);
  }
  return out.length === n ? out : [];
}`,
    py: `import heapq
def course_order(n, prereqs):
    need, nxt = [0] * n, [[] for _ in range(n)]
    for a, b in prereqs:
        need[a] += 1
        nxt[b].append(a)
    free = [i for i in range(n) if not need[i]]
    heapq.heapify(free)
    out = []
    while free:
        c = heapq.heappop(free)
        out.append(c)
        for d in nxt[c]:
            need[d] -= 1
            if not need[d]:
                heapq.heappush(free, d)
    return out if len(out) == n else []` },

  // ── 21 · union-find ──
  { id: "is-there-a-path", title: "Is there a path?", aka: "Find if Path Exists in Graph", lc: "find-if-path-exists-in-graph", diff: "easy", pattern: "union-find",
    statement: ["Points 0 to n − 1 are joined by two-way `edges`. Can you get from `start` to `end`?"],
    constraints: ["1 ≤ n ≤ 2 · 10⁵"], fn: "pathExists", params: ["n", "edges", "start", "end"],
    tests: [{ args: [4, [[0, 1], [1, 2]], 0, 2], expected: true }, { args: [4, [[0, 1], [2, 3]], 0, 3], expected: false }, { args: [1, [], 0, 0], expected: true }, { args: [5, [[0, 4], [4, 3], [3, 1]], 1, 0], expected: true }, { args: [3, [], 0, 2], expected: false }],
    idea: ["Union-find: every point starts in its own group.", "Each edge merges two groups.", "start and end are connected exactly when they end up in the same group."],
    time: "O(edges · α(n))", space: "O(n)", walk: [W("Breadth-first search", "O(n + edges)", "Walk from start."), W("Union-find", "near O(edges)", "Merge groups, compare roots.")],
    js: `function pathExists(n, edges, start, end) {
  const p = [...Array(n).keys()];
  const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));
  for (const [a, b] of edges) p[find(a)] = find(b);
  return find(start) === find(end);
}`,
    py: `def path_exists(n, edges, start, end):
    p = list(range(n))
    def find(x):
        while p[x] != x:
            p[x] = p[p[x]]
            x = p[x]
        return x
    for a, b in edges:
        p[find(a)] = find(b)
    return find(start) == find(end)` },
  { id: "the-extra-edge", title: "The edge that makes a loop", aka: "Redundant Connection", lc: "redundant-connection", diff: "medium", pattern: "union-find",
    statement: ["A tree of n points (numbered 1 to n) had one extra edge added, so now there is exactly one loop. Return the edge that can be removed to leave a tree; if several could, return the one listed last."],
    constraints: ["3 ≤ n ≤ 1000"], fn: "extraEdge", params: ["edges"],
    tests: [{ args: [[[1, 2], [2, 3], [1, 3]]], expected: [1, 3] }, { args: [[[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]]], expected: [1, 4] }, { args: [[[1, 2], [1, 3], [2, 3]]], expected: [2, 3] }, { args: [[[3, 4], [1, 2], [2, 4], [3, 5], [2, 5]]], expected: [2, 5] }],
    idea: ["Add edges one by one with union-find.", "The first edge whose two ends are already in the same group closes the loop — and it is the last of the loop's edges listed."],
    time: "O(n · α(n))", space: "O(n)", walk: [W("Remove each edge and test", "O(n²)", "Check whether the rest is a tree."), W("Union-find", "near O(n)", "The first joining that's already joined.")],
    js: `function extraEdge(edges) {
  const p = Array.from({ length: edges.length + 1 }, (_, i) => i);
  const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));
  for (const [a, b] of edges) {
    const ra = find(a), rb = find(b);
    if (ra === rb) return [a, b];
    p[ra] = rb;
  }
  return [];
}`,
    py: `def extra_edge(edges):
    p = list(range(len(edges) + 1))
    def find(x):
        while p[x] != x:
            p[x] = p[p[x]]
            x = p[x]
        return x
    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra == rb:
            return [a, b]
        p[ra] = rb
    return []` },

  // ── 22 · shortest paths and spanning trees (no classic Easy fits; two Mediums, logged) ──
  { id: "signal-delay", title: "How long until everyone hears", aka: "Network Delay Time", lc: "network-delay-time", diff: "medium", pattern: "shortest-paths-and-spanning-trees",
    statement: ["Points 1 to n; each [u, v, w] in `links` is a one-way link taking w time. A signal starts at point `k`. How long until every point has it? Return −1 if some point never does."],
    constraints: ["1 ≤ n ≤ 100", "1 ≤ w ≤ 100"], fn: "signalDelay", params: ["links", "n", "k"],
    tests: [{ args: [[[1, 2, 4], [1, 3, 1], [3, 2, 2]], 3, 1], expected: 3 }, { args: [[[1, 2, 1]], 2, 2], expected: -1 }, { args: [[], 1, 1], expected: 0 }, { args: [[[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2], expected: 2 }, { args: [[[1, 2, 1], [2, 3, 2], [1, 3, 4]], 3, 1], expected: 3 }],
    idea: ["Dijkstra: always settle the unsettled point with the smallest known arrival time.", "Settling a point may improve its neighbours' times.", "The answer is the latest arrival; any point never reached means −1."],
    time: "O(n² + edges)", space: "O(n + edges)", walk: [W("Bellman-Ford", "O(n · edges)", "Relax every link n − 1 times."), W("Dijkstra", "O(edges log n)", "Settle the nearest point each round.")],
    js: `function signalDelay(links, n, k) {
  const dist = new Array(n + 1).fill(Infinity), done = new Array(n + 1).fill(false);
  dist[k] = 0;
  for (let r = 0; r < n; r++) {
    let u = -1;
    for (let i = 1; i <= n; i++) if (!done[i] && (u < 0 || dist[i] < dist[u])) u = i;
    if (dist[u] === Infinity) break;
    done[u] = true;
    for (const [a, b, w] of links) if (a === u && dist[u] + w < dist[b]) dist[b] = dist[u] + w;
  }
  const worst = Math.max(...dist.slice(1));
  return worst === Infinity ? -1 : worst;
}`,
    py: `import heapq
def signal_delay(links, n, k):
    out = {}
    for u, v, w in links:
        out.setdefault(u, []).append((v, w))
    dist, heap = {}, [(0, k)]
    while heap:
        d, u = heapq.heappop(heap)
        if u in dist:
            continue
        dist[u] = d
        for v, w in out.get(u, []):
            if v not in dist:
                heapq.heappush(heap, (d + w, v))
    return max(dist.values()) if len(dist) == n else -1` },
  { id: "cheapest-wiring", title: "Wire every point for the least", aka: "Min Cost to Connect All Points", lc: "min-cost-to-connect-all-points", diff: "medium", pattern: "shortest-paths-and-spanning-trees",
    statement: ["Each point is [x, y]. Wiring two points costs |x1 − x2| + |y1 − y2|. Return the least total cost so every point is connected to every other (directly or through others)."],
    constraints: ["1 ≤ points.length ≤ 1000"], fn: "cheapestWiring", params: ["points"],
    tests: [{ args: [[[0, 0], [2, 2], [3, 10], [5, 2], [7, 0]]], expected: 20 }, { args: [[[3, 12], [-2, 5], [-4, 1]]], expected: 18 }, { args: [[[0, 0]]], expected: 0 }, { args: [[[0, 0], [1, 1]]], expected: 2 }, { args: [[[0, 0], [1, 0], [2, 0], [3, 0]]], expected: 3 }],
    idea: ["Prim's algorithm grows one connected tree.", "Keep, for every point outside it, the cheapest wire to the tree; add the point with the cheapest, then update the others.", "n rounds of O(n) work."],
    time: "O(n²)", space: "O(n)", walk: [W("Kruskal on every pair", "O(n² log n)", "Sort all n² wires, join with union-find."), W("Prim on the dense graph", "O(n²)", "No sorting needed.")],
    js: `function cheapestWiring(points) {
  const n = points.length, best = new Array(n).fill(Infinity), inTree = new Array(n).fill(false);
  best[0] = 0;
  let total = 0;
  for (let r = 0; r < n; r++) {
    let u = -1;
    for (let i = 0; i < n; i++) if (!inTree[i] && (u < 0 || best[i] < best[u])) u = i;
    inTree[u] = true;
    total += best[u];
    for (let v = 0; v < n; v++) {
      const d = Math.abs(points[u][0] - points[v][0]) + Math.abs(points[u][1] - points[v][1]);
      if (!inTree[v] && d < best[v]) best[v] = d;
    }
  }
  return total;
}`,
    py: `def cheapest_wiring(points):
    n = len(points)
    best, in_tree, total = [float("inf")] * n, [False] * n, 0
    best[0] = 0
    for _ in range(n):
        u = min((i for i in range(n) if not in_tree[i]), key=lambda i: best[i])
        in_tree[u] = True
        total += best[u]
        for v in range(n):
            d = abs(points[u][0] - points[v][0]) + abs(points[u][1] - points[v][1])
            if not in_tree[v] and d < best[v]:
                best[v] = d
    return total` },

  // ── 23 · dynamic programming ──
  { id: "one-or-two-steps", title: "One or two steps at a time", aka: "Climbing Stairs", lc: "climbing-stairs", diff: "easy", pattern: "dynamic-programming",
    statement: ["A staircase has `n` steps. Each move climbs one step or two. In how many different ways can you reach the top?"],
    constraints: ["1 ≤ n ≤ 45"], fn: "waysUp", params: ["n"],
    tests: [{ args: [4], expected: 5 }, { args: [1], expected: 1 }, { args: [2], expected: 2 }, { args: [5], expected: 8 }, { args: [10], expected: 89 }],
    idea: ["The last move came from one step below or two steps below.", "So ways(n) = ways(n − 1) + ways(n − 2).", "Keep only the last two answers as you count up."],
    time: "O(n)", space: "O(1)", walk: [W("Plain recursion", "O(2ⁿ)", "Recomputes the same steps over and over."), W("Remember smaller answers", "O(n)", "Build up from the bottom.")],
    js: `function waysUp(n) {
  let a = 1, b = 1;
  for (let i = 2; i <= n; i++) [a, b] = [b, a + b];
  return b;
}`,
    py: `def ways_up(n):
    a, b = 1, 1
    for _ in range(2, n + 1):
        a, b = b, a + b
    return b` },
  { id: "make-change", title: "Fewest coins for an amount", aka: "Coin Change", lc: "coin-change", diff: "medium", pattern: "dynamic-programming",
    statement: ["You have unlimited coins of each value in `coins`. Return the fewest coins that add up to `amount`, or −1 if it can't be made."],
    constraints: ["1 ≤ coins.length ≤ 12", "0 ≤ amount ≤ 10⁴"], fn: "fewestCoins", params: ["coins", "amount"],
    tests: [{ args: [[1, 4, 6], 8], expected: 2 }, { args: [[5], 3], expected: -1 }, { args: [[2], 0], expected: 0 }, { args: [[1, 2, 5], 11], expected: 3 }, { args: [[3, 7], 5], expected: -1 }, { args: [[2, 5, 10, 1], 27], expected: 4 }],
    idea: ["best[a] = the fewest coins for amount a; best[0] = 0.", "For each amount, try every coin as the last one: best[a] = 1 + best[a − coin].", "Greedy (largest coin first) fails: with 1, 4, 6 and 8, greedy takes 6 + 1 + 1."],
    time: "O(amount · coins)", space: "O(amount)", walk: [W("Greedy", "wrong", "The biggest coin first can miss the best."), W("A table of smaller amounts", "O(amount · coins)", "Every amount built from smaller ones.")],
    js: `function fewestCoins(coins, amount) {
  const best = new Array(amount + 1).fill(Infinity);
  best[0] = 0;
  for (let a = 1; a <= amount; a++) for (const c of coins) if (c <= a) best[a] = Math.min(best[a], best[a - c] + 1);
  return best[amount] === Infinity ? -1 : best[amount];
}`,
    py: `def fewest_coins(coins, amount):
    best = [0] + [float("inf")] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                best[a] = min(best[a], best[a - c] + 1)
    return -1 if best[amount] == float("inf") else best[amount]` },

  // ── 24 · greedy ──
  { id: "hand-out-snacks", title: "Hand out the snacks", aka: "Assign Cookies", lc: "assign-cookies", diff: "easy", pattern: "greedy-algorithms",
    statement: ["Child i is happy with a snack of size at least `want[i]`; `sizes` are the snacks you have, one per child at most. How many children can you make happy?"],
    constraints: ["1 ≤ want.length ≤ 3 · 10⁴", "0 ≤ sizes.length ≤ 3 · 10⁴"], fn: "happyChildren", params: ["want", "sizes"],
    tests: [{ args: [[2, 5, 3], [1, 3, 4]], expected: 2 }, { args: [[1, 2], [1, 2, 3]], expected: 2 }, { args: [[4], []], expected: 0 }, { args: [[1, 1, 1], [5]], expected: 1 }, { args: [[10, 9, 8, 7], [5, 6, 7, 8]], expected: 2 }],
    idea: ["Sort both lists.", "Give the smallest snack that works to the least demanding child still waiting — never waste a big snack on a small want.", "Walk both lists once."],
    time: "O(n log n)", space: "O(1)", walk: [W("Try every assignment", "exponential", "Far too many."), W("Greedy after sorting", "O(n log n)", "Smallest fitting snack, least demanding child.")],
    js: `function happyChildren(want, sizes) {
  const w = [...want].sort((a, b) => a - b), s = [...sizes].sort((a, b) => a - b);
  let i = 0;
  for (const x of s) if (i < w.length && x >= w[i]) i++;
  return i;
}`,
    py: `def happy_children(want, sizes):
    w, i = sorted(want), 0
    for x in sorted(sizes):
        if i < len(w) and x >= w[i]:
            i += 1
    return i` },
  { id: "best-run-total", title: "The best run total", aka: "Maximum Subarray", lc: "maximum-subarray", diff: "medium", pattern: "greedy-algorithms",
    statement: ["Return the largest sum of any unbroken run of `nums` that is at least one number long."],
    constraints: ["1 ≤ nums.length ≤ 10⁵"], fn: "bestRunTotal", params: ["nums"],
    tests: [{ args: [[3, -4, 2, -1, 6, -5]], expected: 7 }, { args: [[-3, -1, -2]], expected: -1 }, { args: [[8]], expected: 8 }, { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 }, { args: [[5, 4, -1, 7, 8]], expected: 23 }],
    idea: ["Walk once, carrying the best total of a run that ends here.", "If the carried total has gone below zero, it can only hurt — start fresh from this number.", "Keep the best seen."],
    time: "O(n)", space: "O(1)", walk: [W("Every run", "O(n²)", "Sum each start and end."), W("Drop a negative past", "O(n)", "Kadane's walk.")],
    js: `function bestRunTotal(nums) {
  let here = nums[0], best = nums[0];
  for (let i = 1; i < nums.length; i++) { here = Math.max(nums[i], here + nums[i]); best = Math.max(best, here); }
  return best;
}`,
    py: `def best_run_total(nums):
    here = best = nums[0]
    for x in nums[1:]:
        here = max(x, here + x)
        best = max(best, here)
    return best` },

  // ── 25 · string matching ──
  { id: "first-match", title: "Where a word first appears", aka: "Find the Index of the First Occurrence in a String", lc: "find-the-index-of-the-first-occurrence-in-a-string", diff: "easy", pattern: "string-matching-and-rolling-hashes",
    statement: ["Return the position where `needle` first appears inside `hay`, or −1 if it never does."],
    constraints: ["1 ≤ hay.length, needle.length ≤ 10⁴"], fn: "firstMatch", params: ["hay", "needle"],
    tests: [{ args: ["bookkeeper", "keep"], expected: 4 }, { args: ["meadow", "owl"], expected: -1 }, { args: ["aaa", "aaa"], expected: 0 }, { args: ["ab", "abc"], expected: -1 }, { args: ["mississippi", "issip"], expected: 4 }],
    idea: ["Slide the needle along the hay and compare at each position.", "A rolling hash makes each comparison O(1) on average: update the window's hash as it slides, and only compare letters when the hashes agree."],
    time: "O(n · m) simple", space: "O(1)", walk: [W("Compare at every position", "O(n · m)", "Fine for short needles."), W("Rolling hash (Rabin–Karp)", "O(n + m) average", "Compare hashes first.")],
    js: `function firstMatch(hay, needle) {
  for (let i = 0; i + needle.length <= hay.length; i++) if (hay.slice(i, i + needle.length) === needle) return i;
  return -1;
}`,
    py: `def first_match(hay, needle):
    for i in range(len(hay) - len(needle) + 1):
        if hay[i:i + len(needle)] == needle:
            return i
    return -1` },
  { id: "repeated-ten-letters", title: "Ten-letter stretches seen twice", aka: "Repeated DNA Sequences", lc: "repeated-dna-sequences", diff: "medium", pattern: "string-matching-and-rolling-hashes",
    statement: ["`s` is made of the letters A, C, G and T. Return every ten-letter stretch that appears more than once (overlaps count). Any order."],
    constraints: ["1 ≤ s.length ≤ 10⁵"], fn: "repeatedTens", params: ["s"], compare: "unordered",
    tests: [{ args: ["ACGTACGTACGTACGT"], expected: ["ACGTACGTAC", "CGTACGTACG", "GTACGTACGT"] }, { args: ["AAAAAAAAAAA"], expected: ["AAAAAAAAAA"] }, { args: ["ACGT"], expected: [] }, { args: ["AAAAACCCCCAAAAACCCCCCAAAAAGGGTTT"], expected: ["AAAAACCCCC", "CCCCCAAAAA"] }],
    idea: ["Slide a ten-letter window and keep a set of windows seen.", "A window met a second time goes into the answer set.", "(Encoding each window as a 20-bit number is the rolling-hash version.)"],
    time: "O(n)", space: "O(n)", walk: [W("Compare every pair of windows", "O(n²)", "Too slow."), W("A set of windows", "O(n)", "Seen-before in one look.")],
    js: `function repeatedTens(s) {
  const seen = new Set(), twice = new Set();
  for (let i = 0; i + 10 <= s.length; i++) { const w = s.slice(i, i + 10); if (seen.has(w)) twice.add(w); else seen.add(w); }
  return [...twice];
}`,
    py: `def repeated_tens(s):
    seen, twice = set(), set()
    for i in range(len(s) - 9):
        w = s[i:i + 10]
        if w in seen:
            twice.add(w)
        seen.add(w)
    return list(twice)` },

  // ── 26 · state machines and parsing ──
  { id: "back-where-you-started", title: "Back where you started?", aka: "Robot Return to Origin", lc: "robot-return-to-origin", diff: "easy", pattern: "state-machines-and-parsing",
    statement: ["A robot starts at (0, 0) and follows `moves`, a string of U, D, L and R, one square each. Does it end back at (0, 0)?"],
    constraints: ["1 ≤ moves.length ≤ 2 · 10⁴"], fn: "backAtStart", params: ["moves"],
    tests: [{ args: ["ULDR"], expected: true }, { args: ["UU"], expected: false }, { args: ["LR"], expected: true }, { args: ["RRDDLU"], expected: false }, { args: ["UDUDLRLR"], expected: true }],
    idea: ["The robot's state is its position. Each letter is a transition: change x or y by one.", "Check the final state."],
    time: "O(n)", space: "O(1)", walk: [W("Track the state", "O(n)", "One pass, two counters.")],
    js: `function backAtStart(moves) {
  let x = 0, y = 0;
  for (const m of moves) { if (m === "U") y++; else if (m === "D") y--; else if (m === "L") x--; else x++; }
  return x === 0 && y === 0;
}`,
    py: `def back_at_start(moves):
    return moves.count("U") == moves.count("D") and moves.count("L") == moves.count("R")` },
  { id: "read-a-number", title: "Read a number from text", aka: "String to Integer (atoi)", lc: "string-to-integer-atoi", diff: "medium", pattern: "state-machines-and-parsing",
    statement: ["Read a whole number from the start of `s`: skip leading spaces, then an optional + or −, then digits until the first non-digit. No digits means 0.", "Clamp the result to the 32-bit range [−2³¹, 2³¹ − 1]."],
    constraints: ["0 ≤ s.length ≤ 200"], fn: "readNumber", params: ["s"],
    tests: [{ args: ["   -308 apples"], expected: -308 }, { args: ["no 7 here"], expected: 0 }, { args: ["+12"], expected: 12 }, { args: ["99999999999"], expected: 2147483647 }, { args: ["-99999999999"], expected: -2147483648 }, { args: ["  0042x"], expected: 42 }, { args: ["- 5"], expected: 0 }],
    idea: ["A small state machine: spaces → sign → digits → stop.", "Each state only accepts what may come next; anything else ends the read.", "Build the number digit by digit and clamp at the end (numbers here are small enough not to overflow a double)."],
    time: "O(n)", space: "O(1)", walk: [W("Regular expression", "O(n)", "Match ^\\s*[+-]?\\d+."), W("Explicit states", "O(n)", "Every rule written as a transition.")],
    js: `function readNumber(s) {
  let i = 0, sign = 1, n = 0;
  while (s[i] === " ") i++;
  if (s[i] === "+" || s[i] === "-") { if (s[i] === "-") sign = -1; i++; }
  while (i < s.length && s[i] >= "0" && s[i] <= "9") { n = n * 10 + (s.charCodeAt(i) - 48); i++; }
  return Math.max(-(2 ** 31), Math.min(2 ** 31 - 1, sign * n));
}`,
    py: `def read_number(s):
    i, sign, n = 0, 1, 0
    while i < len(s) and s[i] == " ":
        i += 1
    if i < len(s) and s[i] in "+-":
        sign = -1 if s[i] == "-" else 1
        i += 1
    while i < len(s) and s[i].isdigit():
        n = n * 10 + int(s[i])
        i += 1
    return max(-2 ** 31, min(2 ** 31 - 1, sign * n))` },

  // ── 27 · math and geometry ──
  { id: "happy-numbers", title: "Is it a happy number?", aka: "Happy Number", lc: "happy-number", diff: "easy", pattern: "math-and-geometry",
    statement: ["Replace a number by the sum of the squares of its digits, again and again. If you reach 1 it's happy; if you go round a loop that never reaches 1, it isn't."],
    constraints: ["1 ≤ n ≤ 2³¹ − 1"], fn: "isHappy", params: ["n"],
    tests: [{ args: [7], expected: true }, { args: [4], expected: false }, { args: [1], expected: true }, { args: [19], expected: true }, { args: [2], expected: false }, { args: [100], expected: true }],
    idea: ["Keep a set of numbers seen.", "Step until you reach 1 (happy) or meet a number again (a loop — not happy)."],
    time: "O(log n) per step", space: "O(steps)", walk: [W("A set of seen numbers", "O(steps)", "Stop on a repeat."), W("Fast and slow", "O(1) space", "Floyd's loop finding on the number sequence.")],
    js: `function isHappy(n) {
  const seen = new Set();
  while (n !== 1 && !seen.has(n)) {
    seen.add(n);
    n = String(n).split("").reduce((s, d) => s + d * d, 0);
  }
  return n === 1;
}`,
    py: `def is_happy(n):
    seen = set()
    while n != 1 and n not in seen:
        seen.add(n)
        n = sum(int(d) ** 2 for d in str(n))
    return n == 1` },
  { id: "spiral-read", title: "Read a grid in a spiral", aka: "Spiral Matrix", lc: "spiral-matrix", diff: "medium", pattern: "math-and-geometry",
    statement: ["Return every value of the grid, reading clockwise in a spiral from the top-left corner."],
    constraints: ["1 ≤ rows, cols ≤ 10"], fn: "spiralRead", params: ["grid"],
    tests: [{ args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], expected: [1, 2, 3, 6, 9, 8, 7, 4, 5] }, { args: [[[1, 2], [3, 4], [5, 6]]], expected: [1, 2, 4, 6, 5, 3] }, { args: [[[7]]], expected: [7] }, { args: [[[1, 2, 3, 4]]], expected: [1, 2, 3, 4] }, { args: [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]], expected: [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7] }],
    idea: ["Keep four edges: top, bottom, left, right.", "Read the top row, then the right column, then the bottom row backwards, then the left column upwards — moving each edge inward after reading it.", "Stop when the edges cross."],
    time: "O(cells)", space: "O(1) extra", walk: [W("Walk with a direction and a visited grid", "O(cells)", "Turn right on a wall or a visited cell."), W("Shrinking edges", "O(cells)", "No visited grid needed.")],
    js: `function spiralRead(grid) {
  const out = [];
  let t = 0, b = grid.length - 1, l = 0, r = grid[0].length - 1;
  while (t <= b && l <= r) {
    for (let j = l; j <= r; j++) out.push(grid[t][j]);
    t++;
    for (let i = t; i <= b; i++) out.push(grid[i][r]);
    r--;
    if (t <= b) { for (let j = r; j >= l; j--) out.push(grid[b][j]); b--; }
    if (l <= r) { for (let i = b; i >= t; i--) out.push(grid[i][l]); l++; }
  }
  return out;
}`,
    py: `def spiral_read(grid):
    out = []
    t, b, l, r = 0, len(grid) - 1, 0, len(grid[0]) - 1
    while t <= b and l <= r:
        out += grid[t][l:r + 1]
        t += 1
        out += [grid[i][r] for i in range(t, b + 1)]
        r -= 1
        if t <= b:
            out += grid[b][l:r + 1][::-1]
            b -= 1
        if l <= r:
            out += [grid[i][l] for i in range(b, t - 1, -1)]
            l += 1
    return out` },

  // ── 28 · designing data structures ──
  { id: "a-set-of-your-own", title: "A set of your own", aka: "Design HashSet", lc: "design-hashset", diff: "easy", pattern: "designing-data-structures", kind: "design", fn: "OwnSet",
    statement: ["Build `OwnSet()` with `add(key)`, `remove(key)` and `contains(key)` for whole-number keys — without using the language's own set or map."],
    constraints: ["0 ≤ key ≤ 10⁶", "at most 10⁴ calls"],
    starterJs: "class OwnSet {\n  constructor() {\n  }\n  add(key) {}\n  remove(key) {}\n  contains(key) {}\n}\n", starterPy: "class OwnSet:\n    def __init__(self):\n        pass\n    def add(self, key): pass\n    def remove(self, key): pass\n    def contains(self, key): pass\n",
    tests: [{ ops: ["OwnSet", "add", "add", "contains", "contains", "remove", "contains"], args: [[], [3], [11], [3], [5], [3], [3]], expected: [null, null, null, true, false, null, false] },
      { ops: ["OwnSet", "remove", "contains", "add", "add", "contains"], args: [[], [8], [8], [8], [8], [8]], expected: [null, null, false, null, null, true] },
      { ops: ["OwnSet", "add", "add", "remove", "contains", "contains"], args: [[], [1000000], [1999], [1999], [1000000], [1999]], expected: [null, null, null, null, true, false] }],
    idea: ["Use a fixed number of buckets (say 1009) and put each key in bucket key mod 1009.", "Each bucket is a short list: add skips a key already there, remove filters it out.", "Same idea as the Hashing lessons' table."],
    time: "O(1) average", space: "O(n)", walk: [W("A huge true/false array", "O(max key) space", "Fast but wasteful."), W("Buckets with chains", "O(1) average", "Space grows with the keys stored.")],
    js: `class OwnSet {
  constructor() { this.b = Array.from({ length: 1009 }, () => []); }
  bucket(k) { return this.b[k % 1009]; }
  add(key) { const x = this.bucket(key); if (!x.includes(key)) x.push(key); }
  remove(key) { const x = this.bucket(key), i = x.indexOf(key); if (i >= 0) x.splice(i, 1); }
  contains(key) { return this.bucket(key).includes(key); }
}`,
    py: `class OwnSet:
    def __init__(self):
        self.b = [[] for _ in range(1009)]
    def add(self, key):
        x = self.b[key % 1009]
        if key not in x:
            x.append(key)
    def remove(self, key):
        x = self.b[key % 1009]
        if key in x:
            x.remove(key)
    def contains(self, key):
        return key in self.b[key % 1009]` },
  { id: "least-recently-used", title: "A cache that forgets the oldest", aka: "LRU Cache", lc: "lru-cache", diff: "medium", pattern: "designing-data-structures", kind: "design", fn: "RecentCache",
    statement: ["`RecentCache(capacity)` stores up to `capacity` key → value pairs. `get(key)` returns the value or −1; `put(key, value)` stores it.", "Using a key (get or put) makes it the most recent. When a put would go over capacity, first drop the least recently used key. Both calls in O(1)."],
    constraints: ["1 ≤ capacity ≤ 3000", "at most 2 · 10⁵ calls"],
    starterJs: "class RecentCache {\n  constructor(capacity) {\n  }\n  get(key) {}\n  put(key, value) {}\n}\n", starterPy: "class RecentCache:\n    def __init__(self, capacity):\n        pass\n    def get(self, key): pass\n    def put(self, key, value): pass\n",
    tests: [{ ops: ["RecentCache", "put", "put", "get", "put", "get", "get"], args: [[2], [1, 10], [2, 20], [1], [3, 30], [2], [3]], expected: [null, null, null, 10, null, -1, 30] },
      { ops: ["RecentCache", "get", "put", "get"], args: [[1], [5], [5, 50], [5]], expected: [null, -1, null, 50] },
      { ops: ["RecentCache", "put", "put", "put", "get"], args: [[1], [1, 1], [1, 2], [2, 3], [1]], expected: [null, null, null, null, -1] },
      { ops: ["RecentCache", "put", "put", "put", "put", "get", "get"], args: [[2], [2, 1], [1, 1], [2, 3], [4, 1], [1], [2]], expected: [null, null, null, null, null, -1, 3] }],
    idea: ["You need fast lookup (a table) and a recency order you can reorder in O(1) (a doubly linked list).", "Many languages' insertion-ordered maps give you both: delete and re-insert a key to make it the most recent; the first key is the least recent.", "On overflow, drop the first key."],
    time: "O(1) per call", space: "O(capacity)", walk: [W("A list in recency order", "O(n) per call", "Searching and moving is linear."), W("Table + ordered list", "O(1)", "The ordered map does both jobs.")],
    js: `class RecentCache {
  constructor(capacity) { this.cap = capacity; this.m = new Map(); }
  get(key) {
    if (!this.m.has(key)) return -1;
    const v = this.m.get(key); this.m.delete(key); this.m.set(key, v); return v;
  }
  put(key, value) {
    this.m.delete(key); this.m.set(key, value);
    if (this.m.size > this.cap) this.m.delete(this.m.keys().next().value);
  }
}`,
    py: `from collections import OrderedDict
class RecentCache:
    def __init__(self, capacity):
        self.cap, self.m = capacity, OrderedDict()
    def get(self, key):
        if key not in self.m:
            return -1
        self.m.move_to_end(key)
        return self.m[key]
    def put(self, key, value):
        self.m[key] = value
        self.m.move_to_end(key)
        if len(self.m) > self.cap:
            self.m.popitem(last=False)` },
];
