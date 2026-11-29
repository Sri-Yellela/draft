# Playground review — problems v1

> Draft content for the owner's review (cdx-03b). Nothing is served until `content/playground/approvals.json` lists version 1. Every statement is draft's own; the classic name is only for the Practice elsewhere link. Each solution passes every test in JavaScript and Python (`node scripts/playground/checkProblems.mjs`).

## 1. Pair that adds to a target — easy · arrays-and-hashing

_Classic: Two Sum_

You get a list of whole numbers `nums` and a number `target`. Exactly two different positions hold numbers that add up to `target`.

Return those two positions, smaller first.

- `nums = [4, 10, 5, 1], target = 9` → `[0, 2]` — 4 + 5 = 9, at positions 0 and 2.
- `nums = [6, 6], target = 12` → `[0, 1]`

**Solution** (O(n) time, O(n) space): Walk the list once, keeping a table from each number seen to its position. For each number, work out the partner it needs (target − number). If the partner is already in the table, you have the pair; otherwise store the number.

Walk: Every pair (O(n²)) → One pass with a table (O(n)) · 6 tests

## 2. Sort words into anagram groups — medium · arrays-and-hashing

_Classic: Group Anagrams_

Two words are anagrams when one is the other's letters rearranged. Given a list of lowercase words, gather them into groups of anagrams.

Return the groups in any order; the words inside a group may be in any order too.

- `words = ["note", "tone", "cat", "act", "dog"]` → `[["note", "tone"], ["cat", "act"], ["dog"]]`
- `words = [""]` → `[[""]]`

**Solution** (O(n · k log k) time, O(n · k) space): Anagrams share the same letters, so give each word a key: its letters sorted. Put each word in a table under its key. The table's lists are the groups.

Walk: Compare every pair (O(n² · k)) → Group by sorted key (O(n · k log k)) · 5 tests

## 3. Reads the same both ways — easy · two-pointers

_Classic: Valid Palindrome_

Ignore everything that isn't a letter or a digit, and treat capitals as small letters. Does the text read the same forwards and backwards?

Return true or false.

- `s = "Step on no pets!"` → `true`
- `s = "Not a match"` → `false`

**Solution** (O(n) time, O(1) space): Put one pointer at each end. Skip anything that isn't a letter or digit; compare the two characters in lower case. Move both inward; any mismatch means false.

Walk: Clean and reverse (O(n) space) → Two pointers (O(1) space) · 6 tests

## 4. The biggest tank between two walls — medium · two-pointers

_Classic: Container With Most Water_

`heights[i]` is the height of a wall standing at position i. Pick two walls; the water between them fills to the shorter wall's height, across the distance between them.

Return the most water any two walls can hold.

- `heights = [2, 7, 3, 5, 4, 6, 2, 3, 8]` → `49` — Walls at 1 and 8 (heights 7 and 8): 7 × 7 = 49.
- `heights = [1, 1]` → `1`

**Solution** (O(n) time, O(1) space): Start with the widest pair: the first and last walls. The shorter wall limits the water, so moving the taller one inward can never help — move the shorter one. Keep the best area seen until the pointers meet.

Walk: Every pair (O(n²)) → Squeeze from both ends (O(n)) · 6 tests

## 5. Best day to buy and sell — easy · sliding-window

_Classic: Best Time to Buy and Sell Stock_

`prices[d]` is a price on day d. You may buy once and sell once, on a later day.

Return the most profit you can make, or 0 if no trade makes money.

- `prices = [8, 2, 6, 3, 9, 4]` → `7` — Buy at 2 (day 1), sell at 9 (day 4).
- `prices = [9, 7, 5, 1]` → `0`

**Solution** (O(n) time, O(1) space): Walk the days once, remembering the cheapest price so far. Each day, selling today earns today's price minus that cheapest price. Keep the best of those.

Walk: Every buy and sell day (O(n²)) → Cheapest so far (O(n)) · 6 tests

## 6. Longest run with no repeats — medium · sliding-window

_Classic: Longest Substring Without Repeating Characters_

Find the length of the longest unbroken stretch of `s` in which no character appears twice.

- `s = "forward"` → `5` — "ward" is the longest stretch with no repeat.
- `s = "zzzz"` → `1`

**Solution** (O(n) time, O(k) space): Keep a window [start, i] with no repeats and a table of each character's last position. When s[i] was last seen inside the window, move start just past that place. The answer is the widest window seen.

Walk: Every stretch (O(n³)) → Sliding window (O(n)) · 7 tests

## 7. Balanced brackets — easy · stacks-and-monotonic-stacks

_Classic: Valid Parentheses_

The text holds only the characters ( ) [ ] { }. It is balanced when every opener is closed by the same kind, in the right order.

Return true if it is balanced.

- `s = "{[()]}"` → `true`
- `s = "([)]"` → `false`

