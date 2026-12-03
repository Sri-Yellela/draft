// ⭐ D210 P5 (47t, owner 12-02: "the lessons dont make sense, no real depth or explanation … breaking it down to a molecular
// level such that a child could understand it and then add the science and math to it to make it whole, do this for all the
// lessons and do in a sequence so that … they will learn from A to Z" · "the courses are again divided into 2 sections, and
// the courses section on top bar is again in plain text lists, fix this").
//   d210LayeredFormat    — the validator holds a lesson to plain → science → math → whole, short plain sentences, worked math
//   d210LayeredSequence  — builds_on names EARLIER lessons in the A–Z sequence (Volume I, then the six courses in order)
//   d210LayeredOnDisk    — every file in content/atlas/deep passes, and the readers lay it over the lesson it replaces
//   d210LayeredPlayer    — the player names the layer, shows the math, links what the lesson builds on
//   d210OneCoursesPage   — one Courses page of catalogue cards, In order first; the Library's Courses opens it
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { courseProblems, deepProblems, LAYERS } from "../scripts/atlas/checkCourses.mjs";
import { atlasSequence, deepLessons, withDeepLesson, buildsOnOf, COURSE_ORDER, VOLUME_COURSE_ID, DEEP_DIR, _resetDeep } from "../services/learn/deepLessons.js";
import { volumeWalk, _resetVolumeWalks } from "../services/learn/volumeWalks.js";
import { findCourse, courseLesson, _resetCourses } from "../services/learn/atlasCourses.js";

const read = (p) => fs.readFileSync(p, "utf8");
const scene = { primitive: "bars", state: { items: [{ label: "a", value: 1 }], lit: ["a"] } };
const step = (layer, extra = {}) => ({ title: `a ${layer} step`, tag: "idea", layer, say: ["A short sentence."], scene, ...extra });
const math = { math: { lines: ["2 × 2 = 4"] } };
const good = () => [step("plain"), step("plain"), step("plain"), step("science"), step("science"), step("math", math), step("math", math), step("whole"), step("whole")];
const lessonOf = (steps) => ({ id: "deep", title: "x", sections: [{ n: 1, id: "s", lessons: [{ id: "l", title: "L", minutes: 5, teaches: [], playground: [], depth: "layered", steps }] }] });

test("d210LayeredFormat · plain → science → math → whole, 9–16 steps, short plain sentences, worked math, code optional", () => {
  assert.deepEqual(LAYERS, ["plain", "science", "math", "whole"]);
  assert.deepEqual(courseProblems(lessonOf(good())), [], "a well-formed layered lesson passes with no pseudocode at all");
  const out = good(); out.splice(5, 1);   // one math step only
  assert.ok(courseProblems(lessonOf(out)).some((p) => /at least 2 "math"/.test(p)));
  const swapped = good(); [swapped[2], swapped[3]] = [swapped[3], swapped[2]];
  assert.ok(courseProblems(lessonOf(swapped)).some((p) => /layers run plain → science → math → whole/.test(p)));
  const long = good(); long[0] = step("plain", { say: [`${"word ".repeat(30)}end.`] });
  assert.ok(courseProblems(lessonOf(long)).some((p) => /a plain-words sentence has 31 words/.test(p)), "a child-length sentence is checked");
  const bare = good(); bare[5] = step("math");
  assert.ok(courseProblems(lessonOf(bare)).some((p) => /shows its working/.test(p)), "a math step must show its working");
  // an ordinary (non-layered) D204 lesson still needs its pseudocode
  const plain = lessonOf([{ title: "t", tag: "idea", say: ["s"], scene }]); delete plain.sections[0].lessons[0].depth;
  assert.ok(courseProblems(plain).some((p) => /code lines/.test(p)));
});

test("d210LayeredSequence · the A–Z sequence is Volume I then the six courses in order; builds_on must look back", () => {
  const seq = atlasSequence();
  assert.equal(seq[0], `${VOLUME_COURSE_ID}/s1`, "the sequence starts at Volume I's first lesson");
  const firstCourse = seq.findIndex((k) => !k.startsWith(`${VOLUME_COURSE_ID}/`));
  assert.ok(seq.slice(firstCourse).every((k) => !k.startsWith(`${VOLUME_COURSE_ID}/`)), "Volume I is taken whole, first");
  assert.deepEqual([...new Set(seq.slice(firstCourse).map((k) => k.split("/")[0]))], [...COURSE_ORDER]);
  assert.equal(new Set(seq).size, seq.length, "no lesson twice");
  const doc = { course: VOLUME_COURSE_ID, lesson: "o3", depth: "layered", builds_on: [`${VOLUME_COURSE_ID}/o1`], steps: good() };
  assert.deepEqual(deepProblems(doc, { sequence: seq, base: { title: "o3" } }), []);
  assert.ok(deepProblems({ ...doc, builds_on: [`${VOLUME_COURSE_ID}/z1`] }, { sequence: seq, base: {} }).some((p) => /EARLIER lesson/.test(p)), "a later lesson is refused");
  assert.ok(deepProblems({ ...doc, builds_on: [] }, { sequence: seq, base: {} }).some((p) => /at least one earlier lesson/.test(p)));
  // ⛔ D210 P6 (changed on purpose): each link carries its "Remember…" line (the lesson's first whole sentence)
  const [o1] = buildsOnOf([`${VOLUME_COURSE_ID}/o1`]);
  assert.deepEqual({ key: o1.key, title: o1.title }, { key: `${VOLUME_COURSE_ID}/o1`, title: "Processes, scheduling and virtual memory" });
  assert.match(o1.recall, /^One cook juggling orders is one CPU core/);
});

