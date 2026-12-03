// ⭐ D210 P6 (47t, owner 12-03: "build steps 1 through 6") — the six ideas walked in real Chrome with motion ON, on the real
// layered lesson (DSA an-array-in-memory, written with names / ask / live) and the real A–Z map (scripts/fidelityShots.mjs
// SCREENS.lesson210, measured from the node side with puppeteer's own clicks).
import test from "node:test";
import assert from "node:assert/strict";
import { probe as fidelityProbe } from "../test-support/fidelityProbe.mjs";

let probe = null;
function measured(t) {
  if (probe === null) probe = fidelityProbe("lesson210");
  if (probe.skipped) { t.skip(probe.skipped); return null; }
  return probe;
}

test("d210P6Chrome (real Chrome): ladder, Remember…, guess first, real names, the math blank, live numbers, side by side, the map", { timeout: 300000 }, (t) => {
  const out = measured(t); if (!out) return;
  const m = out["1440"];
  // 1 · one picture that zooms in
  assert.deepEqual(m.first.rungs, ["here", "", "", ""], "step 1: the plain rung lit");
  assert.ok(m.first.names && !m.first.real, "step 1: the plain words, their real names folded");
  assert.ok(m.science.real, "a science step opens the real names");
  assert.equal(m.science.here, "science");
  // 3 · Remember… on step 1 only
  assert.ok(m.first.remember >= 1, "step 1: a Remember card per lesson it builds on");
  assert.equal(m.asked.remember, 0, "step 2: Builds on is a line again");
  // 2 · guess first
  assert.ok(m.asked.card && m.asked.say === 0, "the question holds the words back");
  assert.match(m.answered.why, /^Right\./, "the right choice is called right, then the why");
  assert.ok(m.answered.say >= 1, "then the words show");
  assert.ok(m.blank.input && m.blank.ahead >= 1, "the math's first worked result is a blank; the lines after it wait");
  assert.ok(!m.solved.input && m.solved.lit >= 1, "typing 1012 and Enter solves it");
  // 6 · live numbers
  assert.ok(m.blank.live);
  assert.notEqual(m.liveAfter, m.liveBefore, `the slider recomputes the line (${m.liveBefore} → ${m.liveAfter})`);
  assert.deepEqual(m.bars, ["elements", "cache lines"], "a live step's bars");
  // 4 · moving pictures (a cell's place is a transform that transitions)
  assert.match(m.first.move, /transform/);
  assert.ok(m.first.read, "Read aloud");
  // 5 · side by side
  assert.equal(m.first.modes, 2);
  assert.ok(m.review.rows >= 3 && m.review.whole === 1, `side by side: ${m.review.rows} rows + the whole`);
  // the map
  assert.equal(m.map.stations, 244, "every lesson a station");
  assert.equal(m.map.courses, 7, "Volume I and the six courses");
  assert.ok(m.mapFocus.back >= 1, "pointing at a station draws its lines back");
  assert.equal(m.mapFocus.card, "data-structures-and-algorithms/an-array-in-memory");
  for (const x of [m.first, m.review, m.mapFocus]) assert.equal(x.sideScroll, false, "no sideways scroll");
  // a phone plays the lesson as its short video (LessonReel)
  assert.equal(out.phone.phone, true);
});