**Solution** (O(n) time, O(n) space): Push each opener on a stack. On a closer, the stack's top must be its matching opener — pop it, or fail. Balanced when the stack ends empty.

Walk: Remove pairs repeatedly (O(n²)) → A stack (O(n)) · 7 tests

## 8. Days until a warmer day — medium · stacks-and-monotonic-stacks

_Classic: Daily Temperatures_

`temps[d]` is the temperature on day d. For each day, how many days do you wait for a warmer one?

Return a list of those waits; use 0 when no warmer day comes.

- `temps = [60, 62, 58, 59, 65, 61]` → `[1, 3, 1, 1, 0, 0]`
- `temps = [50, 50, 50]` → `[0, 0, 0]`

**Solution** (O(n) time, O(n) space): Keep a stack of days still waiting, their temperatures falling from bottom to top. When today is warmer than the top day, that day's wait is over: pop it and record today − that day. Then push today.

Walk: Look ahead from each day (O(n²)) → Monotonic stack (O(n)) · 5 tests

## 9. How long until your tickets — easy · queues-and-ring-buffers

_Classic: Time Needed to Buy Tickets_

People stand in a line; person i wants `tickets[i]` tickets. Each second the person at the front buys one ticket, then goes to the back if they want more (or leaves).

How many seconds pass until person `k` has all their tickets?

- `tickets = [2, 3, 2], k = 2` → `6`
- `tickets = [5, 1, 1, 1], k = 0` → `8`

**Solution** (O(n) time, O(1) space): Anyone before k buys at most tickets[k] tickets by the time k finishes. Anyone after k buys at most tickets[k] − 1. Add those up — no need to act the line out.

Walk: Act out the queue (O(n · max)) → Count each person's share (O(n)) · 5 tests

## 10. Build a ring buffer — medium · queues-and-ring-buffers

_Classic: Design Circular Queue_

Build a fixed-size queue that wraps around: `RingBuffer(size)`, `push(x)` (false when full), `pop()` (false when empty), `front()` and `rear()` (−1 when empty), `isEmpty()`, `isFull()`.

Every operation should take constant time.

- `RingBuffer(2) → push(5) → push(6) → push(7) → rear() → isFull() → pop() → push(8) → rear()` → `[null, true, true, false, 6, true, true, true, 8]`
- `RingBuffer(1) → pop() → front() → isEmpty()` → `[null, false, -1, true]`

**Solution** (O(1) each time, O(size) space): Keep an array of the given size, the index of the front, and a count. The rear sits at (front + count − 1) mod size; a push writes one past it. Popping just moves front forward (mod size).

Walk: A shifting array (O(n) pop) → Wrap-around indices (O(1)) · 4 tests

## 11. Totals over a range — easy · prefix-sums

_Classic: Range Sum Query - Immutable_

`RangeTotals(nums)` keeps a list that never changes. `total(lo, hi)` returns the sum of nums[lo] … nums[hi], both included.

Many totals will be asked, so make each one fast.

- `RangeTotals([3, -1, 4, 2, -5]) → total(0, 2) → total(1, 4) → total(3, 3)` → `[null, 6, 0, 2]`
- `RangeTotals([7]) → total(0, 0)` → `[null, 7]`

**Solution** (O(1) per total time, O(n) space): Once, build pre[i] = the sum of the first i numbers. Then the sum from lo to hi is pre[hi + 1] − pre[lo]. Each total is one subtraction.

Walk: Add up each time (O(n) per call) → Prefix sums (O(1) per call) · 4 tests

## 12. Runs that add up to k — medium · prefix-sums

_Classic: Subarray Sum Equals K_

Count the unbroken runs of `nums` (at least one number long) whose numbers add up to exactly `k`. Numbers can be negative.

- `nums = [2, 1, 1, 2], k = 3` → `2`
- `nums = [1, -1, 1], k = 1` → `3`

**Solution** (O(n) time, O(n) space): Keep a running total, and a table of how many times each running total has appeared (start with 0 once). A run ending here adds to k exactly when an earlier running total equals (current − k). Add that count, then record the current total.

Walk: Every run (O(n²)) → Prefix sums in a table (O(n)) · 6 tests

## 13. Turn a chain around — easy · linked-lists-and-fast-slow-pointers

_Classic: Reverse Linked List_

You get the first node of a singly linked list (each node has `val` and `next`). Reverse the list and return its new first node.

Examples write a list as an array.

- `head = [1, 2, 3, 4]` → `[4, 3, 2, 1]`
- `head = [9]` → `[9]`

**Solution** (O(n) time, O(1) space): Walk the list with two pointers: the reversed part so far (prev) and the current node. Point the current node back at prev, then step both forward. When you fall off the end, prev is the new head.

Walk: Copy into an array (O(n) space) → Re-point in place (O(1) space) · 5 tests

## 14. Drop the nth node from the end — medium · linked-lists-and-fast-slow-pointers

_Classic: Remove Nth Node From End of List_

