// ⭐ D210 P6 (47t) · the presentation's written fields for the model lessons — `names` (idea 1), `ask` (idea 2), `live` (idea 6),
// `pairs_with` (idea 5) — inserted into content/atlas/deep/<course>/<lesson>.json without re-formatting the hand-laid files
// (a field goes in just before the step's "scene"). Idempotent: a field already there is left alone. Written content, D190.
//   node scripts/atlas/addPresentationP6.mjs        → writes, then run scripts/atlas/checkCourses.mjs
import fs from "node:fs";
import path from "node:path";

const DIR = path.resolve("content/atlas/deep");
export const P6 = {
  "silicon-to-software/s1": {
    names: [["light on or off", "bit: 1 or 0"], ["tiny specks", "electrons"], ["the flow", "current (amperes)"], ["the push", "voltage (volts)"],
      ["a switch that flips a switch", "relay → transistor"], ["doors in a row · side by side", "AND · OR gates"]],
    steps: {
      2: { ask: { q: "One light makes 2 patterns and two lights make 4. How many patterns can three lights make?", choices: ["6", "8", "9"], answer: 1,
        why: "Each extra light doubles the patterns: 2 × 2 × 2 = 8." } },
      4: { ask: { q: "Two doors in a row. The first is open and the second is shut. Do you get through?", choices: ["Yes", "No"], answer: 1,
        why: "Doors in a row are AND: you need the first AND the second open." } },
      5: { pairs_with: 1 }, 6: { pairs_with: 3 }, 7: { pairs_with: 4 }, 8: { pairs_with: 2 }, 9: { pairs_with: 2 }, 10: { pairs_with: 2 },
      8.1: { live: { vars: [{ name: "n", label: "Bits", min: 1, max: 32, value: 8, int: true }],
        lines: ["patterns = 2ⁿ", "n = {n} bits → 2 multiplied by itself {n} times = {2^n} patterns"] } },
      10.1: { live: { vars: [{ name: "N", label: "Things to tell apart", min: 2, max: 1000000000, value: 100, log: true }],
        lines: ["n = the smallest whole number with 2ⁿ ≥ N", "N = {N}: n = {ceil(log2(N))} bits", "check: 2 to the {ceil(log2(N))} = {2^ceil(log2(N))}, which is at least {N}"] } },
    },
  },
  "data-structures-and-algorithms/an-array-in-memory": {
    names: [["a seat", "an element"], ["the seat number", "the index"], ["where the row starts", "the base address"], ["the seat's width", "the element size"], ["everyone shuffles along", "a shift: O(n)"]],
    steps: {
      1: { ask: { q: "Each seat is 50 cm wide. How far from the start of the row does seat 3 begin?", choices: ["50 cm", "150 cm", "200 cm"], answer: 1,
        why: "Seat 3 skips seats 0, 1 and 2: three seats of 50 cm, so 3 × 50 = 150 cm." } },
      3: { ask: { q: "Six friends fill seats 0 to 5. A seventh wants seat 0. How many friends must move?", choices: ["1", "3", "6"], answer: 2,
        why: "To open seat 0, every friend slides one seat right, so all six move." } },
      5: { pairs_with: 3, ask: { q: "There is spare room at the end of the row. Which is cheapest?", choices: ["Insert at the front", "Insert in the middle", "Add at the end"], answer: 2,
        why: "Adding at the end fills one empty slot; the other two shift every element after the spot." } },
      4: { pairs_with: 1 }, 6: { pairs_with: 0 }, 7: { pairs_with: 1 }, 8: { pairs_with: 3 }, 9: { pairs_with: 0 },
      7.1: { live: { vars: [{ name: "i", label: "Index i", min: 0, max: 1000, value: 3, int: true }, { name: "size", label: "Bytes per element", min: 1, max: 8, value: 4, int: true }],
        lines: ["address(i) = base + i × size, with base = 1000", "i = {i}: 1000 + {i} × {size} = {1000 + i * size}", "one sum, whatever i is: O(1)"] } },
      9.1: { live: { vars: [{ name: "n", label: "Elements walked", min: 1000, max: 100000000, value: 1000000, log: true }],
        lines: ["elements per line = 64 ÷ 4 = 16", "total bytes = {n} × 4 = {n * 4}", "cache lines = {n * 4} ÷ 64 = {ceil(n * 4 / 64)}", "{ceil(n * 4 / 64)} fetches in order, against up to {n} if the values were scattered"],
        bars: [{ label: "elements", expr: "n" }, { label: "cache lines", expr: "ceil(n * 4 / 64)" }], kicker: "In order: one fetch per 16 elements" } },
    },
  },
  "data-structures-and-algorithms/the-smallest-on-top": {
    names: [["a patient's number", "a priority (the key)"], ["a family tree", "a binary tree"], ["each parent beats its children", "the heap property"], ["the top", "the root, h[0]"], ["most urgent goes next", "a priority queue"]],
    steps: {
      1: { ask: { q: "3's children are 7 and 4. Could one of 3's children be 2?", choices: ["Yes", "No"], answer: 1,
        why: "The rule says a parent is no bigger than its children, so every child of 3 is 3 or more." } },
      4: { ask: { q: "The top patient (1) is treated. Who could be next?", choices: ["Any patient at all", "One of the top's two children", "Whoever came last"], answer: 1,
        why: "Everyone else has a smaller number above them, so the next smallest must sit just under the top." } },
      5: { pairs_with: 1 }, 6: { pairs_with: 0 }, 7: { pairs_with: 0 }, 8: { pairs_with: 2 }, 9: { pairs_with: 4 },
      8.1: { live: { vars: [{ name: "n", label: "Items in the heap", min: 1, max: 1000000000, value: 1000000, log: true }],
        lines: ["levels = ⌊log₂ n⌋ + 1", "n = {n}: ⌊log₂ {n}⌋ + 1 = {floor(log2(n)) + 1} levels", "a push or a pop climbs at most {floor(log2(n))} steps, against {n} looks in an unsorted list"],
        bars: [{ label: "levels", expr: "floor(log2(n)) + 1" }, { label: "log₂ n", expr: "log2(n)" }], kicker: "How tall a heap of n items is" } },
    },
  },
};

