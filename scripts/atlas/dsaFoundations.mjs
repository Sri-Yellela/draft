// ⭐ 47s coverage run (12-02) — the DSA course's recaps brought to the owner's 12-01 format: every lesson ends on where it's used
// AND names its conceptual foundations (the other five courses are pinned by test/courseLibrary47s.test.js). Idempotent: a recap
// that already names its foundations is left alone; a title without "where it's used" gets it. Keeps the file's JSON and line
// endings. Draft's own words — no model (D190).  Run: node scripts/atlas/dsaFoundations.mjs
import fs from "node:fs";

export const FOUNDATIONS = {
  "big-o-acted-out": "Foundations: asymptotic notation — O(f(n)) bounds the growth of the work up to a constant factor, ignoring the small cases.",
  "memory-and-pointers": "Foundations: the memory model — values live at addresses; references share one object, copies make two.",
  "recursion-one-call-at-a-time": "Foundations: mathematical induction — a base case plus a step that shrinks the problem proves (and computes) every case.",
  "bits-and-bytes": "Foundations: binary place value and Boolean algebra — AND, OR, XOR and shifts act on all bits at once.",
  "divisors-and-primes": "Foundations: the division algorithm a = q·b + r with 0 ≤ r < b gives gcd(a, b) = gcd(b, r), and every composite number has a prime factor no bigger than its square root.",
  "an-array-in-memory": "Foundations: address arithmetic — base + i × size gives O(1) random access in contiguous memory.",
  "strings-are-arrays-of-characters": "Foundations: a string is a sequence over an alphabet; equality and order compare it position by position.",
  "two-pointers-from-both-ends": "Foundations: monotonicity on sorted data — each comparison rules out a whole row of pairs, so n steps suffice.",
  "two-pointers-at-two-speeds": "Foundations: a loop invariant — everything before the writer is the answer so far — makes the in-place pass correct.",
  "a-window-that-slides": "Foundations: incremental computation — sum(i+1 … i+k) = sum(i … i+k−1) + x[i+k] − x[i].",
  "a-window-that-grows-and-shrinks": "Foundations: amortised analysis — each index enters and leaves the window once, so the whole pass is O(n).",
  "prefix-sums": "Foundations: P[j] − P[i] = sum(i … j − 1) — differences of partial sums, the discrete integral.",
  "moving-things-in-place": "Foundations: partitioning with an invariant (keepers before the write index) — the core step of quicksort.",
  "rotating-and-reversing": "Foundations: reversal is its own inverse, and (AᴿBᴿ)ᴿ = BA — three reversals rotate in place.",
  "walking-a-grid": "Foundations: a grid is a graph whose nodes are cells and whose edges join 4-neighbours.",
  "nodes-and-next-pointers": "Foundations: a recursive type — a list is empty, or a value followed by a list.",
  "reversing-a-list": "Foundations: the invariant 'behind prev is reversed, from cur on is untouched' holds at every step.",
  "merging-two-sorted-lists": "Foundations: taking the smaller front each time keeps the output sorted by induction; each node is taken once.",
  "fast-and-slow-pointers": "Foundations: relative speed — when the 2-step walker has gone 2k, the 1-step walker has gone k: the middle.",
  "finding-a-cycle": "Foundations: Floyd's theorem — inside a cycle the gap shrinks by one each move, so the walkers must meet.",
  "the-dummy-head": "Foundations: a sentinel node removes the special case of the empty prefix, so one rule covers every node.",
  "last-in-first-out": "Foundations: the stack abstract data type — push and pop at one end, both O(1).",
  "matching-brackets": "Foundations: well-nested brackets form a context-free (Dyck) language, recognised by one stack.",
  "first-in-first-out": "Foundations: the queue abstract data type — order of arrival is order of service.",
  "a-ring-buffer": "Foundations: modular arithmetic — indexes advance as (i + 1) mod size, so a fixed array holds an endless stream.",
  "a-queue-from-two-stacks": "Foundations: two reversals restore the order, and each item is moved once — amortised O(1) per operation.",
  "the-monotonic-stack": "Foundations: the waiting days keep falling temperatures, and each index is pushed and popped once — O(n).",
  "next-greater-element": "Foundations: anything shorter than the current item can never be the answer further left — so it can be discarded.",
  "how-a-table-finds-anything": "Foundations: a hash function maps keys to buckets; with a bounded load factor each look-up is O(1) on average.",
  "putting-a-key-away": "Foundations: collisions are resolved by chaining or probing; resizing keeps the load factor, and so the cost, bounded.",
  "two-sums-in-one-pass": "Foundations: x + y = target ⇔ y = target − x — remembering seen values turns the pair search into look-ups.",
  "counting-with-a-table": "Foundations: a multiset is a map from value to count — one pass builds it.",
  "sets-keys-with-no-values": "Foundations: set operations (membership, union, intersection) on hashed keys in expected O(1) each.",
  "roots-children-and-leaves": "Foundations: a tree is connected and acyclic: n nodes, n − 1 edges, one path between any two.",
  "depth-first-walks": "Foundations: structural recursion — visiting a node and recursing on its subtrees reaches every node once.",
  "level-by-level": "Foundations: breadth-first order visits every node at depth d before any at depth d + 1.",
  "how-deep-is-a-tree": "Foundations: height(n) = 1 + max(height(children)), defined by structural induction.",
  "binary-search-trees": "Foundations: the ordering invariant left < node < right makes search O(height).",
  "checking-a-search-tree": "Foundations: the invariant is global — every ancestor sets a bound — so the check carries an interval down.",
  "keeping-a-tree-balanced": "Foundations: a balanced tree has height O(log n); rotations restore balance in O(1) per fix.",
  "tries-trees-of-letters": "Foundations: shared prefixes share paths, so a look-up costs the key's length, not the number of keys.",
  "the-smallest-on-top": "Foundations: the heap property (each parent ≤ its children) puts the minimum at the root.",
  "pushing-and-popping": "Foundations: sift up and sift down walk one root-to-leaf path — O(log n), the height of a complete tree.",
  "a-heap-inside-an-array": "Foundations: a complete binary tree in level order — children of i at 2i + 1 and 2i + 2.",
  "the-top-k": "Foundations: a size-k min-heap processes n items in O(n log k) and holds only k.",
  "merging-sorted-streams": "Foundations: a heap of the k fronts always holds the next smallest — O(N log k) for N items.",
  "a-running-median": "Foundations: two heaps with every lower ≤ every upper and sizes within one keep the median at the tops.",
  "things-joined-by-edges": "Foundations: a graph G = (V, E); trees, lists and grids are special cases.",
  "storing-a-graph": "Foundations: adjacency lists use O(V + E) space, matrices O(V²) — choose by density.",
  "breadth-first": "Foundations: with unit edge costs, distances grow by one per ring, so the first visit is the shortest.",
  "depth-first": "Foundations: depth-first search classifies edges (tree, back, forward, cross) — the basis of cycle and order algorithms.",
  "islands-in-a-grid": "Foundations: connected components — each search marks one maximal connected set.",
  "spreading-in-waves": "Foundations: multi-source BFS equals BFS from a virtual node joined to every source.",
  "ordering-with-prerequisites": "Foundations: a topological order exists exactly when the graph is a DAG (Kahn's algorithm).",
  "spotting-a-cycle": "Foundations: a directed graph has a cycle iff a depth-first search finds a back edge (to a grey node).",
  "union-find": "Foundations: disjoint sets with path shortening and union by rank cost O(α(n)) per operation.",
  "shortest-paths-with-weights": "Foundations: with non-negative weights, the closest unsettled node's distance is final (Dijkstra's greedy step).",
  "paths-with-a-step-limit": "Foundations: Bellman–Ford — after r rounds of relaxation, distances are optimal over paths of ≤ r edges.",
  "spanning-trees": "Foundations: the cut property — the cheapest edge crossing any cut belongs to some minimum spanning tree.",
  "choosing-the-right-walk": "Foundations: matching the cost model (unit, non-negative, negative, connectivity) to the algorithm that is correct for it.",
  "why-sorting-helps": "Foundations: comparison sorting takes Ω(n log n), and a sorted order makes neighbours, ranges and pairs cheap.",
  "merge-sort": "Foundations: T(n) = 2T(n/2) + O(n) = O(n log n) by the master theorem.",
  "quick-sort": "Foundations: random pivots give expected O(n log n); partitioning puts the pivot in its final place.",
  "counting-sort": "Foundations: with keys in a small range, counting beats the comparison bound — O(n + range).",
  "binary-search": "Foundations: halving a sorted range needs ⌈log₂(n + 1)⌉ comparisons, keeping the invariant that the target lies in [lo, hi].",
  "searching-a-rotated-list": "Foundations: one half of a rotated sorted list is always sorted, which tells you which half to keep.",
  "binary-search-on-the-answer": "Foundations: a monotone predicate over an ordered range has one boundary — found by halving.",
  "intervals-sort-then-sweep": "Foundations: after sorting by start, overlapping intervals are consecutive, so one sweep merges them.",
  "the-best-step-now": "Foundations: the exchange argument — swapping any optimal choice for the greedy one never makes it worse.",
  "when-greedy-fails": "Foundations: greedy is optimal only with the greedy-choice property; otherwise optimal substructure calls for DP.",
  "reach-as-far-as-you-can": "Foundations: the farthest reachable index is monotone, so one pass decides reachability.",
  "choose-explore-un-choose": "Foundations: the search is a depth-first walk of a state-space tree; pruning cuts whole subtrees.",
  "every-subset": "Foundations: n binary choices give 2ⁿ subsets — the same as the bitmasks 0 … 2ⁿ − 1.",
  "every-order": "Foundations: n choices, then n − 1, then … give n! permutations.",
  "queens-that-never-meet": "Foundations: constraint propagation — marking columns and both diagonals makes each safety check O(1).",
  "remember-smaller-answers": "Foundations: overlapping sub-problems plus optimal substructure — compute each state once.",
  "climbing-one-or-two-at-a-time": "Foundations: W(n) = W(n − 1) + W(n − 2) — the Fibonacci recurrence.",
  "counting-the-ways": "Foundations: the addition rule — split the ways by their last move and add — and Pascal's rule C(n, k) = C(n − 1, k − 1) + C(n − 1, k).",
  "take-it-or-leave-it": "Foundations: 0/1 knapsack — best(i, w) = max(best(i − 1, w), best(i − 1, w − wᵢ) + vᵢ), pseudo-polynomial O(n · W).",
  "making-change": "Foundations: unbounded knapsack — fewest(a) = 1 + min over coins c of fewest(a − c).",
  "growing-a-subsequence": "Foundations: patience sorting — the tails stay sorted, so each value is placed by binary search: O(n log n).",
  "two-strings-one-table": "Foundations: the LCS recurrence over prefix pairs — match extends the diagonal, otherwise take the better skip.",
  "editing-one-word-into-another": "Foundations: Levenshtein distance — the cheapest of delete, insert and replace for every pair of prefixes.",
  "reading-a-dp-table-backwards": "Foundations: every optimal value records which choice produced it, so the choices can be read back from the end.",
};

