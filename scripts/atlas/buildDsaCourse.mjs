// ⭐ 47q · D204 — builds content/atlas/courses/data-structures-and-algorithms.json (the first course) from the lists below.
// Written content in draft's own words and examples — never a reference site's text or drawings, and no model (D190).
// The section / lesson list follows the approved AtlasCourse board (12 sections, 82 lessons); section 05 Hashing's five
// lessons and Foundations' "Big O, acted out" (converted from content/explainers/big-o-acted-out/script.json) are written;
// the rest are titles (steps: []) until written. Run: node scripts/atlas/buildDsaCourse.mjs  (then scripts/atlas/checkCourses.mjs)
import fs from "node:fs";
import path from "node:path";

const kebab = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const L = (title, minutes, teaches, steps = [], extra = {}) => ({ id: kebab(title), title, minutes, teaches, playground: [], steps, ...extra });

// ── the slots scenes: a table of 8; hash(key) = the sum of its letters' places in the alphabet (a = 1 … z = 26) ──
const PUT = ["put(key, value):", "n = hash(key)", "slot = n mod size", "if table[slot] is empty:", "table[slot] = (key, value)", "else:   // a collision", "chain (key, value) onto table[slot]"];
const GET = ["get(key):", "slot = hash(key) mod size", "for each (k, v) in table[slot]:", "if k == key: return v", "return nothing"];
const S = (title, tag, say, keys, lines, lit, extra = {}) => ({ title, tag, say, scene: { primitive: "slots", state: { size: 8, keys, ...(extra.state || {}) } }, code: { lines, lit }, ...(extra.callout ? { callout: extra.callout } : {}) });

const howATableFinds = [
  S("A row of boxes", "setup", ["Picture eight numbered boxes in a row, 0 to 7. You can open any box at once if you know its number.", "That is all an array is: a row of places you reach by position."], [], ["box = table[i]   // one step, whatever i is"], [1]),
  S("Looking without a number", "idea", ["Now someone asks: which box holds “owl”? With no number to go on, you open box 0, then 1, then 2…", "On a long row that is a long walk. The work grows with the number of boxes."], [{ key: "cat", slot: 0 }, { key: "dog", slot: 2 }, { key: "owl", slot: 5, hover: true }], ["for i in 0 … size − 1:", "if table[i] holds key: return i"], [1, 2], { state: { probe: 0 } }),
  S("Let the key say where", "idea", ["What if the key itself told you its box? Turn “owl” into a number by a fixed rule, and that number names the box.", "The rule is called a hash function. Same key in, same number out, every time."], [{ key: "owl", slot: 2, hover: true }], ["slot = hash(key) mod size", "return table[slot]"], [1]),
  S("One step, whatever the size", "step", ["Now finding “owl” is: work out its number, open that one box. Two steps on a table of 8, and still two on a table of a million.", "That is why people call a lookup in a hash table constant time, O(1)."], [{ key: "cat", slot: 0 }, { key: "owl", slot: 2, hover: true }], ["slot = hash(key) mod size", "return table[slot]"], [1, 2], { callout: { kicker: "WHY IT MATTERS", text: "Most “make this faster” interview answers start by swapping a search through a list for one look in a table." } }),
  S("Recap", "recap", ["A table is boxes plus a rule. The rule turns a key into a box number, so you never search.", "Next lesson: what that rule looks like, and what happens when two keys want the same box."], [{ key: "cat", slot: 0 }, { key: "dog", slot: 2 }], ["slot = hash(key) mod size"], [1]),
];

