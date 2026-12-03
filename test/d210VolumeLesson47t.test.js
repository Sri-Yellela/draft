// ⭐ 47t · D210 P1 — a Volume I lesson is a LESSON of its course (owner 12-02: "when i click on a lesson its taking me to a
// gazeteer page with a bland definition and not an actual lesson" · "shouldn't the lessons be a part of the courses?").
//   d210EveryLessonPlaced   — every one of the 108 lessons resolves to its region, its place in it (k of n), the lessons either
//                             side, and at least one ordered step (the plan's P1 check), from the real course content;
//   d210NoLessonInGazetteer — the lesson link is /atlas/courses/silicon-to-software/<id>; the old Gazetteer address and the
//                             old #step anchor forward there; a pattern's entry keeps its Gazetteer page;
//   d210DropDown            — the lesson navigation is a drop-down (LessonJump) on both kinds of lesson, not a column;
//   d210CoursesInBar        — Courses is its own bar item with its own menu; the Library holds outside material only.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { courseOf } from "../services/learn/learnCourse.js";
import { volumeLessonOf, volumeLessons } from "../client/src/pages/atlas/volumeModel.js";
import { learnStepHref, VOLUME_COURSE, isVolumeLessonId } from "../client/src/pages/atlas/atlasPanels.js";

const read = (f) => fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");
const doc = JSON.parse(fs.readFileSync("content/learn/silicon-to-software.json", "utf8"));
const course = courseOf(doc, { sources: [] });

test("47t · d210EveryLessonPlaced — every Volume I lesson has its region, k of n, its neighbours and ≥ 1 ordered step", () => {
  const all = volumeLessons(course);
  assert.equal(all.length, 108);
  const noSteps = [];
  for (const l of all) {
    const v = volumeLessonOf(course, l.id, { base: "/atlas" });
    assert.ok(v && v.region?.roman && v.k >= 1 && v.k <= v.of, l.id);
    if (l !== all[0]) assert.ok(v.prev, `${l.id}: a previous lesson`);
    if (l !== all[all.length - 1]) assert.ok(v.next, `${l.id}: a next lesson`);
    if (!v.steps.length) noSteps.push(l.id);
    assert.equal(v.outline.sections.length, 8, "the drop-down holds the eight regions");
  }
  assert.deepEqual(noSteps, [], "every lesson has its material as ordered steps");
  const o3 = volumeLessonOf(course, "o3", { base: "/atlas" });
  assert.equal(o3.region.roman, "IV"); assert.equal(o3.k, 3); assert.equal(o3.of, 18);
  assert.deepEqual(o3.steps.map((x) => x.word), ["READ", "WATCH"], "the board's example: Read, then Watch");
  assert.equal(o3.build.title, "Create a race condition, then fix it");
  assert.deepEqual(o3.deeper.map((x) => x.title), ["The Little Book of Semaphores"]);
  assert.equal(o3.next.href, "/atlas/courses/silicon-to-software/lx1");
});

test("47t · d210NoLessonInGazetteer — a lesson opens in its course; the old addresses forward there; patterns keep their entry", async () => {
  assert.equal(learnStepHref("/atlas", "o3"), "/atlas/courses/silicon-to-software/o3");
  assert.equal(VOLUME_COURSE, "silicon-to-software");
  assert.equal(isVolumeLessonId("pattern-two-pointers"), false);
  const page = read("client/src/pages/atlas/AtlasPage.jsx");
  assert.match(page, /if \(gz && isVolumeLessonId\(gz\[1\]\)\) return `\$\{base\}\/courses\/\$\{VOLUME_COURSE\}\/\$\{gz\[1\]\}`;/);
  assert.match(page, /plateView === "lesson" && co\.course === VOLUME_COURSE \? <VolumeLessonPage/);
  const gzm = read("client/src/pages/atlas/gazetteerModel.js");
  assert.match(gzm, /e\.lessonId && isVolumeLessonId\(e\.lessonId\) && !e\.pattern \? learnStepHref\(base, e\.lessonId\)/, "a Gazetteer row points to the lesson");
});

test("47t · d210DropDown — both kinds of lesson navigate by the drop-down; no outline column", () => {
  const co = read("client/src/pages/atlas/AtlasCourses.jsx");
  assert.match(co, /export function LessonJump\(\{ here, \.\.\.outline \}\)/);
  assert.match(co, /<details ref=\{ref\} className="co-jump" data-lesson-jump=""/);
  assert.equal((co.match(/<LessonJump /g) || []).length, 2, "the course lesson and the Volume lesson");
  assert.ok(!/<CourseOutline course=\{outline\}/.test(co), "the outline no longer stands beside the lesson");
  assert.match(co, /<button type="button" className="co-outline__row"[^>]*aria-expanded=\{open\}/, "every section opens in the drop-down");
});

test("47t · d210CoursesInBar — Courses is a bar item with its own menu; the Library is outside material only", () => {
  const nav = read("client/src/pages/atlas/AtlasVolume.jsx");
  assert.match(nav, /\{ id: "courses", label: "Courses", href: `\$\{base\}\/courses`, icon: "courses",/);
  assert.match(nav, /export function coursesMenuSections\(/);
  // ⛔ D210 P5 (moved on purpose, owner 12-02: "the courses are again divided into 2 sections"): the Library no longer draws a
  // courses shelf of its own — its Courses opens the one Courses page
  assert.match(nav, /if \(id === "courses"\) \{ go\(`\$\{base\}\/courses`\); return; \}/);
  assert.ok(!/courseShelf\(/.test(nav), "one courses shelf, on the Courses page");
  assert.match(read("client/src/plate/icons.jsx"), /courses: "M2\.5 9\.5/);
});