Remove the node that is `n` places from the end of the list (n = 1 is the last node) and return the list's first node.

- `head = [10, 20, 30, 40, 50], n = 2` → `[10, 20, 30, 50]`
- `head = [1], n = 1` → `[]`

**Solution** (O(n) time, O(1) space): Put a dummy node before the head so removing the first node is no special case. Move a fast pointer n steps ahead, then move fast and slow together until fast reaches the last node. slow now sits just before the node to remove: skip it.

Walk: Count, then walk (two passes) → A gap of n (one pass) · 5 tests

## 15. Find a number in a sorted list — easy · binary-search

_Classic: Binary Search_

`nums` is sorted from smallest to largest with no repeats. Return the position of `target`, or −1 if it isn't there.

Aim for O(log n).

- `nums = [-4, 0, 3, 8, 12], target = 8` → `3`
- `nums = [-4, 0, 3, 8, 12], target = 2` → `-1`

**Solution** (O(log n) time, O(1) space): Keep a range [lo, hi] that must contain the target if it's there. Look at the middle: if it's smaller than the target, the target is to the right; if larger, to the left. Halve until found or the range is empty.

Walk: Scan (O(n)) → Halve the range (O(log n)) · 6 tests

## 16. Smallest in a turned list — medium · binary-search

_Classic: Find Minimum in Rotated Sorted Array_

A sorted list of distinct numbers was turned: some front part was moved to the back (e.g. 1 2 3 4 5 → 3 4 5 1 2). Return its smallest number in O(log n).

- `nums = [6, 8, 9, 1, 3]` → `1`
- `nums = [2, 4, 6, 8]` → `2`

**Solution** (O(log n) time, O(1) space): Compare the middle with the last number. If the middle is bigger, the turn (and the smallest) is to its right; otherwise the smallest is at the middle or to its left. Shrink until one number is left.

Walk: Scan (O(n)) → Binary search against the end (O(log n)) · 6 tests

## 17. Squares in order — easy · sorting

_Classic: Squares of a Sorted Array_

`nums` is sorted, and may hold negatives. Return the squares of its numbers, sorted from smallest to largest, in O(n).

- `nums = [-5, -2, 0, 3, 4]` → `[0, 4, 9, 16, 25]`
- `nums = [1, 2, 3]` → `[1, 4, 9]`

**Solution** (O(n) time, O(n) space): The biggest square is at one of the two ends. Compare the ends, write the larger square at the back of the answer, and move that end inward. Fill the answer from the back.

Walk: Square, then sort (O(n log n)) → Two pointers from the ends (O(n)) · 5 tests

## 18. The kth largest — medium · sorting

_Classic: Kth Largest Element in an Array_

Return the kth largest number in `nums` (k = 1 is the largest). Repeats count separately.

- `nums = [7, 2, 9, 4, 5], k = 2` → `7`
- `nums = [3, 3, 3], k = 3` → `3`

**Solution** (O(n) average time, O(n) space): Quickselect: pick a pivot and split the list into bigger, equal and smaller parts. Only one part can hold the kth largest — recurse into it. On average each step throws away half.

Walk: Sort (O(n log n)) → Quickselect (O(n) average) · 6 tests

## 19. Can you attend every meeting? — easy · intervals

_Classic: Meeting Rooms_

Each meeting is [start, end]. One meeting ending at the minute another starts is fine. Can one person attend them all?

- `meetings = [[9, 10], [13, 15], [10, 12]]` → `true`
- `meetings = [[9, 11], [10, 12]]` → `false`

**Solution** (O(n log n) time, O(1) space): Sort meetings by start time. Any clash must then be between neighbours: a meeting starting before the previous one ends. Check each neighbour pair.

Walk: Every pair (O(n²)) → Sort by start (O(n log n)) · 6 tests

## 20. Merge overlapping stretches — medium · intervals

_Classic: Merge Intervals_

Each stretch is [start, end]. Merge every group of stretches that overlap or touch, and return the merged stretches sorted by start.

- `stretches = [[5, 7], [1, 3], [2, 4], [8, 9]]` → `[[1, 4], [5, 7], [8, 9]]`
- `stretches = [[1, 4], [4, 6]]` → `[[1, 6]]`

**Solution** (O(n log n) time, O(n) space): Sort by start. Walk them: if a stretch starts at or before the last merged one's end, stretch that end; otherwise start a new merged stretch.

Walk: Merge until nothing changes (O(n²)) → Sort, then sweep (O(n log n)) · 5 tests

## 21. The one without a twin — easy · bit-manipulation

_Classic: Single Number_

Every number in `nums` appears twice except one. Return that one, using constant extra space.

- `nums = [3, 8, 3]` → `8`
- `nums = [5, 1, 2, 1, 2]` → `5`

**Solution** (O(n) time, O(1) space): XOR of a number with itself is 0, and XOR with 0 changes nothing. XOR everything together: the twins cancel out and the single number is left.