const puttingAKeyAway = [
  S("The table", "setup", ["A table of 8 empty slots, numbered 0 to 7. We want to put three words away so we can find them again: cat, dog and owl."], [], PUT, [1]),
  S("Turn the key into a number", "step", ["Our rule adds up each letter’s place in the alphabet. c is 3, a is 1, t is 20, so “cat” becomes 24.", "Any rule works if the same key always gives the same number."], [{ key: "cat", slot: 0, hover: true }], PUT, [2], { callout: { kicker: "THE RULE", text: "Real tables use rules that scatter keys far more evenly than adding letters — but the idea is the same." } }),
  S("Fold it into a slot", "step", ["24 is bigger than the table, so we fold it in: the remainder after dividing by 8. 24 mod 8 is 0, so “cat” belongs in slot 0."], [{ key: "cat", slot: 0, hover: true }], PUT, [3]),
  S("Put it away", "step", ["Slot 0 is empty, so “cat” goes straight in. Then “dog”: 4 + 15 + 7 = 26, and 26 mod 8 is 2 — into slot 2."], [{ key: "cat", slot: 0 }, { key: "dog", slot: 2, hover: true }], PUT, [4, 5]),
  S("Two keys, one slot", "catch", ["Now “owl”: 15 + 23 + 12 = 50, and 50 mod 8 is 2 — the slot “dog” already holds. Two different keys, one slot: a collision.", "It is not a mistake. With more keys than slots it is certain; the table only has to decide what to do."], [{ key: "cat", slot: 0 }, { key: "dog", slot: 2 }, { key: "owl", slot: 2, hover: true }], PUT, [6], { callout: { kicker: "HOW OFTEN", text: "On 8 slots, the 4th key you add is already more likely than not to land on a taken slot." } }),
  S("Chain them", "step", ["One answer is to let a slot hold a short list. “owl” joins “dog” in slot 2 as a chain: dog, then owl.", "The table stays fast as long as the chains stay short — which is why tables grow when they fill up."], [{ key: "cat", slot: 0 }, { key: "dog", slot: 2 }, { key: "owl", slot: 2, chain: 1, hover: true }], PUT, [6, 7]),
  S("Find it again", "recap", ["To find “owl”, run the same rule: 50, slot 2. Walk the short chain there — dog, owl — and stop when the key matches.", "Same rule in, same slot out. That is the whole trick."], [{ key: "cat", slot: 0 }, { key: "dog", slot: 2 }, { key: "owl", slot: 2, chain: 1, hover: true }], GET, [2, 3, 4]),
];

const TWO = ["pairSum(nums, target):", "seen = empty table", "for i, x in nums:", "need = target − x", "if need in seen: return [seen[need], i]", "seen[x] = i"];
const twoSums = [
  S("The question", "setup", ["Given a list of numbers and a target, find two positions whose numbers add up to the target. Our list: 4, 11, 7, 2. Target: 9."], [], TWO, [1]),
  S("The slow way", "idea", ["Try every pair: 4 with 11, 4 with 7, 4 with 2… For n numbers that is about n² ⁄ 2 checks.", "We can do it in one walk if we remember what we have already seen."], [], TWO, [1]),
  S("Ask before you store", "step", ["Take 4. To reach 9 it needs a 5. Is 5 in the table? No. So store 4 (in slot 4, since 4 mod 8 is 4) with its position, 0."], [{ key: "4→0", slot: 4, hover: true }], TWO, [3, 4, 5, 6]),
  S("Keep walking", "step", ["11 needs −2: not there, store 11 (slot 3). 7 needs 2: not there yet, store 7 (slot 7)."], [{ key: "4→0", slot: 4 }, { key: "11→1", slot: 3 }, { key: "7→2", slot: 7, hover: true }], TWO, [3, 4, 5, 6]),
  S("The match", "step", ["Now 2. It needs a 7 — and 7 is in the table, at position 2. The answer is positions 2 and 3.", "One walk, one look in the table per number: O(n) time, O(n) space."], [{ key: "4→0", slot: 4 }, { key: "11→1", slot: 3 }, { key: "7→2", slot: 7, hover: true }], TWO, [5], { callout: { kicker: "THE PATTERN", text: "“Have I already seen what I need?” — a table turns that question into one step." } }),
  S("Recap", "recap", ["Walk once. For each number, ask the table for its partner, then put the number away. The table is your memory of the walk so far."], [{ key: "4→0", slot: 4 }, { key: "11→1", slot: 3 }, { key: "7→2", slot: 7 }], TWO, [2, 5, 6]),
];

