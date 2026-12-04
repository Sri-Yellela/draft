// ⭐ 47s · THE LOG'S CARRIED OPEN ITEMS (owner 12-01: "finish all open items in the log before browser run and push"):
//   the Routes forward (the patterns route IS the DSA course now) · the rest of the scene primitives (no lesson falls back to
//   the JSON dump) · the courses' phone form (a lesson plays as a short video on the explainer's clock) · the 25-word rule
//   relaxed (test/d117Earned.test.js holds the server side).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { EXPLAIN_MIN_WORDS, PASTE_REFUSE_WORDS } from "../shared/learnStepState.js";

const ROOT = process.cwd(), CLIENT = path.join(ROOT, "client");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8").replace(/\r\n/g, "\n");
let bundle = null;
async function load() {
  if (bundle) return bundle;
  const esbuild = createRequire(path.join(CLIENT, "package.json"))("esbuild");
  const j = (f) => JSON.stringify(path.join(CLIENT, "src", f));
  const out = path.join(ROOT, "tmp", "open47s-render", `r-${process.pid}.mjs`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await esbuild.build({
    stdin: { resolveDir: CLIENT, loader: "jsx", contents: `
      import * as React from "react";
      import { renderToStaticMarkup } from "react-dom/server";
      import { MemoryRouter } from "react-router-dom";
      import * as C from ${j("pages/atlas/AtlasCourses.jsx")};
      import { forwardOf } from ${j("pages/atlas/AtlasPage.jsx")};
      export { forwardOf };
      export const lessonScript = C.lessonScript;
      export const draw = (name, props) => renderToStaticMarkup(React.createElement(MemoryRouter, null, React.createElement(C[name], props)));
    ` },
    bundle: true, platform: "node", format: "esm", outfile: out, jsx: "automatic", logLevel: "silent",
    loader: { ".css": "empty", ".woff2": "empty", ".woff": "empty", ".png": "empty", ".jpg": "empty", ".svg": "empty", ".webp": "empty" }, define: { "process.env.NODE_ENV": '"production"' },
    nodePaths: [path.join(CLIENT, "node_modules")],
    banner: { js: 'import { createRequire as __cr } from "node:module"; const require = __cr(import.meta.url);' },
  });
  bundle = await import(pathToFileURL(out).href);
  return bundle;
}

test("47s · the patterns route forwards to the DSA course; silicon-to-software and Your survey keep their pages (nothing lost)", async () => {
  const B = await load();
  assert.equal(B.forwardOf("/app/atlas", "routes/coding-interview-patterns"), "/app/atlas/courses/data-structures-and-algorithms");
  assert.equal(B.forwardOf("/app/atlas", "library/coding-interview-patterns"), "/app/atlas/courses/data-structures-and-algorithms");
  assert.equal(B.forwardOf("/app/atlas", "library/coding-interview-patterns", "", "?view=circle", "#step-two-pointers"), "/app/atlas/gazetteer/two-pointers", "a step anchor still opens its entry");
  assert.equal(B.forwardOf("/app/atlas", "routes/silicon-to-software"), null);
  assert.equal(B.forwardOf("/app/atlas", "library/silicon-to-software"), "/app/atlas/routes/silicon-to-software");
  assert.ok(!/atlas\/library\/coding-interview-patterns/.test(read("client/src/pages/interview/ProvingGround.jsx")), "the Interview link goes straight to the course");
});

test("47s · every scene primitive draws (no JSON dump for any primitive the checker allows)", async () => {
  const B = await load();
  const checker = read("scripts/atlas/checkCourses.mjs");
  const allowed = JSON.parse(/const PRIMITIVES = (\[[^\]]+\])/.exec(checker)[1].replace(/'/g, '"'));
  const STATES = { slots: { size: 4, keys: [] }, array: { items: [3, 1, 4], lit: [1], pointers: { i: 0 } }, stack: { items: ["(", "["], lit: [1] }, queue: { items: ["a", "b", "c"], lit: [0] },
    tree: { nodes: [5, 3, 8, null, 4], lit: [1] }, heap: { nodes: [1, 3, 2, 7], lit: [0] }, graph: { nodes: [{ id: "a", label: "A", col: 0, row: 0 }, { id: "b", label: "B", col: 2, row: 1 }], edges: [["a", "b", "calls"]], lit: ["a>b"] },
    grid: { rows: ["..#", "#.."], lit: [[0, 1]] }, bars: { items: [{ label: "x", value: 2 }], lit: ["x"] } };
  for (const p of allowed) {
    const html = B.draw("LessonReel", { lesson: { id: "l", title: "L", steps: [{ title: p, say: ["A line."], scene: { primitive: p, state: STATES[p] } }] }, still: true });
    assert.ok(!/co-scene--plain/.test(html), `${p}: drawn, not the plain fallback`);
    assert.match(html, /<svg class="co-scene"/, p);
  }
  const t = B.draw("LessonReel", { lesson: { id: "l", title: "L", steps: [{ title: "t", say: ["x"], scene: { primitive: "tree", state: STATES.tree } }] }, still: true });
  assert.equal((t.match(/data-node="/g) || []).length, 4, "the tree draws its four real nodes, not the null");
  const g = B.draw("LessonReel", { lesson: { id: "l", title: "L", steps: [{ title: "t", say: ["x"], scene: { primitive: "grid", state: STATES.grid } }] }, still: true });
  assert.match(g, /data-cell="0,1" data-lit=""/);
});

test("47s · on a phone a lesson is a short video: the explainer's clock over its steps, captions word by word, exportable as a script", async () => {
  const B = await load();
  const lesson = { id: "caching", title: "Caching", steps: [{ title: "Setup", say: ["One.", "Two words."], callout: { kicker: "K", text: "Mind it." }, scene: { primitive: "array", state: { items: [1] } } }, { title: "Next", say: ["Three"], scene: { primitive: "stack", state: { items: [1] } } }] };
  const sc = B.lessonScript(lesson);
  assert.deepEqual(sc.beats.map((b) => b.say), ["One. Two words. Mind it.", "Three"], "a beat per step — its words and its callout");
  assert.equal(sc.aspect, "9:16");
  const html = B.draw("LessonReel", { lesson, still: true });
  assert.match(html, /data-lesson-reel=""/);
  assert.equal((html.match(/class="co-reel__sq"/g) || []).length, 2, "a square per beat");
  assert.match(html, /aria-label="Play"/, "still: paused, the stage says Play");
  const src = read("client/src/pages/atlas/AtlasCourses.jsx");
  assert.match(src, /import \{ timeline, frameAt, wordsOf \} from "\.\.\/\.\.\/plate\/explainer\/explainerModel\.js"/, "the explainer's own clock, not a second one");
  assert.match(src, /if \(phone\) \{/);
  assert.match(src, /const PHONE_Q = "\(max-width: 720px\)"/);
});

test("47t · D210 P6 on a phone: a layered lesson's reel carries the ladder, the names, the question before the words, the sliders", async () => {
  const B = await load();
  const lesson = { id: "l", title: "L", depth: "layered", names: [["the shelf", "an array"]], steps: [
    { title: "Plain", layer: "plain", say: ["A shelf of boxes."], scene: { primitive: "array", state: { items: [1, 2] } },
      ask: { q: "Which box is first?", choices: ["The left one", "The right one"], answer: 0, why: "Index 0." } },
    { title: "Math", layer: "math", say: ["Count them."], scene: { primitive: "array", state: { items: [1] } },
      live: { vars: [{ name: "n", label: "Boxes", min: 1, max: 100, value: 8, int: true }], lines: ["bytes = {n} × 8 = {n * 8}"] } },
  ] };
  const first = B.draw("LessonReel", { lesson, still: true });
  assert.match(first, /class="co-zoom"/, "the zoom ladder");
  assert.match(first, /data-names=""/, "the plain word → real name strip");
  assert.match(first, /data-ask=""/, "the question first");
  assert.doesNotMatch(first, /co-reel__words/, "its words wait for a guess");
  const second = B.draw("LessonReel", { lesson, still: true, startAt: 1 });
  assert.match(second, /data-live=""/);
  assert.match(second, /bytes = 8 × 8 = 64/, "the live lines, filled at their start values");
  assert.match(second, /co-reel__words/);
  assert.match(second, /Same picture, real names/, "past the plain step the real names show");
  // a lesson that is not layered keeps the plain reel
  const flat = B.draw("LessonReel", { lesson: { ...lesson, depth: undefined }, still: true });
  assert.doesNotMatch(flat, /co-zoom|data-ask|data-names/);
});

test("47s · a checkpoint takes a short answer (3 words); the paste guard is its own number (25+)", () => {
  assert.equal(EXPLAIN_MIN_WORDS, 3);
  assert.equal(PASTE_REFUSE_WORDS, 25);
  const box = read("client/src/pages/atlas/LearnChecks.jsx");
  assert.ok(!/25 words or more/.test(box));
  assert.match(read("client/src/pages/atlas/learnModel.js"), /refused: words >= PASTE_REFUSE_WORDS/);
});
