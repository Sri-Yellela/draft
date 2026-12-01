// ⭐ 47q · cdx-03d — THE PLAYGROUND'S F5 BUILD PAGE: the real ProblemView (pages/playground/PlaygroundPage.jsx) drawn with the
// approved board's own example data (docs/sketches/final/project/Playground.dc.html — "Pair to target"), so each part's pair
// in scripts/d196Regress.mjs compares the build with the board (D196: ≤ 2 %, no LOOK exemptions). Not the live content: the
// board's sample problem is written for the drawing.
import { MemoryRouter } from "react-router-dom";
import PlateRoot from "./PlateRoot.jsx";
import { ProblemView } from "../pages/playground/PlaygroundPage.jsx";

const CODE = [
  "function pairToTarget(tiles, target) {",
  "  // Write your solution here.",
  "  for (let i = 0; i < tiles.length; i++) {",
  "    for (let j = i + 1; j < tiles.length; j++) {",
  "      if (tiles[i] + tiles[j] === target) return [i, j];",
  "    }",
  "  }",
  "}",
].join("\n");

const BOARD_PROBLEM = {
  id: "pair-to-target", n: 1, title: "Pair to target", alsoKnownAs: "Two Sum", leetcode: "two-sum", difficulty: "easy", pattern: "arrays-and-hashing",
  statement: [
    "You have a row of numbered tiles and a target total. Return the positions of the two different tiles whose numbers add up to the target, the earlier position first.",
    "Each row has exactly one such pair, and a tile can’t be used twice. Positions start at 0.",
    "Solve it once with any idea that works, then make it take one pass over the row.",
  ],
  examples: [
    { input: "tiles = [4, 8, 2, 7], target = 11", output: "[0, 3]", explanation: "The tiles at 0 and 3 carry 4 and 7, which make 11." },
    { input: "tiles = [5, 5, 1], target = 10", output: "[0, 1]", explanation: "Two different tiles may carry the same number." },
  ],
  constraints: ["2 ≤ tiles ≤ 10,000", "−10⁶ ≤ each number ≤ 10⁶", "exactly one pair matches"],
  kind: "function", entry: { js: "pairToTarget", py: "pair_to_target" }, params: ["tiles", "target"], argTypes: ["json", "json"], returnType: "json", compare: "exact",
  starter: { js: CODE, py: "def pair_to_target(tiles, target):\n    pass\n" },
  tests: { visible: [{ args: [[4, 8, 2, 7], 11], expected: [0, 3] }, { args: [[5, 5, 1], 10], expected: [0, 1] }], hidden: [] },
  teach: {
    learn: "Trading memory for time: a table that answers “have I seen it?” in one step turns a search into a lookup.",
    realWorld: "Matching a payment to its invoice, finding a duplicate upload, joining two lists by key — any time you pair things by a value.",
    foundations: "A hash function spreads keys over buckets so a lookup costs O(1) on average; the n lookups make the pass O(n).",
  },
  solution: {
    idea: [
      "**Start with every pair.** Check each tile against every tile after it. It works, and it’s O(n²): 10,000 tiles is 50 million checks.",
      "**The turn.** For each tile you already know the partner it needs: `target − tile`. So ask “have I seen it?” instead of searching for it — a hash map answers that in one step.",
      "**One pass.** Walk the row once. Look up the partner; if it’s there you’re done, else remember this tile’s position.",
    ],
    time: "O(n)", space: "O(n)", trade: "The trade: memory for speed",
    walk: [{ name: "Every pair", time: "O(n²) time · O(1) space" }, { name: "Sort, then two pointers", time: "O(n log n) · loses the positions" }, { name: "One pass with a lookup", time: "O(n) time · O(n) space" }],
    code: {
      js: "const seen = new Map();            // number → its position\nfor (const [i, tile] of tiles.entries()) {\n  const other = target - tile;     // the partner it needs\n  if (seen.has(other)) return [seen.get(other), i];\n  seen.set(tile, i);\n}",
      py: "seen = {}\nfor i, tile in enumerate(tiles):\n    if target - tile in seen:\n        return [seen[target - tile], i]\n    seen[tile] = i",
    },
  },
};
const BOARD_DATA = {
  problem: BOARD_PROBLEM, of: 56, next: "x", progress: { status: "attempted" },
  entry: { word: "hash map", href: "/app/atlas/gazetteer/hash-map" },
  entries: [
    { word: "hash map", href: "/app/atlas/gazetteer/hash-map", region: "III", squares: 1, line: "A table that finds any value from its key in one step, at any size — the lookup this solution leans on.", meta: "THE PATTERN · 4 QUESTIONS · YOU ARE HERE ON A ROUTE" },
    { word: "Big O notation", href: "/app/atlas/gazetteer/big-o-notation", region: "I", squares: 2, line: "How the work grows with the input: why 50 million checks becomes 10,000.", meta: "WHY IT’S FASTER · 3 QUESTIONS" },
    { word: "two pointers", href: "/app/atlas/gazetteer/two-pointers", region: "III", squares: 0, line: "The middle step of the walk: sort, then close in from both ends.", meta: "THE OTHER WAY · 3 QUESTIONS" },
  ],
};
const BOARD_RUN = {
  kind: "run", language: "js", ms: "0.4", tests: BOARD_PROBLEM.tests.visible, hiddenLine: "Hidden tests · 24 rows up to 10,000 tiles — Submit runs them",
  results: [{ ok: true, got: [0, 3], expected: [0, 3], ms: "0.2" }, { ok: true, got: [0, 1], expected: [0, 1], ms: "0.2" }],
};
const noop = () => {};

export function PlaygroundBoard() {
  return (
    <MemoryRouter>
      <PlateRoot className="pl-playground" data-region="VI">
        <ProblemView data={BOARD_DATA} lang="js" code={CODE} run={BOARD_RUN} open ran onPick={noop} onEdit={noop} onGo={noop} onOpen={noop} onNext={noop}/>
      </PlateRoot>
    </MemoryRouter>
  );
}

export const PLAYGROUND_FIXTURES = { PlaygroundBoard };
