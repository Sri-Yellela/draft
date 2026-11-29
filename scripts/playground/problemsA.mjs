// ⭐ 47q · cdx-03b — the Playground's problems 1–28 (patterns 1–14), draft's own words. Built by buildProblems.mjs.
const W = (name, time, line) => ({ name, time, line });

export const PROBLEMS_A = [
  // ── 1 · arrays and hashing ──
  { id: "pair-sum-target", title: "Pair that adds to a target", aka: "Two Sum", lc: "two-sum", diff: "easy", pattern: "arrays-and-hashing",
    statement: ["You get a list of whole numbers `nums` and a number `target`. Exactly two different positions hold numbers that add up to `target`.", "Return those two positions, smaller first."],
    constraints: ["2 ≤ nums.length ≤ 10⁴", "exactly one answer exists"], fn: "pairSum", params: ["nums", "target"],
    explain: ["4 + 5 = 9, at positions 0 and 2."],
    tests: [{ args: [[4, 10, 5, 1], 9], expected: [0, 2] }, { args: [[6, 6], 12], expected: [0, 1] }, { args: [[1, 2, 3, 4, 5], 9], expected: [3, 4] }, { args: [[-3, 8, 2, 11], 8], expected: [0, 3] }, { args: [[0, 7, 0], 0], expected: [0, 2] }, { args: [[5, 75, 25], 100], expected: [1, 2] }],
    idea: ["Walk the list once, keeping a table from each number seen to its position.", "For each number, work out the partner it needs (target − number).", "If the partner is already in the table, you have the pair; otherwise store the number."],
    time: "O(n)", space: "O(n)", walk: [W("Every pair", "O(n²)", "Try each number with every later one."), W("One pass with a table", "O(n)", "Ask the table for the partner before storing each number.")],
    js: `function pairSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}`,
    py: `def pair_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return []` },
  { id: "group-anagrams", title: "Sort words into anagram groups", aka: "Group Anagrams", lc: "group-anagrams", diff: "medium", pattern: "arrays-and-hashing",
    statement: ["Two words are anagrams when one is the other's letters rearranged. Given a list of lowercase words, gather them into groups of anagrams.", "Return the groups in any order; the words inside a group may be in any order too."],
    constraints: ["1 ≤ words.length ≤ 10⁴", "words hold lowercase letters only"], fn: "groupAnagrams", params: ["words"], compare: "unordered-deep",
    tests: [{ args: [["note", "tone", "cat", "act", "dog"]], expected: [["note", "tone"], ["cat", "act"], ["dog"]] }, { args: [[""]], expected: [[""]] }, { args: [["a"]], expected: [["a"]] }, { args: [["ab", "ba", "abc", "cab", "bca", "x"]], expected: [["ab", "ba"], ["abc", "cab", "bca"], ["x"]] }, { args: [["aa", "a", "aa"]], expected: [["aa", "aa"], ["a"]] }],
    idea: ["Anagrams share the same letters, so give each word a key: its letters sorted.", "Put each word in a table under its key.", "The table's lists are the groups."],
    time: "O(n · k log k)", space: "O(n · k)", walk: [W("Compare every pair", "O(n² · k)", "Check each word against each other word."), W("Group by sorted key", "O(n · k log k)", "Sorted letters are the same for every word in a group.")],
    js: `function groupAnagrams(words) {
  const groups = new Map();
  for (const w of words) {
    const key = w.split("").sort().join("");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(w);
  }
  return [...groups.values()];
}`,
    py: `def group_anagrams(words):
    groups = {}
    for w in words:
        groups.setdefault("".join(sorted(w)), []).append(w)
    return list(groups.values())` },

  // ── 2 · two pointers ──
  { id: "reads-the-same", title: "Reads the same both ways", aka: "Valid Palindrome", lc: "valid-palindrome", diff: "easy", pattern: "two-pointers",
    statement: ["Ignore everything that isn't a letter or a digit, and treat capitals as small letters. Does the text read the same forwards and backwards?", "Return true or false."],
    constraints: ["1 ≤ s.length ≤ 2 · 10⁵"], fn: "readsTheSame", params: ["s"],
    tests: [{ args: ["Step on no pets!"], expected: true }, { args: ["Not a match"], expected: false }, { args: [" "], expected: true }, { args: ["0P"], expected: false }, { args: ["Was it a car or a cat I saw?"], expected: true }, { args: ["ab_a"], expected: true }],
    idea: ["Put one pointer at each end.", "Skip anything that isn't a letter or digit; compare the two characters in lower case.", "Move both inward; any mismatch means false."],
    time: "O(n)", space: "O(1)", walk: [W("Clean and reverse", "O(n) space", "Build the cleaned string and compare with its reverse."), W("Two pointers", "O(1) space", "Compare from both ends without building anything.")],
    js: `function readsTheSame(s) {
  const ok = (c) => /[a-z0-9]/i.test(c);
  let i = 0, j = s.length - 1;
  while (i < j) {
    if (!ok(s[i])) { i++; continue; }
    if (!ok(s[j])) { j--; continue; }
    if (s[i].toLowerCase() !== s[j].toLowerCase()) return false;
    i++; j--;
  }
  return true;
}`,
    py: `def reads_the_same(s):
    i, j = 0, len(s) - 1
    while i < j:
        if not s[i].isalnum():
            i += 1
        elif not s[j].isalnum():
            j -= 1
        elif s[i].lower() != s[j].lower():
            return False
        else:
            i += 1
            j -= 1
    return True` },
  { id: "biggest-tank", title: "The biggest tank between two walls", aka: "Container With Most Water", lc: "container-with-most-water", diff: "medium", pattern: "two-pointers",
    statement: ["`heights[i]` is the height of a wall standing at position i. Pick two walls; the water between them fills to the shorter wall's height, across the distance between them.", "Return the most water any two walls can hold."],
    constraints: ["2 ≤ heights.length ≤ 10⁵", "0 ≤ heights[i] ≤ 10⁴"], fn: "biggestTank", params: ["heights"],
    explain: ["Walls at 1 and 8 (heights 7 and 8): 7 × 7 = 49."],
    tests: [{ args: [[2, 7, 3, 5, 4, 6, 2, 3, 8]], expected: 49 }, { args: [[1, 1]], expected: 1 }, { args: [[4, 3, 2, 1, 4]], expected: 16 }, { args: [[1, 2, 1]], expected: 2 }, { args: [[0, 0, 0]], expected: 0 }, { args: [[1, 8, 6, 2, 5, 4, 8, 3, 7]], expected: 49 }],
    idea: ["Start with the widest pair: the first and last walls.", "The shorter wall limits the water, so moving the taller one inward can never help — move the shorter one.", "Keep the best area seen until the pointers meet."],
    time: "O(n)", space: "O(1)", walk: [W("Every pair", "O(n²)", "Measure each pair of walls."), W("Squeeze from both ends", "O(n)", "Always move the shorter wall inward.")],
    js: `function biggestTank(heights) {
  let i = 0, j = heights.length - 1, best = 0;
  while (i < j) {
    best = Math.max(best, Math.min(heights[i], heights[j]) * (j - i));
    if (heights[i] < heights[j]) i++; else j--;
  }
  return best;
}`,
    py: `def biggest_tank(heights):
    i, j, best = 0, len(heights) - 1, 0
    while i < j:
        best = max(best, min(heights[i], heights[j]) * (j - i))
        if heights[i] < heights[j]:
            i += 1
        else:
            j -= 1
    return best` },

  // ── 3 · sliding window ──
  { id: "best-day-to-sell", title: "Best day to buy and sell", aka: "Best Time to Buy and Sell Stock", lc: "best-time-to-buy-and-sell-stock", diff: "easy", pattern: "sliding-window",
    statement: ["`prices[d]` is a price on day d. You may buy once and sell once, on a later day.", "Return the most profit you can make, or 0 if no trade makes money."],
    constraints: ["1 ≤ prices.length ≤ 10⁵"], fn: "bestProfit", params: ["prices"],
    explain: ["Buy at 2 (day 1), sell at 9 (day 4)."],
    tests: [{ args: [[8, 2, 6, 3, 9, 4]], expected: 7 }, { args: [[9, 7, 5, 1]], expected: 0 }, { args: [[1]], expected: 0 }, { args: [[1, 2]], expected: 1 }, { args: [[3, 3, 3]], expected: 0 }, { args: [[2, 4, 1, 7]], expected: 6 }],
    idea: ["Walk the days once, remembering the cheapest price so far.", "Each day, selling today earns today's price minus that cheapest price.", "Keep the best of those."],
    time: "O(n)", space: "O(1)", walk: [W("Every buy and sell day", "O(n²)", "Try each pair of days."), W("Cheapest so far", "O(n)", "One walk, tracking the lowest buy.")],
    js: `function bestProfit(prices) {
  let low = Infinity, best = 0;
  for (const p of prices) {
    low = Math.min(low, p);
    best = Math.max(best, p - low);
  }
  return best;
}`,
    py: `def best_profit(prices):
    low, best = float("inf"), 0
    for p in prices:
        low = min(low, p)
        best = max(best, p - low)
    return best` },
  { id: "longest-unique-run", title: "Longest run with no repeats", aka: "Longest Substring Without Repeating Characters", lc: "longest-substring-without-repeating-characters", diff: "medium", pattern: "sliding-window",
    statement: ["Find the length of the longest unbroken stretch of `s` in which no character appears twice."],
    constraints: ["0 ≤ s.length ≤ 5 · 10⁴"], fn: "longestUniqueRun", params: ["s"],
    explain: ["\"ward\" is the longest stretch with no repeat."],
    tests: [{ args: ["forward"], expected: 5 }, { args: ["zzzz"], expected: 1 }, { args: [""], expected: 0 }, { args: ["abcabcbb"], expected: 3 }, { args: ["pwwkew"], expected: 3 }, { args: ["dvdf"], expected: 3 }, { args: [" "], expected: 1 }],
    idea: ["Keep a window [start, i] with no repeats and a table of each character's last position.", "When s[i] was last seen inside the window, move start just past that place.", "The answer is the widest window seen."],
    time: "O(n)", space: "O(k)", walk: [W("Every stretch", "O(n³)", "Check each start and end for repeats."), W("Sliding window", "O(n)", "Grow on the right, jump the left past a repeat.")],
    js: `function longestUniqueRun(s) {
  const last = new Map();
  let start = 0, best = 0;
  for (let i = 0; i < s.length; i++) {
    if (last.has(s[i]) && last.get(s[i]) >= start) start = last.get(s[i]) + 1;
    last.set(s[i], i);
    best = Math.max(best, i - start + 1);
  }
  return best;
}`,
    py: `def longest_unique_run(s):
    last, start, best = {}, 0, 0
    for i, c in enumerate(s):
        if c in last and last[c] >= start:
            start = last[c] + 1
        last[c] = i
        best = max(best, i - start + 1)
    return best` },

  // ── 4 · stacks and monotonic stacks ──
  { id: "balanced-brackets", title: "Balanced brackets", aka: "Valid Parentheses", lc: "valid-parentheses", diff: "easy", pattern: "stacks-and-monotonic-stacks",
    statement: ["The text holds only the characters ( ) [ ] { }. It is balanced when every opener is closed by the same kind, in the right order.", "Return true if it is balanced."],
    constraints: ["1 ≤ s.length ≤ 10⁴"], fn: "isBalanced", params: ["s"],
    tests: [{ args: ["{[()]}"], expected: true }, { args: ["([)]"], expected: false }, { args: ["("], expected: false }, { args: [")"], expected: false }, { args: ["()[]{}"], expected: true }, { args: ["(((())))"], expected: true }, { args: ["}{"], expected: false }],
    idea: ["Push each opener on a stack.", "On a closer, the stack's top must be its matching opener — pop it, or fail.", "Balanced when the stack ends empty."],
    time: "O(n)", space: "O(n)", walk: [W("Remove pairs repeatedly", "O(n²)", "Delete \"()\", \"[]\", \"{}\" until nothing changes."), W("A stack", "O(n)", "The most recent opener must close first.")],
    js: `function isBalanced(s) {
  const pair = { ")": "(", "]": "[", "}": "{" }, stack = [];
  for (const c of s) {
    if (c in pair) { if (stack.pop() !== pair[c]) return false; }
    else stack.push(c);
  }
  return stack.length === 0;
}`,
    py: `def is_balanced(s):
    pair = {")": "(", "]": "[", "}": "{"}
    stack = []
    for c in s:
        if c in pair:
            if not stack or stack.pop() != pair[c]:
                return False
        else:
            stack.append(c)
    return not stack` },
  { id: "warmer-days", title: "Days until a warmer day", aka: "Daily Temperatures", lc: "daily-temperatures", diff: "medium", pattern: "stacks-and-monotonic-stacks",
    statement: ["`temps[d]` is the temperature on day d. For each day, how many days do you wait for a warmer one?", "Return a list of those waits; use 0 when no warmer day comes."],
    constraints: ["1 ≤ temps.length ≤ 10⁵"], fn: "warmerDays", params: ["temps"],
    tests: [{ args: [[60, 62, 58, 59, 65, 61]], expected: [1, 3, 1, 1, 0, 0] }, { args: [[50, 50, 50]], expected: [0, 0, 0] }, { args: [[30]], expected: [0] }, { args: [[30, 40, 50, 60]], expected: [1, 1, 1, 0] }, { args: [[73, 74, 75, 71, 69, 72, 76, 73]], expected: [1, 1, 4, 2, 1, 1, 0, 0] }],
    idea: ["Keep a stack of days still waiting, their temperatures falling from bottom to top.", "When today is warmer than the top day, that day's wait is over: pop it and record today − that day.", "Then push today."],
    time: "O(n)", space: "O(n)", walk: [W("Look ahead from each day", "O(n²)", "Scan forward for the first warmer day."), W("Monotonic stack", "O(n)", "Each day is pushed and popped once.")],
    js: `function warmerDays(temps) {
  const out = new Array(temps.length).fill(0), stack = [];
  for (let d = 0; d < temps.length; d++) {
    while (stack.length && temps[stack[stack.length - 1]] < temps[d]) {
      const p = stack.pop();
      out[p] = d - p;
    }
    stack.push(d);
  }
  return out;
}`,
    py: `def warmer_days(temps):
    out, stack = [0] * len(temps), []
    for d, t in enumerate(temps):
        while stack and temps[stack[-1]] < t:
            p = stack.pop()
            out[p] = d - p
        stack.append(d)
    return out` },

  // ── 5 · queues and ring buffers ──
  { id: "ticket-line", title: "How long until your tickets", aka: "Time Needed to Buy Tickets", lc: "time-needed-to-buy-tickets", diff: "easy", pattern: "queues-and-ring-buffers",
    statement: ["People stand in a line; person i wants `tickets[i]` tickets. Each second the person at the front buys one ticket, then goes to the back if they want more (or leaves).", "How many seconds pass until person `k` has all their tickets?"],
    constraints: ["1 ≤ tickets.length ≤ 100", "1 ≤ tickets[i] ≤ 100"], fn: "ticketTime", params: ["tickets", "k"],
    tests: [{ args: [[2, 3, 2], 2], expected: 6 }, { args: [[5, 1, 1, 1], 0], expected: 8 }, { args: [[1], 0], expected: 1 }, { args: [[3, 3, 3], 1], expected: 8 }, { args: [[1, 4, 2], 2], expected: 5 }],
    idea: ["Anyone before k buys at most tickets[k] tickets by the time k finishes.", "Anyone after k buys at most tickets[k] − 1.", "Add those up — no need to act the line out."],
    time: "O(n)", space: "O(1)", walk: [W("Act out the queue", "O(n · max)", "Move people around a real queue second by second."), W("Count each person's share", "O(n)", "Each person contributes min(theirs, k's) or one less.")],
    js: `function ticketTime(tickets, k) {
  let t = 0;
  for (let i = 0; i < tickets.length; i++) t += Math.min(tickets[i], i <= k ? tickets[k] : tickets[k] - 1);
  return t;
}`,
    py: `def ticket_time(tickets, k):
    return sum(min(x, tickets[k] if i <= k else tickets[k] - 1) for i, x in enumerate(tickets))` },
  { id: "ring-buffer", title: "Build a ring buffer", aka: "Design Circular Queue", lc: "design-circular-queue", diff: "medium", pattern: "queues-and-ring-buffers", kind: "design", fn: "RingBuffer",
    statement: ["Build a fixed-size queue that wraps around: `RingBuffer(size)`, `push(x)` (false when full), `pop()` (false when empty), `front()` and `rear()` (−1 when empty), `isEmpty()`, `isFull()`.", "Every operation should take constant time."],
    constraints: ["1 ≤ size ≤ 1000", "at most 3000 calls"],
    starterJs: "class RingBuffer {\n  constructor(size) {\n  }\n  push(x) {}\n  pop() {}\n  front() {}\n  rear() {}\n  isEmpty() {}\n  isFull() {}\n}\n",
    starterPy: "class RingBuffer:\n    def __init__(self, size):\n        pass\n    def push(self, x): pass\n    def pop(self): pass\n    def front(self): pass\n    def rear(self): pass\n    def isEmpty(self): pass\n    def isFull(self): pass\n",
    tests: [{ ops: ["RingBuffer", "push", "push", "push", "rear", "isFull", "pop", "push", "rear"], args: [[2], [5], [6], [7], [], [], [], [8], []], expected: [null, true, true, false, 6, true, true, true, 8] },
      { ops: ["RingBuffer", "pop", "front", "isEmpty"], args: [[1], [], [], []], expected: [null, false, -1, true] },
      { ops: ["RingBuffer", "push", "push", "push", "pop", "pop", "push", "front", "rear"], args: [[3], [1], [2], [3], [], [], [4], [], []], expected: [null, true, true, true, true, true, true, 3, 4] },
      { ops: ["RingBuffer", "push", "pop", "pop", "push", "front"], args: [[1], [9], [], [], [3], []], expected: [null, true, true, false, true, 3] }],
    idea: ["Keep an array of the given size, the index of the front, and a count.", "The rear sits at (front + count − 1) mod size; a push writes one past it.", "Popping just moves front forward (mod size)."],
    time: "O(1) each", space: "O(size)", walk: [W("A shifting array", "O(n) pop", "Removing from the front shifts everything."), W("Wrap-around indices", "O(1)", "Indices move; items never do.")],
    js: `class RingBuffer {
  constructor(size) { this.a = new Array(size); this.size = size; this.head = 0; this.n = 0; }
  push(x) { if (this.n === this.size) return false; this.a[(this.head + this.n) % this.size] = x; this.n++; return true; }
  pop() { if (!this.n) return false; this.head = (this.head + 1) % this.size; this.n--; return true; }
  front() { return this.n ? this.a[this.head] : -1; }
  rear() { return this.n ? this.a[(this.head + this.n - 1) % this.size] : -1; }
  isEmpty() { return this.n === 0; }
  isFull() { return this.n === this.size; }
}`,
    py: `class RingBuffer:
    def __init__(self, size):
        self.a, self.size, self.head, self.n = [0] * size, size, 0, 0
    def push(self, x):
        if self.n == self.size:
            return False
        self.a[(self.head + self.n) % self.size] = x
        self.n += 1
        return True
    def pop(self):
        if not self.n:
            return False
        self.head = (self.head + 1) % self.size
        self.n -= 1
        return True
    def front(self):
        return self.a[self.head] if self.n else -1
    def rear(self):
        return self.a[(self.head + self.n - 1) % self.size] if self.n else -1
    def isEmpty(self):
        return self.n == 0
    def isFull(self):
        return self.n == self.size` },

  // ── 6 · prefix sums ──
  { id: "range-totals", title: "Totals over a range", aka: "Range Sum Query - Immutable", lc: "range-sum-query-immutable", diff: "easy", pattern: "prefix-sums", kind: "design", fn: "RangeTotals",
    statement: ["`RangeTotals(nums)` keeps a list that never changes. `total(lo, hi)` returns the sum of nums[lo] … nums[hi], both included.", "Many totals will be asked, so make each one fast."],
    constraints: ["1 ≤ nums.length ≤ 10⁴", "at most 10⁴ calls"],
    starterJs: "class RangeTotals {\n  constructor(nums) {\n  }\n  total(lo, hi) {}\n}\n", starterPy: "class RangeTotals:\n    def __init__(self, nums):\n        pass\n    def total(self, lo, hi): pass\n",
    tests: [{ ops: ["RangeTotals", "total", "total", "total"], args: [[[3, -1, 4, 2, -5]], [0, 2], [1, 4], [3, 3]], expected: [null, 6, 0, 2] },
      { ops: ["RangeTotals", "total"], args: [[[7]], [0, 0]], expected: [null, 7] },
      { ops: ["RangeTotals", "total", "total"], args: [[[1, 2, 3, 4]], [0, 3], [2, 3]], expected: [null, 10, 7] },
      { ops: ["RangeTotals", "total", "total"], args: [[[-2, 0, 3, -5, 2, -1]], [0, 5], [2, 5]], expected: [null, -3, -1] }],
    idea: ["Once, build pre[i] = the sum of the first i numbers.", "Then the sum from lo to hi is pre[hi + 1] − pre[lo].", "Each total is one subtraction."],
    time: "O(1) per total", space: "O(n)", walk: [W("Add up each time", "O(n) per call", "Loop over the range on every call."), W("Prefix sums", "O(1) per call", "Pay once up front.")],
    js: `class RangeTotals {
  constructor(nums) { this.pre = [0]; for (const x of nums) this.pre.push(this.pre[this.pre.length - 1] + x); }
  total(lo, hi) { return this.pre[hi + 1] - this.pre[lo]; }
}`,
    py: `class RangeTotals:
    def __init__(self, nums):
        self.pre = [0]
        for x in nums:
            self.pre.append(self.pre[-1] + x)
    def total(self, lo, hi):
        return self.pre[hi + 1] - self.pre[lo]` },
  { id: "runs-adding-to-k", title: "Runs that add up to k", aka: "Subarray Sum Equals K", lc: "subarray-sum-equals-k", diff: "medium", pattern: "prefix-sums",
    statement: ["Count the unbroken runs of `nums` (at least one number long) whose numbers add up to exactly `k`. Numbers can be negative."],
    constraints: ["1 ≤ nums.length ≤ 2 · 10⁴"], fn: "runsAddingTo", params: ["nums", "k"],
    tests: [{ args: [[2, 1, 1, 2], 3], expected: 2 }, { args: [[1, -1, 1], 1], expected: 3 }, { args: [[5], 5], expected: 1 }, { args: [[1, 1, 1], 2], expected: 2 }, { args: [[0, 0, 0], 0], expected: 6 }, { args: [[3, 4, 7, 2, -3, 1, 4, 2], 7], expected: 4 }],
    idea: ["Keep a running total, and a table of how many times each running total has appeared (start with 0 once).", "A run ending here adds to k exactly when an earlier running total equals (current − k).", "Add that count, then record the current total."],
    time: "O(n)", space: "O(n)", walk: [W("Every run", "O(n²)", "Sum each start and end."), W("Prefix sums in a table", "O(n)", "Count earlier totals that are k less.")],
    js: `function runsAddingTo(nums, k) {
  const seen = new Map([[0, 1]]);
  let sum = 0, count = 0;
  for (const x of nums) {
    sum += x;
    count += seen.get(sum - k) || 0;
    seen.set(sum, (seen.get(sum) || 0) + 1);
  }
  return count;
}`,
    py: `def runs_adding_to(nums, k):
    seen, total, count = {0: 1}, 0, 0
    for x in nums:
        total += x
        count += seen.get(total - k, 0)
        seen[total] = seen.get(total, 0) + 1
    return count` },

  // ── 7 · linked lists ──
  { id: "turn-a-chain-around", title: "Turn a chain around", aka: "Reverse Linked List", lc: "reverse-linked-list", diff: "easy", pattern: "linked-lists-and-fast-slow-pointers",
    statement: ["You get the first node of a singly linked list (each node has `val` and `next`). Reverse the list and return its new first node.", "Examples write a list as an array."],
    constraints: ["0 ≤ length ≤ 5000"], fn: "reverseChain", params: ["head"], argTypes: ["list"], returnType: "list",
    tests: [{ args: [[1, 2, 3, 4]], expected: [4, 3, 2, 1] }, { args: [[9]], expected: [9] }, { args: [[]], expected: [] }, { args: [[1, 2]], expected: [2, 1] }, { args: [[5, 5, 6]], expected: [6, 5, 5] }],
    idea: ["Walk the list with two pointers: the reversed part so far (prev) and the current node.", "Point the current node back at prev, then step both forward.", "When you fall off the end, prev is the new head."],
    time: "O(n)", space: "O(1)", walk: [W("Copy into an array", "O(n) space", "Collect values and rebuild backwards."), W("Re-point in place", "O(1) space", "Flip each next as you pass it.")],
    js: `function reverseChain(head) {
  let prev = null;
  while (head) { const next = head.next; head.next = prev; prev = head; head = next; }
  return prev;
}`,
    py: `def reverse_chain(head):
    prev = None
    while head:
        head.next, prev, head = prev, head, head.next
    return prev` },
  { id: "drop-from-the-end", title: "Drop the nth node from the end", aka: "Remove Nth Node From End of List", lc: "remove-nth-node-from-end-of-list", diff: "medium", pattern: "linked-lists-and-fast-slow-pointers",
    statement: ["Remove the node that is `n` places from the end of the list (n = 1 is the last node) and return the list's first node."],
    constraints: ["1 ≤ n ≤ length ≤ 30"], fn: "dropFromEnd", params: ["head", "n"], argTypes: ["list", "json"], returnType: "list",
    tests: [{ args: [[10, 20, 30, 40, 50], 2], expected: [10, 20, 30, 50] }, { args: [[1], 1], expected: [] }, { args: [[1, 2], 1], expected: [1] }, { args: [[1, 2], 2], expected: [2] }, { args: [[4, 5, 6], 3], expected: [5, 6] }],
    idea: ["Put a dummy node before the head so removing the first node is no special case.", "Move a fast pointer n steps ahead, then move fast and slow together until fast reaches the last node.", "slow now sits just before the node to remove: skip it."],
    time: "O(n)", space: "O(1)", walk: [W("Count, then walk", "two passes", "Measure the length, then walk to length − n."), W("A gap of n", "one pass", "Two pointers n apart.")],
    js: `function dropFromEnd(head, n) {
  const dummy = { val: 0, next: head };
  let fast = dummy, slow = dummy;
  for (let i = 0; i < n; i++) fast = fast.next;
  while (fast.next) { fast = fast.next; slow = slow.next; }
  slow.next = slow.next.next;
  return dummy.next;
}`,
    py: `def drop_from_end(head, n):
    dummy = ListNode(0, head)
    fast = slow = dummy
    for _ in range(n):
        fast = fast.next
    while fast.next:
        fast, slow = fast.next, slow.next
    slow.next = slow.next.next
    return dummy.next` },

  // ── 8 · binary search ──
  { id: "find-in-sorted", title: "Find a number in a sorted list", aka: "Binary Search", lc: "binary-search", diff: "easy", pattern: "binary-search",
    statement: ["`nums` is sorted from smallest to largest with no repeats. Return the position of `target`, or −1 if it isn't there.", "Aim for O(log n)."],
    constraints: ["1 ≤ nums.length ≤ 10⁴"], fn: "findSorted", params: ["nums", "target"],
    tests: [{ args: [[-4, 0, 3, 8, 12], 8], expected: 3 }, { args: [[-4, 0, 3, 8, 12], 2], expected: -1 }, { args: [[5], 5], expected: 0 }, { args: [[5], 6], expected: -1 }, { args: [[1, 2, 3, 4, 5, 6], 1], expected: 0 }, { args: [[1, 2, 3, 4, 5, 6], 6], expected: 5 }],
    idea: ["Keep a range [lo, hi] that must contain the target if it's there.", "Look at the middle: if it's smaller than the target, the target is to the right; if larger, to the left.", "Halve until found or the range is empty."],
    time: "O(log n)", space: "O(1)", walk: [W("Scan", "O(n)", "Check each number."), W("Halve the range", "O(log n)", "Every look discards half.")],
    js: `function findSorted(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;
  }
  return -1;
}`,
    py: `def find_sorted(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1` },
  { id: "smallest-after-a-turn", title: "Smallest in a turned list", aka: "Find Minimum in Rotated Sorted Array", lc: "find-minimum-in-rotated-sorted-array", diff: "medium", pattern: "binary-search",
    statement: ["A sorted list of distinct numbers was turned: some front part was moved to the back (e.g. 1 2 3 4 5 → 3 4 5 1 2). Return its smallest number in O(log n)."],
    constraints: ["1 ≤ nums.length ≤ 5000", "all numbers distinct"], fn: "smallestTurned", params: ["nums"],
    tests: [{ args: [[6, 8, 9, 1, 3]], expected: 1 }, { args: [[2, 4, 6, 8]], expected: 2 }, { args: [[7]], expected: 7 }, { args: [[2, 1]], expected: 1 }, { args: [[4, 5, 6, 7, 0, 1, 2]], expected: 0 }, { args: [[11, 13, 15, 17]], expected: 11 }],
    idea: ["Compare the middle with the last number.", "If the middle is bigger, the turn (and the smallest) is to its right; otherwise the smallest is at the middle or to its left.", "Shrink until one number is left."],
    time: "O(log n)", space: "O(1)", walk: [W("Scan", "O(n)", "Take the minimum."), W("Binary search against the end", "O(log n)", "The last number tells you which side the turn is on.")],
    js: `function smallestTurned(nums) {
  let lo = 0, hi = nums.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] > nums[hi]) lo = mid + 1; else hi = mid;
  }
  return nums[lo];
}`,
    py: `def smallest_turned(nums):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1
        else:
            hi = mid
    return nums[lo]` },

  // ── 9 · sorting ──
  { id: "squares-in-order", title: "Squares in order", aka: "Squares of a Sorted Array", lc: "squares-of-a-sorted-array", diff: "easy", pattern: "sorting",
    statement: ["`nums` is sorted, and may hold negatives. Return the squares of its numbers, sorted from smallest to largest, in O(n)."],
    constraints: ["1 ≤ nums.length ≤ 10⁴"], fn: "squaresInOrder", params: ["nums"],
    tests: [{ args: [[-5, -2, 0, 3, 4]], expected: [0, 4, 9, 16, 25] }, { args: [[1, 2, 3]], expected: [1, 4, 9] }, { args: [[-3]], expected: [9] }, { args: [[-4, -1]], expected: [1, 16] }, { args: [[-7, -3, 2, 3, 11]], expected: [4, 9, 9, 49, 121] }],
    idea: ["The biggest square is at one of the two ends.", "Compare the ends, write the larger square at the back of the answer, and move that end inward.", "Fill the answer from the back."],
    time: "O(n)", space: "O(n)", walk: [W("Square, then sort", "O(n log n)", "Simple, but sorts again."), W("Two pointers from the ends", "O(n)", "Use the order already there.")],
    js: `function squaresInOrder(nums) {
  const out = new Array(nums.length);
  let i = 0, j = nums.length - 1;
  for (let w = nums.length - 1; w >= 0; w--) {
    if (Math.abs(nums[i]) > Math.abs(nums[j])) out[w] = nums[i] * nums[i++];
    else out[w] = nums[j] * nums[j--];
  }
  return out;
}`,
    py: `def squares_in_order(nums):
    out, i, j = [0] * len(nums), 0, len(nums) - 1
    for w in range(len(nums) - 1, -1, -1):
        if abs(nums[i]) > abs(nums[j]):
            out[w] = nums[i] * nums[i]
            i += 1
        else:
            out[w] = nums[j] * nums[j]
            j -= 1
    return out` },
  { id: "kth-largest", title: "The kth largest", aka: "Kth Largest Element in an Array", lc: "kth-largest-element-in-an-array", diff: "medium", pattern: "sorting",
    statement: ["Return the kth largest number in `nums` (k = 1 is the largest). Repeats count separately."],
    constraints: ["1 ≤ k ≤ nums.length ≤ 10⁵"], fn: "kthLargest", params: ["nums", "k"],
    tests: [{ args: [[7, 2, 9, 4, 5], 2], expected: 7 }, { args: [[3, 3, 3], 3], expected: 3 }, { args: [[1], 1], expected: 1 }, { args: [[3, 2, 1, 5, 6, 4], 2], expected: 5 }, { args: [[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], expected: 4 }, { args: [[-1, -2], 1], expected: -1 }],
    idea: ["Quickselect: pick a pivot and split the list into bigger, equal and smaller parts.", "Only one part can hold the kth largest — recurse into it.", "On average each step throws away half."],
    time: "O(n) average", space: "O(n)", walk: [W("Sort", "O(n log n)", "Sort descending, take position k − 1."), W("Quickselect", "O(n) average", "Partition and keep only the side that matters.")],
    js: `function kthLargest(nums, k) {
  const pivot = nums[nums.length >> 1];
  const big = nums.filter(x => x > pivot), same = nums.filter(x => x === pivot), small = nums.filter(x => x < pivot);
  if (k <= big.length) return kthLargest(big, k);
  if (k <= big.length + same.length) return pivot;
  return kthLargest(small, k - big.length - same.length);
}`,
    py: `def kth_largest(nums, k):
    pivot = nums[len(nums) // 2]
    big = [x for x in nums if x > pivot]
    same = [x for x in nums if x == pivot]
    if k <= len(big):
        return kth_largest(big, k)
    if k <= len(big) + len(same):
        return pivot
    return kth_largest([x for x in nums if x < pivot], k - len(big) - len(same))` },

  // ── 10 · intervals ──
  { id: "no-clashes", title: "Can you attend every meeting?", aka: "Meeting Rooms", lc: "meeting-rooms", diff: "easy", pattern: "intervals",
    statement: ["Each meeting is [start, end]. One meeting ending at the minute another starts is fine. Can one person attend them all?"],
    constraints: ["0 ≤ meetings.length ≤ 10⁴"], fn: "noClashes", params: ["meetings"],
    tests: [{ args: [[[9, 10], [13, 15], [10, 12]]], expected: true }, { args: [[[9, 11], [10, 12]]], expected: false }, { args: [[]], expected: true }, { args: [[[1, 5]]], expected: true }, { args: [[[0, 30], [5, 10], [15, 20]]], expected: false }, { args: [[[5, 8], [8, 9]]], expected: true }],
    idea: ["Sort meetings by start time.", "Any clash must then be between neighbours: a meeting starting before the previous one ends.", "Check each neighbour pair."],
    time: "O(n log n)", space: "O(1)", walk: [W("Every pair", "O(n²)", "Compare each meeting with each other."), W("Sort by start", "O(n log n)", "Only neighbours can clash.")],
    js: `function noClashes(meetings) {
  const m = [...meetings].sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < m.length; i++) if (m[i][0] < m[i - 1][1]) return false;
  return true;
}`,
    py: `def no_clashes(meetings):
    m = sorted(meetings)
    return all(m[i][0] >= m[i - 1][1] for i in range(1, len(m)))` },
  { id: "merge-overlaps", title: "Merge overlapping stretches", aka: "Merge Intervals", lc: "merge-intervals", diff: "medium", pattern: "intervals",
    statement: ["Each stretch is [start, end]. Merge every group of stretches that overlap or touch, and return the merged stretches sorted by start."],
    constraints: ["1 ≤ stretches.length ≤ 10⁴"], fn: "mergeOverlaps", params: ["stretches"],
    tests: [{ args: [[[5, 7], [1, 3], [2, 4], [8, 9]]], expected: [[1, 4], [5, 7], [8, 9]] }, { args: [[[1, 4], [4, 6]]], expected: [[1, 6]] }, { args: [[[2, 3]]], expected: [[2, 3]] }, { args: [[[1, 10], [2, 3], [4, 5]]], expected: [[1, 10]] }, { args: [[[6, 8], [1, 9], [2, 4], [4, 7]]], expected: [[1, 9]] }],
    idea: ["Sort by start.", "Walk them: if a stretch starts at or before the last merged one's end, stretch that end; otherwise start a new merged stretch."],
    time: "O(n log n)", space: "O(n)", walk: [W("Merge until nothing changes", "O(n²)", "Repeatedly look for any overlapping pair."), W("Sort, then sweep", "O(n log n)", "Overlaps become neighbours.")],
    js: `function mergeOverlaps(stretches) {
  const s = [...stretches].sort((a, b) => a[0] - b[0]), out = [];
  for (const [a, b] of s) {
    if (out.length && a <= out[out.length - 1][1]) out[out.length - 1][1] = Math.max(out[out.length - 1][1], b);
    else out.push([a, b]);
  }
  return out;
}`,
    py: `def merge_overlaps(stretches):
    out = []
    for a, b in sorted(stretches):
        if out and a <= out[-1][1]:
            out[-1][1] = max(out[-1][1], b)
        else:
            out.append([a, b])
    return out` },

  // ── 11 · bit manipulation ──
  { id: "the-odd-one-out", title: "The one without a twin", aka: "Single Number", lc: "single-number", diff: "easy", pattern: "bit-manipulation",
    statement: ["Every number in `nums` appears twice except one. Return that one, using constant extra space."],
    constraints: ["1 ≤ nums.length ≤ 3 · 10⁴ (odd)"], fn: "oddOneOut", params: ["nums"],
    tests: [{ args: [[3, 8, 3]], expected: 8 }, { args: [[5, 1, 2, 1, 2]], expected: 5 }, { args: [[42]], expected: 42 }, { args: [[-1, -1, -7]], expected: -7 }, { args: [[0, 9, 9]], expected: 0 }],
    idea: ["XOR of a number with itself is 0, and XOR with 0 changes nothing.", "XOR everything together: the twins cancel out and the single number is left."],
    time: "O(n)", space: "O(1)", walk: [W("Count in a table", "O(n) space", "Find the count of 1."), W("XOR everything", "O(1) space", "Pairs cancel.")],
    js: "function oddOneOut(nums) {\n  return nums.reduce((a, b) => a ^ b, 0);\n}",
    py: `def odd_one_out(nums):
    x = 0
    for n in nums:
        x ^= n
    return x` },
  { id: "the-one-not-in-three", title: "The one not in a trio", aka: "Single Number II", lc: "single-number-ii", diff: "medium", pattern: "bit-manipulation",
    statement: ["Every number in `nums` appears three times except one, which appears once. Return it with constant extra space. Numbers fit in 32 bits and may be negative."],
    constraints: ["1 ≤ nums.length ≤ 3 · 10⁴"], fn: "notInATrio", params: ["nums"],
    tests: [{ args: [[4, 6, 4, 4]], expected: 6 }, { args: [[0, 1, 0, 1, 0, 1, 99]], expected: 99 }, { args: [[7]], expected: 7 }, { args: [[-2, -2, 1, -2]], expected: 1 }, { args: [[5, 5, 5, -9]], expected: -9 }],
    idea: ["Look at one bit position at a time and count how many numbers have it set.", "Trios add multiples of three; whatever is left over (count mod 3) is the single number's bit.", "Rebuild the number from those bits (bit 31 is the sign)."],
    time: "O(32 · n)", space: "O(1)", walk: [W("Count in a table", "O(n) space", "Find the count of 1."), W("Count bits mod 3", "O(1) space", "Each bit position on its own.")],
    js: `function notInATrio(nums) {
  let out = 0;
  for (let b = 0; b < 32; b++) {
    let c = 0;
    for (const x of nums) c += (x >> b) & 1;
    if (c % 3) out |= 1 << b;
  }
  return out;
}`,
    py: `def not_in_a_trio(nums):
    out = 0
    for b in range(32):
        if sum((x >> b) & 1 for x in nums) % 3:
            out |= 1 << b
    return out - (1 << 32) if out >= 1 << 31 else out` },

  // ── 12 · trees ──
  { id: "how-deep", title: "How deep is the tree", aka: "Maximum Depth of Binary Tree", lc: "maximum-depth-of-binary-tree", diff: "easy", pattern: "trees-and-tree-traversal",
    statement: ["Return the number of nodes on the longest path from the root down to a leaf. An empty tree has depth 0.", "Trees are written level by level, with null for a missing child."],
    constraints: ["0 ≤ nodes ≤ 10⁴"], fn: "treeDepth", params: ["root"], argTypes: ["tree"],
    tests: [{ args: [[5, 3, 8, null, null, 7, 9]], expected: 3 }, { args: [[1, null, 2]], expected: 2 }, { args: [[]], expected: 0 }, { args: [[1]], expected: 1 }, { args: [[1, 2, null, 3, null, 4]], expected: 4 }],
    idea: ["The depth of a tree is one more than the deeper of its two subtrees.", "An empty tree is 0 — that stops the recursion."],
    time: "O(n)", space: "O(height)", walk: [W("Level by level", "O(n)", "Count the levels with a queue."), W("Recursion", "O(n)", "1 + max(left, right).")],
    js: `function treeDepth(root) {
  return root ? 1 + Math.max(treeDepth(root.left), treeDepth(root.right)) : 0;
}`,
    py: `def tree_depth(root):
    return 1 + max(tree_depth(root.left), tree_depth(root.right)) if root else 0` },
  { id: "level-by-level", title: "Read a tree level by level", aka: "Binary Tree Level Order Traversal", lc: "binary-tree-level-order-traversal", diff: "medium", pattern: "trees-and-tree-traversal",
    statement: ["Return the tree's values level by level: a list per level, left to right."],
    constraints: ["0 ≤ nodes ≤ 2000"], fn: "levelByLevel", params: ["root"], argTypes: ["tree"],
    tests: [{ args: [[5, 3, 8, null, null, 7, 9]], expected: [[5], [3, 8], [7, 9]] }, { args: [[1]], expected: [[1]] }, { args: [[]], expected: [] }, { args: [[1, 2, 3, 4, 5]], expected: [[1], [2, 3], [4, 5]] }, { args: [[1, null, 2, null, 3]], expected: [[1], [2], [3]] }],
    idea: ["Use a queue holding one level at a time.", "Take every node of the current level, record their values, and queue their children.", "Repeat until the queue is empty."],
    time: "O(n)", space: "O(n)", walk: [W("Depth-first with a level number", "O(n)", "Recurse, appending to the list for each depth."), W("Breadth-first queue", "O(n)", "Process exactly one level per round.")],
    js: `function levelByLevel(root) {
  const out = [];
  let level = root ? [root] : [];
  while (level.length) {
    out.push(level.map(n => n.val));
    level = level.flatMap(n => [n.left, n.right].filter(Boolean));
  }
  return out;
}`,
    py: `def level_by_level(root):
    out, level = [], [root] if root else []
    while level:
        out.append([n.val for n in level])
        level = [c for n in level for c in (n.left, n.right) if c]
    return out` },

  // ── 13 · binary search trees ──
  { id: "bst-range-total", title: "Total of a range in a search tree", aka: "Range Sum of BST", lc: "range-sum-of-bst", diff: "easy", pattern: "binary-search-trees-and-balanced-trees",
    statement: ["In a binary search tree, everything left of a node is smaller and everything right is larger. Return the sum of all values between `lo` and `hi`, both included."],
    constraints: ["1 ≤ nodes ≤ 2 · 10⁴", "values distinct"], fn: "rangeTotal", params: ["root", "lo", "hi"], argTypes: ["tree", "json", "json"],
    tests: [{ args: [[8, 4, 12, 2, 6, null, 15], 5, 12], expected: 26 }, { args: [[8, 4, 12], 1, 3], expected: 0 }, { args: [[5], 5, 5], expected: 5 }, { args: [[10, 5, 15, 3, 7, null, 18], 7, 15], expected: 32 }, { args: [[10, 5, 15, 3, 7, 13, 18, 1, null, 6], 6, 10], expected: 23 }],
    idea: ["At a node below lo, only its right side can hold values in range; above hi, only its left side.", "Otherwise count the node and look both ways.", "This skips whole subtrees that can't matter."],
    time: "O(n) worst", space: "O(height)", walk: [W("Visit every node", "O(n)", "Sum those in range."), W("Prune with the order", "often far less", "Skip sides that can't be in range.")],
    js: `function rangeTotal(root, lo, hi) {
  if (!root) return 0;
  if (root.val < lo) return rangeTotal(root.right, lo, hi);
  if (root.val > hi) return rangeTotal(root.left, lo, hi);
  return root.val + rangeTotal(root.left, lo, hi) + rangeTotal(root.right, lo, hi);
}`,
    py: `def range_total(root, lo, hi):
    if not root:
        return 0
    if root.val < lo:
        return range_total(root.right, lo, hi)
    if root.val > hi:
        return range_total(root.left, lo, hi)
    return root.val + range_total(root.left, lo, hi) + range_total(root.right, lo, hi)` },
  { id: "is-a-search-tree", title: "Is it really a search tree?", aka: "Validate Binary Search Tree", lc: "validate-binary-search-tree", diff: "medium", pattern: "binary-search-trees-and-balanced-trees",
    statement: ["Return true if the tree is a valid binary search tree: for every node, all values in its left subtree are smaller and all in its right subtree are larger."],
    constraints: ["1 ≤ nodes ≤ 10⁴"], fn: "isSearchTree", params: ["root"], argTypes: ["tree"],
    explain: ["", "4 sits in 6's right subtree but is smaller than 6."],
    tests: [{ args: [[6, 3, 9, 1, 4]], expected: true }, { args: [[6, 3, 9, null, null, 4, 10]], expected: false }, { args: [[1]], expected: true }, { args: [[2, 2, 2]], expected: false }, { args: [[5, 1, 4, null, null, 3, 6]], expected: false }, { args: [[10, 5, 15, null, null, 12, 20]], expected: true }],
    idea: ["Checking each node only against its children isn't enough — a deep node must respect every ancestor.", "Pass down the allowed range (low, high): going left lowers high, going right raises low.", "Every node must fall strictly inside its range."],
    time: "O(n)", space: "O(height)", walk: [W("Compare with children only", "wrong", "Misses a grandchild on the wrong side."), W("Carry a range down", "O(n)", "Each node checks against all its ancestors at once.")],
    js: `function isSearchTree(root, low = -Infinity, high = Infinity) {
  if (!root) return true;
  if (root.val <= low || root.val >= high) return false;
  return isSearchTree(root.left, low, root.val) && isSearchTree(root.right, root.val, high);
}`,
    py: `def is_search_tree(root, low=float("-inf"), high=float("inf")):
    if not root:
        return True
    if not low < root.val < high:
        return False
    return is_search_tree(root.left, low, root.val) and is_search_tree(root.right, root.val, high)` },

  // ── 14 · heaps ──
  { id: "smash-the-stones", title: "Smash the two heaviest", aka: "Last Stone Weight", lc: "last-stone-weight", diff: "easy", pattern: "heaps-and-priority-queues",
    statement: ["Each turn, take the two heaviest stones x ≤ y. If they weigh the same both vanish; otherwise a stone of y − x is left.", "When at most one stone is left, return its weight (0 if none)."],
    constraints: ["1 ≤ stones.length ≤ 30"], fn: "lastStone", params: ["stones"],
    tests: [{ args: [[3, 7, 2, 5]], expected: 1 }, { args: [[4]], expected: 4 }, { args: [[6, 6]], expected: 0 }, { args: [[2, 7, 4, 1, 8, 1]], expected: 1 }, { args: [[10, 4, 4]], expected: 2 }],
    idea: ["You always need the two heaviest — that's a max-heap's job.", "Pop two, push back the difference if any, repeat."],
    time: "O(n log n)", space: "O(n)", walk: [W("Sort every turn", "O(n² log n)", "Re-sort after each smash."), W("A max-heap", "O(n log n)", "Each pop and push is log n.")],
    js: `function lastStone(stones) {
  const s = [...stones];
  while (s.length > 1) {
    s.sort((a, b) => a - b);
    const y = s.pop(), x = s.pop();
    if (y > x) s.push(y - x);
  }
  return s[0] || 0;
}`,
    py: `import heapq
def last_stone(stones):
    h = [-s for s in stones]
    heapq.heapify(h)
    while len(h) > 1:
        y, x = -heapq.heappop(h), -heapq.heappop(h)
        if y > x:
            heapq.heappush(h, x - y)
    return -h[0] if h else 0` },
  { id: "nearest-points", title: "The k nearest points", aka: "K Closest Points to Origin", lc: "k-closest-points-to-origin", diff: "medium", pattern: "heaps-and-priority-queues",
    statement: ["Return the `k` points closest to (0, 0), measured as straight-line distance. Any order is fine; there are no ties at the cut."],
    constraints: ["1 ≤ k ≤ points.length ≤ 10⁴"], fn: "nearestPoints", params: ["points", "k"], compare: "unordered",
    tests: [{ args: [[[3, 4], [1, -1], [-2, 2]], 2], expected: [[1, -1], [-2, 2]] }, { args: [[[5, 5]], 1], expected: [[5, 5]] }, { args: [[[1, 3], [-2, 2]], 1], expected: [[-2, 2]] }, { args: [[[3, 3], [5, -1], [-2, 4]], 2], expected: [[3, 3], [-2, 4]] }, { args: [[[0, 1], [1, 0], [2, 2], [-3, 0]], 3], expected: [[0, 1], [1, 0], [2, 2]] }],
    idea: ["Compare squared distances — no square roots needed.", "Keep a max-heap of the k nearest so far; a nearer point pushes out the farthest.", "(Sorting all points by distance is simpler and fine for small inputs.)"],
    time: "O(n log k)", space: "O(k)", walk: [W("Sort by distance", "O(n log n)", "Take the first k."), W("A heap of size k", "O(n log k)", "Only k points are ever kept.")],
    js: `function nearestPoints(points, k) {
  const d = ([x, y]) => x * x + y * y;
  return [...points].sort((a, b) => d(a) - d(b)).slice(0, k);
}`,
    py: `import heapq
def nearest_points(points, k):
    return heapq.nsmallest(k, points, key=lambda p: p[0] * p[0] + p[1] * p[1])` },
];
