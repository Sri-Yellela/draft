# Course review — Data structures and algorithms (v1)

> Draft content for the owner's review (D204). Nothing is served until `content/atlas/courses/approvals.json` lists `data-structures-and-algorithms`. Written in draft's own words; no model.

Every idea the coding rounds lean on, one short lesson at a time: a drawing that changes one thing per step, the words for it, and the code that does it.

## 01 Foundations

_How work grows with the input; memory and pointers; recursion._

- **Big O, acted out** · 7 min · teaches big-o-notation · 7 steps (written)
- **Memory and pointers** · 8 min · teaches pointers · title only
- **Recursion, one call at a time** · 8 min · teaches recursion · title only
- **Bits and bytes** · 7 min · teaches bit-manipulation · title only

### Big O, acted out

1. **The question** _(setup)_ — Seven structures, four jobs. Which one finds a value fastest? Most people say an array, because it is indexed. Close — but not enough.
   - code lit: —
2. **Reading by position** _(step)_ — Reading the 4th item: an array jumps straight there in one step. A linked list has to hop from the start, one node at a time.
   - code lit: `read the 4th item`
3. **Finding a value** _(step)_ — Finding a value: an array checks every item until it meets it. A hash map works out the bucket and looks once.
   - THE CATCH: “Indexed” helps only when you know the position. Finding by value is a different job.
   - code lit: `find a value`
4. **Adding in the middle** _(step)_ — Adding in the middle of an array shifts everything after it along. A list just re-points one link.
   - code lit: `add one in the middle`
5. **Removing** _(step)_ — Removing works the same way: shift the array back, or unlink one node of the list.
   - code lit: `remove one`
6. **Count the steps** _(idea)_ — A sorted tree halves what is left at every step: among 7 values, any one is found in 3 looks, not 7. That halving is what O(log n) means.
   - code lit: `find a value`
7. **Recap** _(recap)_ — There is no fastest structure — only the fastest for a job. Name the job first, then pick: position → array, value → hash map, order → tree.
   - code lit: `read the 4th item` · `find a value` · `add one in the middle` · `remove one`

## 02 Arrays and strings

_Two pointers, sliding windows, prefix sums, in-place moves._

- **An array in memory** · 6 min · teaches arrays-and-hashing · title only
- **Strings are arrays of characters** · 6 min · teaches arrays-and-hashing · title only
- **Two pointers from both ends** · 7 min · teaches two-pointers · title only
- **Two pointers at two speeds** · 7 min · teaches two-pointers · title only
- **A window that slides** · 8 min · teaches sliding-window · title only
- **A window that grows and shrinks** · 8 min · teaches sliding-window · title only
- **Prefix sums** · 7 min · teaches prefix-sums · title only
- **Moving things in place** · 6 min · teaches two-pointers · title only
- **Rotating and reversing** · 6 min · teaches math-and-geometry · title only
- **Walking a grid** · 7 min · teaches math-and-geometry · title only

## 03 Linked lists

_Nodes and next pointers; reversing, merging, finding the middle._

- **Nodes and next pointers** · 6 min · teaches linked-lists-and-fast-slow-pointers · title only
- **Reversing a list** · 7 min · teaches linked-lists-and-fast-slow-pointers · title only
- **Merging two sorted lists** · 7 min · teaches linked-lists-and-fast-slow-pointers · title only
- **Fast and slow pointers** · 7 min · teaches linked-lists-and-fast-slow-pointers · title only
- **Finding a cycle** · 6 min · teaches linked-lists-and-fast-slow-pointers · title only
- **The dummy head** · 5 min · teaches linked-lists-and-fast-slow-pointers · title only

## 04 Stacks and queues

_Last in first out, first in first out, and the monotonic stack._

- **Last in, first out** · 6 min · teaches stacks-and-monotonic-stacks · title only
- **Matching brackets** · 6 min · teaches stacks-and-monotonic-stacks · title only
- **First in, first out** · 6 min · teaches queues-and-ring-buffers · title only
- **A ring buffer** · 7 min · teaches queues-and-ring-buffers · title only
- **A queue from two stacks** · 6 min · teaches queues-and-ring-buffers · title only
- **The monotonic stack** · 8 min · teaches stacks-and-monotonic-stacks · title only
- **Next greater element** · 7 min · teaches stacks-and-monotonic-stacks · title only

