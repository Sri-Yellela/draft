// ⭐ 47s P4 · batch v5 — the HARD and MEDIUM rungs the concepts were missing after v4 (docs/COVERAGE.md §1). The owner's 12-01
// format, draft's own words: a scenario that never names the idea · the task · what it teaches, where it's used, its foundations ·
// code on every item. No LeetCode text (`aka` / `lc` / `covers` are references only); no model (D190). Every expected answer
// comes from a slow `oracle` written a different way from the solution.
const W = (name, time, line = "") => ({ name, time, line });
const T = (learn, realWorld, foundations) => ({ learn, realWorld: [realWorld], foundations });

/** A level-order array (nulls for gaps) → [{ val, adj }] — for the oracles only. */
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

const HEAP_JS = `class Heap {
  constructor(less) { this.a = []; this.less = less; }
  get size() { return this.a.length; }
  peek() { return this.a[0]; }
  push(v) {
    const a = this.a; a.push(v);
    for (let i = a.length - 1; i > 0; ) { const p = (i - 1) >> 1; if (!this.less(a[i], a[p])) break; [a[i], a[p]] = [a[p], a[i]]; i = p; }
  }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      for (let i = 0; ; ) {
        const l = 2 * i + 1, r = l + 1; let m = i;
        if (l < a.length && this.less(a[l], a[m])) m = l;
        if (r < a.length && this.less(a[r], a[m])) m = r;
        if (m === i) break;
        [a[i], a[m]] = [a[m], a[i]]; i = m;
      }
    }
    return top;
  }
}`;

