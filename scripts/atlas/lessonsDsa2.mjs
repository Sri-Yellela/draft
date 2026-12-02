// ⭐ 47s coverage run (12-02) · DSA course lessons, part 2 — Foundations (the three still outline-only), Trees, Heaps. The D204
// format (scripts/atlas/checkCourses.mjs); scenario first, one scene that changes one thing per step, the pseudocode lit per step,
// ending on where it's used and its foundations. Draft's own words — no model (D190). Merged by scripts/atlas/writeLessons.mjs.
const S = (title, tag, say, scene, lines, lit) => ({ title, tag, say: [].concat(say), scene, code: { lines, lit } });
const arr = (items, lit = [], pointers = {}, kicker) => ({ primitive: "array", state: { items, lit, pointers, ...(kicker ? { kicker } : {}) } });
const stk = (items, lit = [], kicker) => ({ primitive: "stack", state: { items, lit, ...(kicker ? { kicker } : {}) } });
const tree = (nodes, lit = [], kicker) => ({ primitive: "tree", state: { nodes, lit, ...(kicker ? { kicker } : {}) } });
const heap = (nodes, lit = [], kicker) => ({ primitive: "heap", state: { nodes, lit, ...(kicker ? { kicker } : {}) } });
const que = (items, lit = [], kicker) => ({ primitive: "queue", state: { items, lit, ...(kicker ? { kicker } : {}) } });