const FIELD_ORDER = ["pairs_with", "ask", "live"];
/** The file's text with the fields added (a step key k.1 is a second field set for step k, kept apart only to read clearly). */
export function withP6(text, spec) {
  let out = text;
  // just before "steps" (a builds_on list may run over several lines)
  if (spec.names && !/"names":/.test(out)) out = out.replace(/(\r?\n)  "steps": \[/, (m, nl) => `${nl}  "names": ${JSON.stringify(spec.names)},${nl}  "steps": [`);
  const doc = JSON.parse(out), per = {};
  for (const [k, f] of Object.entries(spec.steps || {})) Object.assign((per[Math.floor(Number(k))] ||= {}), f);
  for (const [k, f] of Object.entries(per)) {
    const title = doc.steps[k]?.title;
    if (!title) throw new Error(`no step ${k}`);
    const at = out.indexOf(`"title": ${JSON.stringify(title)}`);
    const scene = out.indexOf(`"scene":`, at);
    if (at < 0 || scene < 0) throw new Error(`step ${k} not found`);
    const lineStart = out.lastIndexOf("\n", scene) + 1, indent = out.slice(lineStart, scene);
    const add = FIELD_ORDER.filter((x) => f[x] !== undefined && doc.steps[k][x] === undefined).map((x) => `${indent}"${x}": ${JSON.stringify(f[x])},\n`).join("");
    out = out.slice(0, lineStart) + add + out.slice(lineStart);
  }
  JSON.parse(out);
  return out;
}

// ⭐ D210 P6 (12-03, owner: "continue"): the other lessons' fields, written in batches in A–Z order — scripts/atlas/p6/*.json,
// each { "<course>/<lesson>": { names, steps: { "<step index>": { ask | live | pairs_with } } } }
export const P6_DIR = path.resolve("scripts/atlas/p6");
export function allSpecs() {
  const out = { ...P6 };
  for (const f of fs.existsSync(P6_DIR) ? fs.readdirSync(P6_DIR).filter((x) => x.endsWith(".json")).sort() : []) Object.assign(out, JSON.parse(fs.readFileSync(path.join(P6_DIR, f), "utf8")));
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve("scripts/atlas/addPresentationP6.mjs")) {
  for (const [key, spec] of Object.entries(allSpecs())) {
    const f = path.join(DIR, `${key}.json`);
    const before = fs.readFileSync(f, "utf8"), after = withP6(before, spec);
    if (after !== before) fs.writeFileSync(f, after);
    console.log(`${key}: ${after === before ? "already there" : "written"}`);
  }
}