export const PROBLEMS_F = [
  // ══ MEDIUM ══
  { id: "carts-on-one-track", title: "Carts on one track", aka: "Asteroid Collision", lc: "asteroid-collision", diff: "medium",
    pattern: "stacks-and-monotonic-stacks", concepts: ["stacks-and-monotonic-stacks", "simulation"], covers: ["asteroid-collision", "robot-collisions"],
    scenario: ["Self-driving carts share a single warehouse track, all at the same speed. Each cart has a size; a positive size moves right, a negative size moves left. When a right-mover meets a left-mover they bump: the smaller cart is knocked off the track, and if they are the same size both are. Carts moving the same way never meet.", "The safety team wants the line-up of carts still on the track once nothing more can bump."],
    statement: ["Write `afterBumps(carts)`: return the carts left, in track order, after every possible bump."],
    constraints: ["2 ≤ carts.length ≤ 10⁴", "carts[i] ≠ 0"], fn: "afterBumps", params: ["carts"],
    explain: ["10 and −5 bump: −5 goes. 5 and 10 move the same way.", "8 and −8 are the same size: both go."],
    tests: [{ args: [[5, 10, -5]] }, { args: [[8, -8]] }, { args: [[10, 2, -5]] }, { args: [[-2, -1, 1, 2]] }, { args: [[1, -2, -2, -2]] }, { args: [[-2, 2, -1, -2]] }, { args: [[3, 5, -6, 2, -1, 4]] }],
    oracle: (c) => { let a = [...c]; for (;;) { const i = a.findIndex((v, k) => k + 1 < a.length && v > 0 && a[k + 1] < 0); if (i < 0) return a; const x = a[i], y = -a[i + 1]; a = x > y ? [...a.slice(0, i + 1), ...a.slice(i + 2)] : x < y ? [...a.slice(0, i), ...a.slice(i + 1)] : [...a.slice(0, i), ...a.slice(i + 2)]; } },
    idea: ["**Replay the track** until nothing bumps: each pass finds one bump — O(n²).", "**The turn.** Walk left to right, keeping the carts that have survived so far. A left-mover only meets the right-movers at the END of that line, nearest first: keep knocking the last one off while it's smaller; stop at a bigger one, at an equal one (both go), or when there is no right-mover left."],
    time: "O(n)", space: "O(n)", walk: [W("Replay until stable", "O(n²)"), W("A line of survivors, bump at its end", "O(n)")],
    teach: T("When each new item only ever interacts with the most recent survivors, keep the survivors in a last-in, first-out line and resolve against its end.", "Collision and matching problems in simulations, cancelling buy / sell orders, and resolving nested undo / redo.", "Every cart is added once and removed at most once, so the total work is O(n) however many bumps one cart causes."),
    js: `function afterBumps(carts) {
  const line = [];
  for (const c of carts) {
    let alive = true;
    while (alive && c < 0 && line.length && line[line.length - 1] > 0) {
      const top = line[line.length - 1];
      if (top < -c) line.pop();
      else { if (top === -c) line.pop(); alive = false; }
    }
    if (alive) line.push(c);
  }
  return line;
}`,
    py: `def after_bumps(carts):
    line = []
    for c in carts:
        alive = True
        while alive and c < 0 and line and line[-1] > 0:
            top = line[-1]
            if top < -c:
                line.pop()
            else:
                if top == -c:
                    line.pop()
                alive = False
        if alive:
            line.append(c)
    return line` },

  { id: "the-council-vote", title: "The council vote", aka: "Dota2 Senate", lc: "dota2-senate", diff: "medium",
    pattern: "queues-and-ring-buffers", concepts: ["queues-and-ring-buffers", "greedy-algorithms", "simulation"], covers: ["dota2-senate", "find-the-winner-of-the-circular-game"],
    scenario: ["A council of two parties, R and D, votes in a fixed seating order, round after round. On their turn a councillor still in the chamber removes the next councillor of the other party who would speak (going round the table). Removed councillors take no more turns. The vote ends when only one party is left — it wins."],
    statement: ["Write `winningParty(seats)`: `seats` is a string of `'R'` and `'D'` in speaking order. Return `\"R\"` or `\"D\"`, the party left at the end."],
    constraints: ["1 ≤ seats.length ≤ 10⁴"], fn: "winningParty", params: ["seats"],
    explain: ["R removes D; R is left.", "R removes the first D; the second D removes R."],
    tests: [{ args: ["RD"] }, { args: ["RDD"] }, { args: ["R"] }, { args: ["DDRRR"] }, { args: ["RRDDD"] }, { args: ["DRDRDR"] }, { args: ["RDRDDRDR"] }],
    oracle: (s) => {
      const p = s.split(""), out = p.map(() => false), n = p.length;
      for (;;) {
        for (let i = 0; i < n; i++) {
          if (out[i]) continue;
          const live = p.filter((x, k) => !out[k]);
          if (live.every((x) => x === p[i])) return p[i];
          for (let k = 1; k < n; k++) { const j = (i + k) % n; if (!out[j] && p[j] !== p[i]) { out[j] = true; break; } }
        }
      }
    },
    idea: ["**Replay the rounds** seat by seat, searching round the table for the next opponent each time: O(n²).", "**The turn.** Keep each party's councillors in a queue by their next turn. Compare the two fronts: the one who speaks first removes the other, then goes to the back of the line with a turn number n later (the next round)."],
    time: "O(n)", space: "O(n)", walk: [W("Replay with a search each turn", "O(n²)"), W("Two queues of turns", "O(n)")],
    teach: T("Turn order is a queue: whoever's turn comes first acts, then rejoins at the back with a later turn. Removing 'the next opponent' is always the best move — they would act before anyone else could.", "Round-robin schedulers, token-passing protocols, and turn-based game engines.", "Each comparison removes one councillor for good, so there are at most n comparisons. The greedy choice is safe: banning a later opponent instead lets an earlier one act first, which can only hurt."),
    js: `function winningParty(seats) {
  const n = seats.length, r = [], d = [];
  [...seats].forEach((c, i) => (c === "R" ? r : d).push(i));
  let hr = 0, hd = 0;
  while (hr < r.length && hd < d.length) {
    if (r[hr] < d[hd]) r.push(r[hr] + n); else d.push(d[hd] + n);
    hr++; hd++;
  }
  return hr < r.length ? "R" : "D";
}`,
    py: `from collections import deque

def winning_party(seats):
    n = len(seats)
    r = deque(i for i, c in enumerate(seats) if c == "R")
    d = deque(i for i, c in enumerate(seats) if c == "D")
    while r and d:
        a, b = r.popleft(), d.popleft()
        if a < b:
            r.append(a + n)
        else:
            d.append(b + n)
    return "R" if r else "D"` },

  { id: "longest-run-after-repaints", title: "The longest run after repaints", aka: "Longest Repeating Character Replacement", lc: "longest-repeating-character-replacement", diff: "medium",
    pattern: "sliding-window", concepts: ["sliding-window", "arrays-and-hashing"], covers: ["longest-repeating-character-replacement", "max-consecutive-ones-iii", "maximize-the-confusion-of-an-exam"],
    scenario: ["A row of beach huts is painted in letters for colours (A, B, C …). The council will pay to repaint at most `k` huts, and wants the longest unbroken run of huts all the same colour it can get."],
    statement: ["Write `longestAfterRepaints(row, k)`: `row` is upper-case letters. You may change at most `k` letters. Return the length of the longest run of one letter you can make."],
    constraints: ["1 ≤ row.length ≤ 10⁵", "0 ≤ k ≤ row.length"], fn: "longestAfterRepaints", params: ["row", "k"],
    explain: ["Repaint both As (or both Bs): four in a row.", "Repaint the B in AABA: AAAA."],
    tests: [{ args: ["ABAB", 2] }, { args: ["AABABBA", 1] }, { args: ["A", 0] }, { args: ["ABCDE", 1] }, { args: ["AAAA", 0] }, { args: ["BAAAB", 2] }, { args: ["ABBBCCCCAB", 2] }],
    oracle: (s, k) => { let best = 0; for (let i = 0; i < s.length; i++) for (let j = i; j < s.length; j++) { const f = {}; for (let x = i; x <= j; x++) f[s[x]] = (f[s[x]] || 0) + 1; if (j - i + 1 - Math.max(...Object.values(f)) <= k) best = Math.max(best, j - i + 1); } return best; },
    idea: ["**Every stretch, count its letters**: O(n³) or O(n²·26).", "**The turn.** A stretch works when its length minus its most common letter ≤ k. Grow a stretch to the right; when it stops working, slide its left end in by one. The best length never needs to shrink, so the most-common count may stay stale without harm."],
    time: "O(n)", space: "O(26)", walk: [W("Every stretch", "O(n²·26)"), W("Grow right, slide left when it breaks", "O(n)")],
    teach: T("A variable-size window grows while a condition holds and slides when it breaks; tracking counts inside the window makes the condition O(1) to check.", "Longest stable period in monitoring data, tolerance-based matching, and quality runs in manufacturing lines.", "Window [l, r] is valid iff (r − l + 1) − maxCount ≤ k. Since only a longer valid window can improve the answer, a stale (too high) maxCount never accepts a window that is too long to have been valid at its best."),
    js: `function longestAfterRepaints(row, k) {
  const count = new Array(26).fill(0);
  let left = 0, most = 0, best = 0;
  for (let right = 0; right < row.length; right++) {
    most = Math.max(most, ++count[row.charCodeAt(right) - 65]);
    while (right - left + 1 - most > k) count[row.charCodeAt(left++) - 65]--;
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    py: `def longest_after_repaints(row, k):
    count = [0] * 26
    left = most = best = 0
    for right, ch in enumerate(row):
        count[ord(ch) - 65] += 1
        most = max(most, count[ord(ch) - 65])
        while right - left + 1 - most > k:
            count[ord(row[left]) - 65] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best` },

  { id: "three-that-cancel-out", title: "Three that cancel out", aka: "3Sum", lc: "3sum", diff: "medium",
    pattern: "two-pointers", concepts: ["two-pointers", "sorting"], covers: ["3sum", "3sum-closest", "4sum", "two-sum-ii-input-array-is-sorted"],
    scenario: ["A reconciliation tool looks for groups of three ledger adjustments that cancel each other out exactly — a sign they were one correction entered in pieces. It wants every distinct group of three values summing to zero, without listing the same group twice."],
    statement: ["Write `threeToZero(nums)`: return every distinct triple of values from three different positions that sums to 0, each triple smallest first. The order of the triples doesn't matter."],
    constraints: ["3 ≤ nums.length ≤ 3000", "−10⁵ ≤ nums[i] ≤ 10⁵"], fn: "threeToZero", params: ["nums"], compare: "unordered-deep",
    explain: ["(−1, −1, 2) and (−1, 0, 1).", "Nothing cancels out."],
    tests: [{ args: [[-1, 0, 1, 2, -1, -4]] }, { args: [[0, 1, 1]] }, { args: [[0, 0, 0]] }, { args: [[-2, 0, 1, 1, 2]] }, { args: [[3, -2, 1, 0]] }, { args: [[-4, -2, -2, -2, 0, 1, 2, 2, 2, 3, 3, 4, 4, 6, 6]] }],
    oracle: (a) => { const seen = new Map(); for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) for (let k = j + 1; k < a.length; k++) if (a[i] + a[j] + a[k] === 0) { const t = [a[i], a[j], a[k]].sort((x, y) => x - y); seen.set(t.join(","), t); } return [...seen.values()]; },
    idea: ["**Every triple**: O(n³), plus a set to drop repeats.", "**The turn.** Sort first. Fix the smallest value; the other two must add to its negative, and in a sorted list two fingers — one at each end of the rest — find every such pair in one pass: too small, move the left finger up; too big, move the right one down.", "Skipping equal neighbours keeps each triple once."],
    time: "O(n²)", space: "O(1) beyond the answer", walk: [W("Every triple", "O(n³)"), W("Sort, fix one, two fingers for the rest", "O(n²)")],
    teach: T("Sorting turns 'find a pair with this sum' into a two-finger squeeze, and skipping equal neighbours removes duplicates without a set.", "Reconciliation and anomaly detection in finance, matching complementary orders, and k-sum style searches in recommendation constraints.", "In a sorted array, if a[l] + a[r] is too small every pair with this l and a smaller r is too small too, so l can move — each step discards a whole row or column of pairs."),
    js: `function threeToZero(nums) {
  const a = [...nums].sort((x, y) => x - y), out = [];
  for (let i = 0; i < a.length - 2; i++) {
    if (i && a[i] === a[i - 1]) continue;
    let l = i + 1, r = a.length - 1;
    while (l < r) {
      const s = a[i] + a[l] + a[r];
      if (s < 0) l++;
      else if (s > 0) r--;
      else {
        out.push([a[i], a[l], a[r]]);
        while (l < r && a[l] === a[l + 1]) l++;
        while (l < r && a[r] === a[r - 1]) r--;
        l++; r--;
      }
    }
  }
  return out;
}`,
    py: `def three_to_zero(nums):
    a, out = sorted(nums), []
    for i in range(len(a) - 2):
        if i and a[i] == a[i - 1]:
            continue
        l, r = i + 1, len(a) - 1
        while l < r:
            s = a[i] + a[l] + a[r]
            if s < 0:
                l += 1
            elif s > 0:
                r -= 1
            else:
                out.append([a[i], a[l], a[r]])
                while l < r and a[l] == a[l + 1]:
                    l += 1
                while l < r and a[r] == a[r - 1]:
                    r -= 1
                l += 1
                r -= 1
    return out` },

  { id: "two-names-no-shared-letter", title: "Two names, no shared letter", aka: "Maximum Product of Word Lengths", lc: "maximum-product-of-word-lengths", diff: "medium",
    pattern: "bit-manipulation", concepts: ["bit-manipulation", "arrays-and-hashing"], covers: ["maximum-product-of-word-lengths", "count-the-number-of-consistent-strings"],
    scenario: ["A sign-maker cuts letters from one sheet of vinyl per sign pair. Two product names can share a sheet only if they have no letter in common. The shop wants the pair of names whose lengths multiply to the most — the best use of a sheet."],
    statement: ["Write `bestPairProduct(words)`: return the largest `len(a) × len(b)` over pairs of words with no letter in common, or 0 if there is none."],
    constraints: ["2 ≤ words.length ≤ 1000", "lower-case letters"], fn: "bestPairProduct", params: ["words"],
    explain: ["\"abcw\" and \"xtfn\" share nothing: 4 × 4.", "\"ab\" and \"cd\": 2 × 2."],
    tests: [{ args: [["abcw", "baz", "foo", "bar", "xtfn", "abcdef"]] }, { args: [["a", "ab", "abc", "d", "cd", "bcd", "abcd"]] }, { args: [["a", "aa", "aaa", "aaaa"]] }, { args: [["ab", "cd"]] }, { args: [["eae", "ea", "aaf", "bda", "fcf", "dc", "ac", "ce", "cefde", "dabae"]] }],
    oracle: (w) => { let best = 0; for (let i = 0; i < w.length; i++) for (let j = i + 1; j < w.length; j++) if (![...w[i]].some((c) => w[j].includes(c))) best = Math.max(best, w[i].length * w[j].length); return best; },
    idea: ["**Compare every pair letter by letter**: O(n² · L²).", "**The turn.** There are only 26 letters, so a word's letter set fits in one 26-bit number. Two words share nothing exactly when their numbers ANDed are 0 — a single operation per pair."],
    time: "O(n² + total letters)", space: "O(n)", walk: [W("Every pair, letter by letter", "O(n² · L²)"), W("A 26-bit mask per word, AND per pair", "O(n²)")],
    teach: T("A small set (26 letters, 64 flags) packs into one integer; intersection becomes a single AND, union an OR.", "Permission and feature masks, chess engines' bitboards, Bloom filters, and fast set checks in search engines.", "Map letter c to bit (c − 'a'); set(A) ∩ set(B) = ∅ ⇔ mask(A) & mask(B) = 0. Building each mask is one pass over the word."),
    js: `function bestPairProduct(words) {
  const masks = words.map((w) => { let m = 0; for (const c of w) m |= 1 << (c.charCodeAt(0) - 97); return m; });
  let best = 0;
  for (let i = 0; i < words.length; i++)
    for (let j = i + 1; j < words.length; j++)
      if ((masks[i] & masks[j]) === 0) best = Math.max(best, words[i].length * words[j].length);
  return best;
}`,
    py: `def best_pair_product(words):
    masks = []
    for w in words:
        m = 0
        for c in w:
            m |= 1 << (ord(c) - 97)
        masks.append(m)
    best = 0
    for i in range(len(words)):
        for j in range(i + 1, len(words)):
            if masks[i] & masks[j] == 0:
                best = max(best, len(words[i]) * len(words[j]))
    return best` },

  { id: "prime-locker-codes", title: "Prime locker codes", aka: "Count Primes", lc: "count-primes", diff: "medium",
    pattern: "number-theory", concepts: ["number-theory"], covers: ["count-primes", "closest-prime-numbers-in-range", "four-divisors"],
    scenario: ["A locker system only issues codes that are prime numbers — they can't be split into equal smaller blocks, which the auditors like. Before a rollout it needs to know how many codes are available below a ceiling `n` — and the ceiling is in the millions."],
    statement: ["Write `primesBelow(n)`: return how many prime numbers are strictly less than `n`."],
    constraints: ["0 ≤ n ≤ 5 · 10⁶"], fn: "primesBelow", params: ["n"],
    explain: ["2, 3, 5 and 7.", "There are no primes below 2."],
    tests: [{ args: [10] }, { args: [0] }, { args: [1] }, { args: [2] }, { args: [3] }, { args: [100] }, { args: [5000] }, { args: [7919] }],
    oracle: (n) => { let c = 0; for (let x = 2; x < n; x++) { let p = true; for (let d = 2; d * d <= x; d++) if (x % d === 0) { p = false; break; } if (p) c++; } return c; },
    idea: ["**Test every number by trial division**: O(n √n).", "**The turn.** Instead of asking each number 'are you prime?', cross out the multiples of each prime: start at p², step p. Whatever survives is prime. Only primes up to √n need crossing."],
    time: "O(n log log n)", space: "O(n)", walk: [W("Trial division for each", "O(n √n)"), W("Cross out multiples", "O(n log log n)")],
    teach: T("Crossing out multiples (the sieve of Eratosthenes) answers 'which are prime?' for a whole range at once, far faster than testing each number.", "Key generation and hashing (prime table sizes), cryptography's number theory, and factor tables for maths-heavy pipelines.", "A composite x has a prime factor ≤ √x, so it is crossed out by a prime ≤ √n; starting at p² skips multiples already crossed by smaller primes. Σ n/p over primes ≤ n is n log log n."),
    js: `function primesBelow(n) {
  if (n < 3) return 0;
  const composite = new Uint8Array(n);
  let count = 0;
  for (let p = 2; p < n; p++) {
    if (composite[p]) continue;
    count++;
    for (let m = p * p; m < n; m += p) composite[m] = 1;
  }
  return count;
}`,
    py: `def primes_below(n):
    if n < 3:
        return 0
    composite = bytearray(n)
    count = 0
    for p in range(2, n):
        if composite[p]:
            continue
        count += 1
        for m in range(p * p, n, p):
            composite[m] = 1
    return count` },

  { id: "multiply-on-paper", title: "Multiply on paper", aka: "Multiply Strings", lc: "multiply-strings", diff: "medium",
    pattern: "math-and-geometry", concepts: ["math-and-geometry", "simulation"], covers: ["multiply-strings", "add-strings", "add-binary"],
    scenario: ["An embedded billing chip has no big-number support: its largest integer is far smaller than the invoice totals it must compute. Totals arrive as strings of digits. It must multiply two of them exactly, digit by digit, the way you would on paper."],
    statement: ["Write `multiplyDigits(a, b)`: `a` and `b` are non-negative integers as digit strings (no leading zeros unless the number is 0). Return their product as a digit string — without converting the whole strings to numbers."],
    constraints: ["1 ≤ a.length, b.length ≤ 200"], fn: "multiplyDigits", params: ["a", "b"],
    explain: ["2 × 3 = 6.", "123 × 456 = 56088."],
    tests: [{ args: ["2", "3"] }, { args: ["123", "456"] }, { args: ["0", "9999"] }, { args: ["999", "999"] }, { args: ["123456789", "987654321"] }, { args: ["1", "1"] }, { args: ["9133", "0"] }, { args: ["3141592653589793238462643383279", "2718281828459045235360287471352"] }],
    oracle: (a, b) => (BigInt(a) * BigInt(b)).toString(),
    idea: ["**Convert to numbers and multiply** — not allowed here, and overflows anyway.", "**The turn.** Digit i of a times digit j of b lands in place i + j + 1 of the answer (counting from the left in an array of length m + n). Add every such product into its place, then carry from right to left."],
    time: "O(m · n)", space: "O(m + n)", walk: [W("Convert whole numbers", "overflows"), W("Each digit pair into its place, then carry", "O(m · n)")],
    teach: T("Long multiplication is positional arithmetic: the product of digits at positions i and j contributes to position i + j, and carrying normalises each place to one digit.", "Arbitrary-precision libraries (BigInt, Java BigInteger), financial and cryptographic arithmetic, and checksum computations on long digit strings.", "(Σ aᵢ·10ⁱ)(Σ bⱼ·10ʲ) = Σ aᵢbⱼ·10^(i+j); the result has at most m + n digits. Faster methods (Karatsuba, FFT) split the numbers recursively."),
    js: `function multiplyDigits(a, b) {
  const out = new Array(a.length + b.length).fill(0);
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--) {
      const s = (a.charCodeAt(i) - 48) * (b.charCodeAt(j) - 48) + out[i + j + 1];
      out[i + j + 1] = s % 10;
      out[i + j] += Math.floor(s / 10);
    }
  const text = out.join("").replace(/^0+/, "");
  return text || "0";
}`,
    py: `def multiply_digits(a, b):
    out = [0] * (len(a) + len(b))
    for i in range(len(a) - 1, -1, -1):
        for j in range(len(b) - 1, -1, -1):
            s = (ord(a[i]) - 48) * (ord(b[j]) - 48) + out[i + j + 1]
            out[i + j + 1] = s % 10
            out[i + j] += s // 10
    text = "".join(map(str, out)).lstrip("0")
    return text or "0"` },

  { id: "every-way-to-bracket", title: "Every way to bracket it", aka: "Different Ways to Add Parentheses", lc: "different-ways-to-add-parentheses", diff: "medium",
    pattern: "divide-and-conquer", concepts: ["divide-and-conquer", "dynamic-programming"], covers: ["different-ways-to-add-parentheses", "unique-binary-search-trees-ii"],
    scenario: ["A spreadsheet formula like 2*3-4*5 was typed without brackets, and the team that wrote it can't agree which order it was meant to run in. An auditor wants every result the formula could give under every way of bracketing it."],
    statement: ["Write `allResults(expr)`: `expr` has non-negative integers and the operators `+`, `-`, `*`. Return the result of every distinct way to fully bracket it (a result appears once per bracketing). The order doesn't matter."],
    constraints: ["1 ≤ expr.length ≤ 20"], fn: "allResults", params: ["expr"], compare: "unordered",
    explain: ["(2−1)−1 = 0 and 2−(1−1) = 2.", "Five bracketings of four numbers."],
    tests: [{ args: ["2-1-1"] }, { args: ["2*3-4*5"] }, { args: ["11"] }, { args: ["1+2+3"] }, { args: ["3-2*4+1"] }, { args: ["10*2-3*4+5"] }],
    oracle: (e) => {
      const nums = e.split(/[+\-*]/).map(Number), ops = e.replace(/\d+/g, "").split("");
      const n = nums.length, R = Array.from({ length: n }, () => Array.from({ length: n }, () => []));
      for (let i = 0; i < n; i++) R[i][i] = [nums[i]];
      for (let len = 2; len <= n; len++) for (let i = 0; i + len - 1 < n; i++) { const j = i + len - 1; for (let k = i; k < j; k++) for (const x of R[i][k]) for (const y of R[k + 1][j]) R[i][j].push(ops[k] === "+" ? x + y : ops[k] === "-" ? x - y : x * y); }
      return R[0][n - 1];
    },
    idea: ["**The last operation** of any bracketing is one of the operators. Split there: every result of the left part combined with every result of the right part.", "Each part is the same question, smaller — and the same part comes up many times, so remember its results."],
    time: "O(Catalan(n) · n)", space: "O(n² + results)", walk: [W("Split at each operator, combine the halves", "exponential in n — the answer itself is"), W("…remembering each part's results", "each part solved once")],
    teach: T("Divide and conquer by 'which step happens last': every bracketing has a unique last operator, so splitting there and combining covers each bracketing exactly once.", "Query planners exploring join orders, expression evaluators and compilers, and enumerating structures (trees, parses) in grammar tools.", "The number of bracketings of n operands is the Catalan number C(n − 1); the split recurrence mirrors C(n) = Σ C(k)·C(n − 1 − k)."),
    js: `function allResults(expr) {
  const memo = new Map();
  const solve = (s) => {
    if (memo.has(s)) return memo.get(s);
    const out = [];
    for (let i = 0; i < s.length; i++) {
      const op = s[i];
      if (op !== "+" && op !== "-" && op !== "*") continue;
      for (const x of solve(s.slice(0, i))) for (const y of solve(s.slice(i + 1)))
        out.push(op === "+" ? x + y : op === "-" ? x - y : x * y);
    }
    if (!out.length) out.push(Number(s));
    memo.set(s, out);
    return out;
  };
  return solve(expr);
}`,
    py: `def all_results(expr):
    memo = {}
    def solve(s):
        if s in memo:
            return memo[s]
        out = []
        for i, op in enumerate(s):
            if op in "+-*":
                for x in solve(s[:i]):
                    for y in solve(s[i + 1:]):
                        out.append(x + y if op == "+" else x - y if op == "-" else x * y)
        if not out:
            out.append(int(s))
        memo[s] = out
        return out
    return solve(expr)` },

  { id: "rooms-you-can-leave", title: "Rooms you can always leave", aka: "Find Eventual Safe States", lc: "find-eventual-safe-states", diff: "medium",
    pattern: "graph-structure", concepts: ["graph-structure", "graphs-bfs-and-dfs", "topological-sort"], covers: ["find-eventual-safe-states", "course-schedule"],
    scenario: ["An escape-room company links its rooms with one-way doors. A room with no doors out is an exit. A room is safe if, whichever doors you take, you are bound to reach an exit — you can never be trapped walking in circles.", "For the fire inspection, the company must list every safe room."],
    statement: ["Write `safeRooms(doors)`: `doors[i]` lists the rooms reachable from room `i` through one door. Return the safe rooms in increasing order: those from which every walk ends at a room with no doors."],
    constraints: ["1 ≤ rooms ≤ 10⁴"], fn: "safeRooms", params: ["doors"],
    explain: ["Rooms 0, 1 and 3 can loop forever (0 → 1 → 3 → 0); 2, 4, 5, 6 can't.", "Only room 4 is safe."],
    tests: [{ args: [[[1, 2], [2, 3], [5], [0], [5], [], []]] }, { args: [[[1, 2, 3, 4], [1, 2], [3, 4], [0, 4], []]] }, { args: [[[]]] }, { args: [[[0]]] }, { args: [[[1], [2], []]] }, { args: [[[1], [0], [3], []]] }],
    oracle: (g) => {
      const n = g.length, reach = (s) => { const seen = new Set(), todo = [...g[s]]; while (todo.length) { const v = todo.pop(); if (!seen.has(v)) { seen.add(v); todo.push(...g[v]); } } return seen; };
      const R = g.map((_, i) => reach(i)), onLoop = R.map((r, i) => r.has(i));
      return g.map((_, i) => i).filter((i) => !onLoop[i] && ![...R[i]].some((v) => onLoop[v]));
    },
    idea: ["**From each room, explore everywhere you can reach** and check for a loop: O(n · (n + doors)).", "**The turn.** One exploration with three marks per room — unvisited, on the current path, decided. Reaching a room that is on the current path means a loop: every room on that path is unsafe. A room all of whose doors lead to safe rooms is safe. Each room is decided once."],
    time: "O(rooms + doors)", space: "O(rooms)", walk: [W("Explore from every room", "O(n · (n + e))"), W("One walk with three marks", "O(n + e)")],
    teach: T("Colouring rooms white / grey / black during a depth-first walk finds loops (a door back to a grey room) and decides every room's fate in one pass.", "Deadlock detection, dependency checkers in build systems and package managers, and finding states a state machine can get stuck in.", "A room is unsafe exactly when it can reach a cycle. In the walk, a back edge to a grey (on-path) room proves a cycle; a room finishing black has only black (safe) successors."),
    js: `function safeRooms(doors) {
  const mark = new Array(doors.length).fill(0);   // 0 unvisited · 1 on the path · 2 safe · 3 unsafe
  const safe = (u) => {
    if (mark[u] === 1 || mark[u] === 3) return false;
    if (mark[u] === 2) return true;
    mark[u] = 1;
    for (const v of doors[u]) if (!safe(v)) { mark[u] = 3; return false; }
    mark[u] = 2;
    return true;
  };
  const out = [];
  for (let i = 0; i < doors.length; i++) if (safe(i)) out.push(i);
  return out;
}`,
    py: `import sys

def safe_rooms(doors):
    sys.setrecursionlimit(100000)
    mark = [0] * len(doors)
    def safe(u):
        if mark[u] in (1, 3):
            return False
        if mark[u] == 2:
            return True
        mark[u] = 1
        for v in doors[u]:
            if not safe(v):
                mark[u] = 3
                return False
        mark[u] = 2
        return True
    return [i for i in range(len(doors)) if safe(i)]` },

  { id: "most-recent-tools-first", title: "Most recent tools first", aka: "Queries on a Permutation With Key", lc: "queries-on-a-permutation-with-key", diff: "medium",
    pattern: "segment-trees-and-fenwick-trees", concepts: ["segment-trees-and-fenwick-trees", "simulation"], covers: ["queries-on-a-permutation-with-key", "count-of-smaller-numbers-after-self"],
    scenario: ["A design app's toolbar lists tools `1 … m` in order. Each time a tool is used, the app logs how far along the toolbar it was (0 = first), then moves it to the front. With hundreds of thousands of uses, shuffling the whole toolbar on every use is too slow for the analytics job that replays the log."],
    statement: ["Write `moveToFront(uses, m)`: start with `[1, 2, …, m]`. For each value in `uses`, record its current position (0-based), then move it to the front. Return the recorded positions."],
    constraints: ["1 ≤ m ≤ 10⁵", "1 ≤ uses.length ≤ 10⁵", "1 ≤ uses[i] ≤ m"], fn: "moveToFront", params: ["uses", "m"],
    explain: ["3 is at 2 → [3,1,2,4,5]; 1 is at 1 → [1,3,2,4,5]; 2 is at 2; 1 is at 1.", "Tool 4 is last (3), then 1 is at 1, and so on."],
    tests: [{ args: [[3, 1, 2, 1], 5] }, { args: [[4, 1, 2, 2], 4] }, { args: [[7, 5, 5, 8, 3], 8] }, { args: [[1], 1] }, { args: [[2, 2, 2], 3] }, { args: [[5, 4, 3, 2, 1, 5, 4, 3, 2, 1], 5] }],
    oracle: (uses, m) => { const bar = Array.from({ length: m }, (_, i) => i + 1); return uses.map((u) => { const i = bar.indexOf(u); bar.splice(i, 1); bar.unshift(u); return i; }); },
    idea: ["**Keep the toolbar as a list** and move items: O(m) per use.", "**The turn.** Give the toolbar a long row of slots: tools sit in slots n+1 … n+m, and each use moves its tool to a fresh slot at the front (n, then n−1, …). A tool's position is the number of occupied slots before it — a prefix count, kept in a binary indexed table."],
    time: "O((n + m) log(n + m))", space: "O(n + m)", walk: [W("Move items in a list", "O(m) per use"), W("Slots + a binary indexed count", "O(log) per use")],
    teach: T("'Position in a changing order' is a prefix count over occupied slots; leaving room at the front lets every move-to-front become 'clear one slot, fill another'.", "Move-to-front compression (in bzip2), recently-used menus and caches, and rank queries in live leaderboards.", "With slots indexed 1 … n + m, a tool's 0-based position is (occupied slots ≤ its slot) − 1; a Fenwick tree updates and answers that in O(log(n + m))."),
    js: `function moveToFront(uses, m) {
  const n = uses.length, size = n + m, tree = new Array(size + 1).fill(0), slot = new Array(m + 1);
  const add = (i, d) => { for (; i <= size; i += i & -i) tree[i] += d; };
  const upTo = (i) => { let s = 0; for (; i > 0; i -= i & -i) s += tree[i]; return s; };
  for (let v = 1; v <= m; v++) { slot[v] = n + v; add(slot[v], 1); }
  return uses.map((u, k) => {
    const pos = upTo(slot[u]) - 1;
    add(slot[u], -1);
    slot[u] = n - k;
    add(slot[u], 1);
    return pos;
  });
}`,
    py: `def move_to_front(uses, m):
    n = len(uses)
    size = n + m
    tree = [0] * (size + 1)
    def add(i, d):
        while i <= size:
            tree[i] += d
            i += i & -i
    def up_to(i):
        s = 0
        while i > 0:
            s += tree[i]
            i -= i & -i
        return s
    slot = [0] * (m + 1)
    for v in range(1, m + 1):
        slot[v] = n + v
        add(slot[v], 1)
    out = []
    for k, u in enumerate(uses):
        out.append(up_to(slot[u]) - 1)
        add(slot[u], -1)
        slot[u] = n - k
        add(slot[u], 1)
    return out` },

  // ══ EASY (string matching had none) ══
  { id: "same-ring-different-start", title: "The same ring, a different start", aka: "Rotate String", lc: "rotate-string", diff: "easy",
    pattern: "string-matching-and-rolling-hashes", concepts: ["string-matching-and-rolling-hashes"], covers: ["rotate-string", "repeated-substring-pattern"],
    scenario: ["A jeweller engraves letters around a ring. Read from different starting points, the same ring gives different strings. A customer's order says one string and the workshop's sheet another: is it the same ring?"],
    statement: ["Write `sameRing(a, b)`: return whether `b` can be made by moving some number of letters from the front of `a` to its back."],
    constraints: ["1 ≤ a.length, b.length ≤ 100"], fn: "sameRing", params: ["a", "b"],
    explain: ["Move \"ab\" from the front: \"cdeab\".", "No rotation of \"abcde\" gives \"abced\"."],
    tests: [{ args: ["abcde", "cdeab"] }, { args: ["abcde", "abced"] }, { args: ["a", "a"] }, { args: ["aa", "a"] }, { args: ["abab", "baba"] }, { args: ["xyz", "zxy"] }, { args: ["aab", "aba"] }],
    oracle: (a, b) => a.length === b.length && Array.from({ length: a.length }, (_, k) => a.slice(k) + a.slice(0, k)).includes(b),
    idea: ["**Try every rotation**: n rotations of n letters, O(n²).", "**The turn.** Every rotation of `a` appears inside `a + a`. So the question is 'same length, and is `b` somewhere in `a + a`?' — one search."],
    time: "O(n) with a linear-time search", space: "O(n)", walk: [W("Try every rotation", "O(n²)"), W("Look for b inside a + a", "O(n)")],
    teach: T("Doubling a string turns 'any rotation' into 'any window of length n' — and a substring search (KMP, Z, rolling hash) finds it in linear time.", "Matching circular sequences: DNA plasmids, polygon outlines in geometry, cyclic schedules and ring buffers.", "a + a contains every cyclic shift of a as a length-n window starting at positions 0 … n − 1; linear-time matching avoids re-comparing characters."),
    js: `function sameRing(a, b) {
  return a.length === b.length && (a + a).includes(b);
}`,
    py: `def same_ring(a, b):
    return len(a) == len(b) and b in a + a` },

  // ══ HARD ══
  { id: "words-on-the-letter-grid", title: "Words on the letter grid", aka: "Word Search II", lc: "word-search-ii", diff: "hard",
    pattern: "tries", concepts: ["tries", "backtracking", "matrix-and-grids"], covers: ["word-search-ii", "word-search"],
    scenario: ["A word game deals a grid of letters. A word is on the grid if you can trace it through neighbouring cells (up, down, left, right), using each cell at most once in that word. The game has a dictionary of thousands of words and must list the ones on today's grid before the round starts."],
    statement: ["Write `wordsOnGrid(grid, words)`: return every word from `words` that can be traced on `grid`. The order doesn't matter."],
    constraints: ["1 ≤ rows, cols ≤ 12", "1 ≤ words.length ≤ 3 · 10⁴", "1 ≤ word length ≤ 10"], fn: "wordsOnGrid", params: ["grid", "words"], compare: "unordered",
    explain: ["\"oath\" and \"eat\" trace through neighbours; \"pea\" and \"rain\" don't.", "\"abcb\" would need the b twice."],
    tests: [{ args: [[["o", "a", "a", "n"], ["e", "t", "a", "e"], ["i", "h", "k", "r"], ["i", "f", "l", "v"]], ["oath", "pea", "eat", "rain"]] }, { args: [[["a", "b"], ["c", "d"]], ["abcb"]] }, { args: [[["a"]], ["a", "b"]] },
      { args: [[["a", "b"], ["c", "d"]], ["ab", "cb", "ad", "bd", "ac", "ca", "da", "bc", "db", "adcb", "dabc", "abb", "acb"]] }, { args: [[["a", "a"]], ["aaa", "aa", "a"]] }],
    oracle: (g, words) => {
      const R = g.length, C = g[0].length;
      const has = (w) => { const used = g.map((r) => r.map(() => false)); const go = (i, j, k) => { if (i < 0 || j < 0 || i >= R || j >= C || used[i][j] || g[i][j] !== w[k]) return false; if (k === w.length - 1) return true; used[i][j] = true; const ok = go(i + 1, j, k + 1) || go(i - 1, j, k + 1) || go(i, j + 1, k + 1) || go(i, j - 1, k + 1); used[i][j] = false; return ok; }; for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) if (go(i, j, 0)) return true; return false; };
      return [...new Set(words)].filter(has);
    },
    idea: ["**Search the grid once per word**: thousands of full grid searches.", "**The turn.** Put all the words in one tree of letters. Start a trace from every cell and walk the grid and the letter tree together: a step is allowed only if the tree has that next letter. One trace explores every word that shares its beginning; reaching a word's end records it (once)."],
    time: "O(cells · 4 · 3^(L−1)) at worst, far less in practice", space: "O(total letters)", walk: [W("One grid search per word", "O(words · cells · 4^L)"), W("One trace per cell, guided by a letter tree", "shared beginnings, pruned early")],
    teach: T("Combining a tree of letters with a grid search prunes every path that can't start any dictionary word, and lets one trace serve every word with that beginning.", "Boggle-style games, OCR and handwriting candidates checked against a lexicon, and spell-aware search over grids of glyphs.", "The search visits a cell only while the traced string is a prefix of some word, so its cost depends on the dictionary's prefixes, not its size; removing found words shrinks the tree further."),
    js: `function wordsOnGrid(grid, words) {
  const root = {};
  for (const w of words) { let n = root; for (const ch of w) n = n[ch] ||= {}; n.$ = w; }
  const R = grid.length, C = grid[0].length, found = [];
  const go = (i, j, node) => {
    const ch = grid[i][j], next = node[ch];
    if (!next) return;
    if (next.$) { found.push(next.$); delete next.$; }
    grid[i][j] = "#";
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = i + di, b = j + dj;
      if (a >= 0 && b >= 0 && a < R && b < C && grid[a][b] !== "#") go(a, b, next);
    }
    grid[i][j] = ch;
  };
  for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) go(i, j, root);
  return found;
}`,
    py: `def words_on_grid(grid, words):
    root = {}
    for w in words:
        n = root
        for ch in w:
            n = n.setdefault(ch, {})
        n["$"] = w
    R, C, found = len(grid), len(grid[0]), []
    def go(i, j, node):
        ch = grid[i][j]
        nxt = node.get(ch)
        if not nxt:
            return
        if "$" in nxt:
            found.append(nxt.pop("$"))
        grid[i][j] = "#"
        for a, b in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
            if 0 <= a < R and 0 <= b < C and grid[a][b] != "#":
                go(a, b, nxt)
        grid[i][j] = ch
    for i in range(R):
        for j in range(C):
            go(i, j, root)
    return found` },

  { id: "running-middle-reading", title: "The running middle reading", aka: "Find Median from Data Stream", lc: "find-median-from-data-stream", diff: "hard",
    pattern: "heaps-and-priority-queues", concepts: ["heaps-and-priority-queues"], covers: ["find-median-from-data-stream", "sliding-window-median"],
    scenario: ["A delivery app shows customers the typical delivery time in their area — the middle value of all times so far, not the average, so one stuck van doesn't skew it. Times stream in all day, and the figure must update instantly after each one."],
    statement: ["Write `runningMedians(times)`: after each value, record the median of all values so far (the middle one, or the mean of the two middle ones). Return the recorded medians."],
    constraints: ["1 ≤ times.length ≤ 5 · 10⁴"], fn: "runningMedians", params: ["times"],   // every median here is an integer or a half — exact in binary, so exact compare
    explain: ["[1] → 1, [1,2] → 1.5, [1,2,3] → 2.", "One value is its own median."],
    tests: [{ args: [[1, 2, 3]] }, { args: [[5]] }, { args: [[2, 2, 2, 2]] }, { args: [[5, 15, 1, 3]] }, { args: [[-1, -2, -3, -4, -5]] }, { args: [[6, 10, 2, 6, 5, 0, 6, 3, 1, 0, 0]] }],
    oracle: (ts) => ts.map((_, i) => { const s = ts.slice(0, i + 1).sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }),
    idea: ["**Sort everything after each value**: O(n log n) per value.", "**The turn.** Keep the lower half and the upper half separately: the lower half with its largest on top, the upper half with its smallest on top, sizes within one. The median is on the top of one or both. Each new value goes to one side, then one value may move across to rebalance."],
    time: "O(log n) per value", space: "O(n)", walk: [W("Sort each time", "O(n log n) per value"), W("Two halves, each with its edge on top", "O(log n) per value")],
    teach: T("Two heaps — a max-heap for the lower half and a min-heap for the upper — keep the middle of a stream available at their tops, with O(log n) updates.", "Live latency and price medians, percentile monitoring (p50) in observability tools, and robust statistics on sensor streams.", "Invariant: every lower value ≤ every upper value and |sizes| ≤ 1; then the median is the top of the larger side, or the mean of both tops. One insert + at most one transfer restores it."),
    js: `${HEAP_JS}
