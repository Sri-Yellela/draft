// ⭐ D210 P6 (47t, owner 12-03: "build steps 1 through 6") — the six ways a layered lesson reads.
//   d210P6MathBlank      — idea 2: a worked line's result becomes a blank; typed answers match with or without commas
//   d210P6LiveNumbers    — idea 6: the expression reader (no eval), templates, sliders, the validator's words
//   d210P6Review         — idea 5: plain steps beside the science / math that explain them (pairs_with, then order)
//   d210P6Recall         — idea 3: "Remember…" lines and the A–Z map (every lesson a station, builds_on looks back)
//   d210P6Content        — the model lessons carry names / ask / live / pairs_with and pass the checker; a bad one is refused
//   d210P6Player         — ideas 1–6 in the player's source, only for a layered lesson; the map's route; motion's reduced-motion rule
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { mathBlank, blankLineOf, sameAnswer, evalExpr, fillTemplate, liveProblems, askProblems, reviewRows, sliderToValue, valueToSlider, fmtNum } from "../shared/lessonPlay.js";
import { deepProblems } from "../scripts/atlas/checkCourses.mjs";
import { atlasSequence, deepLessons, buildsOnOf, recallOf, DEEP_DIR, _resetDeep } from "../services/learn/deepLessons.js";
import { atlasMap } from "../services/learn/atlasMap.js";
import { P6, withP6, allSpecs } from "../scripts/atlas/addPresentationP6.mjs";

const read = (p) => fs.readFileSync(p, "utf8");

test("d210P6MathBlank · the first worked line's result is the blank; a typed answer matches with or without commas", () => {
  assert.deepEqual(mathBlank("i = 3: 1000 + 3 × 4 = 1000 + 12 = 1012"), { before: "i = 3: 1000 + 3 × 4 = 1000 + 12 = ", answer: "1012", after: "" });
  assert.deepEqual(mathBlank("n = 1,000: ⌊log₂ 1,000⌋ = ⌊9.97⌋ = 9 → 10 levels"), { before: "n = 1,000: ⌊log₂ 1,000⌋ = ⌊9.97⌋ = 9 → ", answer: "10", after: " levels" });
  assert.equal(mathBlank("address(i) = base + i × size"), null, "a formula with nothing worked is not a blank");
  assert.equal(mathBlank("patterns = 2ⁿ"), null);
  assert.equal(blankLineOf(["address(i) = base + i × size", "i = 3: 1000 + 3 × 4 = 1012"]), 1);
  assert.equal(blankLineOf(["no numbers here"]), -1);
  assert.ok(sameAnswer("11535", "11,535") && sameAnswer(" 11,535 ", "11535") && sameAnswer("−3", "-3") && sameAnswer("2.50", "2.5"));
  assert.ok(!sameAnswer("", "0") && !sameAnswer("1013", "1012"));
  // every layered lesson's math steps: at least half have a blank to work out (the written lines are worked, not only stated)
  const steps = [...deepLessons().values()].flatMap((d) => d.steps.filter((st) => st.layer === "math"));
  const withBlank = steps.filter((st) => blankLineOf(st.math?.lines || []) >= 0).length;
  assert.ok(withBlank / steps.length > 0.5, `${withBlank} of ${steps.length} math steps have a blank`);
});

test("d210P6LiveNumbers · the expression reader, templates and sliders; the validator names what is wrong", () => {
  assert.equal(evalExpr("floor(log2(n)) + 1", { n: 1_000_000 }), 20);
  assert.equal(evalExpr("2^10 - 3 × 4 ÷ 2", {}), 1018);
  assert.equal(evalExpr("-2^2", {}), -4);
  assert.equal(evalExpr("max(1, ceil(n * 4 / 64))", { n: 100 }), 7);
  for (const bad of ["process.exit()", "n;", "constructor", "1 +", "foo(2)"]) assert.throws(() => evalExpr(bad, { n: 1 }), bad);
  assert.equal(fillTemplate("{n * 4} bytes, {nope} here", { n: 1_000_000 }), "4,000,000 bytes, ? here");
  assert.equal(fmtNum(2.58496), "2.58");
  const v = { name: "n", label: "n", min: 1, max: 1_000_000, value: 6, log: true };
  assert.equal(sliderToValue(v, 0), 1); assert.equal(sliderToValue(v, 1000), 1_000_000); assert.equal(sliderToValue(v, 500), 1000);
  assert.equal(valueToSlider(v, 1000), 500);
  assert.equal(sliderToValue({ min: 1, max: 8, int: true }, 500), 5, "a whole-number slider");
  assert.deepEqual(liveProblems({ vars: [v], lines: ["{floor(log2(n)) + 1}"] }), []);
  assert.ok(liveProblems({ vars: [], lines: [] }).some((p) => /1–3 vars/.test(p)));
  assert.ok(liveProblems({ vars: [v], lines: ["no expression"] }).some((p) => /at least one \{expression\}/.test(p)));
  assert.ok(liveProblems({ vars: [v], lines: ["{m + 1}"] }).some((p) => /no value "m"/.test(p)));
  assert.ok(liveProblems({ vars: [{ ...v, min: 0 }], lines: ["{n}"] }).some((p) => /log slider/.test(p)));
  assert.deepEqual(askProblems({ q: "?", choices: ["a", "b"], answer: 1, why: "because" }), []);
  assert.ok(askProblems({ q: "?", choices: ["a"], answer: 3, why: "" }).length >= 2);
});