const CNT = ["count(word):", "counts = empty table", "for ch in word:", "counts[ch] = counts.get(ch, 0) + 1", "return counts"];
const counting = [
  S("What we want", "setup", ["How many times does each letter appear in “banana”? A table keyed by letter, holding a count, answers it in one walk."], [], CNT, [1, 2]),
  S("The first letters", "step", ["b is new: counts[b] = 1 (b is 2, slot 2). a is new: counts[a] = 1 (slot 1). n is new: counts[n] = 1 (14 mod 8, slot 6)."], [{ key: "b:1", slot: 2 }, { key: "a:1", slot: 1 }, { key: "n:1", slot: 6, hover: true }], CNT, [3, 4]),
  S("Seen before", "step", ["The next a lands in slot 1 again and finds itself there, so its count goes up to 2. Then n goes up to 2, and a to 3."], [{ key: "b:1", slot: 2 }, { key: "a:3", slot: 1, hover: true }, { key: "n:2", slot: 6 }], CNT, [4]),
  S("Read the answer", "step", ["b 1, a 3, n 2. Each letter cost one look, so the whole count is O(n) for a word of n letters."], [{ key: "b:1", slot: 2 }, { key: "a:3", slot: 1 }, { key: "n:2", slot: 6 }], CNT, [5], { callout: { kicker: "WHERE IT SHOWS UP", text: "Anagrams, the most common item, and “is this a permutation of that” all start with a count." } }),
  S("Recap", "recap", ["A counting table is a table whose values are numbers: look the key up, add one, put it back."], [{ key: "b:1", slot: 2 }, { key: "a:3", slot: 1 }, { key: "n:2", slot: 6 }], CNT, [4]),
];

const SET = ["hasRepeat(nums):", "seen = empty set", "for x in nums:", "if x in seen: return true", "add x to seen", "return false"];
const sets = [
  S("Keys with no values", "setup", ["Sometimes you only need to know whether you have met a key before. A set is a table that keeps keys and nothing else."], [], SET, [1, 2]),
  S("Add as you go", "step", ["Does 5, 1, 9, 1 hold a repeat? 5 is new: add it (slot 5). 1 is new: add it (slot 1)."], [{ key: "5", slot: 5 }, { key: "1", slot: 1, hover: true }], SET, [3, 4, 5]),
  S("A shared slot is not a repeat", "catch", ["9 folds into slot 1 too (9 mod 8 is 1). Slot 1 is taken — but by 1, not 9. A collision is not a repeat, so 9 joins the chain."], [{ key: "5", slot: 5 }, { key: "1", slot: 1 }, { key: "9", slot: 1, chain: 1, hover: true }], SET, [4, 5]),
  S("The repeat", "step", ["Then 1 again: slot 1, walk the chain — 1 is there. Return true. One look per number: O(n)."], [{ key: "5", slot: 5 }, { key: "1", slot: 1, hover: true }, { key: "9", slot: 1, chain: 1 }], SET, [4]),
  S("Recap", "recap", ["Ask the set, then add. A set answers “seen it?” in one step, and a collision only means a short walk, never a wrong answer."], [{ key: "5", slot: 5 }, { key: "1", slot: 1 }, { key: "9", slot: 1, chain: 1 }], SET, [4, 5]),
];

