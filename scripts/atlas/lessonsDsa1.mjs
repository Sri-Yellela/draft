// ⭐ 47s coverage run (12-02) · DSA course lessons, part 1 — Arrays and strings, Linked lists, Stacks and queues: the steps of the
// lessons that were outline-only. The D204 format (services/learn/atlasCourses.js, scripts/atlas/checkCourses.mjs): each step a
// title, a tag (setup / idea / step / catch / recap), 1–3 sentences, ONE scene that changes one thing per step, and the
// pseudocode with this step's lines lit. Scenario first, ending on where it's used and its foundations (owner 12-01).
// Written content only — no model (D190). scripts/atlas/writeLessons.mjs merges these into the course file.
const S = (title, tag, say, scene, lines, lit) => ({ title, tag, say: [].concat(say), scene, code: { lines, lit } });
const arr = (items, lit = [], pointers = {}, kicker) => ({ primitive: "array", state: { items, lit, pointers, ...(kicker ? { kicker } : {}) } });
const stk = (items, lit = [], kicker) => ({ primitive: "stack", state: { items, lit, ...(kicker ? { kicker } : {}) } });
const que = (items, lit = [], kicker) => ({ primitive: "queue", state: { items, lit, ...(kicker ? { kicker } : {}) } });
const grid = (rows, lit = [], kicker) => ({ primitive: "grid", state: { rows, lit, ...(kicker ? { kicker } : {}) } });