test("d210P6Review · each plain step beside the science and math that explain it", () => {
  const st = (layer, extra = {}) => ({ layer, title: layer, say: ["x"], ...extra });
  const steps = [st("plain"), st("plain"), st("plain"), st("science"), st("science", { pairs_with: 0 }), st("math"), st("math", { pairs_with: 2 }), st("whole")];
  // step 3 (science) takes the 1st plain step; 4 says pairs_with 0; 5 (math) follows the step before it; 6 says pairs_with 2
  assert.deepEqual(reviewRows(steps), [{ plain: 0, deeper: [3, 4, 5] }, { plain: 1, deeper: [] }, { plain: 2, deeper: [6] }]);
  // the real lessons: every science / math step lands in some row, none twice
  for (const [key, d] of deepLessons()) {
    const rows = reviewRows(d.steps), placed = rows.flatMap((r) => r.deeper);
    const want = d.steps.map((s, k) => [s, k]).filter(([s]) => s.layer === "science" || s.layer === "math").map(([, k]) => k);
    assert.deepEqual([...placed].sort((a, b) => a - b), want, key);
  }
});

test("d210P6Recall · Remember… lines are each earlier lesson's first whole sentence; the map is the A–Z sequence", () => {
  _resetDeep();
  const r = recallOf("data-structures-and-algorithms/an-array-in-memory");
  assert.equal(r, "An array is the cinema row of memory: same-size elements packed side by side, numbered by index from 0.");
  assert.ok([...deepLessons().keys()].every((k) => (recallOf(k) || "").length >= 20 && recallOf(k).length <= 240), "every layered lesson has a short reminder");
  assert.equal(buildsOnOf(["data-structures-and-algorithms/an-array-in-memory"])[0].recall, r);
  const db = { prepare: () => ({ all: () => [] }) };
  const m = atlasMap(db, null), seq = atlasSequence();
  assert.deepEqual(m.stations.map((s) => s.key), seq, "one station per lesson, in the A–Z order");
  assert.equal(m.here, null, "signed out: no you-are-here");
  assert.deepEqual(m.courses.map((c) => c.id)[0], "silicon-to-software");
  const at = new Map(seq.map((k, i) => [k, i]));
  for (const s of m.stations) for (const b of s.builds_on) assert.ok(at.get(b) < at.get(s.key), `${s.key} builds on ${b}`);
  const signedIn = atlasMap({ prepare: () => ({ all: (uid, course) => (course === "silicon-to-software" ? [{ lesson_id: seq[0].split("/")[1], step_reached: 12, done_at: 1 }] : []) }) }, 7);
  assert.equal(signedIn.stations[0].done, true);
  assert.equal(signedIn.here, seq[1], "you are here = the first lesson not walked");
});

