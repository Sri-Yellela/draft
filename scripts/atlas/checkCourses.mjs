// ⭐ 47q · D204 — validates every content/atlas/courses/*.json against the format in services/learn/atlasCourses.js.
// Exits 1 on any problem. Pure (the test test/atlasCourses47q.test.js imports courseProblems).
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { askProblems, liveProblems } from "../../shared/lessonPlay.js";   // ⭐ D210 P6: a step's question and live numbers

const PRIMITIVES = ["slots", "array", "stack", "queue", "tree", "heap", "graph", "grid", "bars"];
const TAGS = ["setup", "idea", "step", "catch", "recap"];
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;
// ⭐ D210 P5 · a LAYERED lesson (services/learn/deepLessons.js): plain words → the science → the math → the whole
export const LAYERS = ["plain", "science", "math", "whole"];
const LAYER_MIN = { plain: 3, science: 2, math: 2, whole: 1 };
const words = (t) => String(t).trim().split(/\s+/).filter(Boolean).length;
const sentences = (t) => String(t).split(/(?<=[.!?])\s+(?=[A-Z0-9"“(])/).filter((x) => x.trim());
export const PLAIN_MAX_WORDS = 26;   // a plain-words sentence a child can follow: short, one idea

export function courseProblems(c) {
  const p = [], ids = new Set();
  const need = (ok, msg) => { if (!ok) p.push(msg); };
  need(c && KEBAB.test(c.id || ""), "course id is kebab-case");
  need(typeof c?.title === "string" && c.title, "course has a title");
  need(Array.isArray(c?.sections) && c.sections.length, "course has sections");
  for (const [si, s] of (c?.sections || []).entries()) {
    need(s.n === si + 1, `section ${s.id}: n is ${si + 1}`);
    need(KEBAB.test(s.id || ""), `section ${si + 1}: id kebab`);
    need(Array.isArray(s.lessons) && s.lessons.length, `section ${s.id}: has lessons`);
    for (const l of s.lessons || []) {
      const at = `${s.id}/${l.id}`;
      need(KEBAB.test(l.id || ""), `${at}: id kebab`);
      need(!ids.has(l.id), `${at}: lesson id unique in the course`); ids.add(l.id);
      need(typeof l.title === "string" && l.title, `${at}: title`);
      need(Number.isInteger(l.minutes) && l.minutes > 0, `${at}: minutes`);
      need(Array.isArray(l.teaches) && l.teaches.every(t => KEBAB.test(t)), `${at}: teaches are kebab slugs`);
      need(Array.isArray(l.playground), `${at}: playground is a list`);
      need(Array.isArray(l.steps), `${at}: steps is a list`);
      const layered = l.depth === "layered";
      if (layered) {
        const n = l.steps.length, count = Object.fromEntries(LAYERS.map((k) => [k, l.steps.filter((x) => x.layer === k).length]));
        need(n >= 9 && n <= 16, `${at}: a layered lesson has 9–16 steps (has ${n})`);
        for (const k of LAYERS) need(count[k] >= LAYER_MIN[k], `${at}: at least ${LAYER_MIN[k]} "${k}" step(s) (has ${count[k]})`);
        need(l.steps.every((x, k) => k === 0 || LAYERS.indexOf(x.layer) >= LAYERS.indexOf(l.steps[k - 1].layer)), `${at}: layers run plain → science → math → whole`);
        need(l.steps[0]?.layer === "plain", `${at}: it starts in plain words`);
        need(l.steps[n - 1]?.layer === "whole", `${at}: it ends with the whole`);
      }
      for (const [i, st] of (l.steps || []).entries()) {
        const sa = `${at} step ${i + 1}`;
        need(typeof st.title === "string" && st.title, `${sa}: title`);
        need(TAGS.includes(st.tag), `${sa}: tag in ${TAGS.join("/")}`);
        need(Array.isArray(st.say) && st.say.length >= 1 && st.say.length <= 3 && st.say.every(x => typeof x === "string" && x), `${sa}: say is 1–3 sentences`);
        need(PRIMITIVES.includes(st.scene?.primitive), `${sa}: scene.primitive allowed`);
        need(st.scene?.state && typeof st.scene.state === "object", `${sa}: scene.state`);
        if (st.scene?.primitive === "slots") for (const k of st.scene.state.keys || []) need(Number.isInteger(k.slot) && k.slot >= 0 && k.slot < st.scene.state.size, `${sa}: slot within size`);
        // ⭐ 47s P2: the graph scene — boxes on the 5 × 4 grid, no two on one cell, edges and lit items naming real boxes
        if (st.scene?.primitive === "graph") {
          const ns = st.scene.state.nodes || [], ids = new Set(ns.map(n => n.id)), cells = new Set();
          need(ns.length >= 1 && ns.length <= 20, `${sa}: graph has 1–20 nodes`);
          for (const n of ns) {
            need(n.id && n.label && Number.isInteger(n.col) && n.col >= 0 && n.col <= 4 && Number.isInteger(n.row) && n.row >= 0 && n.row <= 3, `${sa}: node ${n.id} on the grid`);
            need(!cells.has(`${n.col},${n.row}`), `${sa}: node ${n.id} shares a cell`); cells.add(`${n.col},${n.row}`);
          }
          for (const e of st.scene.state.edges || []) need(Array.isArray(e) && ids.has(e[0]) && ids.has(e[1]), `${sa}: edge ${JSON.stringify(e)} names real nodes`);
          for (const x of st.scene.state.lit || []) need(ids.has(x) || (/^[^>]+>[^>]+$/.test(x) && (st.scene.state.edges || []).some(e => `${e[0]}>${e[1]}` === x)), `${sa}: lit ${x} is a node or an edge`);
        }
        // ⭐ D210 P5: shapes the renderer needs — a tree / heap is a level-order array of values (null for a gap) with lit as
        // indexes; a grid cell fits its box (≤ 6 characters)
        if (st.scene?.primitive === "tree" || st.scene?.primitive === "heap") {
          const ns = st.scene.state.nodes;
          need(Array.isArray(ns) && ns.length <= 15 && ns.every(v => v == null || ["string", "number"].includes(typeof v)), `${sa}: tree nodes are a level-order array of ≤ 15 values`);
          need((st.scene.state.lit || []).every(n => Number.isInteger(n) && n >= 0 && n < (ns?.length || 0)), `${sa}: tree lit are node indexes`);
        }
        if (st.scene?.primitive === "grid") {
          const rows = (st.scene.state.rows || []).map(r => (typeof r === "string" ? [...r] : r));
          need(rows.length <= 8 && rows.every(r => Array.isArray(r) && r.length <= 12), `${sa}: grid is at most 8 rows of 12 cells`);
          // a cell widens to its label up to its share of the 560px width (GridScene, GRID_CELL_PX = chars × 7 + 8)
          const C = Math.max(1, ...rows.map(r => r?.length || 0)), room = Math.max(48, Math.floor(560 / C));
          for (const v of rows.flat()) need(String(v ?? "").length * 7 + 8 <= room, `${sa}: grid cell "${v}" fits its box (${room}px for ${C} columns)`);
        }
        const lines = st.code?.lines;
        if (!layered || st.code) {   // a layered lesson's step may have no pseudocode
          need(Array.isArray(lines) && lines.length, `${sa}: code lines`);
          need(Array.isArray(st.code?.lit) && st.code.lit.every(n => Number.isInteger(n) && n >= 1 && n <= (lines?.length || 0)), `${sa}: lit lines within the code`);
        }
        if (layered) {
          need(LAYERS.includes(st.layer), `${sa}: layer in ${LAYERS.join("/")}`);
          if (st.layer === "plain") for (const t of st.say || []) for (const x of sentences(t)) need(words(x) <= PLAIN_MAX_WORDS, `${sa}: a plain-words sentence has ${words(x)} words (≤ ${PLAIN_MAX_WORDS}): "${x.slice(0, 60)}…"`);
          if (st.layer === "math") need(Array.isArray(st.math?.lines) && st.math.lines.length >= 1 && st.math.lines.length <= 8 && st.math.lines.every((x) => typeof x === "string" && x.trim()), `${sa}: a math step shows its working (math.lines, 1–8)`);
          if (st.math) need(Array.isArray(st.math.lines), `${sa}: math.lines`);
        }
        if (st.callout) need(st.callout.kicker && st.callout.text, `${sa}: callout has kicker + text`);
      }
    }
  }
  return p;
}

/** ⭐ D210 P5 · one layered lesson file (content/atlas/deep/<course>/<lesson>.json) against the lesson it replaces and the
 *  A–Z sequence: the base lesson must exist, `builds_on` must name lessons EARLIER in the sequence (every lesson but the
 *  first builds on at least one), and its steps pass courseProblems as a layered lesson. */
export function deepProblems(doc, { file = "", sequence = [], base = null } = {}) {
  const p = [], at = file || `${doc?.course}/${doc?.lesson}`;
  const need = (ok, msg) => { if (!ok) p.push(`${at}: ${msg}`); };
  need(doc && KEBAB.test(doc.course || "") && KEBAB.test(doc.lesson || ""), "course and lesson are kebab ids");
  need(doc?.depth === "layered", 'depth is "layered"');
  need(!!base, "the lesson it replaces exists");
  const key = `${doc?.course}/${doc?.lesson}`, me = sequence.indexOf(key);
  need(me >= 0, "the lesson is in the A–Z sequence");
  need(Array.isArray(doc?.builds_on), "builds_on is a list");
  if (me > 0) need((doc.builds_on || []).length >= 1, "builds_on names at least one earlier lesson");
  for (const b of doc?.builds_on || []) { const j = sequence.indexOf(b); need(j >= 0 && j < me, `builds_on ${b} is an EARLIER lesson in the sequence`); }
  const lesson = { id: doc?.lesson, title: base?.title || "x", minutes: base?.minutes || 1, teaches: base?.teaches || [], playground: base?.playground || [], depth: "layered", steps: doc?.steps || [] };
  for (const x of courseProblems({ id: "deep", title: "deep", sections: [{ n: 1, id: "s", lessons: [lesson] }] })) p.push(`${at}: ${x.replace(/^s\//, "")}`);
  // ⭐ D210 P6 · the presentation's optional fields: names (idea 1), ask (idea 2), live (idea 6), pairs_with (idea 5)
  if (doc?.names !== undefined) {
    need(Array.isArray(doc.names) && doc.names.length >= 1 && doc.names.length <= 8, "names is a list of 1–8 [plain word, real name] pairs");
    for (const n of Array.isArray(doc.names) ? doc.names : []) need(Array.isArray(n) && n.length === 2 && n.every((w) => typeof w === "string" && w.trim() && w.length <= 40), `names pair ${JSON.stringify(n)} is [plain word, real name], each ≤ 40 characters`);
  }
  (doc?.steps || []).forEach((st, k) => {
    if (st?.ask !== undefined) {
      need(st.layer === "plain" || st.layer === "science", `step ${k + 1}: a question (ask) goes on a plain or science step`);
      for (const x of askProblems(st.ask)) need(false, `step ${k + 1}: ${x}`);
    }
    if (st?.live !== undefined) {
      need(st.layer === "math", `step ${k + 1}: live numbers go on a math step`);
      for (const x of liveProblems(st.live)) need(false, `step ${k + 1}: ${x}`);
    }
    if (st?.pairs_with !== undefined) need(Number.isInteger(st.pairs_with) && doc.steps[st.pairs_with]?.layer === "plain" && st.pairs_with < k, `step ${k + 1}: pairs_with names an earlier plain step's index`);
  });
  return p;
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const dir = path.resolve("content/atlas/courses");
  let bad = 0;
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".json") && f !== "approvals.json")) {
    const probs = courseProblems(JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")));
    console.log(`${f}: ${probs.length ? probs.length + " problem(s)" : "ok"}`);
    for (const x of probs) console.log("  - " + x);
    bad += probs.length;
  }
  // ⭐ D210 P5 · the layered lessons (content/atlas/deep/<course>/<lesson>.json), each against its base lesson and the sequence
  const { atlasSequence, DEEP_DIR, VOLUME_COURSE_ID } = await import("../../services/learn/deepLessons.js");
  const { volumeWalkDocs } = await import("../../services/learn/volumeWalks.js");
  const sequence = atlasSequence(), bases = new Map();
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".json") && f !== "approvals.json")) {
    const c = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    for (const s of c.sections || []) for (const l of s.lessons || []) bases.set(`${c.id}/${l.id}`, l);
  }
  for (const { course } of volumeWalkDocs()) for (const s of course.sections) for (const l of s.lessons || []) bases.set(`${VOLUME_COURSE_ID}/${l.id}`, l);
  let deep = 0, deepBad = 0;
  for (const c of fs.existsSync(DEEP_DIR) ? fs.readdirSync(DEEP_DIR).sort() : []) {
    if (!fs.statSync(path.join(DEEP_DIR, c)).isDirectory()) continue;
    for (const f of fs.readdirSync(path.join(DEEP_DIR, c)).filter(f => f.endsWith(".json")).sort()) {
      deep++;
      let doc = null; try { doc = JSON.parse(fs.readFileSync(path.join(DEEP_DIR, c, f), "utf8")); } catch (e) { console.log(`deep/${c}/${f}: not JSON — ${e.message}`); deepBad++; continue; }
      const probs = [...(doc.course !== c || `${doc.lesson}.json` !== f ? [`deep/${c}/${f}: the file's place must match its course / lesson`] : []),
        ...deepProblems(doc, { file: `deep/${c}/${f}`, sequence, base: bases.get(`${doc.course}/${doc.lesson}`) || null })];
      for (const x of probs) console.log("  - " + x);
      deepBad += probs.length ? 1 : 0; bad += probs.length;
    }
  }
  console.log(`layered lessons: ${deep} · ${deepBad ? deepBad + " with problems" : "all ok"} · ${sequence.length} lessons in the A–Z sequence`);
  process.exit(bad ? 1 : 0);
}