## 05 Hashing

_Turning a key into a slot: lookups, counting, sets, collisions._

- **How a table finds anything** · 5 min · teaches arrays-and-hashing · 5 steps (written)
- **Putting a key away** · 6 min · teaches arrays-and-hashing · 7 steps (written)
- **Two sums in one pass** · 7 min · teaches arrays-and-hashing · 6 steps (written)
- **Counting with a table** · 6 min · teaches arrays-and-hashing · 5 steps (written)
- **Sets: keys with no values** · 6 min · teaches arrays-and-hashing · 5 steps (written)

### How a table finds anything

1. **A row of boxes** _(setup)_ — Picture eight numbered boxes in a row, 0 to 7. You can open any box at once if you know its number. That is all an array is: a row of places you reach by position.
   - code lit: `box = table[i]   // one step, whatever i is`
2. **Looking without a number** _(idea)_ — Now someone asks: which box holds “owl”? With no number to go on, you open box 0, then 1, then 2… On a long row that is a long walk. The work grows with the number of boxes.
   - code lit: `for i in 0 … size − 1:` · `if table[i] holds key: return i`
3. **Let the key say where** _(idea)_ — What if the key itself told you its box? Turn “owl” into a number by a fixed rule, and that number names the box. The rule is called a hash function. Same key in, same number out, every time.
   - code lit: `slot = hash(key) mod size`
4. **One step, whatever the size** _(step)_ — Now finding “owl” is: work out its number, open that one box. Two steps on a table of 8, and still two on a table of a million. That is why people call a lookup in a hash table constant time, O(1).
   - WHY IT MATTERS: Most “make this faster” interview answers start by swapping a search through a list for one look in a table.
   - code lit: `slot = hash(key) mod size` · `return table[slot]`
5. **Recap** _(recap)_ — A table is boxes plus a rule. The rule turns a key into a box number, so you never search. Next lesson: what that rule looks like, and what happens when two keys want the same box.
   - code lit: `slot = hash(key) mod size`

### Putting a key away

1. **The table** _(setup)_ — A table of 8 empty slots, numbered 0 to 7. We want to put three words away so we can find them again: cat, dog and owl.
   - code lit: `put(key, value):`
2. **Turn the key into a number** _(step)_ — Our rule adds up each letter’s place in the alphabet. c is 3, a is 1, t is 20, so “cat” becomes 24. Any rule works if the same key always gives the same number.
   - THE RULE: Real tables use rules that scatter keys far more evenly than adding letters — but the idea is the same.
   - code lit: `n = hash(key)`
3. **Fold it into a slot** _(step)_ — 24 is bigger than the table, so we fold it in: the remainder after dividing by 8. 24 mod 8 is 0, so “cat” belongs in slot 0.
   - code lit: `slot = n mod size`
4. **Put it away** _(step)_ — Slot 0 is empty, so “cat” goes straight in. Then “dog”: 4 + 15 + 7 = 26, and 26 mod 8 is 2 — into slot 2.
   - code lit: `if table[slot] is empty:` · `table[slot] = (key, value)`
5. **Two keys, one slot** _(catch)_ — Now “owl”: 15 + 23 + 12 = 50, and 50 mod 8 is 2 — the slot “dog” already holds. Two different keys, one slot: a collision. It is not a mistake. With more keys than slots it is certain; the table only has to decide what to do.
   - HOW OFTEN: On 8 slots, the 4th key you add is already more likely than not to land on a taken slot.
   - code lit: `else:   // a collision`
6. **Chain them** _(step)_ — One answer is to let a slot hold a short list. “owl” joins “dog” in slot 2 as a chain: dog, then owl. The table stays fast as long as the chains stay short — which is why tables grow when they fill up.
   - code lit: `else:   // a collision` · `chain (key, value) onto table[slot]`
7. **Find it again** _(recap)_ — To find “owl”, run the same rule: 50, slot 2. Walk the short chain there — dog, owl — and stop when the key matches. Same rule in, same slot out. That is the whole trick.
   - code lit: `slot = hash(key) mod size` · `for each (k, v) in table[slot]:` · `if k == key: return v`

### Two sums in one pass

