// ⭐ 47q · cdx-03b + D204 — the Playground's problems and the Atlas courses: written content, gated by the owner's approvals,
// with only the person's own progress stored (migrations 285 / 287). No model anywhere (D190); no code runs on the server.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import Database from "better-sqlite3";
import { problemShape, compileJs } from "../scripts/playground/checkProblems.mjs";
import { courseProblems } from "../scripts/atlas/checkCourses.mjs";
import { runOneJs, sameAnswer, toTree, fromTree, toList, fromList } from "../shared/playgroundHarness.js";
import { playgroundProblems, recordRun, progressFor, draftCount, _resetPlayground } from "../services/playground/problems.js";
import { visibleCourses, courseOutline, courseLesson, recordStep, _resetCourses } from "../services/learn/atlasCourses.js";

const problems = JSON.parse(fs.readFileSync("content/playground/problems-v1.json", "utf8")).problems;
const course = JSON.parse(fs.readFileSync("content/atlas/courses/data-structures-and-algorithms.json", "utf8"));

function db() {
  const d = new Database(":memory:");
  d.exec(`CREATE TABLE users (id INTEGER PRIMARY KEY);
    INSERT INTO users (id) VALUES (1), (2);`);
  for (const id of ["285_playground_progress", "287_lesson_progress"]) {
    const m = new RegExp(`id: "${id}",\\s*sql: \`([\\s\\S]*?)\`,`).exec(fs.readFileSync("server.js", "utf8"));
    assert.ok(m, `${id} is in server.js`);
    d.exec(m[1]);
  }
  return d;
}

test("56 problems, two per Atlas pattern, every one well formed and every JS solution passing every test", () => {
  assert.equal(problems.length, 56);
  const per = problems.reduce((m, p) => (m[p.pattern] = (m[p.pattern] || 0) + 1, m), {});
  assert.equal(Object.keys(per).length, 28);
  assert.ok(Object.values(per).every(n => n === 2), JSON.stringify(per));
  for (const p of problems) {
    assert.deepEqual(problemShape(p), []);
    const entry = compileJs(p, p.solution.code.js);
    for (const t of [...p.tests.visible, ...p.tests.hidden]) assert.ok(runOneJs(p, entry, t).ok, `${p.id} ${JSON.stringify(t)}`);
  }
});

test("the harness: lists and trees round-trip; compare modes", () => {
  assert.deepEqual(fromList(toList([1, 2, 3])), [1, 2, 3]);
  assert.deepEqual(fromTree(toTree([5, 3, 8, null, 4])), [5, 3, 8, null, 4]);
  assert.equal(toTree([]), null);
  assert.ok(sameAnswer("unordered", [[1, 2], [3]], [[3], [1, 2]]));
  assert.ok(sameAnswer("unordered-deep", [[2, 1], []], [[], [1, 2]]));
  assert.ok(!sameAnswer("exact", [1, 2], [2, 1]));
  assert.ok(sameAnswer("float", 0.2500000001, 0.25));
});

test("a starter never passes its own tests (the person has something to write)", () => {
  for (const p of problems.filter(x => x.kind === "function")) {
    const entry = compileJs(p, p.starter.js);
    assert.ok(![...p.tests.visible, ...p.tests.hidden].every(t => runOneJs(p, entry, t).ok), p.id);
  }
});

test("problems are drafts until the owner's approval; progress is the person's own, solved sticks", () => {
  _resetPlayground();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pg47q-"));
  fs.writeFileSync(path.join(dir, "problems-v1.json"), JSON.stringify({ version: 1, problems: problems.slice(0, 2) }));
  fs.writeFileSync(path.join(dir, "approvals.json"), JSON.stringify({ approved: {} }));
  assert.equal(playgroundProblems({ dir }).length, 0);
  assert.equal(playgroundProblems({ dir, drafts: true }).length, 2);
  assert.equal(draftCount({ dir }), 2);
  _resetPlayground();
  fs.writeFileSync(path.join(dir, "approvals.json"), JSON.stringify({ approved: { 1: { by: "owner" } } }));
  assert.equal(playgroundProblems({ dir }).length, 2);
  _resetPlayground();
  const d = db();
  assert.equal(recordRun(d, 1, "no-such", { language: "js", code: "" }).error, "no_problem");
  assert.equal(recordRun(d, 1, problems[0].id, { language: "rb", code: "" }).error, "bad_language");
  recordRun(d, 1, problems[0].id, { language: "js", code: "a" });
  assert.equal(progressFor(d, 1)[problems[0].id].status, "attempted");
  recordRun(d, 1, problems[0].id, { language: "py", code: "b", solved: true });
  recordRun(d, 1, problems[0].id, { language: "js", code: "c" });
  const mine = progressFor(d, 1)[problems[0].id];
  assert.equal(mine.status, "solved");
  assert.equal(mine.runs, 3);
  assert.deepEqual(mine.code, { js: "c", py: "b" });
  recordRun(d, 1, problems[0].id, { language: "js" });   // the page sends no code — the kept code is untouched
  assert.deepEqual(progressFor(d, 1)[problems[0].id].code, { js: "c", py: "b" });
  assert.deepEqual(progressFor(d, 2), {});
});