// ── Foundations · Big O, acted out (converted from the explainer; bars = the cost of each job on each structure) ──
const B = (title, tag, say, items, lit, lines, litLines, callout) => ({ title, tag, say, scene: { primitive: "bars", state: { items, lit } }, code: { lines, lit: litLines }, ...(callout ? { callout } : {}) });
const JOBS = ["read the 4th item", "find a value", "add one in the middle", "remove one"];
const bigO = [
  B("The question", "setup", ["Seven structures, four jobs. Which one finds a value fastest?", "Most people say an array, because it is indexed. Close — but not enough."], [{ label: "array", value: 1 }, { label: "list", value: 1 }, { label: "hash map", value: 1 }, { label: "tree", value: 1 }], [], JOBS, []),
  B("Reading by position", "step", ["Reading the 4th item: an array jumps straight there in one step. A linked list has to hop from the start, one node at a time."], [{ label: "array", value: 1 }, { label: "list", value: 4 }], ["array"], JOBS, [1]),
  B("Finding a value", "step", ["Finding a value: an array checks every item until it meets it. A hash map works out the bucket and looks once."], [{ label: "array", value: 8 }, { label: "hash map", value: 1 }, { label: "tree", value: 3 }], ["hash map"], JOBS, [2], { kicker: "THE CATCH", text: "“Indexed” helps only when you know the position. Finding by value is a different job." }),
  B("Adding in the middle", "step", ["Adding in the middle of an array shifts everything after it along. A list just re-points one link."], [{ label: "array", value: 5 }, { label: "list", value: 1 }], ["list"], JOBS, [3]),
  B("Removing", "step", ["Removing works the same way: shift the array back, or unlink one node of the list."], [{ label: "array", value: 5 }, { label: "list", value: 1 }], ["list"], JOBS, [4]),
  B("Count the steps", "idea", ["A sorted tree halves what is left at every step: among 7 values, any one is found in 3 looks, not 7.", "That halving is what O(log n) means."], [{ label: "scan", value: 7 }, { label: "tree", value: 3 }], ["tree"], JOBS, [2]),
  B("Recap", "recap", ["There is no fastest structure — only the fastest for a job. Name the job first, then pick: position → array, value → hash map, order → tree."], [{ label: "array", value: 1 }, { label: "hash map", value: 1 }, { label: "tree", value: 3 }], [], JOBS, [1, 2, 3, 4]),
];

