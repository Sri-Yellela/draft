// ⭐ 47t · D210 P2 + P3 — the practice handoff and the Gazetteer as reference (docs/D210_LESSON_PATH_PLAN.md §5).
//   d210P2LessonPractice — lessonPractice() gives a lesson exactly the problems teaching what it teaches (a concept named by one of
//                          its taught terms, or a walk-through lesson's own playground list), easiest first; the route serves it;
//                          the Playground reads ?lesson= (its head names the lesson, a way back, the lesson's own checks there);
//                          the lesson page's Practise it shows the count;
//   d210P3TaughtIn       — taughtInOf lists every Volume I lesson teaching the entry (then the walk-through), each a lesson address;
//                          the entry has no question form (no Explain, no "How it works · questions", no #practice scroll).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { lessonPractice, listedProblems, playgroundConcepts } from "../services/playground/problems.js";
import { lessonOf, lessonBackHref, volumeLessonName, dueAgain } from "../client/src/pages/playground/playgroundModel.js";

const read = (f) => fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");

test("47t · d210P2LessonPractice — a lesson's problems are exactly those teaching its terms; the Playground reads ?lesson=", () => {
  const list = listedProblems(), concepts = playgroundConcepts();
  assert.ok(list.length > 50 && concepts.length > 20, "the real content");
  // a Volume lesson teaching "Dynamic programming": every listed problem on that concept, none other, easiest first
  const r = lessonPractice({ lessonId: "g3", terms: [{ term: "Dynamic programming", slug: "dynamic-programming", name: "Dynamic programming" }], courses: [], list, concepts });
  const want = list.filter((p) => (p.concepts || [p.pattern]).includes("dynamic-programming")).map((p) => p.id);
  assert.deepEqual([...r.ids].sort(), [...want].sort());
  assert.ok(r.ids.length > 0);
  const order = { easy: 0, medium: 1, hard: 2 }, byId = new Map(list.map((p) => [p.id, p]));
  for (let i = 1; i < r.ids.length; i++) assert.ok(order[byId.get(r.ids[i - 1]).difficulty] <= order[byId.get(r.ids[i]).difficulty], "easiest first");
  assert.deepEqual(r.concepts, ["Dynamic programming"]);
  // a lesson teaching nothing the Playground has: no problems (the page says so; its own checks still show)
  assert.deepEqual(lessonPractice({ lessonId: "s1", terms: [{ term: "Logic gate", slug: "logic-gate", name: "Logic gate" }], courses: [], list, concepts }).ids, []);
  // a walk-through lesson's own playground list counts, by its id
  const first = list[0];
  const course = { course: { id: "c", title: "C", sections: [{ lessons: [{ id: "wl", title: "W", teaches: [], playground: [first.id] }] }] } };
  const w = lessonPractice({ lessonId: "wl", terms: [], courses: [course], list, concepts });
  assert.deepEqual(w.ids, [first.id]); assert.equal(w.courseLesson.course, "c");

  assert.equal(lessonOf("?lesson=o3"), "o3"); assert.equal(lessonOf("?view=due"), null);
  assert.equal(lessonBackHref("o3"), "/app/atlas/courses/silicon-to-software/o3");
  assert.equal(lessonBackHref("wl", "c"), "/app/atlas/courses/c/wl");
  assert.deepEqual(volumeLessonName({ modules: [{ n: 4, lessons: [{ id: "o3", title: "T" }] }] }, "o3"), { title: "T", region: 4 });
  assert.equal(dueAgain({ pieces: { o3: { due: 2 } } }, { modules: [{ n: 4, lessons: [{ id: "o3", title: "T" }] }] })[0].href, "/app/atlas/courses/silicon-to-software/o3", "Due again links the lesson");

  const route = read("routes/playground.js");
  assert.match(route, /app\.get\("\/api\/playground\/lesson\/:id", \(req, res\) => \{/);
  const pg = read("client/src/pages/playground/PlaygroundPage.jsx");
  assert.match(pg, /\{lesson \? <LessonPractice id=\{lesson\} onName=\{setLessonTitle\}\/> :/);
  assert.match(pg, /lessonTitle \? `Practise · \$\{lessonTitle\}` : "Practise this lesson"/);
  assert.match(pg, /<Link to=\{back\}>← Back to the lesson<\/Link>/);
  assert.match(pg, /<PieceQuestions pieceId=\{id\} signedIn\/>/, "the lesson's own checks are answered in the Playground");
  const co = read("client/src/pages/atlas/AtlasCourses.jsx");
  assert.match(co, /useApi\(`\/api\/playground\/lesson\/\$\{encodeURIComponent\(id\)\}`\)/);
  assert.match(co, /data-practice-count=\{nProblems \?\? ""\}>\{practiceTitle\}/);
});

test("47t · d210P3TaughtIn — an entry lists the lessons that teach it; it asks no questions", async () => {
  const src = read("client/src/pages/atlas/AtlasGazetteer.jsx");
  assert.ok(!/<Explain |How it works · questions|#practice"|pl-gz-checks|questions to practise/.test(src), "no question form on the entry");
  assert.match(src, /\{taughtIn\.map\(\(t, i\) => <GoLink key=\{t\.href\}/);
  assert.ok(!/href=\{`\$\{base\}\/gazetteer\/\$\{encodeURIComponent\(lesson\.id\)\}`\}/.test(src), "the lesson link is the lesson, not a Gazetteer page");
  // taughtInOf, pure — read out of the file (the page module imports React)
  const m = /export function taughtInOf\([\s\S]*?\n\}/.exec(src);
  assert.ok(m, "taughtInOf is exported");
  const { learnStepHref, isVolumeLessonId } = await import("../client/src/pages/atlas/atlasPanels.js");
  const taughtInOf = new Function("learnStepHref", "isVolumeLessonId", m[0].replace("export function", "return function"))(learnStepHref, isVolumeLessonId);
  const lessons = [{ id: "o3", title: "Concurrency", region: { roman: "IV" } }, { id: "o4", title: "Locks", region: { roman: "IV" } }, { id: "pattern-x", title: "X", pattern: true }];
  const pieces = { o3: { teaches: [{ slug: "race-condition" }] }, o4: { teaches: [{ slug: "race-condition" }] }, "pattern-x": { teaches: [{ slug: "race-condition" }] } };
  const t = taughtInOf({ base: "/atlas", slug: "race-condition", lesson: lessons[1], pieces, lessons, walk: { course: "dsa", lesson: "l1", title: "Walk" } });
  assert.deepEqual(t.map((x) => x.href), ["/atlas/courses/silicon-to-software/o4", "/atlas/courses/silicon-to-software/o3", "/atlas/courses/dsa/l1"], "its own lesson first, each lesson, then the walk-through");
  assert.equal(t[0].where, "Volume I · Region IV");
});