// ⭐ 47s coverage (12-02): 82 → 83 on the owner's word — "add a math lesson so the number puzzles link somewhere": Foundations
// gains divisors-and-primes (after bits-and-bytes); 83 → 84: Dynamic programming gains counting-the-ways (after climbing — the
// combinatorics items had no lesson); the board's other 82 lessons are unchanged
test("the course: 12 sections, 84 lessons (the AtlasCourse board + divisors-and-primes + counting-the-ways), Hashing's five written, every step valid", () => {
  assert.deepEqual(courseProblems(course), []);
  assert.deepEqual(course.sections.map(s => s.lessons.length), [5, 10, 6, 7, 5, 8, 6, 13, 8, 3, 4, 9]);
  assert.equal(course.sections[0].lessons[4].id, "divisors-and-primes");
  assert.equal(course.sections[11].lessons[2].id, "counting-the-ways");
  const hashing = course.sections.find(s => s.id === "hashing");
  assert.ok(hashing.lessons.every(l => l.steps.length >= 4));
  assert.deepEqual(hashing.lessons[1].steps.map(s => s.title), ["The table", "Turn the key into a number", "Fold it into a slot", "Put it away", "Two keys, one slot", "Chain them", "Find it again"]);
});

test("a course is a draft until approved; a lesson is done when its last step is walked; never gated", () => {
  _resetCourses();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "co47q-"));
  // ⭐ 47s coverage run (12-02): the course's outline-only lessons are being written, so the 'not ready' case is pinned on a copy
  // with one lesson's steps emptied rather than on whichever lesson happens to be unwritten today
  const copy = structuredClone(course);
  copy.sections.flatMap((s) => s.lessons).find((l) => l.id === "memory-and-pointers").steps = [];
  fs.writeFileSync(path.join(dir, `${course.id}.json`), JSON.stringify(copy));
  fs.writeFileSync(path.join(dir, "approvals.json"), JSON.stringify({ approved: {} }));
  // ⭐ D210 P5: the built course's own steps (an empty layered-lessons folder), not the layered versions laid over them
  const deepDir = fs.mkdtempSync(path.join(os.tmpdir(), "co47q-deep-"));
  assert.equal(visibleCourses({ dir, deepDir }).length, 0);
  const e = visibleCourses({ dir, deepDir, drafts: true })[0];
  const d = db();
  assert.equal(recordStep(d, 1, e, "putting-a-key-away", 9).error, "bad_step");
  assert.equal(recordStep(d, 1, e, "memory-and-pointers", 1).error, "not_ready");
  recordStep(d, 1, e, "putting-a-key-away", 5);
  recordStep(d, 1, e, "putting-a-key-away", 2);   // walking back never lowers the place
  let l = courseLesson(d, 1, e, "putting-a-key-away");
  assert.equal(l.lesson.step, 5);
  assert.equal(l.lesson.done, false);
  assert.equal(l.prev.id, "how-a-table-finds-anything");
  recordStep(d, 1, e, "putting-a-key-away", 7);
  l = courseLesson(d, 1, e, "putting-a-key-away");
  assert.equal(l.lesson.done, true);
  const o = courseOutline(d, 1, e);
  assert.equal(o.total, 84);
  assert.equal(o.done, 1);
  assert.equal(courseOutline(d, null, e).done, 0);   // signed out: no progress
  _resetCourses();
});

test("285 / 287 are byte-identical in server.js and scripts/migrations.js, in the export and the merge plan", () => {
  const a = fs.readFileSync("server.js", "utf8"), b = fs.readFileSync("scripts/migrations.js", "utf8");
  for (const id of ["285_playground_progress", "287_lesson_progress"]) {
    const cut = (s) => new RegExp(`id: "${id}",[\\s\\S]*?\\n\\s*\\},`).exec(s)?.[0];
    assert.ok(cut(a), id);
    assert.equal(cut(a), cut(b), id);
  }
  const acct = fs.readFileSync("services/accountService.js", "utf8");
  assert.match(acct, /"playground_progress", "lesson_progress"/);
  assert.match(acct, /playground_progress: "keepInto", lesson_progress: "keepInto"/);
});

test("no model and no server-side code running in the Playground or courses", () => {
  for (const f of ["services/playground/problems.js", "routes/playground.js", "services/learn/atlasCourses.js", "routes/atlasCourses.js", "shared/playgroundHarness.js"]) {
    const s = fs.readFileSync(f, "utf8");
    assert.doesNotMatch(s, /anthropic|callModel|modelGateway|openai/i, f);
    if (!f.startsWith("shared/")) assert.doesNotMatch(s, /new Function|\beval\(|child_process|vm\./, f);
  }
});

test("the Playground's client model: addresses, views, grouping, progress, Tab indent", async () => {
  const m = await import("../client/src/pages/playground/playgroundModel.js");
  assert.deepEqual(m.playgroundRouteOf("playground"), { id: null });
  assert.deepEqual(m.playgroundRouteOf("playground/pair-sum-target"), { id: "pair-sum-target" });
  assert.equal(m.playgroundRouteOf("interview/practise"), undefined);
  assert.equal(m.viewOf("?view=pattern"), "pattern");
  assert.equal(m.viewOf(""), "problems");
  assert.equal(m.patternName("graphs-bfs-and-dfs"), "Graphs: BFS and DFS");
  assert.equal(m.patternName("linked-lists-and-fast-slow-pointers"), "Linked lists and fast/slow pointers");
  const list = [{ id: "a", pattern: "x", difficulty: "easy", status: "solved" }, { id: "b", pattern: "x", difficulty: "medium" }, { id: "c", pattern: "y", difficulty: "easy", status: "attempted" }];
  assert.deepEqual(m.byPattern(list).map((g) => [g.pattern, g.list.length, g.solved]), [["x", 2, 1], ["y", 1, 0]]);
  const t = m.progressTotals(list);
  assert.deepEqual([t.solved, t.attempted, t.fresh, t.total], [1, 1, 1, 3]);
  assert.equal(m.squaresOf("solved"), 3);
  assert.deepEqual(m.indentAt("ab", 1, 1), { text: "a  b", start: 3, end: 3 });
  assert.equal(m.indentAt("x\ny", 0, 3).text, "  x\n  y");
  assert.equal(m.indentAt("  x\n  y", 0, 7, true).text, "x\ny");
});