Walk: Count in a table (O(n) space) → XOR everything (O(1) space) · 5 tests

## 22. The one not in a trio — medium · bit-manipulation

_Classic: Single Number II_

Every number in `nums` appears three times except one, which appears once. Return it with constant extra space. Numbers fit in 32 bits and may be negative.

- `nums = [4, 6, 4, 4]` → `6`
- `nums = [0, 1, 0, 1, 0, 1, 99]` → `99`

**Solution** (O(32 · n) time, O(1) space): Look at one bit position at a time and count how many numbers have it set. Trios add multiples of three; whatever is left over (count mod 3) is the single number's bit. Rebuild the number from those bits (bit 31 is the sign).

Walk: Count in a table (O(n) space) → Count bits mod 3 (O(1) space) · 5 tests

## 23. How deep is the tree — easy · trees-and-tree-traversal

_Classic: Maximum Depth of Binary Tree_

Return the number of nodes on the longest path from the root down to a leaf. An empty tree has depth 0.

Trees are written level by level, with null for a missing child.

- `root = [5, 3, 8, null, null, 7, 9]` → `3`
- `root = [1, null, 2]` → `2`

**Solution** (O(n) time, O(height) space): The depth of a tree is one more than the deeper of its two subtrees. An empty tree is 0 — that stops the recursion.

Walk: Level by level (O(n)) → Recursion (O(n)) · 5 tests

## 24. Read a tree level by level — medium · trees-and-tree-traversal

_Classic: Binary Tree Level Order Traversal_

Return the tree's values level by level: a list per level, left to right.

- `root = [5, 3, 8, null, null, 7, 9]` → `[[5], [3, 8], [7, 9]]`
- `root = [1]` → `[[1]]`

**Solution** (O(n) time, O(n) space): Use a queue holding one level at a time. Take every node of the current level, record their values, and queue their children. Repeat until the queue is empty.

Walk: Depth-first with a level number (O(n)) → Breadth-first queue (O(n)) · 5 tests

## 25. Total of a range in a search tree — easy · binary-search-trees-and-balanced-trees

_Classic: Range Sum of BST_

In a binary search tree, everything left of a node is smaller and everything right is larger. Return the sum of all values between `lo` and `hi`, both included.

- `root = [8, 4, 12, 2, 6, null, 15], lo = 5, hi = 12` → `26`
- `root = [8, 4, 12], lo = 1, hi = 3` → `0`

**Solution** (O(n) worst time, O(height) space): At a node below lo, only its right side can hold values in range; above hi, only its left side. Otherwise count the node and look both ways. This skips whole subtrees that can't matter.

Walk: Visit every node (O(n)) → Prune with the order (often far less) · 5 tests

## 26. Is it really a search tree? — medium · binary-search-trees-and-balanced-trees

_Classic: Validate Binary Search Tree_

Return true if the tree is a valid binary search tree: for every node, all values in its left subtree are smaller and all in its right subtree are larger.

- `root = [6, 3, 9, 1, 4]` → `true`
- `root = [6, 3, 9, null, null, 4, 10]` → `false` — 4 sits in 6's right subtree but is smaller than 6.

**Solution** (O(n) time, O(height) space): Checking each node only against its children isn't enough — a deep node must respect every ancestor. Pass down the allowed range (low, high): going left lowers high, going right raises low. Every node must fall strictly inside its range.

Walk: Compare with children only (wrong) → Carry a range down (O(n)) · 6 tests

## 27. Smash the two heaviest — easy · heaps-and-priority-queues

_Classic: Last Stone Weight_

Each turn, take the two heaviest stones x ≤ y. If they weigh the same both vanish; otherwise a stone of y − x is left.

When at most one stone is left, return its weight (0 if none).

- `stones = [3, 7, 2, 5]` → `1`
- `stones = [4]` → `4`

**Solution** (O(n log n) time, O(n) space): You always need the two heaviest — that's a max-heap's job. Pop two, push back the difference if any, repeat.

Walk: Sort every turn (O(n² log n)) → A max-heap (O(n log n)) · 5 tests

## 28. The k nearest points — medium · heaps-and-priority-queues

_Classic: K Closest Points to Origin_

Return the `k` points closest to (0, 0), measured as straight-line distance. Any order is fine; there are no ties at the cut.

- `points = [[3, 4], [1, -1], [-2, 2]], k = 2` → `[[1, -1], [-2, 2]]`
- `points = [[5, 5]], k = 1` → `[[5, 5]]`

**Solution** (O(n log k) time, O(k) space): Compare squared distances — no square roots needed. Keep a max-heap of the k nearest so far; a nearer point pushes out the farthest. (Sorting all points by distance is simpler and fine for small inputs.)

Walk: Sort by distance (O(n log n)) → A heap of size k (O(n log k)) · 5 tests

## 29. The start every word shares — easy · tries

_Classic: Longest Common Prefix_