test("d210LayeredOnDisk · every layered lesson passes and replaces the steps of the lesson it names", () => {
  _resetDeep(); _resetCourses(); _resetVolumeWalks();
  const seq = atlasSequence(), map = deepLessons();
  assert.ok(map.size >= 1, "the model lesson is on disk");
  for (const [key] of map) {
    const doc = JSON.parse(read(path.join(DEEP_DIR, `${key}.json`)));
    assert.deepEqual(deepProblems(doc, { sequence: seq, base: { title: key } }), [], key);
  }
  // every lesson in the A–Z sequence that has a walk-through of its own is layered (the 11 Volume lessons with none link a
  // course's walk-through instead, and that one is layered)
  const unlayered = seq.filter((k) => !map.has(k) && (!k.startsWith(`${VOLUME_COURSE_ID}/`) || volumeWalk(k.split("/")[1])));
  assert.deepEqual(unlayered, [], "every walk-through in the sequence is a layered lesson");
  const s1 = volumeWalk("s1");
  assert.equal(s1.depth, "layered");
  assert.equal(s1.steps[0].layer, "plain");
  assert.equal(s1.steps.at(-1).layer, "whole");
  assert.ok(s1.steps.length >= 9);
  // a course lesson with a layered version is served layered (and one without is untouched)
  const course = [...map.keys()].find((k) => !k.startsWith(`${VOLUME_COURSE_ID}/`));
  if (course) {
    const [cid, lid] = course.split("/");
    const at = courseLesson(null, null, findCourse(cid, { drafts: true }), lid);
    assert.equal(at.lesson.depth, "layered");
    assert.ok(Array.isArray(at.lesson.builds_on) && at.lesson.builds_on.every((x) => x.key && x.title));
  }
  assert.equal(withDeepLesson("no-such-course", { id: "x", steps: [] }).depth, undefined);
});

test("d210LayeredPlayer · the step names its layer, the math has its own panel, the lesson links what it builds on", () => {
  const src = read("client/src/pages/atlas/AtlasCourses.jsx");
  assert.match(src, /export const LAYER_WORD = Object\.freeze\(\{ plain: "In plain words", science: "The science", math: "The math", whole: "Putting it together" \}\)/);
  assert.match(src, /data-layer=\{st\.layer \|\| undefined\}>\{LAYER_WORD\[st\.layer\] \|\| st\.tag\}/);
  assert.match(src, /aria-label="The math"/);
  assert.match(src, /\{st\.code\?\.lines\?\.length \? <div className="co-pair">/, "the pseudocode panel only when the step has code");
  // ⛔ D210 P6 (changed on purpose): `open` — on the lesson's first step the links are "Remember…" cards
  assert.match(src, /<BuildsOn base=\{base\} items=\{l\.builds_on\} open=\{i === 0\}\/>/, "a course lesson links what it builds on");
  assert.match(src, /<BuildsOn base=\{base\} items=\{walk\.builds_on\} open=\{i === 0\}\/>/, "a Volume lesson's walk links what it builds on");
  assert.match(read("client/src/plate/coursePlate.css"), /\.co-step__tag\[data-layer="math"\]/);
});

test("d210OneCoursesPage · one Courses page of catalogue cards, In order first (the A–Z sequence); the Library's Courses opens it", () => {
  const src = read("client/src/pages/atlas/AtlasCourses.jsx");
  const seq = src.match(/export const COURSE_SEQUENCE = Object\.freeze\(\[([^\]]+)\]\)/)[1].match(/"([^"]+)"/g).map((x) => x.slice(1, -1));
  assert.deepEqual(seq, [...COURSE_ORDER], "the page's order is the sequence's order");
  assert.match(src, /export const COURSES_GROUPINGS = Object\.freeze\(\[\{ id: "order", label: "In order" \}, \.\.\.COURSE_GROUPINGS\]\)/);
  assert.match(src, /title: "From A to Z — take them in this order"/);
  assert.match(src, /const volume = \{ id: `atlas:\$\{VOLUME\.course\}`/, "Volume I is a course on the page");
  const nav = read("client/src/pages/atlas/AtlasVolume.jsx");
  assert.match(nav, /navigate\(`\$\{base\}\/courses\$\{params\.get\("by"\)/, "an old ?c=courses address opens the one page");
  assert.match(read("client/src/pages/atlas/AtlasPage.jsx"), /<CoursesPage base=\{base\} signedIn=\{signedIn\}\/>/);
});
