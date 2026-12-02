// ⭐ 47s P1 + P4 — the Playground minimal (one column, no numbered cards, the pattern unnamed until the solution opens) and
// the owner's 12-01 format: scenario items with code on every item, the LeetCode list as a COVERAGE CHECKLIST (titles and
// tags only, never statements), role paths and the "FAAMG superset" tier (never "asked at"), the dedupe rule.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { problemShape, compileJs, GIVEAWAYS } from "../scripts/playground/checkProblems.mjs";
import { coverageMap } from "../scripts/coverage/buildCoverage.mjs";
import { runOneJs } from "../shared/playgroundHarness.js";
import { at } from "../test-support/sourceAnchors.js";
import { playgroundProblems, listedProblems, playgroundPaths, _resetPlayground } from "../services/playground/problems.js";

const read = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const v1 = read("content/playground/problems-v1.json").problems, v2 = read("content/playground/problems-v2.json").problems;
const page = fs.readFileSync("client/src/pages/playground/PlaygroundPage.jsx", "utf8");

test("P4: every v2 item is in the scenario format, well formed, unlabelled, and every JS solution passes every test", () => {
  assert.ok(v2.length >= 18);
  for (const p of v2) {
    assert.equal(p.format, "scenario", p.id);
    assert.deepEqual(problemShape(p), [], p.id);
    for (const k of ["learn", "realWorld", "foundations"]) assert.ok([].concat(p.teach[k]).join("").length > 20, `${p.id} teach.${k}`);
    assert.ok(p.starter.js && p.solution.code.js && p.solution.code.py, `${p.id}: code on every item (owner 12-01)`);
    const entry = compileJs(p, p.solution.code.js);
    for (const t of [...p.tests.visible, ...p.tests.hidden]) assert.ok(runOneJs(p, entry, t).ok, `${p.id} ${JSON.stringify(t.args)}`);
    const starter = compileJs(p, p.starter.js);
    assert.ok(![...p.tests.visible, ...p.tests.hidden].every(t => runOneJs(p, starter, t).ok), `${p.id}: the starter doesn't pass`);
  }
});

test("P4: the giveaway guard catches a scenario that names its idea", () => {
  const p = structuredClone(v2[0]);
  p.scenario = ["Use a monotonic deque to keep the window's maximum."];
  assert.ok(problemShape(p).some(e => /names the idea/.test(e)));
  assert.ok(GIVEAWAYS.some(rx => rx.test("a hash map")));
});

test("P4: the dedupe rule — a scenario rewrite supersedes its v1 twin in the list; the twin still opens", () => {
  const twins = v1.filter(p => p.supersededBy);
  assert.ok(twins.length >= 6);
  // ⭐ 47s coverage run (12-02): the rule spans every scenario batch (v2 … vN), not v2 alone
  const scen = fs.readdirSync("content/playground").filter(f => /^problems-v\d+\.json$/.test(f) && f !== "problems-v1.json").flatMap(f => read(`content/playground/${f}`).problems);
  for (const p of twins) assert.ok(scen.some(q => q.id === p.supersededBy && q.leetcode === p.leetcode), p.id);
  _resetPlayground();
  const listed = listedProblems(), served = playgroundProblems();
  assert.equal(listed.length, served.length - twins.length);
  for (const p of twins) { assert.ok(!listed.some(q => q.id === p.id)); assert.ok(served.some(q => q.id === p.id)); }
});

test("P4: paths — every stop is a registered concept; no path says 'asked at'; a tier path is labelled as a tier", () => {
  const { paths } = read("content/playground/paths.json");
  const ids = new Set(read("content/playground/concepts.json").concepts.map(c => c.id));
  assert.ok(paths.some(p => p.id === "faamg-superset" && p.kind === "tier"));
  for (const p of paths) {
    for (const s of p.stops) assert.ok(ids.has(s), `${p.id}: ${s}`);
    assert.ok(!/asked at/i.test(JSON.stringify(p)), p.id);
  }
  assert.ok(!/asked at/i.test(page.replace(/never "asked at"/g, "")));
  _resetPlayground();
  const built = playgroundPaths();
  assert.equal(built.length, paths.length);
  assert.ok(built.every(p => p.stops.filter(s => s.items.length).length >= p.stops.length - 1), "nearly every stop has an item");
});

test("P4: the reference index is titles + tags only — no statement text — and the coverage map lands each problem once", () => {
  const index = read("content/playground/reference/leetcode-index.json");
  assert.ok(index.total >= 2000);
  assert.deepEqual(index.columns, ["id", "slug", "title", "difficulty", "paidOnly", "tags", "walkccc"]);
  assert.ok(index.rows.every(r => r.length === 7 && String(r[2]).length < 120));
  const { concepts } = read("content/playground/concepts.json");
  const items = [{ id: "a", n: 1, difficulty: "easy", concepts: ["arrays-and-hashing"], covers: ["two-sum"] }, { id: "b", n: 2, difficulty: "hard", format: "scenario", concepts: ["dynamic-programming"], covers: [] }];
  const fixture = { columns: index.columns, rows: [[1, "two-sum", "Two Sum", "E", 0, ["array", "hash-table"], 1], [2, "x", "X", "H", 0, ["dynamic-programming", "array"], 0], [3, "y", "Y", "M", 0, ["database"], 0], [4, "z", "Z", "E", 0, [], 0]] };
  const rows = coverageMap({ index: fixture, concepts, items });
  assert.deepEqual(rows.map(r => [r.slug, r.concept, r.item, r.how]), [["two-sum", "arrays-and-hashing", "a", "direct"], ["x", "dynamic-programming", "b", "concept"], ["y", "sql-and-databases", null, "gap"], ["z", "untagged", null, "gap"]]);
});

test("P1: the problem page is one column — no numbered cards, the Atlas folded into the solution, the pattern not in the header", () => {
  assert.ok(!/title="0\d · /.test(page), "no numbered card titles");
  assert.ok(!/<GzCard id="(problem|solution|atlas)"/.test(page));
  assert.match(page, /<section id="problem" className="pg-sheet"/);
  assert.match(page, /<section id="solution" className="pg-fold/);
  assert.match(page, /className="pg-more" id="atlas"/);
  const view = at(page, "export function ProblemView"), header = page.slice(at(page, '<header className="pg-head">', view), at(page, "</header>", view));
  assert.ok(!/patternName|pl-gz-plate/.test(header), "the header never names the pattern");
  assert.match(page, /p\.status === "solved" \? <Link className="pg-row__pattern"/);
});

test("P4: COVERAGE.md's measured blocks are generated and current with the content", () => {
  const md = fs.readFileSync("docs/COVERAGE.md", "utf8");
  for (const b of ["concepts", "domains", "paths", "items", "reference"]) assert.ok(md.includes(`<!-- coverage:${b} -->`) && md.includes(`<!-- /coverage:${b} -->`), b);
  for (const p of [...v1, ...v2]) assert.ok(md.includes(`\`${p.id}\``), `${p.id} in COVERAGE.md §5`);
  const map = read("content/playground/reference/coverage.json").map;
  assert.ok(Object.keys(map).length >= 2000);
});

test("P4: a temp batch dir without paths.json gives no paths (not a crash)", () => {
  _resetPlayground();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pg47s-"));
  assert.deepEqual(playgroundPaths({ dir }), []);
  _resetPlayground();
});