test("d210P6Content · the model lessons carry the new fields and pass; a bad field is refused", () => {
  _resetDeep();
  const seq = atlasSequence();
  for (const key of Object.keys(P6)) {
    const doc = JSON.parse(read(path.join(DEEP_DIR, `${key}.json`)));
    assert.ok(doc.names?.length >= 3, `${key} names`);
    assert.ok(doc.steps.some((s) => s.ask), `${key} asks`);
    assert.ok(doc.steps.some((s) => s.live), `${key} live`);
    assert.deepEqual(deepProblems(doc, { sequence: seq, base: { title: key } }), [], key);
    assert.equal(withP6(read(path.join(DEEP_DIR, `${key}.json`)), P6[key]), read(path.join(DEEP_DIR, `${key}.json`)), `${key}: writing again changes nothing`);
  }
  // ⭐ 12-03 (owner: "continue"): every layered lesson carries names, a question and live numbers, written in A–Z batches
  // (scripts/atlas/p6/*.json); writing them again changes nothing
  for (const [key, d] of deepLessons()) {
    assert.ok(d.names?.length >= 3, `${key}: names`);
    assert.ok(d.steps.some((s) => s.ask), `${key}: a question`);
    assert.ok(d.steps.some((s) => s.live), `${key}: live numbers`);
  }
  for (const [key, spec] of Object.entries(allSpecs())) {
    const text = read(path.join(DEEP_DIR, `${key}.json`));
    assert.equal(withP6(text, spec), text, `${key}: the spec is already applied`);
  }
  const doc = JSON.parse(read(path.join(DEEP_DIR, "silicon-to-software/s1.json")));
  const bad = structuredClone(doc);
  bad.steps[0].live = { vars: [{ name: "n", label: "n", min: 1, max: 9, value: 3 }], lines: ["{n}"] };   // live on a plain step
  bad.steps[1].ask = { q: "?", choices: ["only one"], answer: 0, why: "x" };
  bad.steps[6].pairs_with = 9;
  bad.names = [["a"]];
  const p = deepProblems(bad, { sequence: seq, base: { title: "s1" } }).join("\n");
  for (const want of [/live numbers go on a math step/, /ask needs 2–4 choices/, /pairs_with names an earlier plain step/, /\[plain word, real name\]/]) assert.match(p, want);
});

test("d210P6Player · the six ideas in the player, only for a layered lesson; the map's route; reduced motion holds still", () => {
  const src = read("client/src/pages/atlas/AtlasCourses.jsx"), css = read("client/src/plate/coursePlate.css");
  assert.match(src, /export function StepPlayer\(\{ steps, i, onStep, onBack, last, lesson = null \}\) \{\n  const layered = lesson\?\.depth === "layered";/);
  // 1 · the zoom ladder and the names
  assert.match(src, /<ZoomLadder layer=\{st\.layer\}\/>/);
  assert.match(src, /<SameNames names=\{lesson\.names\} layer=\{st\.layer\}\/>/);
  assert.match(css, /\.co-names\[data-real\] \.co-names__real \{ max-width: 32ch; opacity: 1; \}/);
  // 2 · guess first: the question hides the words until answered; the math blank
  assert.match(src, /const asking = layered && st\.ask && picked\[i\] == null;/);
  assert.match(src, /\{asking \? null : st\.say\.map/);
  assert.match(src, /layered \? <MathPanel lines=\{st\.math\.lines\}/);
  // 3 · Remember… on step 1 and the map
  assert.match(src, /<BuildsOn base=\{base\} items=\{l\.builds_on\} open=\{i === 0\}\/>/);
  assert.match(src, /export function CoursesMap\(\{ base, signedIn = true \}\)/);
  assert.match(src, /useApi\("\/api\/atlas\/map"\)/);
  assert.match(read("client/src/pages/atlas/AtlasPage.jsx"), /plateView === "courses-map" \? <CoursesMap base=\{base\} signedIn=\{signedIn\}\/>/);
  assert.match(src, /to=\{`\$\{base\}\/courses\/map`\} data-map-link=""/, "the Courses page links the map");
  assert.match(read("routes/atlasCourses.js"), /app\.get\("\/api\/atlas\/map"/);
  assert.match(read("routes/atlasCourses.js"), /app\.post\("\/api\/atlas\/volume\/:lesson\/walk\/progress", requireAuth/);
  // 4 · moving pictures + read aloud
  assert.match(src, /<g key=\{keys\[i\]\} data-cell=\{i\}[^>]*className="co-move" style=\{\{ transform: `translate\(\$\{x\}px, \$\{y\}px\)` \}\}>/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{\n  \.co-move, \.co-move \.co-g-node, \.co-names__real \{ transition: none; \}\n  \.co-scene-swap \{ animation: none; \}/);
  assert.match(src, /new window\.SpeechSynthesisUtterance\(text\)/, "the browser's own voice — no model, no audio file (D190)");
  // 5 · side by side
  assert.match(src, /if \(layered && mode === "side"\) return <>\{modes\}<ReviewSheet/);
  // 6 · live numbers drive the lines and the bars
  assert.match(src, /const scene = live \? liveScene\(st\.live, live, st\.scene\) : st\.scene;/);
  // a lesson that is not layered draws as before (the F5 fixture's lesson)
  assert.match(src, /: <section className="co-scene-card" aria-label="The scene"><Scene scene=\{st\.scene\}\/><\/section>\}/);
  assert.doesNotMatch(src, /\beval\(|new Function\(/, "no eval in the live numbers");
});
