// ⭐ 47s coverage (12-02) · DSA course, Dynamic programming — "Counting the ways". The Playground's combinatorics items had no
// lesson (measured: the one concept with problems and no lesson). One idea carries the three it links: a count is the sum of
// the counts it can come from — grid routes, routes around roadworks, and Pascal's triangle, which is the same table turned
// 45°. Bracket nestings (Catalan) and inverse pairs are left out: their recurrences are other ideas this lesson doesn't teach.
// The D204 format; scenario first, ending on where it's used and its foundations (owner 12-01). Every table worked by hand:
//   3 × 3 open:      1 1 1 / 1 2 3 / 1 3 6            → 6 = C(4, 2)
//   middle closed:   1 1 1 / 1 # 1 / 1 1 2            → 2, so 4 of the 6 routes pass the middle (2 in × 2 out)
//   diagonals:       1 · 1 1 · 1 2 1 (r + c = 0, 1, 2) → Pascal's rows;  3 × 7 → C(8, 2) = 28
// Draft's own words — no model (D190).   Run: node scripts/atlas/lessonsDsaCount.mjs
import fs from "node:fs";

const S = (title, tag, say, scene, lines, lit) => ({ title, tag, say: [].concat(say), scene, code: { lines, lit } });
const grid = (rows, lit = [], kicker) => ({ primitive: "grid", state: { rows, lit, ...(kicker ? { kicker } : {}) } });
const arr = (items, lit = [], pointers = {}, kicker) => ({ primitive: "array", state: { items, lit, pointers, ...(kicker ? { kicker } : {}) } });

export const LESSON = {
  id: "counting-the-ways", title: "Counting the ways", minutes: 8, teaches: ["dynamic-programming", "combinatorics-and-probability"],
  playground: ["routes-through-the-grid-city", "routes-around-roadworks", "row-of-the-number-triangle"],
};
const AFTER = { section: "dynamic-programming", lesson: "climbing-one-or-two-at-a-time" };

export const LESSONS = {
  "counting-the-ways": (() => { const c = [
    "ways(r, c) = 1 on the top row and the left column",
    "ways(r, c) = ways(r − 1, c) + ways(r, c − 1)",
    "a closed block: ways(r, c) = 0",
    "no closed blocks: ways = C(moves, east moves)",
  ]; return [
    S("How many routes?", "setup", ["A courier in a grid city only rides east or south, from the north-west corner of a 3 × 3 block map to the south-east one.", "Dispatch wants the number of different routes — and listing them stops working fast: a 3 × 7 map already has 28."],
      grid(["S..", "...", "..E"], [[0, 0], [2, 2]], "Corner to corner, east or south"), c, []),
    S("Add the ways in", "idea", ["Every route into a block arrives from the north or from the west, so its count is the two counts added; the top row and the left column can only be reached one way.", "Filling the map row by row ends on 6 at the far corner."],
      grid(["111", "123", "136"], [[2, 2]], "6 routes"), c, [1, 2]),
    S("A closed block counts zero", "step", ["Roadworks close the middle block: it counts 0, and the same additions leave 2 routes.", "So 4 of the 6 routes went through the middle — 2 ways in times 2 ways out — a 4 in 6 chance for a route picked at random."],
      grid(["111", "1#1", "112"], [[1, 1], [2, 2]], "2 routes avoid the roadworks"), c, [3]),
    S("The same table is Pascal's triangle", "step", ["Read the open table along its diagonals: 1, then 1 1, then 1 2 1 — each number the sum of the two above it, like balls falling left or right through pegs.", "That is Pascal's triangle; a bigger map's next diagonal is 1 3 3 1."],
      arr([1, 3, 3, 1], [1, 2], {}, "Row 3: 3 = 1 + 2, from the row above"), c, [2]),
    S("Or count the choices", "catch", ["Every route on the 3 × 3 map is 4 moves, 2 of them east, so the count is the ways to choose which 2: C(4, 2) = 6 — and 3 × 7 is C(8, 2) = 28.", "But one closed block breaks the formula, while the table still works."],
      grid(["111", "123", "136"], [[2, 2]], "C(4, 2) = 6, the table's corner"), c, [4]),
    S("Where it's used", "recap", ["Probabilities as favourable cases over all cases (cards, dice, A/B tests), sizing test-case and configuration spaces, counting paths in networks, and the binomial coefficients behind statistics.", "Foundations: the addition rule — split the ways by their last move and add — and Pascal's rule C(n, k) = C(n − 1, k − 1) + C(n − 1, k)."],
      grid(["111", "123", "136"], [[0, 0], [1, 1], [2, 2]]), c, [1, 2, 3, 4]),
  ]; })(),
};

if (process.argv[1] && process.argv[1].replace(/\\/g, "/").endsWith("scripts/atlas/lessonsDsaCount.mjs")) {
  const file = "content/atlas/courses/data-structures-and-algorithms.json";
  const raw = fs.readFileSync(file, "utf8"), crlf = raw.includes("\r\n"), c = JSON.parse(raw);
  const sec = c.sections.find((s) => s.id === AFTER.section);
  if (!c.sections.some((s) => s.lessons.some((l) => l.id === LESSON.id))) sec.lessons.splice(sec.lessons.findIndex((l) => l.id === AFTER.lesson) + 1, 0, { ...LESSON, steps: [] });
  const out = JSON.stringify(c, null, 2) + "\n";
  fs.writeFileSync(file, crlf ? out.split("\n").join("\r\n") : out);
  console.log(`${LESSON.id}: outline in ${AFTER.section}, after ${AFTER.lesson}`);
}