const course = {
  id: "data-structures-and-algorithms",
  title: "Data structures and algorithms",
  region: "VI",
  line: "Every idea the coding rounds lean on, one short lesson at a time: a drawing that changes one thing per step, the words for it, and the code that does it.",
  version: 1,
  sections: [
    { n: 1, id: "foundations", title: "Foundations", line: "How work grows with the input; memory and pointers; recursion.", lessons: [
      L("Big O, acted out", 7, ["big-o-notation"], bigO), L("Memory and pointers", 8, ["pointers"]), L("Recursion, one call at a time", 8, ["recursion"]), L("Bits and bytes", 7, ["bit-manipulation"])] },
    { n: 2, id: "arrays-and-strings", title: "Arrays and strings", line: "Two pointers, sliding windows, prefix sums, in-place moves.", lessons: [
      L("An array in memory", 6, ["arrays-and-hashing"]), L("Strings are arrays of characters", 6, ["arrays-and-hashing"]), L("Two pointers from both ends", 7, ["two-pointers"]), L("Two pointers at two speeds", 7, ["two-pointers"]),
      L("A window that slides", 8, ["sliding-window"]), L("A window that grows and shrinks", 8, ["sliding-window"]), L("Prefix sums", 7, ["prefix-sums"]), L("Moving things in place", 6, ["two-pointers"]),
      L("Rotating and reversing", 6, ["math-and-geometry"]), L("Walking a grid", 7, ["math-and-geometry"])] },
    { n: 3, id: "linked-lists", title: "Linked lists", line: "Nodes and next pointers; reversing, merging, finding the middle.", lessons: [
      L("Nodes and next pointers", 6, ["linked-lists-and-fast-slow-pointers"]), L("Reversing a list", 7, ["linked-lists-and-fast-slow-pointers"]), L("Merging two sorted lists", 7, ["linked-lists-and-fast-slow-pointers"]),
      L("Fast and slow pointers", 7, ["linked-lists-and-fast-slow-pointers"]), L("Finding a cycle", 6, ["linked-lists-and-fast-slow-pointers"]), L("The dummy head", 5, ["linked-lists-and-fast-slow-pointers"])] },
    { n: 4, id: "stacks-and-queues", title: "Stacks and queues", line: "Last in first out, first in first out, and the monotonic stack.", lessons: [
      L("Last in, first out", 6, ["stacks-and-monotonic-stacks"]), L("Matching brackets", 6, ["stacks-and-monotonic-stacks"]), L("First in, first out", 6, ["queues-and-ring-buffers"]), L("A ring buffer", 7, ["queues-and-ring-buffers"]),
      L("A queue from two stacks", 6, ["queues-and-ring-buffers"]), L("The monotonic stack", 8, ["stacks-and-monotonic-stacks"]), L("Next greater element", 7, ["stacks-and-monotonic-stacks"])] },
    { n: 5, id: "hashing", title: "Hashing", line: "Turning a key into a slot: lookups, counting, sets, collisions.", lessons: [
      L("How a table finds anything", 5, ["arrays-and-hashing"], howATableFinds), L("Putting a key away", 6, ["arrays-and-hashing"], puttingAKeyAway),
      L("Two sums in one pass", 7, ["arrays-and-hashing"], twoSums), L("Counting with a table", 6, ["arrays-and-hashing"], counting), L("Sets: keys with no values", 6, ["arrays-and-hashing"], sets)] },
    { n: 6, id: "trees", title: "Trees", line: "Roots and children; walks in every order; binary search trees.", lessons: [
      L("Roots, children and leaves", 6, ["trees-and-tree-traversal"]), L("Depth-first walks", 8, ["trees-and-tree-traversal"]), L("Level by level", 7, ["trees-and-tree-traversal"]), L("How deep is a tree", 6, ["trees-and-tree-traversal"]),
      L("Binary search trees", 8, ["binary-search-trees-and-balanced-trees"]), L("Checking a search tree", 7, ["binary-search-trees-and-balanced-trees"]), L("Keeping a tree balanced", 9, ["binary-search-trees-and-balanced-trees"]), L("Tries: trees of letters", 9, ["tries"])] },
    { n: 7, id: "heaps", title: "Heaps", line: "The smallest on top, always; the top k; merging sorted streams.", lessons: [
      L("The smallest on top", 6, ["heaps-and-priority-queues"]), L("Pushing and popping", 7, ["heaps-and-priority-queues"]), L("A heap inside an array", 7, ["heaps-and-priority-queues"]),
      L("The top k", 6, ["heaps-and-priority-queues"]), L("Merging sorted streams", 7, ["heaps-and-priority-queues"]), L("A running median", 7, ["heaps-and-priority-queues"])] },
    { n: 8, id: "graphs", title: "Graphs", line: "Things joined by edges; breadth and depth first; shortest paths.", lessons: [
      L("Things joined by edges", 6, ["graphs-bfs-and-dfs"]), L("Storing a graph", 7, ["graphs-bfs-and-dfs"]), L("Breadth first", 8, ["graphs-bfs-and-dfs"]), L("Depth first", 8, ["graphs-bfs-and-dfs"]),
      L("Islands in a grid", 7, ["graphs-bfs-and-dfs"]), L("Spreading in waves", 7, ["graphs-bfs-and-dfs"]), L("Ordering with prerequisites", 8, ["topological-sort"]), L("Spotting a cycle", 7, ["topological-sort"]),
      L("Union-find", 8, ["union-find"]), L("Shortest paths with weights", 9, ["shortest-paths-and-spanning-trees"]), L("Paths with a step limit", 8, ["shortest-paths-and-spanning-trees"]),
      L("Spanning trees", 8, ["shortest-paths-and-spanning-trees"]), L("Choosing the right walk", 6, ["graphs-bfs-and-dfs"])] },
    { n: 9, id: "sorting-and-searching", title: "Sorting and searching", line: "Merge, quick and counting sorts; binary search on anything.", lessons: [
      L("Why sorting helps", 5, ["sorting"]), L("Merge sort", 8, ["sorting", "divide-and-conquer"]), L("Quick sort", 8, ["sorting", "divide-and-conquer"]), L("Counting sort", 6, ["sorting"]),
      L("Binary search", 7, ["binary-search"]), L("Searching a rotated list", 7, ["binary-search"]), L("Binary search on the answer", 8, ["binary-search"]), L("Intervals: sort, then sweep", 7, ["intervals"])] },
    { n: 10, id: "greedy-choices", title: "Greedy choices", line: "Take the best step now — when that's right and when it isn't.", lessons: [
      L("The best step now", 8, ["greedy-algorithms"]), L("When greedy fails", 8, ["greedy-algorithms"]), L("Reach as far as you can", 9, ["greedy-algorithms"])] },
    { n: 11, id: "backtracking", title: "Backtracking", line: "Choose, explore, un-choose: permutations, subsets, N-queens.", lessons: [
      L("Choose, explore, un-choose", 8, ["backtracking"]), L("Every subset", 8, ["backtracking"]), L("Every order", 9, ["backtracking"]), L("Queens that never meet", 10, ["backtracking"])] },
    { n: 12, id: "dynamic-programming", title: "Dynamic programming", line: "Remember the answers to smaller questions; tables and choices.", lessons: [
      L("Remember smaller answers", 8, ["dynamic-programming"]), L("Climbing one or two at a time", 8, ["dynamic-programming"]), L("Take it or leave it", 9, ["dynamic-programming"]), L("Making change", 9, ["dynamic-programming"]),
      L("Growing a subsequence", 9, ["dynamic-programming"]), L("Two strings, one table", 9, ["dynamic-programming"]), L("Editing one word into another", 9, ["dynamic-programming"]), L("Reading a DP table backwards", 9, ["dynamic-programming"])] },
  ],
};