Return the longest beginning that every word in the list shares, or "" if they share none.

- `words = ["planet", "plane", "plan"]` → `"plan"`
- `words = ["sun", "moon"]` → `""`

**Solution** (O(total letters) time, O(1) space): Walk the first word's letters by position. At each position, every other word must have the same letter there. Stop at the first mismatch or the end of the shortest word. (A trie answers the same question by following the single-child path from the root.)

Walk: Build a trie (O(total letters)) → Compare column by column (O(total letters)) · 5 tests

## 30. Build a word tree — medium · tries

_Classic: Implement Trie (Prefix Tree)_

Build `WordTree()` with `insert(word)`, `search(word)` (true if that exact word was inserted) and `startsWith(prefix)` (true if any inserted word begins with it).

- `WordTree() → insert("card") → search("card") → search("car") → startsWith("car") → insert("car") → search("car")` → `[null, null, true, false, true, null, true]`
- `WordTree() → search("a") → startsWith("a")` → `[null, false, false]`

**Solution** (O(length) per call time, O(total letters) space): Each node maps a letter to a child node and marks whether a word ends there. insert walks down, creating children as needed, and marks the last node. search and startsWith walk the same path; search also needs the end mark.

Walk: A list of words (O(n · length)) → A trie (O(length)) · 3 tests

## 31. Running totals — easy · segment-trees-and-fenwick-trees

_Classic: Running Sum of 1d Array_

Return a list where position i holds the sum of nums[0] … nums[i]. (This running total is the idea a Fenwick tree speeds up when numbers change.)

- `nums = [2, 5, -1, 4]` → `[2, 7, 6, 10]`
- `nums = [1, 1, 1]` → `[1, 2, 3]`

**Solution** (O(n) time, O(n) space): Carry a total as you walk, and write it at each position.

Walk: Re-add for each position (O(n²)) → Carry the total (O(n)) · 5 tests

## 32. Range totals that change — medium · segment-trees-and-fenwick-trees

_Classic: Range Sum Query - Mutable_

`ChangingTotals(nums)`, then any mix of `set(i, value)` (change one number) and `total(lo, hi)` (sum of nums[lo] … nums[hi]). Both should be fast.

- `ChangingTotals([2, 4, 6]) → total(0, 2) → set(1, 10) → total(0, 2)` → `[null, 12, null, 18]`
- `ChangingTotals([5]) → total(0, 0) → set(0, -1) → total(0, 0) → total(0, 0)` → `[null, 5, null, -1, -1]`

**Solution** (O(log n) per call time, O(n) space): A Fenwick tree stores partial sums so that both a prefix sum and an update touch only O(log n) cells. set works out the change (value − old) and adds it up the tree. total(lo, hi) = prefix(hi) − prefix(lo − 1).

Walk: Plain array (O(n) total) → Prefix sums (O(n) set) → Fenwick tree (O(log n) both) · 3 tests

## 33. Every path from the root — easy · backtracking

_Classic: Binary Tree Paths_

Return every path from the root to a leaf, written like "1->2->5". Any order.

- `root = [4, 2, 7, null, 3]` → `["4->2->3", "4->7"]`
- `root = [1]` → `["1"]`

**Solution** (O(n · height) time, O(height) space): Walk down, adding each node to the path you carry. At a leaf, record the path. Returning from a call un-chooses that node — the backtracking step.

Walk: Depth-first with a carried path (O(n · height)) · 4 tests

## 34. Every subset — medium · backtracking

_Classic: Subsets_

Given distinct numbers, return every subset (including the empty one). Any order, and the numbers inside a subset in any order.

- `nums = [1, 2, 3]` → `[[], [1], [2], [3], [1, 2], [1, 3], [2, 3], [1, 2, 3]]`
- `nums = [0]` → `[[], [0]]`

**Solution** (O(n · 2ⁿ) time, O(n) space): For each number you either take it or leave it. Recurse through the numbers, recording the current pick at every step. Pop the number after exploring with it — un-choose.

Walk: Bit masks (O(n · 2ⁿ)) → Choose / explore / un-choose (O(n · 2ⁿ)) · 3 tests

## 35. The number that's in charge — easy · divide-and-conquer

_Classic: Majority Element_

One number appears more than half the time in `nums`. Return it.

- `nums = [4, 1, 4, 4, 2]` → `4`
- `nums = [7]` → `7`

**Solution** (O(n log n) time, O(log n) space): Split the list in half: the majority of the whole must be the majority of at least one half. Solve both halves, and if they disagree count which of the two wins overall. (A one-pass vote, keeping a candidate and a count, also works in O(1) space.)

Walk: Count in a table (O(n)) → Divide and conquer (O(n log n)) · 5 tests

## 36. Raise to a power quickly — medium · divide-and-conquer

_Classic: Pow(x, n)_

Return x raised to the power n, where n is a whole number that can be negative. Use about log n multiplications.