export const LESSONS = {
  // ── Foundations ──
  "memory-and-pointers": (() => { const c = ["a = [1, 2, 3]", "b = a            # b points at the same list", "b.append(4)      # a sees it too", "c = copy(a)      # a new list"]; return [
    S("Two names, one box", "setup", ["You give a friend the address of your storage unit. If they add a box, you'll find it there too — you share one unit, not two."], arr([1, 2, 3], [], { "a, b": 0 }, "a and b point at one list"), c, [1, 2]),
    S("A pointer is an address", "idea", ["A variable that holds a list really holds where the list lives. Copying the variable copies the address, not the list."], arr([1, 2, 3, 4], [3], { "a, b": 0 }, "b.append(4) — a sees 4"), c, [3]),
    S("Copy when you mean a copy", "catch", ["To get an independent list, copy its contents. Accidental sharing is a classic bug: changing one 'copy' changes the other."], arr([1, 2, 3, 4], [], { c: 0 }, "c is a separate list"), c, [4]),
    S("Where it's used", "recap", ["Linked lists, trees and graphs are nodes holding pointers to nodes; passing big data by pointer avoids copying it; garbage collectors follow pointers to find what's still in use."], arr([1, 2, 3, 4], [0, 1, 2, 3]), c, [1, 2, 3, 4]),
  ]; })(),
  "recursion-one-call-at-a-time": (() => { const c = ["factorial(n):", "  if n ≤ 1: return 1          # the base case", "  return n × factorial(n − 1)  # a smaller copy"]; return [
    S("Russian dolls", "setup", ["Open a doll and there's a smaller doll inside, until the smallest one, which doesn't open. A recursive function solves a problem by solving a smaller copy of it."], stk(["fact(4)"], [0], "The first call"), c, [1]),
    S("Each call waits on a smaller one", "idea", ["factorial(4) needs factorial(3), which needs factorial(2) … Each waiting call sits on the call stack."], stk(["fact(4)", "fact(3)", "fact(2)", "fact(1)"], [3], "Four calls waiting"), c, [3]),
    S("The base case stops it", "step", ["factorial(1) answers 1 without calling again. Then each waiting call finishes: 2 × 1, 3 × 2, 4 × 6 = 24."], stk(["fact(4)", "fact(3)", "fact(2)"], [2], "fact(1) returned 1"), c, [2]),
    S("Where it's used", "recap", ["Trees, divide-and-conquer sorts, parsing and backtracking are naturally recursive. Every recursion needs a base case and a step that gets smaller — or it never ends (stack overflow)."], stk(["24"], [0], "fact(4) = 24"), c, [1, 2, 3]),
  ]; })(),
  "bits-and-bytes": (() => { const c = ["isSet(x, i):   return (x >> i) & 1", "set(x, i):     return x | (1 << i)", "clear(x, i):   return x & ~(1 << i)", "count(x):      while x: x &= x − 1; n += 1"]; return [
    S("Eight switches in a byte", "setup", ["A light panel has 8 switches. Write 1 for on, 0 for off, and the panel is a number: 0b00101101 is 45."], arr([0, 0, 1, 0, 1, 1, 0, 1], [], {}, "45 as 8 bits (bit 7 … bit 0)"), c, [1]),
    S("Check one switch", "idea", ["Shift the number right by i and look at the last bit: is switch i on?"], arr([0, 0, 1, 0, 1, 1, 0, 1], [5], { "bit 2": 5 }, "bit 2 is on"), c, [1]),
    S("Flip with OR, AND and NOT", "step", ["OR with 1 << i turns switch i on; AND with NOT(1 << i) turns it off; XOR flips it. Each is one machine instruction."], arr([0, 0, 1, 0, 1, 1, 1, 1], [6], { "bit 1": 6 }, "set bit 1 → 47"), c, [2, 3]),
    S("Where it's used", "recap", ["Permission flags, compact sets (26 letters in one int), hashing, graphics and network masks. x & (x − 1) drops the lowest 1 — counting set bits in a few steps."], arr([0, 0, 1, 0, 1, 1, 1, 1], [2, 4, 5, 6, 7]), c, [4]),
  ]; })(),

  // ── Trees ──
  "roots-children-and-leaves": (() => { const c = ["node = { val, left, right }", "isLeaf(n): return not n.left and not n.right"]; return [
    S("A family tree upside down", "setup", ["An org chart has one person at the top, the people reporting to them below, and so on down. Computers draw trees root-first, growing downward."], tree(["CEO", "CTO", "CFO", "Lead", "Dev", null, "Acct"], [0], "The root at the top"), c, [1]),
    S("Children and leaves", "idea", ["Each node points at its children. A node with no children is a leaf — here Lead, Dev and Acct."], tree(["CEO", "CTO", "CFO", "Lead", "Dev", null, "Acct"], [3, 4, 6], "The leaves"), c, [2]),
    S("Every node is the root of a smaller tree", "step", ["CTO with Lead and Dev is a tree of its own. That's why tree code is so often 'do it for the children, then combine'."], tree(["CEO", "CTO", "CFO", "Lead", "Dev", null, "Acct"], [1, 3, 4], "CTO's subtree"), c, [1]),
    S("Where it's used", "recap", ["File systems, the DOM, org charts, parse trees, decision trees and database indexes are all trees."], tree(["CEO", "CTO", "CFO", "Lead", "Dev", null, "Acct"], [0, 1, 2, 3, 4, 6]), c, [1, 2]),
  ]; })(),
  "depth-first-walks": (() => { const c = ["preorder(n):  if n: visit(n); preorder(n.left); preorder(n.right)", "inorder(n):   if n: inorder(n.left); visit(n); inorder(n.right)", "postorder(n): if n: postorder(n.left); postorder(n.right); visit(n)"]; return [
    S("Down one branch at a time", "setup", ["To list every file in a folder tree you go into a folder, all the way down, before trying the next one. That's a depth-first walk."], tree([1, 2, 3, 4, 5], [0], "Start at the root"), c, [1]),
    S("Node, then left, then right", "idea", ["Preorder visits a node before its children: 1, 2, 4, 5, 3 — the order of a table of contents."], tree([1, 2, 3, 4, 5], [0, 1, 3], "1 → 2 → 4 …"), c, [1]),
    S("Children first", "step", ["Postorder visits children before the node: 4, 5, 2, 3, 1 — what you need to total folder sizes or delete a tree safely. Inorder (left, node, right) reads an ordered tree sorted."], tree([1, 2, 3, 4, 5], [3, 4, 1], "4, 5, then 2"), c, [2, 3]),
    S("Where it's used", "recap", ["Serialising trees, computing sizes and depths, evaluating expressions (postorder), and every recursive tree algorithm."], tree([1, 2, 3, 4, 5], [0, 1, 2, 3, 4]), c, [1, 2, 3]),
  ]; })(),
  "level-by-level": (() => { const c = ["levels(root):", "  q = [root]", "  while q:", "    row = all of q; q = their children", "    output(row)"]; return [
    S("One level per line", "setup", ["A directory prints an org chart one management level per line: the CEO, then their reports, then the next level."], tree(["A", "B", "C", "D", "E", "F", "G"], [0], "Level 0"), c, [1, 2]),
    S("A queue holds the next level", "idea", ["Start with the root in a queue. Take the whole level out, and put each node's children in: that's the next level."], que(["B", "C"], [0, 1], "Level 1"), c, [3, 4]),
    S("Keep going until it's empty", "step", ["Level 2 is D, E, F, G. When the queue empties, every level has been printed, left to right."], tree(["A", "B", "C", "D", "E", "F", "G"], [3, 4, 5, 6], "Level 2"), c, [4, 5]),
    S("Where it's used", "recap", ["Breadth-first order finds the shallowest node first: right-side views, minimum depth, nearest matches, broadcast in hops."], tree(["A", "B", "C", "D", "E", "F", "G"], [0, 1, 2, 3, 4, 5, 6]), c, [1, 2, 3, 4, 5]),
  ]; })(),
  "how-deep-is-a-tree": (() => { const c = ["depth(n):", "  if not n: return 0", "  return 1 + max(depth(n.left), depth(n.right))"]; return [
    S("How tall is the chart?", "setup", ["To size a canvas for an org chart you need its depth: the most people on any chain from the top down."], tree([3, 9, 20, null, null, 15, 7], [], "Depth?"), c, [1]),
    S("Ask the children", "idea", ["A tree's depth is one more than its deeper child's depth. An empty tree has depth 0."], tree([3, 9, 20, null, null, 15, 7], [1, 2], "Left: 1, right: 2"), c, [2, 3]),
    S("Combine on the way up", "step", ["9 is a leaf (depth 1); 20 has children of depth 1, so depth 2; the root is 1 + max(1, 2) = 3."], tree([3, 9, 20, null, null, 15, 7], [0], "Depth 3"), c, [3]),
    S("Where it's used", "recap", ["Checking balance, sizing layouts, recursion limits — and the pattern 'answer for each child, combine' behind diameter, path sums and more."], tree([3, 9, 20, null, null, 15, 7], [0, 2, 5]), c, [1, 2, 3]),
  ]; })(),
  "binary-search-trees": (() => { const c = ["find(n, x):", "  while n:", "    if x == n.val: return n", "    n = n.left if x < n.val else n.right", "  return none"]; return [
    S("A tree that keeps order", "setup", ["Every value in a node's left branch is smaller than it, every value in the right branch larger. Like a phone book split in half again and again."], tree([8, 3, 10, 1, 6, null, 14], [0], "An ordered tree"), c, [1]),
    S("Go left or right", "idea", ["Looking for 6: it's less than 8, go left; more than 3, go right — found. Each step throws away a whole branch."], tree([8, 3, 10, 1, 6, null, 14], [0, 1, 4], "8 → 3 → 6"), c, [2, 3, 4]),
    S("Height is everything", "catch", ["Balanced, that's O(log n) steps. But insert 1, 2, 3, 4 in order and the tree becomes a chain: O(n). That's why real systems balance their trees."], tree([1, null, 2, null, null, null, 3], [0, 2, 6], "Inserted in order: a chain"), c, [4]),
    S("Where it's used", "recap", ["Sorted maps and sets (TreeMap, std::map), database indexes (B-trees), and range queries — an in-order walk reads it sorted."], tree([8, 3, 10, 1, 6, null, 14], [3, 1, 4, 0, 2, 6]), c, [1, 2, 3, 4, 5]),
  ]; })(),
  "checking-a-search-tree": (() => { const c = ["valid(n, lo, hi):", "  if not n: return true", "  if not (lo < n.val < hi): return false", "  return valid(n.left, lo, n.val) and valid(n.right, n.val, hi)"]; return [
    S("Checking only parent and child isn't enough", "setup", ["Here every child is on the right side of its parent — yet 4 sits in 5's right branch while being smaller than 5. The tree is broken."], tree([5, 1, 6, null, null, 4, 7], [5], "4 is in 5's right branch"), c, [1]),
    S("Carry the allowed range down", "idea", ["Each node must fit between bounds its ancestors set. Going left lowers the upper bound; going right raises the lower bound."], tree([5, 1, 6, null, null, 4, 7], [2], "6 must be > 5"), c, [3, 4]),
    S("The violation shows up", "step", ["4 is 6's left child, so it must be between 5 and 6. It isn't: invalid."], tree([5, 1, 6, null, null, 4, 7], [5], "4 must be in (5, 6)"), c, [3]),
    S("Where it's used", "recap", ["Integrity checks after a crash, validating imported indexes, and fuzz tests — an in-order walk being strictly increasing is the same test."], tree([5, 1, 6, null, null, 4, 7], [0, 1, 2, 5, 6]), c, [1, 2, 3, 4]),
  ]; })(),
  "keeping-a-tree-balanced": (() => { const c = ["build(sorted, lo, hi):", "  if lo > hi: return none", "  mid = (lo + hi) // 2", "  return node(sorted[mid], build(lo, mid − 1), build(mid + 1, hi))"]; return [
    S("Lopsided trees are slow", "setup", ["Insert sorted numbers one by one into an ordered tree and it becomes a chain — every look-up walks the whole thing."], tree([1, null, 2, null, null, null, 3], [0, 2, 6], "A chain of three"), c, [1]),
    S("Put the middle on top", "idea", ["Build it from the middle: the median value at the root, the lower half on the left, the upper half on the right — and the same in each half."], tree([4, 2, 6, 1, 3, 5, 7], [0], "4 at the top"), c, [2, 3, 4]),
    S("Self-balancing trees", "step", ["When values arrive one at a time, AVL and red-black trees rotate nodes after each insert to keep every branch's height within a small factor — O(log n) always."], tree([4, 2, 6, 1, 3, 5, 7], [1, 2], "Heights stay even"), c, [4]),
    S("Where it's used", "recap", ["Language libraries' sorted maps (red-black trees), database B-trees (balanced by splitting pages), and bulk-loading an index from sorted data."], tree([4, 2, 6, 1, 3, 5, 7], [0, 1, 2, 3, 4, 5, 6]), c, [1, 2, 3, 4]),
  ]; })(),
  "tries-trees-of-letters": (() => { const c = ["insert(word):", "  n = root", "  for ch in word: n = n.child(ch) or new", "  n.end = true", "startsWith(p): walk p's letters; true if they all exist"]; return [
    S("Autocomplete as you type", "setup", ["A search box suggests words as you type 'ca…'. Checking every word in the dictionary on every keystroke is slow."], tree(["·", "c", "d", "a", "o", null, null], [0], "The root, then first letters"), c, [1]),
    S("Share the beginnings", "idea", ["Store words in a tree of letters: 'car', 'cat' and 'cot' share the path c, and 'car' / 'cat' also share 'ca'."], tree(["·", "c", "d", "a", "o", null, null, "r", "t"], [1, 3], "c → a"), c, [2, 3, 4]),
    S("A prefix is a walk", "step", ["'ca' is a walk of two letters; every word below that node starts with 'ca'. Finding the node costs the prefix's length, not the dictionary's size."], tree(["·", "c", "d", "a", "o", null, null, "r", "t"], [7, 8], "car, cat"), c, [5]),
    S("Where it's used", "recap", ["Autocomplete, spell checkers, IP routing (longest prefix), and word games on a letter grid."], tree(["·", "c", "d", "a", "o", null, null, "r", "t"], [0, 1, 3, 7, 8]), c, [1, 2, 3, 4, 5]),
  ]; })(),

  // ── Heaps ──
  "the-smallest-on-top": (() => { const c = ["peek(): return h[0]        # always the smallest", "rule: h[parent(i)] ≤ h[i]"]; return [
    S("Who's next in A&E?", "setup", ["An emergency room treats the most urgent patient next, not whoever came first. It needs 'the most urgent' instantly, as patients keep arriving."], heap([1, 3, 2, 7, 4, 5], [0], "The smallest on top"), c, [1]),
    S("Each parent beats its children", "idea", ["A heap only promises one thing: every parent is no larger than its children. So the top is the smallest — but siblings are in no order."], heap([1, 3, 2, 7, 4, 5], [1, 3, 4], "3 ≤ 7 and 3 ≤ 4"), c, [2]),
    S("Not a sorted list", "catch", ["The second-smallest is one of the top's children, nothing more. That weaker promise is what makes inserts and removals cheap."], heap([1, 3, 2, 7, 4, 5], [1, 2], "2nd smallest: 3 or 2"), c, [2]),
    S("Where it's used", "recap", ["Priority queues in schedulers and emergency triage, Dijkstra's shortest paths, top-k lists and merging sorted streams."], heap([1, 3, 2, 7, 4, 5], [0]), c, [1, 2]),
  ]; })(),
  "pushing-and-popping": (() => { const c = ["push(x): h.append(x); sift up while smaller than parent", "pop():   top = h[0]; h[0] = h.removeLast(); sift down", "         swap with the smaller child while larger than it", "         return top"]; return [
    S("A new patient arrives", "setup", ["Push 0 into the heap: put it at the bottom, in the next free spot."], heap([1, 3, 2, 7, 4, 5, 0], [6], "0 at the bottom"), c, [1]),
    S("Sift it up", "idea", ["While it's smaller than its parent, swap them. 0 rises past 2 and past 1 to the top — at most log n swaps."], heap([0, 3, 1, 7, 4, 5, 2], [0], "0 reached the top"), c, [1]),
    S("Pop the top, sift down", "step", ["To remove the top, move the last item into its place and swap it down with its smaller child until both children are larger."], heap([1, 3, 2, 7, 4, 5], [0, 2], "after pop: 1 on top"), c, [2, 3, 4]),
    S("Why it's fast", "recap", ["Both operations walk one root-to-leaf path: O(log n). n pushes and pops cost O(n log n) — the idea behind heapsort."], heap([1, 3, 2, 7, 4, 5], [0, 2, 5]), c, [1, 2, 3, 4]),
  ]; })(),
  "a-heap-inside-an-array": (() => { const c = ["parent(i) = (i − 1) // 2", "left(i)   = 2i + 1", "right(i)  = 2i + 2"]; return [
    S("No pointers needed", "setup", ["A heap is always filled level by level, left to right — so it fits in a plain array with no gaps."], arr([1, 3, 2, 7, 4, 5], [], {}, "The heap, level by level"), c, [1]),
    S("Children by arithmetic", "idea", ["Node i's children are at 2i + 1 and 2i + 2; its parent is at (i − 1) // 2. Position 1 (3) has children at 3 (7) and 4 (4)."], arr([1, 3, 2, 7, 4, 5], [1, 3, 4], { i: 1 }), c, [2, 3]),
    S("The same picture", "step", ["Read the array as a tree and it's the heap from before — the layout is the structure."], heap([1, 3, 2, 7, 4, 5], [1, 3, 4]), c, [1, 2, 3]),
    S("Where it's used", "recap", ["Every standard priority queue (Python's heapq, Java's PriorityQueue) is an array like this: compact, cache-friendly, no pointers."], arr([1, 3, 2, 7, 4, 5], [0, 1, 2, 3, 4, 5]), c, [1, 2, 3]),
  ]; })(),
  "the-top-k": (() => { const c = ["topK(xs, k):", "  h = min-heap", "  for x in xs:", "    push(h, x)", "    if size(h) > k: pop(h)       # drop the smallest", "  return h"]; return [
    S("The three best scores today", "setup", ["A game wants the 3 highest scores out of millions. Sorting everything does far more work than needed."], arr([5, 1, 9, 3, 7, 8, 2], [], {}, "Scores"), c, [1]),
    S("Keep only k", "idea", ["Keep a min-heap of at most 3 scores — the best so far, with the weakest of them on top."], heap([5, 9, 7], [0], "5, 9, 7 kept; 5 on top"), c, [2, 3, 4]),
    S("Beat the weakest or leave", "step", ["8 beats the top (5): push it and pop 5. Smaller scores never get in. Each score costs O(log k)."], heap([7, 8, 9], [0], "7 on top now"), c, [5]),
    S("Where it's used", "recap", ["Leaderboards, trending topics, nearest neighbours, and percentile alarms: O(n log k) instead of O(n log n), with only k in memory."], heap([7, 8, 9], [0, 1, 2]), c, [6]),
  ]; })(),
  "merging-sorted-streams": (() => { const c = ["mergeK(lists):", "  h = [(l[0], which) for each list]", "  while h:", "    v, w = pop(h); output(v)", "    if list w has more: push(h, next of w)"]; return [
    S("Three sorted logs", "setup", ["Three servers each write a log sorted by time. Combine them into one sorted log without reading everything first."], arr(["1 4 7", "2 5 8", "3 6 9"], [], {}, "Three sorted streams"), c, [1]),
    S("A heap of the fronts", "idea", ["Put each stream's first entry in a min-heap. The top is the earliest entry overall."], heap([1, 2, 3], [0], "Fronts: 1, 2, 3"), c, [2]),
    S("Pop one, push its successor", "step", ["Output 1, then push the next entry from the same stream (4). The heap always holds one entry per stream."], heap([2, 4, 3], [0], "2 next"), c, [3, 4, 5]),
    S("Where it's used", "recap", ["External sorting of huge files, merging search-index postings, combining time-series from many sensors: O(N log k)."], arr([1, 2, 3, 4, 5, 6, 7, 8, 9], [0, 1, 2]), c, [1, 2, 3, 4, 5]),
  ]; })(),
  "a-running-median": (() => { const c = ["add(x):", "  if low empty or x ≤ max(low): push x into low (max-heap)", "  else: push x into high (min-heap)", "  rebalance so sizes differ by ≤ 1", "median(): top of the bigger half, or mean of both tops"]; return [
    S("The typical delivery time", "setup", ["An app shows the median delivery time — the middle value, so one stuck van doesn't skew it — updating as every new time arrives."], arr([5, 15, 1, 3], [], {}, "Times so far"), c, [1]),
    S("Two halves", "idea", ["Keep the lower half in a max-heap and the upper half in a min-heap. The middle is at their tops."], heap([3, 1], [0], "lower half: 3 on top"), c, [2, 3]),
    S("Rebalance after each add", "step", ["If one half gets two bigger than the other, move its top across. With 1, 3 | 5, 15 the median is (3 + 5) / 2 = 4."], heap([5, 15], [0], "upper half: 5 on top"), c, [4, 5]),
    S("Where it's used", "recap", ["Live p50 latency, median prices, robust sensor statistics — each update O(log n)."], arr([1, 3, 5, 15], [1, 2], {}, "median = 4"), c, [1, 2, 3, 4, 5]),
  ]; })(),
};
