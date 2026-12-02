// ⭐ 47s coverage (12-02) · DSA course, Foundations — "Divisors, primes and the greatest common divisor". Added on the owner's
// word ("add a math lesson so the number puzzles link somewhere … it should fully make sense"): the Playground's number-theory
// items had no lesson. One idea — what divides what — carries all three it links: the square tiles (gcd), the locker codes
// (the sieve) and the number game (an odd number has only odd divisors). The D204 format; scenario first, ending on where it's
// used and its foundations (owner 12-01). Every figure is worked by hand below. Draft's own words — no model (D190).
// Run: node scripts/atlas/lessonsDsaMath.mjs   (adds the lesson's outline after bits-and-bytes, then writes its steps)
import fs from "node:fs";

const S = (title, tag, say, scene, lines, lit) => ({ title, tag, say: [].concat(say), scene, code: { lines, lit } });
const arr = (items, lit = [], pointers = {}, kicker) => ({ primitive: "array", state: { items, lit, pointers, ...(kicker ? { kicker } : {}) } });

// 2 … 19 — the sieve below 20. After 2: its multiples from 4 crossed. After 3: 9 and 15 too (6, 12, 18 already were).
// 5 × 5 = 25 is past 20, so the sieve stops; what's left is the 8 primes 2, 3, 5, 7, 11, 13, 17, 19.
const NUMS = Array.from({ length: 18 }, (_, i) => i + 2);
const crossed = (by) => NUMS.map((x) => (by.some((p) => x !== p && x % p === 0) ? "×" : x));
const idx = (pred) => NUMS.map((x, i) => (pred(x) ? i : -1)).filter((i) => i >= 0);

export const LESSON = {
  id: "divisors-and-primes", title: "Divisors, primes and the greatest common divisor", minutes: 8, teaches: ["number-theory"],
  playground: ["biggest-square-tiles", "prime-locker-codes", "the-number-game"],
};

export const LESSONS = {
  "divisors-and-primes": (() => { const c = [
    "divides(d, n):  n mod d == 0",
    "gcd(a, b):      while b ≠ 0: a, b = b, a mod b — return a",
    "sieve(n):       for p = 2, 3, … while p·p < n: if p unmarked, mark p·p, p·p + p, … below n",
    "primes below n: the numbers left unmarked",
  ]; return [
    S("Tiles that fit a floor", "setup", ["A 12 × 18 cm floor must be covered with identical square tiles, no cutting.", "A size works only if it divides both sides exactly — 1, 2, 3 or 6 cm — and the biggest, 6, means the fewest tiles."],
      arr([1, 2, 3, 4, 5, 6], [0, 1, 2, 5], {}, "Sizes that divide both 12 and 18"), c, [1]),
    S("Swap for the remainder", "idea", ["Anything that divides 18 and 12 also divides 18 − 12, and so the remainder 18 mod 12 = 6.", "So (18, 12) becomes (12, 6), then (6, 0): the last number before 0 is the greatest common divisor."],
      arr(["(18, 12)", "(12, 6)", "(6, 0)"], [2], { gcd: 2 }, "Euclid: gcd = 6 in two steps"), c, [2]),
    S("Cross out the multiples", "step", ["The locker codes must be prime, so count the primes below 20: take 2, the first unmarked number, and cross out its multiples from 2 × 2 = 4."],
      arr(crossed([2]), idx((x) => x !== 2 && x % 2 === 0), { p: 0 }, "After 2: the even numbers crossed"), c, [3]),
    S("Stop at the square root", "step", ["Next unmarked is 3: cross out from 3 × 3 = 9, which adds 9 and 15.", "The next, 5, has 5 × 5 = 25, already past 20 — every number below 20 that isn't prime has a factor of 2 or 3, so what's left is prime: 8 of them."],
      arr(crossed([2, 3]), idx((x) => crossed([2, 3])[x - 2] !== "×"), { p: 1 }, "8 primes below 20"), c, [3, 4]),
    S("Divisors decide a game", "catch", ["In the number game you subtract a divisor of n smaller than n. An odd number has only odd divisors, so from odd you always hand back even; from even, take 1 and hand back odd.", "Whoever is left on 1 can't move, and 1 is odd — so the first player wins exactly when n is even."],
      arr([1, 2, 3, 4, 5, 6], [1, 3, 5], {}, "Lit: the first player wins"), c, [1]),
    S("Where it's used", "recap", ["Fractions in lowest terms and aspect ratios (1920 × 1080 is 16 : 9), prime table sizes for hashing, schedule and gear alignment, and the number theory under RSA keys.", "Foundations: the division algorithm a = q·b + r with 0 ≤ r < b gives gcd(a, b) = gcd(b, r), and every composite number has a prime factor no bigger than its square root."],
      arr(["divides", "gcd", "sieve", "parity"], [0, 1, 2, 3]), c, [1, 2, 3, 4]),
  ]; })(),
};

if (process.argv[1] && process.argv[1].replace(/\\/g, "/").endsWith("scripts/atlas/lessonsDsaMath.mjs")) {
  const file = "content/atlas/courses/data-structures-and-algorithms.json";
  const raw = fs.readFileSync(file, "utf8"), crlf = raw.includes("\r\n"), c = JSON.parse(raw);
  const found = c.sections.find((s) => s.id === "foundations");
  if (!c.sections.some((s) => s.lessons.some((l) => l.id === LESSON.id))) {
    const at = found.lessons.findIndex((l) => l.id === "bits-and-bytes") + 1;
    found.lessons.splice(at, 0, { ...LESSON, steps: [] });
  }
  const out = JSON.stringify(c, null, 2) + "\n";
  fs.writeFileSync(file, crlf ? out.split("\n").join("\r\n") : out);
  console.log(`${LESSON.id}: outline in Foundations, after bits-and-bytes`);
}
