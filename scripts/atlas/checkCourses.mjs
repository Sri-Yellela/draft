// ⭐ 47q · D204 — validates every content/atlas/courses/*.json against the format in services/learn/atlasCourses.js.
// Exits 1 on any problem. Pure (the test test/atlasCourses47q.test.js imports courseProblems).
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const PRIMITIVES = ["slots", "array", "stack", "queue", "tree", "heap", "graph", "grid", "bars"];
const TAGS = ["setup", "idea", "step", "catch", "recap"];
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;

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
        const lines = st.code?.lines;
        need(Array.isArray(lines) && lines.length, `${sa}: code lines`);
        need(Array.isArray(st.code?.lit) && st.code.lit.every(n => Number.isInteger(n) && n >= 1 && n <= (lines?.length || 0)), `${sa}: lit lines within the code`);
        if (st.callout) need(st.callout.kicker && st.callout.text, `${sa}: callout has kicker + text`);
      }
    }
  }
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
  process.exit(bad ? 1 : 0);
}