1. **The question** _(setup)_ — Given a list of numbers and a target, find two positions whose numbers add up to the target. Our list: 4, 11, 7, 2. Target: 9.
   - code lit: `pairSum(nums, target):`
2. **The slow way** _(idea)_ — Try every pair: 4 with 11, 4 with 7, 4 with 2… For n numbers that is about n² ⁄ 2 checks. We can do it in one walk if we remember what we have already seen.
   - code lit: `pairSum(nums, target):`
3. **Ask before you store** _(step)_ — Take 4. To reach 9 it needs a 5. Is 5 in the table? No. So store 4 (in slot 4, since 4 mod 8 is 4) with its position, 0.
   - code lit: `for i, x in nums:` · `need = target − x` · `if need in seen: return [seen[need], i]` · `seen[x] = i`
4. **Keep walking** _(step)_ — 11 needs −2: not there, store 11 (slot 3). 7 needs 2: not there yet, store 7 (slot 7).
   - code lit: `for i, x in nums:` · `need = target − x` · `if need in seen: return [seen[need], i]` · `seen[x] = i`
5. **The match** _(step)_ — Now 2. It needs a 7 — and 7 is in the table, at position 2. The answer is positions 2 and 3. One walk, one look in the table per number: O(n) time, O(n) space.
   - THE PATTERN: “Have I already seen what I need?” — a table turns that question into one step.
   - code lit: `if need in seen: return [seen[need], i]`
6. **Recap** _(recap)_ — Walk once. For each number, ask the table for its partner, then put the number away. The table is your memory of the walk so far.
   - code lit: `seen = empty table` · `if need in seen: return [seen[need], i]` · `seen[x] = i`

### Counting with a table

1. **What we want** _(setup)_ — How many times does each letter appear in “banana”? A table keyed by letter, holding a count, answers it in one walk.
   - code lit: `count(word):` · `counts = empty table`
2. **The first letters** _(step)_ — b is new: counts[b] = 1 (b is 2, slot 2). a is new: counts[a] = 1 (slot 1). n is new: counts[n] = 1 (14 mod 8, slot 6).
   - code lit: `for ch in word:` · `counts[ch] = counts.get(ch, 0) + 1`
3. **Seen before** _(step)_ — The next a lands in slot 1 again and finds itself there, so its count goes up to 2. Then n goes up to 2, and a to 3.
   - code lit: `counts[ch] = counts.get(ch, 0) + 1`
4. **Read the answer** _(step)_ — b 1, a 3, n 2. Each letter cost one look, so the whole count is O(n) for a word of n letters.
   - WHERE IT SHOWS UP: Anagrams, the most common item, and “is this a permutation of that” all start with a count.
   - code lit: `return counts`
5. **Recap** _(recap)_ — A counting table is a table whose values are numbers: look the key up, add one, put it back.
   - code lit: `counts[ch] = counts.get(ch, 0) + 1`

### Sets: keys with no values

1. **Keys with no values** _(setup)_ — Sometimes you only need to know whether you have met a key before. A set is a table that keeps keys and nothing else.
   - code lit: `hasRepeat(nums):` · `seen = empty set`
2. **Add as you go** _(step)_ — Does 5, 1, 9, 1 hold a repeat? 5 is new: add it (slot 5). 1 is new: add it (slot 1).
   - code lit: `for x in nums:` · `if x in seen: return true` · `add x to seen`
3. **A shared slot is not a repeat** _(catch)_ — 9 folds into slot 1 too (9 mod 8 is 1). Slot 1 is taken — but by 1, not 9. A collision is not a repeat, so 9 joins the chain.
   - code lit: `if x in seen: return true` · `add x to seen`
4. **The repeat** _(step)_ — Then 1 again: slot 1, walk the chain — 1 is there. Return true. One look per number: O(n).
   - code lit: `if x in seen: return true`
5. **Recap** _(recap)_ — Ask the set, then add. A set answers “seen it?” in one step, and a collision only means a short walk, never a wrong answer.
   - code lit: `if x in seen: return true` · `add x to seen`

## 06 Trees

_Roots and children; walks in every order; binary search trees._