export const LESSONS = {
  // ── Arrays and strings ──
  "an-array-in-memory": (() => { const c = ["get(a, i):", "  return memory[start + i × size]", "set(a, i, x):", "  memory[start + i × size] = x"]; return [
    S("Seats in a row", "setup", ["A cinema row has numbered seats side by side. To find seat 7 you don't walk past 0 to 6 — you count straight to it.", "An array is that row: values stored next to each other in memory."], arr([4, 8, 15, 16, 23, 42], [], {}, "Six values, side by side"), c, [1]),
    S("Jump straight to a position", "idea", ["Because every slot is the same size, position i lives at start + i × size. One calculation, whatever i is: O(1)."], arr([4, 8, 15, 16, 23, 42], [3], { i: 3 }, "Position 3 is one calculation away"), c, [1, 2]),
    S("Inserting in the middle costs", "catch", ["To put a value at the front, everything else has to shift one place right — n moves.", "Reading is O(1); inserting or deleting in the middle is O(n)."], arr([7, 4, 8, 15, 16, 23, 42], [0], {}, "Insert 7 at the front: six values shift"), c, [3, 4]),
    S("Where it's used", "recap", ["Arrays are the default list in every language, the buffer behind strings and images, and the base of hash tables and heaps.", "Their speed comes from being contiguous: the CPU reads neighbours in one go (cache lines)."], arr([4, 8, 15, 16, 23, 42], [0, 1, 2, 3, 4, 5], {}, "Contiguous memory: fast to read in order"), c, [1, 2, 3, 4]),
  ]; })(),
  "strings-are-arrays-of-characters": (() => { const c = ["isPalindrome(s):", "  i, j = 0, len(s) − 1", "  while i < j:", "    if s[i] ≠ s[j]: return false", "    i += 1; j −= 1", "  return true"]; return [
    S("A word is a row of letters", "setup", ["'level' is five characters in positions 0 to 4. Everything you can do to an array — index it, walk it, compare positions — you can do to a string."], arr(["l", "e", "v", "e", "l"], [], {}, "'level', position by position"), c, [1]),
    S("Compare from both ends", "idea", ["To check whether it reads the same backwards, compare the first and last letters, then move both inwards."], arr(["l", "e", "v", "e", "l"], [0, 4], { i: 0, j: 4 }), c, [2, 3, 4]),
    S("Step inwards", "step", ["e and e match too. When the two positions meet, every pair has matched: it's a palindrome."], arr(["l", "e", "v", "e", "l"], [1, 3], { i: 1, j: 3 }), c, [4, 5]),
    S("Strings can't change in place", "catch", ["In many languages strings are immutable: 'changing' one builds a new copy. Building a long string by adding one piece at a time can cost O(n²) — collect the pieces in a list and join once."], arr(["l", "e", "v", "e", "l"], [2], { "i=j": 2 }), c, [6]),
    S("Where it's used", "recap", ["Validation, search, parsing and every text feature start here: a string is an array of characters with a few rules of its own (encoding, immutability)."], arr(["l", "e", "v", "e", "l"], [0, 1, 2, 3, 4]), c, [1, 2, 3, 4, 5, 6]),
  ]; })(),
  "two-pointers-from-both-ends": (() => { const c = ["pairWithSum(sorted, target):", "  l, r = 0, len − 1", "  while l < r:", "    s = sorted[l] + sorted[r]", "    if s == target: return [l, r]", "    if s < target: l += 1", "    else: r −= 1"]; return [
    S("Two prices that make the budget", "setup", ["A sorted price list and a gift budget of 10. Which two items add up to exactly 10? Trying every pair is n² checks."], arr([1, 3, 4, 6, 8, 11], [], {}, "Sorted prices, budget 10"), c, [1]),
    S("Start at both ends", "idea", ["Put one finger on the cheapest item and one on the dearest: 1 + 11 = 12, too much. The dearest can't work with anything (everything else is ≥ 1), so move the right finger in."], arr([1, 3, 4, 6, 8, 11], [0, 5], { l: 0, r: 5 }), c, [2, 3, 4, 7]),
    S("Too little? Move the left finger", "step", ["1 + 8 = 9, too little: the cheapest can't work with anything left, so move the left finger up. 3 + 8 = 11, too much; 3 + 6 = 9, too little; 4 + 6 = 10."], arr([1, 3, 4, 6, 8, 11], [2, 3], { l: 2, r: 3 }), c, [5, 6]),
    S("Why it's safe", "recap", ["Each move throws away a whole row of pairs that can't work, so the fingers meet in at most n steps: O(n) after sorting.", "Used for pair sums, 3-sum, container problems and merging."], arr([1, 3, 4, 6, 8, 11], [2, 3], { l: 2, r: 3 }, "4 + 6 = 10"), c, [1, 2, 3, 4, 5, 6, 7]),
  ]; })(),
  "two-pointers-at-two-speeds": (() => { const c = ["removeDuplicates(sorted):", "  write = 1", "  for read in 1 .. len − 1:", "    if sorted[read] ≠ sorted[write − 1]:", "      sorted[write] = sorted[read]", "      write += 1", "  return write"]; return [
    S("Duplicates in a sorted log", "setup", ["A sorted list of customer ids has repeats. Keep each id once, in place, without a second list."], arr([1, 1, 2, 3, 3, 3, 4], [], {}, "Sorted, with repeats"), c, [1]),
    S("A reader and a writer", "idea", ["One finger reads every value; the other marks where the next kept value goes. The writer only moves when the reader finds something new."], arr([1, 1, 2, 3, 3, 3, 4], [1], { write: 1, read: 1 }), c, [2, 3]),
    S("Keep what's new", "step", ["The reader reaches 2, which differs from the last kept value (1): copy it to the writer's slot and move the writer on. Repeats are skipped."], arr([1, 2, 2, 3, 3, 3, 4], [1, 2], { write: 2, read: 2 }), c, [4, 5, 6]),
    S("The front is the answer", "recap", ["At the end the first `write` slots hold each id once: 1, 2, 3, 4. One pass, no extra room.", "The same fast / slow pattern finds the middle of a list and detects cycles."], arr([1, 2, 3, 4, 3, 3, 4], [0, 1, 2, 3], { write: 4 }), c, [7]),
  ]; })(),
  "a-window-that-slides": (() => { const c = ["bestWindow(xs, k):", "  total = sum(xs[0 .. k − 1])", "  best = total", "  for i in k .. len − 1:", "    total += xs[i] − xs[i − k]", "    best = max(best, total)", "  return best"]; return [
    S("The best three days", "setup", ["A shop's daily takings, and the question: which three days in a row took the most? Adding up every stretch from scratch repeats almost all the work."], arr([2, 1, 5, 1, 3, 2], [], {}, "Daily takings"), c, [1]),
    S("Add the first window once", "idea", ["Add days 0–2: 2 + 1 + 5 = 8. That's the first window's total."], arr([2, 1, 5, 1, 3, 2], [0, 1, 2], { start: 0 }), c, [2, 3]),
    S("Slide: one in, one out", "step", ["Moving one day on, day 3 joins and day 0 leaves: 8 + 1 − 2 = 7. Each move is two operations, not k."], arr([2, 1, 5, 1, 3, 2], [1, 2, 3], { start: 1 }), c, [4, 5, 6]),
    S("Where it's used", "recap", ["Rolling totals, moving averages, rate limits over the last k requests: a fixed window costs O(n) for the whole list."], arr([2, 1, 5, 1, 3, 2], [2, 3, 4], { start: 2 }, "5 + 1 + 3 = 9 — the best"), c, [7]),
  ]; })(),
  "a-window-that-grows-and-shrinks": (() => { const c = ["longestNoRepeat(s):", "  seen = {}; left = 0; best = 0", "  for right, ch in s:", "    if ch in seen and seen[ch] ≥ left:", "      left = seen[ch] + 1", "    seen[ch] = right", "    best = max(best, right − left + 1)", "  return best"]; return [
    S("The longest stretch with no repeats", "setup", ["In 'abcabcbb', what's the longest run of letters with no letter twice? The window's size isn't fixed this time."], arr(["a", "b", "c", "a", "b", "c", "b", "b"], [], {}, "'abcabcbb'"), c, [1]),
    S("Grow on the right", "idea", ["Extend the window while letters are new: a, b, c — length 3."], arr(["a", "b", "c", "a", "b", "c", "b", "b"], [0, 1, 2], { left: 0, right: 2 }), c, [2, 3, 6, 7]),
    S("Shrink on a repeat", "step", ["The next a repeats the one at 0: move the left edge just past it. The window is still valid, and each letter enters and leaves once."], arr(["a", "b", "c", "a", "b", "c", "b", "b"], [1, 2, 3], { left: 1, right: 3 }), c, [4, 5]),
    S("Where it's used", "recap", ["Grow-and-shrink windows answer 'the longest / shortest stretch that satisfies a rule' in one pass: unique sessions, quality runs, minimum covering windows."], arr(["a", "b", "c", "a", "b", "c", "b", "b"], [1, 2, 3], { left: 1, right: 3 }, "Best length: 3"), c, [8]),
  ]; })(),
  "prefix-sums": (() => { const c = ["build(xs):", "  P = [0]", "  for x in xs: P.append(P[−1] + x)", "rangeSum(lo, hi):", "  return P[hi + 1] − P[lo]"]; return [
    S("Many totals, one list", "setup", ["A dashboard is asked all day for the total sales between two days. Adding the days each time is slow when the questions pile up."], arr([3, 1, 4, 1, 5, 9], [], {}, "Daily sales"), c, [1]),
    S("Running totals", "idea", ["Precompute the running total: P[i] is the sum of the first i days. One pass."], arr([0, 3, 4, 8, 9, 14, 23], [], {}, "P: totals so far"), c, [2, 3]),
    S("Any range is a subtraction", "step", ["Days 2 to 4 (4 + 1 + 5) = P[5] − P[2] = 14 − 4 = 10. Every question is now O(1)."], arr([0, 3, 4, 8, 9, 14, 23], [2, 5], { lo: 2, "hi+1": 5 }), c, [4, 5]),
    S("Where it's used", "recap", ["Range queries in analytics, counting runs that hit a target, 2-D image integral tables — and the idea a Fenwick tree keeps fast when values change."], arr([0, 3, 4, 8, 9, 14, 23], [2, 5]), c, [1, 2, 3, 4, 5]),
  ]; })(),
  "moving-things-in-place": (() => { const c = ["zerosToEnd(xs):", "  write = 0", "  for x in xs:", "    if x ≠ 0: xs[write] = x; write += 1", "  for i in write .. len − 1: xs[i] = 0"]; return [
    S("Push the blanks to the end", "setup", ["A form's list of answers has blanks (0) scattered through it. The app wants the answers first, in order, then the blanks — without a second list."], arr([0, 1, 0, 3, 12], [], {}, "Answers with blanks"), c, [1]),
    S("Write the keepers forward", "idea", ["Walk the list; each non-blank is written at the next write position. The keepers end up at the front, still in order."], arr([1, 3, 12, 3, 12], [0, 1, 2], { write: 3 }), c, [2, 3, 4]),
    S("Fill the rest", "step", ["Everything from the write position on becomes a blank. One pass plus a fill: O(n), O(1) extra room."], arr([1, 3, 12, 0, 0], [3, 4], { write: 3 }), c, [5]),
    S("Where it's used", "recap", ["In-place partitioning is the heart of quicksort, of removing items from arrays, and of memory-tight code on devices."], arr([1, 3, 12, 0, 0], [0, 1, 2, 3, 4]), c, [1, 2, 3, 4, 5]),
  ]; })(),
  "rotating-and-reversing": (() => { const c = ["rotateRight(xs, k):", "  k = k mod len", "  reverse(xs, 0, len − 1)", "  reverse(xs, 0, k − 1)", "  reverse(xs, k, len − 1)"]; return [
    S("Turn the carousel", "setup", ["A homepage carousel shows items in order; rotating it right by 2 moves the last two to the front. Doing it one step at a time is k × n moves."], arr([1, 2, 3, 4, 5, 6, 7], [], {}, "Rotate right by 2"), c, [1, 2]),
    S("Reverse everything", "idea", ["Reverse the whole list: 7 6 5 4 3 2 1. The last two are now first — but backwards."], arr([7, 6, 5, 4, 3, 2, 1], [0, 1, 2, 3, 4, 5, 6]), c, [3]),
    S("Reverse each part back", "step", ["Reverse the first k (6 7) and the rest (1 2 3 4 5): 6 7 1 2 3 4 5. Three reversals, each O(n), no extra room."], arr([6, 7, 1, 2, 3, 4, 5], [0, 1], { k: 2 }), c, [4, 5]),
    S("Where it's used", "recap", ["Rotations show up in circular buffers, string matching (a rotation is inside s + s) and in-place array tricks."], arr([6, 7, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5, 6]), c, [1, 2, 3, 4, 5]),
  ]; })(),
  "walking-a-grid": (() => { const c = ["neighbours(r, c):", "  for dr, dc in [(1,0), (−1,0), (0,1), (0,−1)]:", "    nr, nc = r + dr, c + dc", "    if 0 ≤ nr < rows and 0 ≤ nc < cols:", "      yield (nr, nc)"]; return [
    S("A map as rows of cells", "setup", ["A game map, a spreadsheet, an image: rows and columns of cells. Cell (r, c) is row r, column c."], grid(["....", ".#..", "...."], [], "A 3 × 4 map, one wall"), c, [1]),
    S("The four neighbours", "idea", ["From (1, 2) you can step up, down, left or right — four candidates."], grid(["..x.", ".#x.", "..x."], [[0, 2], [2, 2], [1, 1], [1, 3]], "Up, down, left, right of (1, 2)"), c, [2, 3]),
    S("Stay on the map", "catch", ["At an edge some neighbours fall off the map; check the bounds before you look. (Here the left neighbour is a wall — the walker decides what that means.)"], grid(["x...", "....", "...."], [[1, 0], [0, 1]], "From the corner, only two"), c, [4, 5]),
    S("Where it's used", "recap", ["Flood fills, islands, shortest paths on maps, spiral reads and image filters all start with this neighbour loop."], grid(["....", ".#..", "...."], [[1, 2]]), c, [1, 2, 3, 4, 5]),
  ]; })(),

  // ── Linked lists ──
  "nodes-and-next-pointers": (() => { const c = ["node = { val, next }", "walk(head):", "  n = head", "  while n: visit(n.val); n = n.next"]; return [
    S("A treasure hunt", "setup", ["Each clue says where the next clue is. To reach clue 4 you follow 1 → 2 → 3 → 4 — there's no jumping straight there.", "A linked list is that: nodes that each hold a value and a pointer to the next."], arr(["7", "→3", "→9", "→2"], [], {}, "Nodes, each pointing at the next"), c, [1]),
    S("Walk from the head", "idea", ["Start at the first node (the head) and follow next until there isn't one. Reaching position i takes i steps: O(n)."], arr([7, 3, 9, 2], [2], { n: 2 }), c, [2, 3, 4]),
    S("Inserting is cheap", "step", ["To insert after a node you already hold, change two pointers — no shifting, O(1). That's the trade against arrays."], arr([7, 3, 5, 9, 2], [2], { new: 2 }), c, [1]),
    S("Where it's used", "recap", ["Queues and LRU caches (with a map), undo histories, the buckets of hash tables, and memory allocators' free lists."], arr([7, 3, 5, 9, 2], [0, 1, 2, 3, 4]), c, [1, 2, 3, 4]),
  ]; })(),
  "reversing-a-list": (() => { const c = ["reverse(head):", "  prev, cur = null, head", "  while cur:", "    nxt = cur.next", "    cur.next = prev", "    prev, cur = cur, nxt", "  return prev"]; return [
    S("Play the queue backwards", "setup", ["A music queue is a chain 1 → 2 → 3 → 4. Reverse it in place, with no second copy."], arr([1, 2, 3, 4], [], { head: 0 }), c, [1, 2]),
    S("Turn one arrow at a time", "idea", ["Hold three things: the reversed part (prev), the current node, and the next one. Point the current node back at prev, then move all three along."], arr([1, 2, 3, 4], [0], { prev: 0, cur: 1 }, "1 now points back to nothing"), c, [3, 4, 5, 6]),
    S("Keep going", "step", ["After every node is turned, prev is the old tail — the new head: 4 → 3 → 2 → 1."], arr([4, 3, 2, 1], [0], { head: 0 }), c, [7]),
    S("Why it's safe", "recap", ["Invariant: everything behind prev is reversed, everything from cur on is untouched. Used in palindrome checks, k-group reversal and undo."], arr([4, 3, 2, 1], [0, 1, 2, 3]), c, [1, 2, 3, 4, 5, 6, 7]),
  ]; })(),
  "merging-two-sorted-lists": (() => { const c = ["merge(a, b):", "  tail = start = placeholder", "  while a and b:", "    if a.val ≤ b.val: tail.next = a; a = a.next", "    else: tail.next = b; b = b.next", "    tail = tail.next", "  tail.next = a or b", "  return start.next"]; return [
    S("Two sorted queues", "setup", ["Two printers each keep their jobs sorted by time: 1 → 4 → 6 and 2 → 3 → 7. Join them into one sorted chain, reusing the nodes."], arr([1, 4, 6, "|", 2, 3, 7], [], {}, "a: 1 4 6 · b: 2 3 7"), c, [1]),
    S("Take the smaller front", "idea", ["Compare the two fronts; hang the smaller one on the result and move that chain on. A placeholder head means no special case for the first node."], arr([1, 2], [1], {}, "1, then 2 …"), c, [2, 3, 4, 5, 6]),
    S("Hang the rest", "step", ["When one chain runs out, the rest of the other is already sorted — attach it in one step."], arr([1, 2, 3, 4, 6, 7], [5], {}, "… 6, then the rest: 7"), c, [7, 8]),
    S("Where it's used", "recap", ["The merge step of merge sort, merging sorted streams and logs, and k-way merges with a heap."], arr([1, 2, 3, 4, 6, 7], [0, 1, 2, 3, 4, 5]), c, [1, 2, 3, 4, 5, 6, 7, 8]),
  ]; })(),
  "fast-and-slow-pointers": (() => { const c = ["middle(head):", "  slow = fast = head", "  while fast and fast.next:", "    slow = slow.next", "    fast = fast.next.next", "  return slow"]; return [
    S("Find the middle without counting", "setup", ["A chain of unknown length. To find its middle you could count it, then walk half — two passes."], arr([1, 2, 3, 4, 5], [], {}, "Where's the middle?"), c, [1]),
    S("Two walkers, two speeds", "idea", ["Send two walkers from the head: slow takes one step, fast takes two."], arr([1, 2, 3, 4, 5], [0], { slow: 0, fast: 0 }), c, [2]),
    S("When fast finishes", "step", ["When fast reaches the end, slow has gone half as far — the middle."], arr([1, 2, 3, 4, 5], [2], { slow: 2, fast: 4 }), c, [3, 4, 5, 6]),
    S("Where it's used", "recap", ["The same two speeds detect a cycle (fast laps slow), find the n-th from the end (a fixed gap), and split lists for merge sort."], arr([1, 2, 3, 4, 5], [2], { middle: 2 }), c, [1, 2, 3, 4, 5, 6]),
  ]; })(),
  "finding-a-cycle": (() => { const c = ["hasCycle(head):", "  slow = fast = head", "  while fast and fast.next:", "    slow = slow.next; fast = fast.next.next", "    if slow is fast: return true", "  return false"]; return [
    S("A chain that loops", "setup", ["A bug made a list's last node point back into the middle, so walking it never ends. How do you notice with no extra memory?"], arr([3, 2, 0, -4, "→2"], [], {}, "−4 points back to 2"), c, [1]),
    S("A runner and a walker", "idea", ["Send slow (1 step) and fast (2 steps). If there's no loop, fast falls off the end."], arr([3, 2, 0, -4], [1, 2], { slow: 1, fast: 2 }), c, [2, 3, 4]),
    S("Inside a loop they meet", "step", ["If there is a loop, fast gains one step on slow every move, so it must land on slow — like a runner lapping a walker on a track."], arr([3, 2, 0, -4], [3], { "slow=fast": 3 }), c, [5]),
    S("Where it's used", "recap", ["Floyd's cycle detection finds loops in linked structures, repeating states (the digit-square game), and cycles in random-number generators — in O(1) memory."], arr([3, 2, 0, -4], [1, 2, 3]), c, [1, 2, 3, 4, 5, 6]),
  ]; })(),
  "the-dummy-head": (() => { const c = ["removeAll(head, v):", "  start = node(0, next=head)", "  prev = start", "  while prev.next:", "    if prev.next.val == v: prev.next = prev.next.next", "    else: prev = prev.next", "  return start.next"]; return [
    S("What if the head goes?", "setup", ["Remove every 6 from 6 → 1 → 6 → 2. The first node itself must go, so the head changes — usually a special case."], arr([6, 1, 6, 2], [0], {}, "The head is a 6"), c, [1]),
    S("Put a placeholder in front", "idea", ["Add a placeholder node before the head. Now every real node, the first included, has a node before it."], arr(["·", 6, 1, 6, 2], [0], { start: 0 }), c, [2, 3]),
    S("One rule for every node", "step", ["Look at prev.next: if it's a 6, skip it; otherwise step on. The first 6 is removed exactly like the second."], arr(["·", 1, 2], [0], { prev: 0 }), c, [4, 5, 6]),
    S("Where it's used", "recap", ["The placeholder (sentinel) head simplifies merging, removing, partitioning and k-group reversal — return start.next at the end."], arr([1, 2], [0, 1]), c, [7]),
  ]; })(),

  // ── Stacks and queues ──
  "last-in-first-out": (() => { const c = ["push(x): items.append(x)", "pop(): return items.removeLast()", "peek(): return items.last()"]; return [
    S("A pile of plates", "setup", ["You put plates on top of a pile and take them off the top. The last one in is the first one out."], stk(["A", "B", "C"], [], "A, B, C pushed in that order"), c, [1]),
    S("Push and pop at the top", "idea", ["push puts a value on top; pop takes the top one off. Both O(1)."], stk(["A", "B", "C", "D"], [3], "push D"), c, [1, 2]),
    S("Undo is a pop", "step", ["An editor pushes every change; undo pops the most recent one and reverses it."], stk(["A", "B", "C"], [2], "pop → D (undone)"), c, [2, 3]),
    S("Where it's used", "recap", ["Undo, the browser's back button, matching brackets, evaluating expressions — and the call stack that runs every function."], stk(["A", "B", "C"], [0, 1, 2]), c, [1, 2, 3]),
  ]; })(),
  "matching-brackets": (() => { const c = ["balanced(s):", "  pile = []", "  for ch in s:", "    if ch is an opener: pile.push(ch)", "    elif not pile or pile.pop() ≠ opener(ch): return false", "  return pile is empty"]; return [
    S("Does every bracket close?", "setup", ["'{[()]}' is fine; '([)]' isn't. A code editor checks this on every keystroke."], arr(["{", "[", "(", ")", "]", "}"], [], {}, "{[()]}"), c, [1]),
    S("Openers go on the pile", "idea", ["Push each opener. The most recent unclosed opener is on top — the only one allowed to close next."], stk(["{", "[", "("], [2], "{ [ ( pushed"), c, [3, 4]),
    S("A closer must match the top", "step", ["')' pops '(' — a match. ']' pops '[', '}' pops '{'. A mismatch, or a closer with an empty pile, fails at once."], stk(["{"], [0], "after ) and ]"), c, [5]),
    S("Leftovers fail too", "recap", ["At the end the pile must be empty. Used by every parser, linter and JSON / XML reader."], stk([], [], "empty: balanced"), c, [6]),
  ]; })(),
  "first-in-first-out": (() => { const c = ["enqueue(x): items.addLast(x)", "dequeue(): return items.removeFirst()", "front(): return items.first()"]; return [
    S("The line at the counter", "setup", ["The first person to join the line is the first served. New arrivals join the back."], que(["Ann", "Bo", "Cy"], [], "Ann first, Cy last"), c, [1]),
    S("In at the back, out at the front", "idea", ["enqueue adds at the back; dequeue takes from the front. With a ring buffer or linked list both are O(1)."], que(["Ann", "Bo", "Cy", "Dee"], [3], "Dee joins"), c, [1, 2]),
    S("Serve in order", "step", ["dequeue serves Ann; Bo is now at the front. Nobody jumps the line."], que(["Bo", "Cy", "Dee"], [0], "Ann served"), c, [2, 3]),
    S("Where it's used", "recap", ["Print and job queues, breadth-first search, message brokers, rate limiters (the last N seconds)."], que(["Bo", "Cy", "Dee"], [0, 1, 2]), c, [1, 2, 3]),
  ]; })(),
  "a-ring-buffer": (() => { const c = ["push(x):", "  if count == size: return false", "  buf[(head + count) mod size] = x; count += 1", "pop():", "  if count == 0: return none", "  x = buf[head]; head = (head + 1) mod size; count −= 1", "  return x"]; return [
    S("Fixed memory, endless stream", "setup", ["A sensor board has room for 5 readings. Readings keep arriving and the uploader keeps taking them — shifting everything along each time would be slow."], arr(["", "", "", "", ""], [], {}, "Five slots"), c, [1]),
    S("Write at the back, wrap around", "idea", ["Keep where the oldest reading is (head) and how many there are. The next slot is (head + count) mod size."], arr([7, 8, 9, "", ""], [2], { head: 0 }), c, [2, 3]),
    S("Read from the front", "step", ["pop takes buf[head] and moves head on. When writes reach the end they wrap to slot 0."], arr([10, 8, 9, 4, 5], [0], { head: 1 }), c, [4, 5, 6, 7]),
    S("Where it's used", "recap", ["Audio and network buffers, logs on embedded devices, lock-free queues between threads, and `tail -n`."], arr([10, 8, 9, 4, 5], [0, 1, 2, 3, 4]), c, [1, 2, 3, 4, 5, 6, 7]),
  ]; })(),
  "a-queue-from-two-stacks": (() => { const c = ["enqueue(x): inbox.push(x)", "dequeue():", "  if outbox is empty:", "    while inbox: outbox.push(inbox.pop())", "  return outbox.pop()"]; return [
    S("Only piles available", "setup", ["You have two last-in-first-out piles and need first-in-first-out behaviour. Can piles make a line?"], stk([1, 2, 3], [], "inbox: 1 2 3 (3 on top)"), c, [1]),
    S("Pour one pile into the other", "idea", ["Pouring the inbox into an empty outbox reverses it: the oldest (1) ends up on top."], stk([3, 2, 1], [2], "outbox: 1 on top"), c, [2, 3, 4]),
    S("Pop the outbox", "step", ["dequeue pops 1, then 2, then 3 — first in, first out. New arrivals wait in the inbox until the outbox is empty again."], stk([3, 2], [1], "1 dequeued"), c, [5]),
    S("Why it's fast", "recap", ["Each item is moved from inbox to outbox once, so dequeue is amortised O(1). The same trick builds queues in functional languages."], stk([3], [0]), c, [1, 2, 3, 4, 5]),
  ]; })(),
  "the-monotonic-stack": (() => { const c = ["daysUntilWarmer(t):", "  ans = [0] × len; waiting = []", "  for i, x in t:", "    while waiting and t[waiting.top] < x:", "      j = waiting.pop(); ans[j] = i − j", "    waiting.push(i)", "  return ans"]; return [
    S("How long until it's warmer?", "setup", ["For each day's temperature, how many days until a warmer one? Looking ahead from every day is n² checks."], arr([73, 74, 75, 71, 69, 72, 76], [], {}, "Temperatures"), c, [1]),
    S("Keep the days still waiting", "idea", ["Keep a pile of days that haven't found a warmer day yet. Their temperatures fall from bottom to top."], stk(["75", "71", "69"], [2], "days 2, 3, 4 waiting"), c, [2, 3, 6]),
    S("A warm day answers many", "step", ["Day 5 (72) is warmer than 69 and 71: pop both and record their waits (1 and 2). 75 stays — it's warmer."], stk(["75", "72"], [1], "after day 5"), c, [4, 5]),
    S("Where it's used", "recap", ["Next greater / smaller element, stock spans, the largest rectangle in a histogram, trapping rain water — each index pushed and popped once: O(n)."], stk(["76"], [0]), c, [1, 2, 3, 4, 5, 6, 7]),
  ]; })(),
  "next-greater-element": (() => { const c = ["nextGreater(xs):", "  ans = [−1] × len; pile = []", "  for i in len − 1 down to 0:", "    while pile and pile.top ≤ xs[i]: pile.pop()", "    if pile: ans[i] = pile.top", "    pile.push(xs[i])", "  return ans"]; return [
    S("The next taller building", "setup", ["Looking right from each building on a street, which is the first one taller? −1 if none."], arr([2, 1, 2, 4, 3], [], {}, "Heights"), c, [1]),
    S("Walk from the right", "idea", ["Walk from the right end, keeping a pile of candidates. Anything not taller than the current building can never be the answer for buildings further left — pop it."], stk(["4", "3"], [1], "from position 3"), c, [3, 4]),
    S("The top is the answer", "step", ["For the 2 at position 2, pop nothing taller-or-equal… the top is 4: its next taller. Then push 2."], stk(["4", "2"], [1], "position 2 → 4"), c, [5, 6]),
    S("Where it's used", "recap", ["Next-greater queries power span calculations, skyline views and pricing alerts; the same pile in the other direction gives 'previous smaller'."], arr([4, 2, 4, -1, -1], [0, 1, 2, 3, 4], {}, "Answers"), c, [7]),
  ]; })(),
};