- `x = 2, n = 10` → `1024`
- `x = 2, n = -2` → `0.25`

**Solution** (O(log n) time, O(1) space): xⁿ = (x^(n/2))² when n is even, and one more x when n is odd. Halve n each step; for negative n, use 1 ⁄ x and −n.

Walk: Multiply n times (O(n)) → Square and halve (O(log n)) · 6 tests

## 37. Fill a region — easy · graphs-bfs-and-dfs

_Classic: Flood Fill_

`grid` is a picture of numbers. Starting at (r, c), repaint that cell and every cell joined to it up, down, left or right with the same number, to `colour`. Return the picture.

- `grid = [[1, 1, 0], [1, 0, 0], [1, 1, 1]], r = 0, c = 0, colour = 7` → `[[7, 7, 0], [7, 0, 0], [7, 7, 7]]`
- `grid = [[3, 3], [3, 3]], r = 1, c = 1, colour = 3` → `[[3, 3], [3, 3]]`

**Solution** (O(cells) time, O(cells) space): Remember the starting number; if it already equals the new colour, nothing changes. Depth-first from the start: repaint, then visit the four neighbours that still hold the old number.

Walk: Depth-first (O(cells)) · 4 tests

## 38. Count the islands — medium · graphs-bfs-and-dfs

_Classic: Number of Islands_

`grid` holds "1" for land and "0" for water. Land cells joined up, down, left or right form one island. How many islands are there?

- `grid = [["1", "1", "0", "0"], ["0", "1", "0", "1"], ["0", "0", "0", "1"]]` → `2`
- `grid = [["0"]]` → `0`

**Solution** (O(cells) time, O(cells) space): Scan every cell. Each time you meet unvisited land, that's a new island. Sink the whole island (turn its land to water) with a depth-first walk so it isn't counted again.

Walk: Depth-first sinking (O(cells)) → Union-find (O(cells · α)) · 5 tests

## 39. Who does everyone trust? — easy · topological-sort

_Classic: Find the Town Judge_

People are numbered 1 to n. Each pair [a, b] in `trust` means a trusts b. One person may be trusted by everyone else while trusting nobody.

Return that person's number, or −1 if there isn't one.

- `n = 3, trust = [[1, 3], [2, 3]]` → `3`
- `n = 3, trust = [[1, 3], [2, 3], [3, 1]]` → `-1`

**Solution** (O(n + edges) time, O(n) space): Count edges in and out for each person — the same in-degree counting a topological sort starts from. The one we want has n − 1 coming in and 0 going out: score in − out = n − 1.

Walk: Check everyone against everyone (O(n²)) → Degree counts (O(n + edges)) · 5 tests

## 40. An order to take the courses — medium · topological-sort

_Classic: Course Schedule II_

Courses are numbered 0 to n − 1. A pair [a, b] means you must take b before a. Return an order that takes every course, or [] if it's impossible (a loop of prerequisites).

When several courses are free at once, take the smallest number first — so the answer is unique.

- `n = 4, prereqs = [[1, 0], [2, 0], [3, 1], [3, 2]]` → `[0, 1, 2, 3]`
- `n = 2, prereqs = [[0, 1], [1, 0]]` → `[]`

**Solution** (O((n + edges) log n) time, O(n + edges) space): Count each course's unmet prerequisites (its in-degree). Repeatedly take the smallest course with none left, and lower the count of everything that needed it. If you can't take all n, there's a loop.

Walk: Depth-first ordering (O(n + edges)) → Kahn's algorithm (O(n + edges)) · 5 tests

## 41. Is there a path? — easy · union-find

_Classic: Find if Path Exists in Graph_

Points 0 to n − 1 are joined by two-way `edges`. Can you get from `start` to `end`?

- `n = 4, edges = [[0, 1], [1, 2]], start = 0, end = 2` → `true`
- `n = 4, edges = [[0, 1], [2, 3]], start = 0, end = 3` → `false`

**Solution** (O(edges · α(n)) time, O(n) space): Union-find: every point starts in its own group. Each edge merges two groups. start and end are connected exactly when they end up in the same group.

Walk: Breadth-first search (O(n + edges)) → Union-find (near O(edges)) · 5 tests

## 42. The edge that makes a loop — medium · union-find

_Classic: Redundant Connection_

A tree of n points (numbered 1 to n) had one extra edge added, so now there is exactly one loop. Return the edge that can be removed to leave a tree; if several could, return the one listed last.

- `edges = [[1, 2], [2, 3], [1, 3]]` → `[1, 3]`
- `edges = [[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]]` → `[1, 4]`

**Solution** (O(n · α(n)) time, O(n) space): Add edges one by one with union-find. The first edge whose two ends are already in the same group closes the loop — and it is the last of the loop's edges listed.

Walk: Remove each edge and test (O(n²)) → Union-find (near O(n)) · 4 tests

## 43. How long until everyone hears — medium · shortest-paths-and-spanning-trees