- **Roots, children and leaves** · 6 min · teaches trees-and-tree-traversal · title only
- **Depth-first walks** · 8 min · teaches trees-and-tree-traversal · title only
- **Level by level** · 7 min · teaches trees-and-tree-traversal · title only
- **How deep is a tree** · 6 min · teaches trees-and-tree-traversal · title only
- **Binary search trees** · 8 min · teaches binary-search-trees-and-balanced-trees · title only
- **Checking a search tree** · 7 min · teaches binary-search-trees-and-balanced-trees · title only
- **Keeping a tree balanced** · 9 min · teaches binary-search-trees-and-balanced-trees · title only
- **Tries: trees of letters** · 9 min · teaches tries · title only

## 07 Heaps

_The smallest on top, always; the top k; merging sorted streams._

- **The smallest on top** · 6 min · teaches heaps-and-priority-queues · title only
- **Pushing and popping** · 7 min · teaches heaps-and-priority-queues · title only
- **A heap inside an array** · 7 min · teaches heaps-and-priority-queues · title only
- **The top k** · 6 min · teaches heaps-and-priority-queues · title only
- **Merging sorted streams** · 7 min · teaches heaps-and-priority-queues · title only
- **A running median** · 7 min · teaches heaps-and-priority-queues · title only

## 08 Graphs

_Things joined by edges; breadth and depth first; shortest paths._

- **Things joined by edges** · 6 min · teaches graphs-bfs-and-dfs · title only
- **Storing a graph** · 7 min · teaches graphs-bfs-and-dfs · title only
- **Breadth first** · 8 min · teaches graphs-bfs-and-dfs · title only
- **Depth first** · 8 min · teaches graphs-bfs-and-dfs · title only
- **Islands in a grid** · 7 min · teaches graphs-bfs-and-dfs · title only
- **Spreading in waves** · 7 min · teaches graphs-bfs-and-dfs · title only
- **Ordering with prerequisites** · 8 min · teaches topological-sort · title only
- **Spotting a cycle** · 7 min · teaches topological-sort · title only
- **Union-find** · 8 min · teaches union-find · title only
- **Shortest paths with weights** · 9 min · teaches shortest-paths-and-spanning-trees · title only
- **Paths with a step limit** · 8 min · teaches shortest-paths-and-spanning-trees · title only
- **Spanning trees** · 8 min · teaches shortest-paths-and-spanning-trees · title only
- **Choosing the right walk** · 6 min · teaches graphs-bfs-and-dfs · title only

## 09 Sorting and searching

_Merge, quick and counting sorts; binary search on anything._

- **Why sorting helps** · 5 min · teaches sorting · title only
- **Merge sort** · 8 min · teaches sorting, divide-and-conquer · title only
- **Quick sort** · 8 min · teaches sorting, divide-and-conquer · title only
- **Counting sort** · 6 min · teaches sorting · title only
- **Binary search** · 7 min · teaches binary-search · title only
- **Searching a rotated list** · 7 min · teaches binary-search · title only
- **Binary search on the answer** · 8 min · teaches binary-search · title only
- **Intervals: sort, then sweep** · 7 min · teaches intervals · title only

## 10 Greedy choices

_Take the best step now — when that's right and when it isn't._

- **The best step now** · 8 min · teaches greedy-algorithms · title only
- **When greedy fails** · 8 min · teaches greedy-algorithms · title only
- **Reach as far as you can** · 9 min · teaches greedy-algorithms · title only

## 11 Backtracking

_Choose, explore, un-choose: permutations, subsets, N-queens._

- **Choose, explore, un-choose** · 8 min · teaches backtracking · title only
- **Every subset** · 8 min · teaches backtracking · title only
- **Every order** · 9 min · teaches backtracking · title only
- **Queens that never meet** · 10 min · teaches backtracking · title only

## 12 Dynamic programming

_Remember the answers to smaller questions; tables and choices._

- **Remember smaller answers** · 8 min · teaches dynamic-programming · title only
- **Climbing one or two at a time** · 8 min · teaches dynamic-programming · title only
- **Take it or leave it** · 9 min · teaches dynamic-programming · title only
- **Making change** · 9 min · teaches dynamic-programming · title only
- **Growing a subsequence** · 9 min · teaches dynamic-programming · title only
- **Two strings, one table** · 9 min · teaches dynamic-programming · title only
- **Editing one word into another** · 9 min · teaches dynamic-programming · title only
- **Reading a DP table backwards** · 9 min · teaches dynamic-programming · title only
