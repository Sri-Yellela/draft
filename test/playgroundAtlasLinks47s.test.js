// ⭐ 47s coverage · "Learn it in the Atlas" never links a dead address. The page linked /app/atlas/gazetteer/<concept>, which
// the Gazetteer never had (its pattern pages are `pattern-<id>`), so every problem said "no Gazetteer entry by that name".
// The problem's API now carries `entries`: the course lessons that list it, then each concept's pattern page.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { playgroundProblems, atlasEntriesFor, _resetPlayground } from "../services/playground/problems.js";
import { courseFiles } from "../services/learn/atlasCourses.js";

const ATLAS = JSON.parse(fs.readFileSync("content/learn/silicon-to-software.json", "utf8")).ATLAS;

test("47s · every problem's Atlas entries resolve — a real lesson, a real pattern page, or the Gazetteer itself", () => {
  _resetPlayground();
  const courses = courseFiles();
  const lessons = new Set(courses.flatMap(({ course }) => course.sections.flatMap(s => s.lessons.map(l => `/app/atlas/courses/${course.id}/${l.id}`))));
  const patterns = new Set(ATLAS.map(p => `/app/atlas/gazetteer/pattern-${p.id}`));
  const all = playgroundProblems({ drafts: true });
  assert.ok(all.length >= 239);
  let taught = 0;
  for (const p of all) {
    const e = atlasEntriesFor(p, { courses });
    assert.ok(e.length >= 1, p.id);
    for (const x of e) {
      assert.ok(x.word && x.line, `${p.id}: word + line`);
      assert.ok(lessons.has(x.href) || patterns.has(x.href) || x.href === "/app/atlas/gazetteer", `${p.id}: ${x.href} resolves`);
    }
    if (e.some(x => x.href !== "/app/atlas/gazetteer")) taught++;
  }
  // since divisors-and-primes (12-02) every problem has a lesson or a pattern page — none falls back to the index
  assert.equal(taught, all.length, `${all.length - taught} problems fall back to the Gazetteer index`);
});

test("47s · a pattern problem links its Gazetteer page; a lesson that lists a problem is linked first", () => {
  const courses = courseFiles();
  const pair = playgroundProblems({ drafts: true }).find(p => p.pattern === "arrays-and-hashing");
  const e = atlasEntriesFor(pair, { courses });
  assert.ok(e.some(x => x.href === "/app/atlas/gazetteer/pattern-hash"));
  const sql = playgroundProblems({ drafts: true }).find(p => p.id === "customers-who-never-bought");
  assert.equal(atlasEntriesFor(sql, { courses })[0].href, "/app/atlas/courses/system-design/databases-and-indexes");
});

test("47s · the problem route sends the entries", () => {
  const src = fs.readFileSync("routes/playground.js", "utf8");
  assert.match(src, /entries: atlasEntriesFor\(problem/);
});