const file = "content/atlas/courses/data-structures-and-algorithms.json";
if (process.argv[1] && process.argv[1].replace(/\\/g, "/").endsWith("scripts/atlas/dsaFoundations.mjs")) {
  const raw = fs.readFileSync(file, "utf8"), crlf = raw.includes("\r\n"), c = JSON.parse(raw);
  let changed = 0;
  // the six lessons on the owner-approved AtlasLesson board (11-29) stay exactly as approved
  const APPROVED = new Set(["big-o-acted-out", "how-a-table-finds-anything", "putting-a-key-away", "two-sums-in-one-pass", "counting-with-a-table", "sets-keys-with-no-values"]);
  for (const l of c.sections.flatMap((s) => s.lessons)) {
    const last = l.steps.at(-1);
    if (!last || APPROVED.has(l.id)) continue;
    let touched = false;
    if (!/where it.s used/i.test(last.title)) { last.title = `Where it's used — ${last.title.charAt(0).toLowerCase()}${last.title.slice(1)}`; touched = true; }
    if (!last.say.some((x) => /Foundation/.test(x)) && FOUNDATIONS[l.id]) { last.say = [...last.say.slice(0, 2), FOUNDATIONS[l.id]]; touched = true; }
    if (touched) changed++;
  }
  const out = JSON.stringify(c, null, 2) + "\n";
  fs.writeFileSync(file, crlf ? out.split("\n").join("\r\n") : out);
  console.log(`${changed} DSA recaps brought to the 12-01 format`);
}