function runningMedians(times) {
  const low = new Heap((a, b) => a > b), high = new Heap((a, b) => a < b), out = [];
  for (const t of times) {
    if (!low.size || t <= low.peek()) low.push(t); else high.push(t);
    if (low.size > high.size + 1) high.push(low.pop());
    else if (high.size > low.size) low.push(high.pop());
    out.push(low.size > high.size ? low.peek() : (low.peek() + high.peek()) / 2);
  }
  return out;
}`,
    py: `import heapq

def running_medians(times):
    low, high, out = [], [], []          # low holds negatives (largest on top)
    for t in times:
        if not low or t <= -low[0]:
            heapq.heappush(low, -t)
        else:
            heapq.heappush(high, t)
        if len(low) > len(high) + 1:
            heapq.heappush(high, -heapq.heappop(low))
        elif len(high) > len(low):
            heapq.heappush(low, -heapq.heappop(high))
        if len(low) > len(high):
            out.append(-low[0])
        else:
            m = (-low[0] + high[0]) / 2
            out.append(int(m) if m == int(m) else m)
    return out` },

  { id: "near-duplicate-readings", title: "Near-duplicate readings", aka: "Contains Duplicate III", lc: "contains-duplicate-iii", diff: "hard",
    pattern: "binary-search-trees-and-balanced-trees", concepts: ["binary-search-trees-and-balanced-trees", "sliding-window", "arrays-and-hashing"], covers: ["contains-duplicate-iii", "contains-duplicate-ii"],
    scenario: ["A sensor network flags a possible double-report: two readings at most `gap` positions apart in the log whose values differ by at most `tolerance`. The log is long and the check must run as readings arrive, not by comparing every pair."],
    statement: ["Write `nearDuplicate(readings, gap, tolerance)`: return whether there are positions `i ≠ j` with `|i − j| ≤ gap` and `|readings[i] − readings[j]| ≤ tolerance`."],
    constraints: ["2 ≤ readings.length ≤ 10⁵", "1 ≤ gap ≤ readings.length", "0 ≤ tolerance ≤ 10⁹"], fn: "nearDuplicate", params: ["readings", "gap", "tolerance"],
    explain: ["The two 1s are three apart with difference 0.", "Within two positions, no pair is within 3."],
    tests: [{ args: [[1, 2, 3, 1], 3, 0] }, { args: [[1, 5, 9, 1, 5, 9], 2, 3] }, { args: [[1, 2], 1, 1] }, { args: [[-3, 3], 2, 4] }, { args: [[-3, 3], 2, 6] }, { args: [[8, 7, 15, 1, 6, 1, 9, 15], 1, 3] }, { args: [[4, 1, -1, 6, 5], 3, 1] }],
    oracle: (a, gap, tol) => { for (let i = 0; i < a.length; i++) for (let j = i + 1; j <= Math.min(a.length - 1, i + gap); j++) if (Math.abs(a[i] - a[j]) <= tol) return true; return false; },
    idea: ["**Compare every pair within the gap**: O(n · gap).", "**The turn.** Keep only the last `gap` readings. Put each in a bucket of width tolerance + 1: two readings in the same bucket are close enough, and a close reading can otherwise only be in a neighbouring bucket. One bucket per reading suffices — a second would already have answered yes.", "(An ordered set of the window answers 'nearest value' in O(log gap) too.)"],
    time: "O(n)", space: "O(gap)", walk: [W("Every pair within the gap", "O(n · gap)"), W("An ordered window, nearest values", "O(n log gap)"), W("Buckets of width tolerance + 1", "O(n)")],
    teach: T("Bucketing by value turns 'is any value within t?' into checking three buckets; a sliding window keeps only the readings that are close enough in position.", "Duplicate and near-duplicate detection in sensor and transaction streams, approximate nearest-neighbour hashing, and time-windowed fraud checks.", "With bucket width w = t + 1, values in one bucket differ by ≤ t, and values in non-adjacent buckets differ by > t — so only buckets b − 1, b, b + 1 can hold a match. Floor division keeps negative values in the right bucket."),
    js: `function nearDuplicate(readings, gap, tolerance) {
  const w = tolerance + 1, buckets = new Map();
  for (let i = 0; i < readings.length; i++) {
    const v = readings[i], b = Math.floor(v / w);
    if (buckets.has(b)) return true;
    if (buckets.has(b - 1) && v - buckets.get(b - 1) <= tolerance) return true;
    if (buckets.has(b + 1) && buckets.get(b + 1) - v <= tolerance) return true;
    buckets.set(b, v);
    if (i >= gap) buckets.delete(Math.floor(readings[i - gap] / w));
  }
  return false;
}`,
    py: `def near_duplicate(readings, gap, tolerance):
    w, buckets = tolerance + 1, {}
    for i, v in enumerate(readings):
        b = v // w
        if b in buckets:
            return True
        if b - 1 in buckets and v - buckets[b - 1] <= tolerance:
            return True
        if b + 1 in buckets and buckets[b + 1] - v <= tolerance:
            return True
        buckets[b] = v
        if i >= gap:
            del buckets[readings[i - gap] // w]
    return False` },

  { id: "reverse-in-batches", title: "Reverse in batches", aka: "Reverse Nodes in k-Group", lc: "reverse-nodes-in-k-group", diff: "hard",
    pattern: "linked-lists-and-fast-slow-pointers", concepts: ["linked-lists-and-fast-slow-pointers"], covers: ["reverse-nodes-in-k-group", "swap-nodes-in-pairs", "reverse-linked-list-ii"],
    scenario: ["A print queue is a chain of jobs, each pointing at the next. A new printer stacks output face-up, so to come out in the right order each batch of `k` jobs must be sent reversed. A last batch with fewer than `k` jobs is sent as it is. The printer's controller has no room to copy the chain."],
    statement: ["Write `reverseInGroups(head, k)`: reverse each consecutive group of `k` nodes in place; leave a final group shorter than `k` as it is. Return the new first node."],
    constraints: ["1 ≤ k ≤ length ≤ 5000"], fn: "reverseInGroups", params: ["head", "k"], argTypes: ["list", "json"], returnType: "list",
    explain: ["Pairs reversed; the 5 is left alone.", "Three reversed; 4 and 5 are a short group."],
    tests: [{ args: [[1, 2, 3, 4, 5], 2] }, { args: [[1, 2, 3, 4, 5], 3] }, { args: [[1], 1] }, { args: [[1, 2], 2] }, { args: [[1, 2, 3, 4, 5, 6], 3] }, { args: [[1, 2, 3], 1] }, { args: [[1, 2, 3, 4, 5, 6, 7, 8], 4] }],
    oracle: (a, k) => { const out = []; for (let i = 0; i < a.length; i += k) { const g = a.slice(i, i + k); out.push(...(g.length === k ? g.reverse() : g)); } return out; },
    idea: ["**Copy each batch out, reverse, relink**: O(n) time but O(k) extra room.", "**The turn.** Work batch by batch on the chain itself: check k nodes exist ahead; reverse just those k (the usual three-pointer reversal, stopping at the node after the batch); hook the batch's new first node to what came before, and step on to its old first node — now its last."],
    time: "O(n)", space: "O(1)", walk: [W("Copy, reverse, relink", "O(n) time, O(k) room"), W("Reverse each batch in place, rehook", "O(n) time, O(1) room")],
    teach: T("Reversing part of a chain in place is three pointers plus careful rehooking of the two ends; a placeholder before the head removes the special case for the first batch.", "Network packet reordering, batch processing over linked buffers, and in-place transforms on memory-constrained devices.", "Each node is visited a constant number of times (once to check the batch, once to reverse it), so the total is O(n); the reversal keeps the invariant that everything behind prev is already reversed."),
    js: `function reverseInGroups(head, k) {
  const start = { val: 0, next: head };
  let before = start;
  for (;;) {
    let probe = before;
    for (let i = 0; i < k; i++) { probe = probe.next; if (!probe) return start.next; }
    const after = probe.next, first = before.next;
    let prev = after, cur = first;
    while (cur !== after) { const nx = cur.next; cur.next = prev; prev = cur; cur = nx; }
    before.next = probe;
    before = first;
  }
}`,
    py: `def reverse_in_groups(head, k):
    start = ListNode(0, head)
    before = start
    while True:
        probe = before
        for _ in range(k):
            probe = probe.next
            if not probe:
                return start.next
        after, first = probe.next, before.next
        prev, cur = after, first
        while cur is not after:
            cur.next, prev, cur = prev, cur, cur.next
        before.next = probe
        before = first` },

  { id: "take-one-two-or-three", title: "Take one, two or three", aka: "Stone Game III", lc: "stone-game-iii", diff: "hard",
    pattern: "game-theory", concepts: ["game-theory", "dynamic-programming"], covers: ["stone-game-iii", "stone-game", "stone-game-ii", "predict-the-winner"],
    scenario: ["Two players face a row of cards with points on them, some negative. Taking turns, a player takes the first one, two or three cards still in the row and scores their points. When the row is empty, the higher total wins. Both play perfectly; the first player starts.", "A tournament app needs to call the result before anyone plays."],
    statement: ["Write `whoWins(cards)`: return `\"first\"`, `\"second\"` or `\"tie\"` for perfect play by both."],
    constraints: ["1 ≤ cards.length ≤ 5 · 10⁴", "−1000 ≤ cards[i] ≤ 1000"], fn: "whoWins", params: ["cards"],
    explain: ["Whatever the first player takes, the second gets the 7: second wins.", "First takes 1, 2, 3 and leaves −9 to the other."],
    tests: [{ args: [[1, 2, 3, 7]] }, { args: [[1, 2, 3, -9]] }, { args: [[1, 2, 3, 6]] }, { args: [[-1, -2, -3]] }, { args: [[7]] }, { args: [[-5, 10, -1, 3, 8, -2, 4]] }, { args: [[0, 0, 0, 0]] }, { args: [[-2, 5, -3, 4, 1, -1, 6, -7, 2]] }],
    oracle: (c) => { const lead = (i) => { if (i >= c.length) return 0; let best = -Infinity, s = 0; for (let t = 0; t < 3 && i + t < c.length; t++) { s += c[i + t]; best = Math.max(best, s - lead(i + t + 1)); } return best; }; const d = lead(0); return d > 0 ? "first" : d < 0 ? "second" : "tie"; },
    idea: ["**Play out every game**: three choices per turn — exponential.", "**The turn.** Score each position by the lead the player to move can force: lead(i) = best over taking 1, 2 or 3 cards of (their points − lead(after)). It depends only on i, so compute it once per position, from the end of the row back."],
    time: "O(n)", space: "O(1) (three values) or O(n)", walk: [W("Play out every game", "O(3ⁿ)"), W("The forced lead at each position, from the end", "O(n)")],
    teach: T("In zero-sum games, score a position by 'my best lead from here': it turns two players' choices into one maximisation, solvable from the end backwards.", "Game engines and puzzle solvers, adversarial planning, and auction / bidding strategies with alternating moves.", "Negamax: the value to the player to move is max over moves of (gain − value to the opponent afterwards). Positions are just indices, so there are n states, each with three moves."),
    js: `function whoWins(cards) {
  const n = cards.length, lead = new Array(n + 3).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let best = -Infinity, s = 0;
    for (let t = 0; t < 3 && i + t < n; t++) { s += cards[i + t]; best = Math.max(best, s - lead[i + t + 1]); }
    lead[i] = best;
  }
  return lead[0] > 0 ? "first" : lead[0] < 0 ? "second" : "tie";
}`,
    py: `def who_wins(cards):
    n = len(cards)
    lead = [0] * (n + 3)
    for i in range(n - 1, -1, -1):
        best, s = float("-inf"), 0
        for t in range(3):
            if i + t >= n:
                break
            s += cards[i + t]
            best = max(best, s - lead[i + t + 1])
        lead[i] = best
    return "first" if lead[0] > 0 else "second" if lead[0] < 0 else "tie"` },

  { id: "middle-of-two-sorted-logs", title: "The middle of two sorted logs", aka: "Median of Two Sorted Arrays", lc: "median-of-two-sorted-arrays", diff: "hard",
    pattern: "binary-search", concepts: ["binary-search"], covers: ["median-of-two-sorted-arrays", "kth-smallest-product-of-two-sorted-arrays"],
    scenario: ["Two data centres each keep their request latencies sorted. A report needs the median latency across both — the middle value of the combined set — and the logs are billions of entries long, so merging them is out. It must look at only a handful of entries."],
    statement: ["Write `medianOfTwo(a, b)`: `a` and `b` are sorted. Return the median of all their values together, in `O(log(min(m, n)))` steps."],
    constraints: ["0 ≤ m, n ≤ 1000", "1 ≤ m + n"], fn: "medianOfTwo", params: ["a", "b"], compare: "float",
    explain: ["Together 1, 2, 3 — the middle is 2.", "Together 1, 2, 3, 4 — (2 + 3) / 2."],
    tests: [{ args: [[1, 3], [2]] }, { args: [[1, 2], [3, 4]] }, { args: [[], [1]] }, { args: [[0, 0], [0, 0]] }, { args: [[2], []] }, { args: [[1, 4, 9], [2, 3, 7, 8]] }, { args: [[1, 2, 3, 4, 5], [6, 7, 8, 9, 10, 11]] }, { args: [[-5, 3, 6, 12, 15], [-12, -10, -6, -3, 4, 10]] }],
    oracle: (a, b) => { const s = [...a, ...b].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; },
    idea: ["**Merge and take the middle**: O(m + n).", "**The turn.** The median splits all values into a left half and a right half. Choose how many of the left half come from the shorter log, i; the rest, j = half − i, come from the other. The split is right when a's left edge ≤ b's right edge and b's left edge ≤ a's right edge. Too far one way or the other tells you which way to move i — so halve the range of i."],
    time: "O(log min(m, n))", space: "O(1)", walk: [W("Merge, take the middle", "O(m + n)"), W("Halve the split point in the shorter log", "O(log min(m, n))")],
    teach: T("Searching over a split point — not over values — finds order statistics of two sorted lists without merging them.", "Distributed percentiles across shards, merging sorted indexes, and quantile queries in databases.", "A valid split has every left value ≤ every right value; for a fixed total left size, increasing i only increases a's left edge and decreases b's, so validity is monotone in i and can be found by halving."),
    js: `function medianOfTwo(a, b) {
  if (a.length > b.length) [a, b] = [b, a];
  const m = a.length, n = b.length, half = (m + n + 1) >> 1;
  let lo = 0, hi = m;
  while (lo <= hi) {
    const i = (lo + hi) >> 1, j = half - i;
    const aL = i > 0 ? a[i - 1] : -Infinity, aR = i < m ? a[i] : Infinity;
    const bL = j > 0 ? b[j - 1] : -Infinity, bR = j < n ? b[j] : Infinity;
    if (aL <= bR && bL <= aR) return (m + n) % 2 ? Math.max(aL, bL) : (Math.max(aL, bL) + Math.min(aR, bR)) / 2;
    if (aL > bR) hi = i - 1; else lo = i + 1;
  }
  return 0;
}`,
    py: `def median_of_two(a, b):
    if len(a) > len(b):
        a, b = b, a
    m, n = len(a), len(b)
    half = (m + n + 1) // 2
    lo, hi = 0, m
    inf = float("inf")
    while lo <= hi:
        i = (lo + hi) // 2
        j = half - i
        a_l = a[i - 1] if i > 0 else -inf
        a_r = a[i] if i < m else inf
        b_l = b[j - 1] if j > 0 else -inf
        b_r = b[j] if j < n else inf
        if a_l <= b_r and b_l <= a_r:
            if (m + n) % 2:
                return max(a_l, b_l)
            return (max(a_l, b_l) + min(a_r, b_r)) / 2
        if a_l > b_r:
            hi = i - 1
        else:
            lo = i + 1
    return 0` },

  { id: "tightest-shift-for-each-call", title: "The tightest shift for each call", aka: "Minimum Interval to Include Each Query", lc: "minimum-interval-to-include-each-query", diff: "hard",
    pattern: "intervals", concepts: ["intervals", "heaps-and-priority-queues", "sorting"], covers: ["minimum-interval-to-include-each-query", "my-calendar-i"],
    scenario: ["An on-call rota lists shifts as [start, end] hours (inclusive). When an incident comes in at hour `q`, the paging tool wants the on-call shift that covers `q` and is the shortest — the most focused responder. If no shift covers the hour, it says so."],
    statement: ["Write `tightestShift(shifts, calls)`: for each call hour, return the length (`end − start + 1`) of the shortest shift containing it, or `−1`. Return the answers in the calls' order."],
    constraints: ["1 ≤ shifts.length, calls.length ≤ 10⁵", "1 ≤ start ≤ end ≤ 10⁷"], fn: "tightestShift", params: ["shifts", "calls"],
    explain: ["Hour 2 is in [1,4] and [2,4]: the shortest is 3. Hour 4 is in [4,4]: 1.", "Hour 19 is in no shift."],
    tests: [{ args: [[[1, 4], [2, 4], [3, 6], [4, 4]], [2, 3, 4, 5]] }, { args: [[[2, 3], [2, 5], [1, 8], [20, 25]], [2, 19, 5, 22]] }, { args: [[[1, 1]], [1, 2]] }, { args: [[[5, 10], [1, 3]], [4, 3, 10, 11]] }, { args: [[[1, 10], [2, 9], [3, 8], [4, 7]], [5, 1, 9, 10, 2]] }],
    oracle: (sh, qs) => qs.map((q) => { let best = Infinity; for (const [s, e] of sh) if (s <= q && q <= e) best = Math.min(best, e - s + 1); return best === Infinity ? -1 : best; }),
    idea: ["**For each call, check every shift**: O(shifts · calls).", "**The turn.** Answer the calls in increasing hour order. Sweep the shifts sorted by start: every shift that has started by hour q joins a pool keyed by length (shortest on top). Shifts that ended before q can never help later calls either — drop them from the top when you meet them. The top is the answer."],
    time: "O((s + c) log s)", space: "O(s + c)", walk: [W("Every shift for every call", "O(s · c)"), W("Sorted calls, a pool of started shifts by length", "O((s + c) log s)")],
    teach: T("Answering queries in sorted order (offline) lets one sweep add intervals as they start and lazily discard them once they end.", "Scheduling and on-call routing, ad-slot and price-band lookups, and genome tools finding the tightest annotation around a position.", "Because calls are increasing, a shift that ends before the current call ends before every later call — so removing it lazily (only when it reaches the top) is safe, and each shift is pushed and popped once."),
    js: `${HEAP_JS}
function tightestShift(shifts, calls) {
  const sh = [...shifts].sort((x, y) => x[0] - y[0]);
  const order = calls.map((q, i) => [q, i]).sort((x, y) => x[0] - y[0]);
  const pool = new Heap((x, y) => x[0] < y[0]);          // [length, end]
  const out = new Array(calls.length).fill(-1);
  let k = 0;
  for (const [q, i] of order) {
    while (k < sh.length && sh[k][0] <= q) { pool.push([sh[k][1] - sh[k][0] + 1, sh[k][1]]); k++; }
    while (pool.size && pool.peek()[1] < q) pool.pop();
    if (pool.size) out[i] = pool.peek()[0];
  }
  return out;
}`,
    py: `import heapq

def tightest_shift(shifts, calls):
    sh = sorted(shifts)
    order = sorted((q, i) for i, q in enumerate(calls))
    pool, out, k = [], [-1] * len(calls), 0
    for q, i in order:
        while k < len(sh) and sh[k][0] <= q:
            heapq.heappush(pool, (sh[k][1] - sh[k][0] + 1, sh[k][1]))
            k += 1
        while pool and pool[0][1] < q:
            heapq.heappop(pool)
        if pool:
            out[i] = pool[0][0]
    return out` },

  { id: "best-chain-of-profits", title: "The best chain of profits", aka: "Binary Tree Maximum Path Sum", lc: "binary-tree-maximum-path-sum", diff: "hard",
    pattern: "trees-and-tree-traversal", concepts: ["trees-and-tree-traversal", "dynamic-programming"], covers: ["binary-tree-maximum-path-sum", "longest-univalue-path", "diameter-of-binary-tree"],
    scenario: ["A franchise's regional chart has each office's profit (some offices lose money) and its two branch offices beneath it. Head office wants to pick one chain of connected offices — up from one office to a shared manager office and down again, or just a part of that — with the largest total profit. It must include at least one office."],
    statement: ["Write `bestChain(root)`: return the largest sum of values on any path of connected nodes (at least one node; the path need not pass through the top)."],
    constraints: ["1 ≤ nodes ≤ 3 · 10⁴", "−1000 ≤ value ≤ 1000"], fn: "bestChain", params: ["root"], argTypes: ["tree"],
    explain: ["2 + 1 + 3 = 6.", "15 + 20 + 7 = 42; the −10 office is left out."],
    tests: [{ args: [[1, 2, 3]] }, { args: [[-10, 9, 20, null, null, 15, 7]] }, { args: [[-3]] }, { args: [[2, -1]] }, { args: [[5, 4, 8, 11, null, 13, 4, 7, 2, null, null, null, 1]] }, { args: [[-2, -1]] }, { args: [[1, -2, 3, 4, -5, -6, 2]] }],
    oracle: (arr) => {
      const nodes = levelNodes(arr);
      let best = -Infinity;
      for (let s = 0; s < nodes.length; s++) {
        const walk = (u, from, sum) => { best = Math.max(best, sum); for (const v of nodes[u].adj) if (v !== from) walk(v, u, sum + nodes[v].val); };
        walk(s, -1, nodes[s].val);
      }
      return best;
    },
    idea: ["**Sum every path from every office**: O(n²).", "**The turn.** Every path bends at one highest office. Walk from the bottom up: each office reports the best chain going DOWN from it (its value plus the better child's report, ignoring a negative one). While at it, the best path bending here is its value plus both children's non-negative reports."],
    time: "O(n)", space: "O(h)", walk: [W("Every path from every node", "O(n²)"), W("Best downward chain per node, best bend on the way", "O(n)")],
    teach: T("A post-order walk where each node returns one thing (the best chain down) but checks another (the best path bending at it) — and drops negative contributions — solves path problems in one pass.", "Choosing the most profitable connected region or route, network reliability paths, and dependency chains with costs and gains.", "Each path has a unique top node; its best sum is val + max(0, down(left)) + max(0, down(right)). Clamping at 0 means a branch that only loses money is never taken."),
    js: `function bestChain(root) {
  let best = -Infinity;
  const down = (n) => {
    if (!n) return 0;
    const l = Math.max(0, down(n.left)), r = Math.max(0, down(n.right));
    best = Math.max(best, n.val + l + r);
    return n.val + Math.max(l, r);
  };
  down(root);
  return best;
}`,
    py: `import sys

def best_chain(root):
    sys.setrecursionlimit(100000)
    best = float("-inf")
    def down(n):
        nonlocal best
        if not n:
            return 0
        l, r = max(0, down(n.left)), max(0, down(n.right))
        best = max(best, n.val + l + r)
        return n.val + max(l, r)
    down(root)
    return best` },

  { id: "sweets-for-the-class", title: "Sweets for the class", aka: "Candy", lc: "candy", diff: "hard",
    pattern: "greedy-algorithms", concepts: ["greedy-algorithms"], covers: ["candy"],
    scenario: ["Children stand in a line, each with a test score. The teacher gives every child at least one sweet, and any child who scored higher than a neighbour must get more sweets than that neighbour. Sweets cost money: what's the fewest she needs?"],
    statement: ["Write `fewestSweets(scores)`: every child gets ≥ 1; a child with a higher score than an adjacent child gets more than that child. Return the minimum total."],
    constraints: ["1 ≤ scores.length ≤ 2 · 10⁴"], fn: "fewestSweets", params: ["scores"],
    explain: ["2, 1, 2 sweets: 5.", "1, 2, 1: the second 2 needs no more than the first (they tie)."],
    tests: [{ args: [[1, 0, 2]] }, { args: [[1, 2, 2]] }, { args: [[1]] }, { args: [[1, 3, 4, 5, 2]] }, { args: [[1, 2, 87, 87, 87, 2, 1]] }, { args: [[5, 4, 3, 2, 1]] }, { args: [[1, 6, 10, 8, 7, 3, 2]] }],
    oracle: (r) => { const c = r.map(() => 1); for (let changed = true; changed; ) { changed = false; for (let i = 0; i < r.length; i++) { if (i > 0 && r[i] > r[i - 1] && c[i] <= c[i - 1]) { c[i] = c[i - 1] + 1; changed = true; } if (i + 1 < r.length && r[i] > r[i + 1] && c[i] <= c[i + 1]) { c[i] = c[i + 1] + 1; changed = true; } } } return c.reduce((a, b) => a + b, 0); },
    idea: ["**Keep fixing violations** until none are left: correct, but can take O(n²).", "**The turn.** The rule has a left side and a right side. Pass left to right: if a child beats the left neighbour, give one more than them. Pass right to left: if a child beats the right neighbour, make sure they have more than them (keep the larger of the two passes). Each pass satisfies its side without breaking the other."],
    time: "O(n)", space: "O(n)", walk: [W("Fix violations until stable", "O(n²)"), W("Left pass, right pass, take the larger", "O(n)")],
    teach: T("Splitting a two-sided constraint into two one-sided passes — and taking the maximum — gives the smallest assignment that satisfies both.", "Fair allocation with ranking constraints, pay bands that respect seniority on both sides, and smoothing ranked scores.", "After the left pass every child satisfies 'more than a lower left neighbour' with the least possible value; raising values in the right pass never breaks that, and each value is the minimum forced by the longer increasing run on either side."),
    js: `function fewestSweets(scores) {
  const n = scores.length, s = new Array(n).fill(1);
  for (let i = 1; i < n; i++) if (scores[i] > scores[i - 1]) s[i] = s[i - 1] + 1;
  for (let i = n - 2; i >= 0; i--) if (scores[i] > scores[i + 1]) s[i] = Math.max(s[i], s[i + 1] + 1);
  return s.reduce((a, b) => a + b, 0);
}`,
    py: `def fewest_sweets(scores):
    n = len(scores)
    s = [1] * n
    for i in range(1, n):
        if scores[i] > scores[i - 1]:
            s[i] = s[i - 1] + 1
    for i in range(n - 2, -1, -1):
        if scores[i] > scores[i + 1]:
            s[i] = max(s[i], s[i + 1] + 1)
    return sum(s)` },

  { id: "line-ups-with-k-swaps-out-of-order", title: "Line-ups with exactly k pairs out of order", aka: "K Inverse Pairs Array", lc: "k-inverse-pairs-array", diff: "hard",
    pattern: "combinatorics-and-probability", concepts: ["combinatorics-and-probability", "dynamic-programming", "prefix-sums"], covers: ["k-inverse-pairs-array", "count-the-number-of-inversions"],
    scenario: ["A sports app shows how 'surprising' a final table is by the number of pairs of teams that finished in the wrong order compared with their seeding. For a league of `n` teams, the statistician wants to know how many possible finishing orders have exactly `k` such pairs — modulo 1,000,000,007, because the counts are enormous."],
    statement: ["Write `lineUps(n, k)`: return how many orderings of `1 … n` have exactly `k` pairs `i < j` with the larger number first, modulo 10⁹ + 7."],
    constraints: ["1 ≤ n ≤ 1000", "0 ≤ k ≤ 1000"], fn: "lineUps", params: ["n", "k"],
    explain: ["Only 1, 2, 3 itself has no pair out of order.", "1, 3, 2 and 2, 1, 3."],
    tests: [{ args: [3, 0] }, { args: [3, 1] }, { args: [1, 0] }, { args: [4, 2] }, { args: [5, 4] }, { args: [7, 10] }, { args: [6, 15] }, { args: [6, 16] }],
    oracle: (n, k) => {
      let count = 0;
      const a = Array.from({ length: n }, (_, i) => i + 1), used = new Array(n).fill(false), pick = [];
      const go = () => { if (pick.length === n) { let inv = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (pick[i] > pick[j]) inv++; if (inv === k) count++; return; } for (let i = 0; i < n; i++) if (!used[i]) { used[i] = true; pick.push(a[i]); go(); pick.pop(); used[i] = false; } };
      go();
      return count % 1000000007;
    },
    idea: ["**List every ordering**: n! of them.", "**The turn.** Build orderings by inserting the largest number last. Putting n into an ordering of n − 1 at a position p from the end creates exactly p new out-of-order pairs (0 … n − 1). So ways(n, k) = ways(n − 1, k) + ways(n − 1, k − 1) + … + ways(n − 1, k − n + 1) — a window sum, kept with a running total."],
    time: "O(n · k)", space: "O(k)", walk: [W("Every ordering", "O(n! · n²)"), W("Insert the largest last, sum a window", "O(n · k²)"), W("…with a running window sum", "O(n · k)")],
    teach: T("Counting by 'where does the last piece go' turns permutation counts into a recurrence; a sliding window sum makes each step O(1).", "Statistics of rankings (Kendall's tau distributions), sorting-network analysis, and probability of ordering surprises in tournaments.", "The generating function for inversions of n items is Π_{m=1..n} (1 + x + … + x^(m−1)) — exactly the window-sum recurrence. Work modulo a prime to keep numbers bounded."),
    js: `function lineUps(n, k) {
  const MOD = 1000000007;
  let prev = new Array(k + 1).fill(0);
  prev[0] = 1;
  for (let m = 2; m <= n; m++) {
    const cur = new Array(k + 1).fill(0);
    let window = 0;
    for (let j = 0; j <= k; j++) {
      window = (window + prev[j]) % MOD;
      if (j - m >= 0) window = (window - prev[j - m] + MOD) % MOD;
      cur[j] = window;
    }
    prev = cur;
  }
  return prev[k];
}`,
    py: `def line_ups(n, k):
    MOD = 10 ** 9 + 7
    prev = [1] + [0] * k
    for m in range(2, n + 1):
        cur, window = [0] * (k + 1), 0
        for j in range(k + 1):
            window = (window + prev[j]) % MOD
            if j - m >= 0:
                window = (window - prev[j - m]) % MOD
            cur[j] = window
        prev = cur
    return prev[k]` },

  { id: "largest-clear-patch", title: "The largest clear patch", aka: "Maximal Rectangle", lc: "maximal-rectangle", diff: "hard",
    pattern: "matrix-and-grids", concepts: ["matrix-and-grids", "stacks-and-monotonic-stacks"], covers: ["maximal-rectangle", "largest-rectangle-in-histogram", "maximal-square"],
    scenario: ["A drone maps a car park as a grid: \"1\" for an empty bay, \"0\" for an occupied one. An event company wants the largest rectangle of empty bays to put a marquee on."],
    statement: ["Write `largestPatch(grid)`: `grid` holds the characters \"0\" and \"1\". Return the area of the largest rectangle containing only \"1\"s."],
    constraints: ["1 ≤ rows, cols ≤ 200"], fn: "largestPatch", params: ["grid"],
    explain: ["A 2 × 3 block of empty bays.", "One occupied bay, no empty one."],
    tests: [{ args: [[["1", "0", "1", "0", "0"], ["1", "0", "1", "1", "1"], ["1", "1", "1", "1", "1"], ["1", "0", "0", "1", "0"]]] }, { args: [[["0"]]] }, { args: [[["1"]]] }, { args: [[["1", "1"], ["1", "1"]]] }, { args: [[["0", "1"], ["1", "0"]]] }, { args: [[["1", "0", "1", "1", "1"], ["1", "1", "1", "1", "1"], ["0", "1", "1", "1", "0"]]] }],
    oracle: (g) => { const R = g.length, C = g[0].length; let best = 0; for (let r1 = 0; r1 < R; r1++) for (let c1 = 0; c1 < C; c1++) for (let r2 = r1; r2 < R; r2++) for (let c2 = c1; c2 < C; c2++) { let ok = true; for (let r = r1; r <= r2 && ok; r++) for (let c = c1; c <= c2; c++) if (g[r][c] !== "1") { ok = false; break; } if (ok) best = Math.max(best, (r2 - r1 + 1) * (c2 - c1 + 1)); } return best; },
    idea: ["**Check every rectangle**: O(R² · C²) rectangles, each checked cell by cell.", "**The turn.** Row by row, record for each column how many empty bays stand in an unbroken column ending at this row — a skyline of bars. The best rectangle with its bottom on this row is the largest rectangle under that skyline.", "For the skyline, keep bars in increasing height; when a shorter bar arrives, each taller bar it pops has found its right edge, and the bar below it in the line is its left edge."],
    time: "O(R · C)", space: "O(C)", walk: [W("Every rectangle", "O(R²·C²·area)"), W("A skyline per row, every bar's widest span", "O(R · C²)"), W("A skyline per row, an increasing line of bars", "O(R · C)")],
    teach: T("Reduce the 2-D question to a 1-D one per row (a histogram of heights), and solve that with a line of bars kept in increasing height — each pop knows both its edges.", "Layout and placement (the largest free area on a floor plan, a sprite sheet or a chip), image segmentation, and free-space search in storage allocation.", "In the increasing line, the bar below a popped bar is the first shorter bar to its left and the arriving bar the first shorter to its right — so its widest rectangle is height × (right − left − 1). Each bar is pushed and popped once per row."),
    js: `function largestPatch(grid) {
  const C = grid[0].length, h = new Array(C + 1).fill(0);   // a 0-height bar at the end flushes the line
  let best = 0;
  for (const row of grid) {
    for (let c = 0; c < C; c++) h[c] = row[c] === "1" ? h[c] + 1 : 0;
    const line = [];
    for (let c = 0; c <= C; c++) {
      while (line.length && h[line[line.length - 1]] >= h[c]) {
        const height = h[line.pop()];
        const left = line.length ? line[line.length - 1] : -1;
        best = Math.max(best, height * (c - left - 1));
      }
      line.push(c);
    }
  }
  return best;
}`,
    py: `def largest_patch(grid):
    C = len(grid[0])
    h = [0] * (C + 1)
    best = 0
    for row in grid:
        for c in range(C):
            h[c] = h[c] + 1 if row[c] == "1" else 0
        line = []
        for c in range(C + 1):
            while line and h[line[-1]] >= h[c]:
                height = h[line.pop()]
                left = line[-1] if line else -1
                best = max(best, height * (c - left - 1))
            line.append(c)
    return best` },

  { id: "set-the-type", title: "Set the type", aka: "Text Justification", lc: "text-justification", diff: "hard",
    pattern: "simulation", concepts: ["simulation", "state-machines-and-parsing"], covers: ["text-justification", "rearrange-spaces-between-words"],
    scenario: ["A newspaper's e-ink edition sets columns `width` characters wide. Each line takes as many words as fit with single spaces; then the spaces are widened so the line reaches exactly `width`, extra spaces going to the leftmost gaps first. A line with one word, and the last line, are set flush left and padded with spaces on the right."],
    statement: ["Write `setType(words, width)`: return the lines as described. Every word is at most `width` long."],
    constraints: ["1 ≤ words.length ≤ 300", "1 ≤ word length ≤ width ≤ 100"], fn: "setType", params: ["words", "width"],
    explain: ["Three lines of 16; the last one flush left.", "\"shall be\" is the last line, padded on the right."],
    tests: [{ args: [["This", "is", "an", "example", "of", "text", "justification."], 16] }, { args: [["What", "must", "be", "acknowledgment", "shall", "be"], 16] },
      { args: [["Science", "is", "what", "we", "understand", "well", "enough", "to", "explain", "to", "a", "computer.", "Art", "is", "everything", "else", "we", "do"], 20] }, { args: [["a"], 1] }, { args: [["a", "b", "c", "d", "e"], 3] }, { args: [["one", "two", "three"], 13] }],
    oracle: (words, width) => {
      const lines = [];
      let cur = [];
      for (const w of words) { if (cur.length && [...cur, w].join(" ").length > width) { lines.push(cur); cur = []; } cur.push(w); }
      lines.push(cur);
      return lines.map((ws, li) => {
        if (li === lines.length - 1 || ws.length === 1) return ws.join(" ").padEnd(width, " ");
        const gaps = ws.slice(0, -1).map(() => " ");
        let used = ws.join("").length + gaps.length, g = 0;
        while (used < width) { gaps[g] += " "; used++; g = (g + 1) % gaps.length; }
        return ws.map((w, k) => w + (gaps[k] || "")).join("");
      });
    },
    idea: ["Two jobs: **break** the words into lines (take words while they fit with single spaces), then **set** each line.", "For a full line with g gaps and s spaces to share: each gap gets ⌊s / g⌋, and the first s mod g gaps one more. The last line and one-word lines are joined with single spaces and padded right."],
    time: "O(total characters)", space: "O(width) per line", walk: [W("Break greedily, then set each line", "O(total characters)")],
    teach: T("Simulation with exact rules: separate the decision (where lines break) from the formatting (how spaces spread), and handle the special lines explicitly.", "Typesetting and word processors, terminal and e-ink renderers, receipt printers, and fixed-width report generators.", "Spreading s spaces over g gaps as evenly as possible, left-heavy, is ⌊s/g⌋ each plus one for the first s mod g — the same arithmetic as dealing cards. (TeX's line breaking optimises whole paragraphs instead of filling line by line.)"),
    js: `function setType(words, width) {
  const out = [];
  let i = 0;
  while (i < words.length) {
    let j = i, len = 0;
    while (j < words.length && len + words[j].length + (j - i) <= width) { len += words[j].length; j++; }
    const gaps = j - i - 1;
    let line = "";
    if (j === words.length || gaps === 0) {
      line = words.slice(i, j).join(" ");
      line += " ".repeat(width - line.length);
    } else {
      const spaces = width - len, each = Math.floor(spaces / gaps), extra = spaces % gaps;
      for (let k = i; k < j; k++) {
        line += words[k];
        if (k < j - 1) line += " ".repeat(each + (k - i < extra ? 1 : 0));
      }
    }
    out.push(line);
    i = j;
  }
  return out;
}`,
    py: `def set_type(words, width):
    out, i = [], 0
    while i < len(words):
        j, length = i, 0
        while j < len(words) and length + len(words[j]) + (j - i) <= width:
            length += len(words[j])
            j += 1
        gaps = j - i - 1
        if j == len(words) or gaps == 0:
            line = " ".join(words[i:j])
            line += " " * (width - len(line))
        else:
            spaces = width - length
            each, extra = divmod(spaces, gaps)
            line = ""
            for k in range(i, j):
                line += words[k]
                if k < j - 1:
                    line += " " * (each + (1 if k - i < extra else 0))
        out.append(line)
        i = j
    return out` },

  { id: "smallest-free-ticket-number", title: "The smallest free ticket number", aka: "First Missing Positive", lc: "first-missing-positive", diff: "hard",
    pattern: "arrays-and-hashing", concepts: ["arrays-and-hashing", "sorting"], covers: ["first-missing-positive", "missing-number", "find-all-numbers-disappeared-in-an-array"],
    scenario: ["A deli's ticket machine hands out numbers, and customers sometimes keep old tickets or bring their own scraps of paper. Given the numbers on every ticket in the queue (some negative, some huge, some repeated), the machine must issue the smallest positive number nobody holds — on a chip with no spare memory, in one or two passes."],
    statement: ["Write `smallestFree(tickets)`: return the smallest positive integer not in `tickets`, in O(n) time and O(1) extra space (you may rearrange `tickets`)."],
    constraints: ["1 ≤ tickets.length ≤ 10⁵", "−2³¹ ≤ tickets[i] ≤ 2³¹ − 1"], fn: "smallestFree", params: ["tickets"],
    explain: ["1 and 2 are held; 3 is free.", "1 is held, 2 isn't."],
    tests: [{ args: [[1, 2, 0]] }, { args: [[3, 4, -1, 1]] }, { args: [[7, 8, 9, 11, 12]] }, { args: [[1]] }, { args: [[2, 1]] }, { args: [[1, 1]] }, { args: [[2, 3, 4, 5, 1, 7, 6, 9]] }],
    oracle: (t) => { const s = new Set(t); let k = 1; while (s.has(k)) k++; return k; },
    idea: ["**A set of everything**, then count up from 1: O(n) time but O(n) memory.", "**The turn.** The answer is in 1 … n + 1, so the list itself can be the set: swap each value v (1 ≤ v ≤ n) into slot v − 1 until every slot holds its own number or a useless one. The first slot i that doesn't hold i + 1 gives the answer."],
    time: "O(n)", space: "O(1)", walk: [W("A set, count up", "O(n) time, O(n) room"), W("Sort", "O(n log n)"), W("Each value into its own slot", "O(n) time, O(1) room")],
    teach: T("When the values that matter fit the index range, the array can be its own lookup table: put each value in 'its' slot by swapping (cyclic sort).", "Allocating the lowest free ID or port, file-descriptor allocation in operating systems, and checking sequence gaps on memory-limited devices.", "Of n numbers at most n are in 1 … n, so the smallest missing positive is ≤ n + 1. Every swap puts at least one value in its final slot, so there are at most n swaps."),
    js: `function smallestFree(tickets) {
  const a = tickets, n = a.length;
  for (let i = 0; i < n; i++) {
    while (a[i] >= 1 && a[i] <= n && a[a[i] - 1] !== a[i]) {
      const j = a[i] - 1;
      [a[i], a[j]] = [a[j], a[i]];
    }
  }
  for (let i = 0; i < n; i++) if (a[i] !== i + 1) return i + 1;
  return n + 1;
}`,
    py: `def smallest_free(tickets):
    a, n = tickets, len(tickets)
    for i in range(n):
        while 1 <= a[i] <= n and a[a[i] - 1] != a[i]:
            j = a[i] - 1
            a[i], a[j] = a[j], a[i]
    for i in range(n):
        if a[i] != i + 1:
            return i + 1
    return n + 1` },
];