_Classic: Network Delay Time_

Points 1 to n; each [u, v, w] in `links` is a one-way link taking w time. A signal starts at point `k`. How long until every point has it? Return −1 if some point never does.

- `links = [[1, 2, 4], [1, 3, 1], [3, 2, 2]], n = 3, k = 1` → `3`
- `links = [[1, 2, 1]], n = 2, k = 2` → `-1`

**Solution** (O(n² + edges) time, O(n + edges) space): Dijkstra: always settle the unsettled point with the smallest known arrival time. Settling a point may improve its neighbours' times. The answer is the latest arrival; any point never reached means −1.

Walk: Bellman-Ford (O(n · edges)) → Dijkstra (O(edges log n)) · 5 tests

## 44. Wire every point for the least — medium · shortest-paths-and-spanning-trees

_Classic: Min Cost to Connect All Points_

Each point is [x, y]. Wiring two points costs |x1 − x2| + |y1 − y2|. Return the least total cost so every point is connected to every other (directly or through others).

- `points = [[0, 0], [2, 2], [3, 10], [5, 2], [7, 0]]` → `20`
- `points = [[3, 12], [-2, 5], [-4, 1]]` → `18`

**Solution** (O(n²) time, O(n) space): Prim's algorithm grows one connected tree. Keep, for every point outside it, the cheapest wire to the tree; add the point with the cheapest, then update the others. n rounds of O(n) work.

Walk: Kruskal on every pair (O(n² log n)) → Prim on the dense graph (O(n²)) · 5 tests

## 45. One or two steps at a time — easy · dynamic-programming

_Classic: Climbing Stairs_

A staircase has `n` steps. Each move climbs one step or two. In how many different ways can you reach the top?

- `n = 4` → `5`
- `n = 1` → `1`

**Solution** (O(n) time, O(1) space): The last move came from one step below or two steps below. So ways(n) = ways(n − 1) + ways(n − 2). Keep only the last two answers as you count up.

Walk: Plain recursion (O(2ⁿ)) → Remember smaller answers (O(n)) · 5 tests

## 46. Fewest coins for an amount — medium · dynamic-programming

_Classic: Coin Change_

You have unlimited coins of each value in `coins`. Return the fewest coins that add up to `amount`, or −1 if it can't be made.

- `coins = [1, 4, 6], amount = 8` → `2`
- `coins = [5], amount = 3` → `-1`

**Solution** (O(amount · coins) time, O(amount) space): best[a] = the fewest coins for amount a; best[0] = 0. For each amount, try every coin as the last one: best[a] = 1 + best[a − coin]. Greedy (largest coin first) fails: with 1, 4, 6 and 8, greedy takes 6 + 1 + 1.

Walk: Greedy (wrong) → A table of smaller amounts (O(amount · coins)) · 6 tests

## 47. Hand out the snacks — easy · greedy-algorithms

_Classic: Assign Cookies_

Child i is happy with a snack of size at least `want[i]`; `sizes` are the snacks you have, one per child at most. How many children can you make happy?

- `want = [2, 5, 3], sizes = [1, 3, 4]` → `2`
- `want = [1, 2], sizes = [1, 2, 3]` → `2`

**Solution** (O(n log n) time, O(1) space): Sort both lists. Give the smallest snack that works to the least demanding child still waiting — never waste a big snack on a small want. Walk both lists once.

Walk: Try every assignment (exponential) → Greedy after sorting (O(n log n)) · 5 tests

## 48. The best run total — medium · greedy-algorithms

_Classic: Maximum Subarray_

Return the largest sum of any unbroken run of `nums` that is at least one number long.

- `nums = [3, -4, 2, -1, 6, -5]` → `7`
- `nums = [-3, -1, -2]` → `-1`

**Solution** (O(n) time, O(1) space): Walk once, carrying the best total of a run that ends here. If the carried total has gone below zero, it can only hurt — start fresh from this number. Keep the best seen.

Walk: Every run (O(n²)) → Drop a negative past (O(n)) · 5 tests

## 49. Where a word first appears — easy · string-matching-and-rolling-hashes

_Classic: Find the Index of the First Occurrence in a String_

Return the position where `needle` first appears inside `hay`, or −1 if it never does.

- `hay = "bookkeeper", needle = "keep"` → `4`
- `hay = "meadow", needle = "owl"` → `-1`

**Solution** (O(n · m) simple time, O(1) space): Slide the needle along the hay and compare at each position. A rolling hash makes each comparison O(1) on average: update the window's hash as it slides, and only compare letters when the hashes agree.

Walk: Compare at every position (O(n · m)) → Rolling hash (Rabin–Karp) (O(n + m) average) · 5 tests

## 50. Ten-letter stretches seen twice — medium · string-matching-and-rolling-hashes

_Classic: Repeated DNA Sequences_

`s` is made of the letters A, C, G and T. Return every ten-letter stretch that appears more than once (overlaps count). Any order.

