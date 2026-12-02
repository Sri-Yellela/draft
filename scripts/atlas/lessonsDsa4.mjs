// ⭐ 47s coverage run (12-02) · DSA course lessons, part 4 — Greedy choices, Backtracking, Dynamic programming: the last
// outline-only lessons of the DSA course. The D204 format (scripts/atlas/checkCourses.mjs); scenario first, one change per step,
// pseudocode lit per step, ending on where it's used. Draft's own words — no model (D190).
const S = (title, tag, say, scene, lines, lit) => ({ title, tag, say: [].concat(say), scene, code: { lines, lit } });
const arr = (items, lit = [], pointers = {}, kicker) => ({ primitive: "array", state: { items, lit, pointers, ...(kicker ? { kicker } : {}) } });
const stk = (items, lit = [], kicker) => ({ primitive: "stack", state: { items, lit, ...(kicker ? { kicker } : {}) } });
const grid = (rows, lit = [], kicker) => ({ primitive: "grid", state: { rows, lit, ...(kicker ? { kicker } : {}) } });
const tree = (nodes, lit = [], kicker) => ({ primitive: "tree", state: { nodes, lit, ...(kicker ? { kicker } : {}) } });

export const LESSONS = {
  // ── Greedy choices ──
  "the-best-step-now": (() => { const c = ["mostMeetings(meetings):", "  sort by end time", "  last = −∞; count = 0", "  for (s, e) in meetings:", "    if s ≥ last: count += 1; last = e"]; return [
    S("Fit in the most meetings", "setup", ["One room, many meeting requests. Which ones should you accept to fit in as many as possible?"], arr(["1–4", "3–5", "0–6", "5–7", "8–9", "5–9"], [], {}, "Requests"), c, [1]),
    S("Always take the one that ends first", "idea", ["Sort by end time and keep taking the next meeting that starts after the last one you took ended. Ending early leaves the most room for the rest."], arr(["1–4", "3–5", "0–6", "5–7", "5–9", "8–9"], [0], {}, "Take 1–4"), c, [2, 3, 4, 5]),
    S("Keep going", "step", ["3–5 clashes, 0–6 clashes; 5–7 fits; 5–9 clashes; 8–9 fits. Three meetings — and no other choice does better."], arr(["1–4", "3–5", "0–6", "5–7", "5–9", "8–9"], [0, 3, 5], {}, "1–4, 5–7, 8–9"), c, [5]),
    S("Why greedy works here", "recap", ["Swapping any chosen meeting for the earliest-ending one never makes things worse (an exchange argument). Greedy choices power scheduling, change-making with sensible coins, and Huffman codes."], arr(["1–4", "5–7", "8–9"], [0, 1, 2]), c, [1, 2, 3, 4, 5]),
  ]; })(),
  "when-greedy-fails": (() => { const c = ["greedyChange(amount, coins):", "  take the biggest coin that fits, repeat", "", "bestChange(amount):   # dynamic programming", "  fewest[a] = 1 + min(fewest[a − c] for c in coins)"]; return [
    S("The obvious choice can be wrong", "setup", ["Make 6 from coins of 1, 3 and 4 with as few coins as possible."], arr([1, 3, 4], [], {}, "Coins"), c, [1]),
    S("Biggest first", "idea", ["Greedy takes 4 (2 left), then 1, then 1: three coins."], arr([4, 1, 1], [0], {}, "4 + 1 + 1"), c, [1, 2]),
    S("But two coins do it", "catch", ["3 + 3 = 6 in two. Taking the biggest coin first closed off the better answer — the greedy choice wasn't safe here."], arr([3, 3], [0, 1], {}, "3 + 3"), c, [4, 5]),
    S("Prove it or don't use it", "recap", ["Greedy is right only when you can show each choice is never worse than the alternative. When you can't, consider every option once — dynamic programming."], arr([0, 1, 2, 1, 1, 2, 2], [6], {}, "fewest[0 … 6]: 6 needs 2"), c, [4, 5]),
  ]; })(),
  "reach-as-far-as-you-can": (() => { const c = ["canReachEnd(jumps):", "  far = 0", "  for i, j in jumps:", "    if i > far: return false", "    far = max(far, i + j)", "  return true"]; return [
    S("Stepping stones", "setup", ["Each stone says how far you can jump from it. Starting on the first stone, can you reach the last?"], arr([2, 3, 1, 1, 4], [0], {}, "Jump lengths"), c, [1]),
    S("Track the farthest reachable stone", "idea", ["Walk the stones keeping 'far', the farthest stone any stone so far lets you reach. From stone 0, far = 2; from stone 1, far = 4."], arr([2, 3, 1, 1, 4], [1], { far: 4 }), c, [2, 3, 5]),
    S("A gap you can't cross", "catch", ["With 3, 2, 1, 0, 4 every route lands on the 0, and far stops at 3. Reaching stone 4 > far means it's impossible."], arr([3, 2, 1, 0, 4], [3], { far: 3 }), c, [4]),
    S("Where it's used", "recap", ["One greedy pass, O(n): reachability on a line, the fewest jumps (count when you pass the current reach), and refuelling on a loop."], arr([2, 3, 1, 1, 4], [4], { far: 4 }), c, [1, 2, 3, 4, 5, 6]),
  ]; })(),

  // ── Backtracking ──
  "choose-explore-un-choose": (() => { const c = ["search(partial):", "  if partial is a full answer: record it; return", "  for each option:", "    if allowed: choose it; search(partial + option); un-choose it"]; return [
    S("Try, and take it back", "setup", ["Fill a seating plan where some guests can't sit together. Place one guest, carry on; if you get stuck, undo the last choice and try the next."], tree(["·", "A", "B", "AB", "AC", "BA", "BC"], [0], "Choices branch like a tree"), c, [1]),
    S("Choose and go deeper", "idea", ["Each level of the tree is one decision. Go down a branch while every choice so far is allowed."], tree(["·", "A", "B", "AB", "AC", "BA", "BC"], [0, 1, 3], "A, then B"), c, [3, 4]),
    S("Undo and try the next", "step", ["When a branch breaks a rule (or finishes), step back up and un-choose, so the next option starts from a clean state."], tree(["·", "A", "B", "AB", "AC", "BA", "BC"], [1, 4], "Back to A, try C"), c, [4]),
    S("Where it's used", "recap", ["Puzzles (sudoku, n-queens), generating configurations, constraint solvers, and search with pruning: cut a branch as soon as it can't succeed."], tree(["·", "A", "B", "AB", "AC", "BA", "BC"], [3, 4, 5, 6]), c, [1, 2, 3, 4]),
  ]; })(),
  "every-subset": (() => { const c = ["subsets(items):", "  out = []", "  go(i, pick):", "    if i == len: out.append(pick); return", "    go(i + 1, pick)            # leave item i out", "    go(i + 1, pick + [items[i]])  # put it in"]; return [
    S("Every combination of toppings", "setup", ["Cheese, ham, mushroom: how many different pizzas, counting the plain one? Each topping is either on or off: 2 × 2 × 2 = 8."], arr(["cheese", "ham", "mushroom"], [], {}, "Three toppings"), c, [1]),
    S("In or out, one item at a time", "idea", ["Decide cheese first: out, or in. Each choice splits into the next decision."], tree(["{}", "{}", "{c}", "{}", "{h}", "{c}", "{c,h}"], [1, 2], "Cheese out / in"), c, [3, 4, 5, 6]),
    S("The leaves are the answers", "step", ["After three decisions every leaf is one subset: {}, {m}, {h}, {h,m}, {c}, {c,m}, {c,h}, {c,h,m}."], tree(["{}", "{}", "{c}", "{}", "{h}", "{c}", "{c,h}"], [3, 4, 5, 6], "After two decisions"), c, [4]),
    S("Where it's used", "recap", ["Generating test cases and feature combinations, brute-force search spaces, and bitmask DP (each subset is a number from 0 to 2ⁿ − 1)."], arr(["000", "001", "010", "011", "100", "101", "110", "111"], [0, 7], {}, "Subsets as bits"), c, [1, 2, 3, 4, 5, 6]),
  ]; })(),
  "every-order": (() => { const c = ["orders(items):", "  go(pick, left):", "    if not left: out.append(pick); return", "    for x in left: go(pick + [x], left − {x})"]; return [
    S("Every running order", "setup", ["Three bands, one stage: in how many different orders can they play? 3 × 2 × 1 = 6."], arr(["A", "B", "C"], [], {}, "Three bands"), c, [1]),
    S("Pick the first, then the rest", "idea", ["Choose who opens (three options); then the second from those left (two); then the last."], tree(["·", "A", "B", "AB", "AC", "BA", "BC"], [1, 2], "A or B or C opens"), c, [2, 4]),
    S("Un-choose to try the next", "step", ["After recording A, B, C, take C back, then B, and try A, C, B. Every order appears exactly once."], arr(["A", "C", "B"], [1, 2], {}, "Next order: A, C, B"), c, [3, 4]),
    S("Where it's used", "recap", ["Scheduling by brute force, anagram and password search, and the travelling-salesman baseline — n! grows fast, so prune or switch to DP."], arr(["ABC", "ACB", "BAC", "BCA", "CAB", "CBA"], [0, 1, 2, 3, 4, 5]), c, [1, 2, 3, 4]),
  ]; })(),
  "queens-that-never-meet": (() => { const c = ["place(row):", "  if row == n: count += 1; return", "  for col in 0 .. n − 1:", "    if col, diagonals are free:", "      mark; place(row + 1); unmark"]; return [
    S("Queens on a chessboard", "setup", ["Place 4 queens on a 4 × 4 board so no two share a row, column or diagonal."], grid(["....", "....", "....", "...."], [], "Empty board"), c, [1]),
    S("One queen per row", "idea", ["Put a queen in row 0, then try each column in row 1 that isn't attacked, and so on."], grid(["Q...", "..Q.", "....", "...."], [[0, 0], [1, 2]], "Rows 0 and 1 placed"), c, [3, 4, 5]),
    S("Stuck? Back up", "catch", ["Row 2 has no safe square, so move the row-1 queen on — and when that fails too, move the row-0 queen."], grid([".Q..", "...Q", "Q...", "..Q."], [[0, 1], [1, 3], [2, 0], [3, 2]], "A solution"), c, [5]),
    S("Where it's used", "recap", ["Constraint satisfaction: timetables, sudoku, register allocation. Marking used columns and diagonals makes each check O(1); pruning dead branches keeps it fast."], grid([".Q..", "...Q", "Q...", "..Q."], [[0, 1], [1, 3], [2, 0], [3, 2]]), c, [1, 2, 3, 4, 5]),
  ]; })(),

  // ── Dynamic programming ──
  "remember-smaller-answers": (() => { const c = ["fib(n):", "  if n ≤ 1: return n", "  if n in memo: return memo[n]", "  memo[n] = fib(n − 1) + fib(n − 2)", "  return memo[n]"]; return [
    S("The same question, again and again", "setup", ["Computing fib(5) the naive way asks for fib(3) twice and fib(2) three times — the work explodes exponentially."], tree(["f5", "f4", "f3", "f3", "f2", "f2", "f1"], [2, 3], "fib(3) twice"), c, [1, 2, 4]),
    S("Remember each answer", "idea", ["Store each answer the first time you compute it; next time, look it up. Each fib(k) is computed once."], arr([0, 1, 1, 2, 3, 5], [5], {}, "memo[0 … 5]"), c, [3, 4, 5]),
    S("Or build from the bottom", "step", ["Fill the table from fib(0) upwards — no recursion at all. Same answers, O(n) time."], arr([0, 1, 1, 2, 3, 5], [3, 4, 5], {}, "Each from the two before"), c, [4]),
    S("Where it's used", "recap", ["Dynamic programming = overlapping sub-problems + reuse. Caching results (memoisation) is the same idea in every API and web cache."], arr([0, 1, 1, 2, 3, 5], [0, 1, 2, 3, 4, 5]), c, [1, 2, 3, 4, 5]),
  ]; })(),
  "climbing-one-or-two-at-a-time": (() => { const c = ["ways(n):", "  a, b = 1, 1          # ways to stand on step 0 and 1", "  repeat n − 1 times: a, b = b, a + b", "  return b"]; return [
    S("Ways up the stairs", "setup", ["Climbing 5 steps, one or two at a time. How many different ways?"], arr([1, 1, "?", "?", "?", "?"], [], {}, "ways[0 … 5]"), c, [1]),
    S("The last move", "idea", ["Every way to reach step n ends with a 1-step from n − 1 or a 2-step from n − 2. So ways(n) = ways(n − 1) + ways(n − 2)."], arr([1, 1, 2, "?", "?", "?"], [0, 1, 2], {}, "ways[2] = 1 + 1"), c, [3]),
    S("Fill the table", "step", ["1, 1, 2, 3, 5, 8: eight ways to climb five steps. Only the last two values are ever needed."], arr([1, 1, 2, 3, 5, 8], [4, 5], {}, "ways[5] = 8"), c, [3, 4]),
    S("Where it's used", "recap", ["Counting paths, tilings and sequences; the same 'look at the last move' step builds most DP recurrences."], arr([1, 1, 2, 3, 5, 8], [0, 1, 2, 3, 4, 5]), c, [1, 2, 3, 4]),
  ]; })(),
  "take-it-or-leave-it": (() => { const c = ["best[w] = most value with capacity w", "for item (weight, value):", "  for w from cap down to weight:", "    best[w] = max(best[w], best[w − weight] + value)"]; return [
    S("Pack the backpack", "setup", ["A hiker can carry 5 kg. A tent (3 kg, worth 4), a stove (2 kg, worth 3) and a camera (4 kg, worth 5). What's the most value that fits?"], arr(["tent 3/4", "stove 2/3", "camera 4/5"], [], {}, "weight / value"), c, [1]),
    S("For each item: take it or leave it", "idea", ["For every capacity w, the best is either the best without this item, or this item plus the best for w − its weight."], arr([0, 0, 0, 4, 4, 4], [3, 4, 5], {}, "After the tent: best[0 … 5]"), c, [2, 3, 4]),
    S("Walk the capacities downwards", "step", ["Going from high w to low keeps each item used at most once. With the stove: best[5] = tent + stove = 7. The camera can't beat it."], arr([0, 0, 3, 4, 4, 7], [5], {}, "best[5] = 7"), c, [3, 4]),
    S("Where it's used", "recap", ["Budget allocation, cargo loading, picking features under a size limit — the 0/1 knapsack, O(items × capacity)."], arr([0, 0, 3, 4, 5, 7], [5], {}, "Final: 7"), c, [1, 2, 3, 4]),
  ]; })(),
  "making-change": (() => { const c = ["fewest[0] = 0", "for a in 1 .. amount:", "  fewest[a] = 1 + min(fewest[a − c] for c in coins if c ≤ a)", "return fewest[amount] (or −1)"]; return [
    S("Fewest coins for 11", "setup", ["Coins of 1, 2 and 5. What's the fewest number of coins that make 11?"], arr([0, "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?"], [0], {}, "fewest[0 … 11]"), c, [1]),
    S("The last coin", "idea", ["The last coin is 1, 2 or 5, so fewest[a] = 1 + the best of fewest[a − 1], fewest[a − 2], fewest[a − 5]."], arr([0, 1, 1, 2, 2, 1, "?", "?", "?", "?", "?", "?"], [5], {}, "fewest[5] = 1"), c, [2, 3]),
    S("Fill up to 11", "step", ["… fewest[10] = 2 (5 + 5), fewest[11] = 3 (5 + 5 + 1). Every amount uses the answers below it."], arr([0, 1, 1, 2, 2, 1, 2, 2, 3, 3, 2, 3], [11], {}, "fewest[11] = 3"), c, [3, 4]),
    S("Where it's used", "recap", ["Change-making with any coin set (greedy fails on some), counting ways to pay, and the unbounded knapsack. O(amount × coins)."], arr([0, 1, 1, 2, 2, 1, 2, 2, 3, 3, 2, 3], [5, 10, 11]), c, [1, 2, 3, 4]),
  ]; })(),
  "growing-a-subsequence": (() => { const c = ["lis(xs):", "  tails = []", "  for x in xs:", "    i = first position in tails with value ≥ x", "    tails[i] = x (or append)", "  return len(tails)"]; return [
    S("The longest rising streak", "setup", ["A player's monthly scores: what's the longest run of months — not necessarily next to each other — where each chosen score is higher than the one before?"], arr([10, 9, 2, 5, 3, 7, 101, 18], [], {}, "Scores"), c, [1]),
    S("Keep the smallest possible tails", "idea", ["tails[k] is the smallest last value of any rising sequence of length k + 1 found so far. Smaller tails leave more room to grow."], arr([2, 3, 7], [0, 1, 2], {}, "tails after 10, 9, 2, 5, 3, 7"), c, [2, 3, 4, 5]),
    S("Place each value by halving", "step", ["101 extends the longest (append); 18 replaces 101 as a smaller tail. Each placement is a search on a sorted list: O(log n)."], arr([2, 3, 7, 18], [3], {}, "Length 4: e.g. 2, 3, 7, 18"), c, [4, 5, 6]),
    S("Where it's used", "recap", ["Longest increasing subsequence underlies patience sorting, diff tools, scheduling stacked boxes or envelopes. O(n log n)."], arr([2, 3, 7, 18], [0, 1, 2, 3]), c, [1, 2, 3, 4, 5, 6]),
  ]; })(),
  "two-strings-one-table": (() => { const c = ["lcs(a, b):", "  t[i][j] = longest common subsequence of a[:i], b[:j]", "  if a[i−1] == b[j−1]: t[i][j] = t[i−1][j−1] + 1", "  else: t[i][j] = max(t[i−1][j], t[i][j−1])"]; return [
    S("What two versions share", "setup", ["Two drafts of a sentence, 'ABCBD' and 'BDCAB': what's the longest sequence of letters both keep in order? It tells a diff tool what didn't change."], grid(["000000", "0.....", "0.....", "0.....", "0.....", "0....."], [], "ABCBD down, BDCAB across (a 0 row and column first)"), c, [1]),
    S("One cell per pair of prefixes", "idea", ["Cell (i, j) answers the question for the first i letters of one and the first j of the other."], grid(["000000", "000011", "011112", "0.....", "0.....", "0....."], [[2, 1]], "Filling row by row"), c, [2]),
    S("Match or skip", "step", ["If the letters match, extend the diagonal answer by one; otherwise take the better of skipping a letter from either string."], grid(["000000", "000011", "011112", "011222", "011223", "012223"], [[5, 5]], "Bottom-right: 3 (e.g. BCB)"), c, [3, 4]),
    S("Where it's used", "recap", ["diff and git merge, DNA alignment, plagiarism checks, spell suggestions. O(m × n) cells, each O(1)."], grid(["000000", "000011", "011112", "011222", "011223", "012223"], [[5, 5]]), c, [1, 2, 3, 4]),
  ]; })(),
  "editing-one-word-into-another": (() => { const c = ["edit(a, b):", "  d[i][0] = i; d[0][j] = j", "  same = a[i−1] == b[j−1]", "  d[i][j] = min(d[i−1][j] + 1,       # delete", "                d[i][j−1] + 1,       # insert", "                d[i−1][j−1] + (0 if same else 1))  # replace"]; return [
    S("Did you mean …?", "setup", ["A search box gets 'horse' and suggests 'ros'. How many single-letter edits (insert, delete, replace) turn one into the other?"], grid(["0123", "1...", "2...", "3...", "4...", "5..."], [[0, 0]], "horse down, ros across"), c, [1, 2]),
    S("Three ways into each cell", "idea", ["Cell (i, j) is the cheapest of: delete a letter (from above), insert one (from the left), or replace / keep (from the diagonal)."], grid(["0123", "1123", "2...", "3...", "4...", "5..."], [[1, 1]], "h → r: replace"), c, [3, 4, 5, 6]),
    S("Read the answer at the corner", "step", ["Filling every cell gives 3 at the bottom right: horse → rorse → rose → ros."], grid(["0123", "1123", "2212", "3222", "4332", "5443"], [[5, 3]], "3 edits"), c, [4, 5, 6]),
    S("Where it's used", "recap", ["Spell checking and search suggestions, DNA comparison, fuzzy matching of names and addresses. O(m × n)."], grid(["0123", "1123", "2212", "3222", "4332", "5443"], [[5, 3], [4, 2], [2, 1], [1, 0]]), c, [1, 2, 3, 4, 5, 6]),
  ]; })(),
  "reading-a-dp-table-backwards": (() => { const c = ["reconstruct(t):", "  i, j = last cell", "  while i > 0 and j > 0:", "    step back to the neighbour whose choice produced t[i][j]", "    record that choice", "  reverse the record"]; return [
    S("The number isn't enough", "setup", ["A grid of road costs [[1,3,1],[1,5,1],[4,2,1]], moving right or down: the table of best totals says the cheapest route costs 7 — but the user wants the route itself."], grid(["145", "276", "687"], [[2, 2]], "Best totals; 7 at the corner"), c, [1]),
    S("Start at the answer", "idea", ["From the final cell, ask which choice produced its value: did it come from above or from the left?"], grid(["145", "276", "687"], [[2, 2], [1, 2]], "7 came from above (6 + 1)"), c, [2, 3, 4]),
    S("Walk back to the start", "step", ["Keep stepping to the neighbour that explains the value, recording each move. Reversed, that's the route."], grid(["145", "276", "687"], [[2, 2], [1, 2], [0, 2], [0, 1], [0, 0]], "The route"), c, [4, 5, 6]),
    S("Where it's used", "recap", ["Showing the actual edits in a diff, the actual coins in change, the actual path on a map: keep the table (or the choices) and walk it backwards."], grid(["145", "276", "687"], [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]]), c, [1, 2, 3, 4, 5, 6]),
  ]; })(),
};