const out = path.resolve("content/atlas/courses/data-structures-and-algorithms.json");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(course, null, 2) + "\n");
const total = course.sections.reduce((n, s) => n + s.lessons.length, 0), written = course.sections.flatMap(s => s.lessons).filter(l => l.steps.length).length;
console.log(`wrote ${out}: ${course.sections.length} sections, ${total} lessons, ${written} written`);

// The owner's review copy (the decks' pattern): every section and lesson title, and each written lesson's steps in full.
const md = [`# Course review — ${course.title} (v${course.version})`, "", `> Draft content for the owner's review (D204). Nothing is served until \`content/atlas/courses/approvals.json\` lists \`${course.id}\`. Written in draft's own words; no model.`, "", course.line, ""];
for (const s of course.sections) {
  md.push(`## ${String(s.n).padStart(2, "0")} ${s.title}`, "", `_${s.line}_`, "");
  for (const l of s.lessons) {
    md.push(`- **${l.title}** · ${l.minutes} min · teaches ${l.teaches.join(", ")}${l.steps.length ? ` · ${l.steps.length} steps (written)` : " · title only"}`);
  }
  md.push("");
  for (const l of s.lessons.filter(x => x.steps.length)) {
    md.push(`### ${l.title}`, "");
    l.steps.forEach((st, i) => {
      md.push(`${i + 1}. **${st.title}** _(${st.tag})_ — ${st.say.join(" ")}`);
      if (st.callout) md.push(`   - ${st.callout.kicker}: ${st.callout.text}`);
      md.push(`   - code lit: ${st.code.lit.map(n => "`" + st.code.lines[n - 1] + "`").join(" · ") || "—"}`);
    });
    md.push("");
  }
}
fs.mkdirSync(path.resolve("docs/review"), { recursive: true });
fs.writeFileSync(path.resolve("docs/review/courses-v1.md"), md.join("\n"));