- `s = "ACGTACGTACGTACGT"` → `["ACGTACGTAC", "CGTACGTACG", "GTACGTACGT"]`
- `s = "AAAAAAAAAAA"` → `["AAAAAAAAAA"]`

**Solution** (O(n) time, O(n) space): Slide a ten-letter window and keep a set of windows seen. A window met a second time goes into the answer set. (Encoding each window as a 20-bit number is the rolling-hash version.)

Walk: Compare every pair of windows (O(n²)) → A set of windows (O(n)) · 4 tests

## 51. Back where you started? — easy · state-machines-and-parsing

_Classic: Robot Return to Origin_

A robot starts at (0, 0) and follows `moves`, a string of U, D, L and R, one square each. Does it end back at (0, 0)?

- `moves = "ULDR"` → `true`
- `moves = "UU"` → `false`

**Solution** (O(n) time, O(1) space): The robot's state is its position. Each letter is a transition: change x or y by one. Check the final state.

Walk: Track the state (O(n)) · 5 tests

## 52. Read a number from text — medium · state-machines-and-parsing

_Classic: String to Integer (atoi)_

Read a whole number from the start of `s`: skip leading spaces, then an optional + or −, then digits until the first non-digit. No digits means 0.

Clamp the result to the 32-bit range [−2³¹, 2³¹ − 1].

- `s = "   -308 apples"` → `-308`
- `s = "no 7 here"` → `0`

**Solution** (O(n) time, O(1) space): A small state machine: spaces → sign → digits → stop. Each state only accepts what may come next; anything else ends the read. Build the number digit by digit and clamp at the end (numbers here are small enough not to overflow a double).

Walk: Regular expression (O(n)) → Explicit states (O(n)) · 7 tests

## 53. Is it a happy number? — easy · math-and-geometry

_Classic: Happy Number_

Replace a number by the sum of the squares of its digits, again and again. If you reach 1 it's happy; if you go round a loop that never reaches 1, it isn't.

- `n = 7` → `true`
- `n = 4` → `false`

**Solution** (O(log n) per step time, O(steps) space): Keep a set of numbers seen. Step until you reach 1 (happy) or meet a number again (a loop — not happy).

Walk: A set of seen numbers (O(steps)) → Fast and slow (O(1) space) · 6 tests

## 54. Read a grid in a spiral — medium · math-and-geometry

_Classic: Spiral Matrix_

Return every value of the grid, reading clockwise in a spiral from the top-left corner.

- `grid = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]` → `[1, 2, 3, 6, 9, 8, 7, 4, 5]`
- `grid = [[1, 2], [3, 4], [5, 6]]` → `[1, 2, 4, 6, 5, 3]`

**Solution** (O(cells) time, O(1) extra space): Keep four edges: top, bottom, left, right. Read the top row, then the right column, then the bottom row backwards, then the left column upwards — moving each edge inward after reading it. Stop when the edges cross.

Walk: Walk with a direction and a visited grid (O(cells)) → Shrinking edges (O(cells)) · 5 tests

## 55. A set of your own — easy · designing-data-structures

_Classic: Design HashSet_

Build `OwnSet()` with `add(key)`, `remove(key)` and `contains(key)` for whole-number keys — without using the language's own set or map.

- `OwnSet() → add(3) → add(11) → contains(3) → contains(5) → remove(3) → contains(3)` → `[null, null, null, true, false, null, false]`
- `OwnSet() → remove(8) → contains(8) → add(8) → add(8) → contains(8)` → `[null, null, false, null, null, true]`

**Solution** (O(1) average time, O(n) space): Use a fixed number of buckets (say 1009) and put each key in bucket key mod 1009. Each bucket is a short list: add skips a key already there, remove filters it out. Same idea as the Hashing lessons' table.

Walk: A huge true/false array (O(max key) space) → Buckets with chains (O(1) average) · 3 tests

## 56. A cache that forgets the oldest — medium · designing-data-structures

_Classic: LRU Cache_

`RecentCache(capacity)` stores up to `capacity` key → value pairs. `get(key)` returns the value or −1; `put(key, value)` stores it.

Using a key (get or put) makes it the most recent. When a put would go over capacity, first drop the least recently used key. Both calls in O(1).

- `RecentCache(2) → put(1, 10) → put(2, 20) → get(1) → put(3, 30) → get(2) → get(3)` → `[null, null, null, 10, null, -1, 30]`
- `RecentCache(1) → get(5) → put(5, 50) → get(5)` → `[null, -1, null, 50]`

**Solution** (O(1) per call time, O(capacity) space): You need fast lookup (a table) and a recency order you can reorder in O(1) (a doubly linked list). Many languages' insertion-ordered maps give you both: delete and re-insert a key to make it the most recent; the first key is the least recent. On overflow, drop the first key.

Walk: A list in recency order (O(n) per call) → Table + ordered list (O(1)) · 4 tests
