// ⭐ 47s P2 (owner 12-01: "the fan out kinda library for grouped courses like system design etc and … everything an amazon
// ic 4 would know kind of stuff ready to serve") — five new courses in the D204 format, written scenario first, grouped into a
// tier (SDE II / IC4 — the FAAMG superset, never "asked at") and tracks; the graph scene draws the architecture steps.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { courseProblems } from "../scripts/atlas/checkCourses.mjs";
import { libraryGroups, visibleCourses, courseOutline, _resetCourses } from "../services/learn/atlasCourses.js";

const read = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const NEW = ["system-design", "object-oriented-design", "distributed-systems-basics", "operational-excellence", "behavioural-stories"];
const courses = NEW.map((id) => read(`content/atlas/courses/${id}.json`));
// ⭐ 47s coverage run (12-02): every Playground batch (lessons now link the scenario items of v3 … vN too)
const problems = new Set(fs.readdirSync("content/playground").filter((f) => /^problems-v\d+\.json$/.test(f)).flatMap((f) => read(`content/playground/${f}`).problems.map((p) => p.id)));

test("P2: five new courses, every one valid, every one with walkable lessons and its full outline listed", () => {
  for (const c of courses) {
    assert.deepEqual(courseProblems(c), [], c.id);
    const ls = c.sections.flatMap((s) => s.lessons);
    assert.ok(ls.filter((l) => l.steps.length).length >= 2, `${c.id}: at least two walkable lessons`);
    // ⭐ 47s coverage run (12-02): the courses are being written out in full, so the pin is what it meant — the served outline lists
    // every lesson, written or not (it used to require some lessons to still be unwritten)
    _resetCourses();
    const served = visibleCourses({ drafts: true }).find((v) => v.course.id === c.id);
    assert.equal(courseOutline(null, null, served).total, ls.length, `${c.id}: the whole outline is listed, not hidden`);
    assert.ok(c.kicker && !/region III, algorithms/.test(c.kicker), `${c.id}: its own kicker`);
    for (const l of ls) for (const id of l.playground) assert.ok(problems.has(id), `${c.id}/${l.id}: Playground item ${id} exists`);
  }
});

test("P2: every walkable lesson is in the owner's 12-01 order — a scenario first, a recap with where it's used and its foundations last", () => {
  for (const c of courses) for (const l of c.sections.flatMap((s) => s.lessons).filter((x) => x.steps.length)) {
    assert.equal(l.steps[0].tag, "setup", `${c.id}/${l.id}: opens on a scenario`);
    const last = l.steps.at(-1);
    assert.equal(last.tag, "recap", `${c.id}/${l.id}: ends on the recap`);
    assert.match(last.title, /where it's used/i, `${c.id}/${l.id}`);
    assert.match(last.say.join(" "), /Foundation/, `${c.id}/${l.id}: names its foundation`);
  }
});

test("P2: the groups — a tier for SDE II / IC4 over all six courses, tracks for the rest, never 'asked at'", () => {
  const { groups } = read("content/atlas/library-groups.json");
  const tier = groups.find((g) => g.kind === "tier");
  assert.ok(tier && /IC4/.test(tier.title) && /FAAMG superset/.test(tier.title));
  assert.deepEqual([...tier.courses].sort(), ["data-structures-and-algorithms", ...NEW].sort());
  for (const g of groups) for (const id of g.courses) assert.ok(fs.existsSync(`content/atlas/courses/${id}.json`), `${g.id}: ${id}`);
  assert.ok(!/asked at/i.test(JSON.stringify(groups)));
  _resetCourses();
  const served = libraryGroups();
  assert.ok(served.length >= 5);
  assert.ok(served.every((g) => g.courses.length));
  _resetCourses();
});

test("P2: the six courses are approved (by the agent, after checkCourses), so they serve; the outline carries the kicker", () => {
  const { approved } = read("content/atlas/courses/approvals.json");
  for (const id of ["data-structures-and-algorithms", ...NEW]) assert.equal(approved[id]?.by, "agent", id);
  _resetCourses();
  const seen = visibleCourses().map((c) => c.course.id);
  for (const id of NEW) assert.ok(seen.includes(id), id);
  const o = courseOutline(null, null, visibleCourses().find((c) => c.course.id === "system-design"));
  assert.equal(o.kicker, "region IV, systems");
  _resetCourses();
});

test("P2: the client — the graph scene draws, the Courses page fans out by group, no hard-coded region in the kicker", () => {
  const src = fs.readFileSync("client/src/pages/atlas/AtlasCourses.jsx", "utf8");
  assert.match(src, /export function GraphScene\(/);
  // ⭐ 47s (ccdca413): the scenes are drawn from one table (SCENES[primitive]) — the graph scene is its `graph` entry
  assert.match(src, /const SCENES = \{[^}]*\bgraph: GraphScene\b/);
  // ⛔ 47t D210 P5 (moved on purpose, owner 12-02: "the courses are again divided into 2 sections, and the courses section on top bar
  // is again in plain text lists, fix this"): the page is the catalogue cards (CoursesShelf), opening In order (the A–Z sequence)
  assert.match(src, /<CoursesShelf kicker="Atlas"[\s\S]*?groupings=\{COURSES_GROUPINGS\}/);
  assert.ok(!/className="co-lib-row"/.test(src), "no plain-row list of courses");
  assert.ok(!/lessons · region III, algorithms\{/.test(src), "the kicker comes from the course");
  assert.match(src, /c\.kicker \? `/);
});
