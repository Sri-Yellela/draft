// ⭐ 47q · cdx-03b — builds content/playground/problems-v1.json (56 problems: two per Atlas pattern) and the owner's review
// copy docs/review/playground-v1.md. ⛔ Every statement, example and walk is draft's OWN text (LeetCode's statements are
// copyrighted; the classic name is kept only as `alsoKnownAs` / `leetcode` for the "Practice elsewhere" link). No model (D190).
// Then: node scripts/playground/checkProblems.mjs — runs every JS and Python solution against every test.
import fs from "node:fs";
import path from "node:path";
import { PROBLEMS_A } from "./problemsA.mjs";
import { PROBLEMS_B } from "./problemsB.mjs";
import { PROBLEMS_C } from "./problemsC.mjs";
import { PROBLEMS_D } from "./problemsD.mjs";
import { PROBLEMS_E } from "./problemsE.mjs";
import { PROBLEMS_F } from "./problemsF.mjs";
import { PROBLEMS_G } from "./problemsG.mjs";
import { PROBLEMS_H } from "./problemsH.mjs";
import { PROBLEMS_I } from "./problemsI.mjs";
import { OVERLAYS } from "./problemsJ.mjs";
import { PROBLEMS_K } from "./problemsK.mjs";
import { PROBLEMS_L } from "./problemsL.mjs";
import { PROBLEMS_M1 } from "./problemsM1.mjs";
import { PROBLEMS_M2 } from "./problemsM2.mjs";
import { PROBLEMS_M3 } from "./problemsM3.mjs";
import { PROBLEMS_M4 } from "./problemsM4.mjs";
import { PROBLEMS_M5 } from "./problemsM5.mjs";

const snake = (s) => s.replace(/([A-Z])/g, "_$1").toLowerCase();
const show = (v) => JSON.stringify(v).replace(/,/g, ", ").replace(/:/g, ": ");

function build(p, n) {
  const kind = p.kind || "function";
  const entry = kind === "design" ? { js: p.fn, py: p.fn } : { js: p.fn, py: snake(p.fn) };
  const params = p.params || [];
  const starter = kind === "design"
    ? { js: p.starterJs, py: p.starterPy }
    : { js: `function ${entry.js}(${params.join(", ")}) {\n  \n}\n`, py: `def ${entry.py}(${params.join(", ")}):\n    pass\n` };
  // ⭐ 47s P4: a scenario item's answers come from its oracle (a slow, obviously-correct version), never from hand
  const tests = p.oracle ? p.tests.map((t) => ({ ...t, expected: t.expected ?? p.oracle(...structuredClone(t.args)) })) : p.tests;
  const vis = tests.slice(0, 2), hidden = tests.slice(2);
  const examples = kind === "design"
    ? vis.map((t, i) => ({ input: t.ops.map((o, j) => `${o}(${t.args[j].map(show).join(", ")})`).join(" → "), output: show(t.expected), explanation: p.explain?.[i] || "" }))
    : vis.map((t, i) => ({ input: params.map((k, j) => `${k} = ${show(t.args[j])}`).join(", "), output: show(t.expected), explanation: p.explain?.[i] || "" }));
  return {
    id: p.id, n, title: p.title, alsoKnownAs: p.aka, leetcode: p.lc, difficulty: p.diff, pattern: p.pattern,
    statement: p.statement, examples, constraints: p.constraints || [], kind, entry, params,
    argTypes: p.argTypes || params.map(() => "json"), returnType: p.returnType || "json", compare: p.compare || "exact",
    starter, tests: { visible: vis, hidden },
    solution: { idea: p.idea, time: p.time, space: p.space, walk: p.walk, ...(p.trade ? { trade: p.trade } : {}), code: { js: p.js.trim() + "\n", py: p.py.trim() + "\n" } },
    // ⭐ 47s P4: every item names the concept ids it teaches (docs/COVERAGE.md §1) and the reference problems it covers
    ...(p.scenario ? { format: "scenario", scenario: p.scenario, teach: p.teach, concepts: p.concepts, covers: p.covers } : { concepts: [p.pattern], covers: [p.lc] }),
  };
}

const all = [...PROBLEMS_A, ...PROBLEMS_B].map((p, i) => build(p, i + 1));
const v2 = PROBLEMS_C.map((p, i) => build(p, all.length + i + 1));
// ⭐ 47s P4 · the later scenario batches, numbered on from the last (each its own problems-vN.json and review copy)
// ⭐ 47s P4 · batch v9: the scenario rewrites of v1 — each overlay keeps its v1 problem's function, tests and solutions
const V1_RAW = [...PROBLEMS_A, ...PROBLEMS_B];
const REWRITES = OVERLAYS.map((o) => {
  const raw = V1_RAW.find((p) => p.id === o.from);
  if (!raw) throw new Error(`problemsJ: no v1 problem ${o.from}`);
  return { ...raw, id: o.id, title: o.title, scenario: o.scenario, teach: o.teach, covers: o.covers, concepts: o.concepts || [raw.pattern], statement: o.statement || raw.statement };
});
const LATER = [[3, PROBLEMS_D, "scenario items for the twelve concepts that had none"], [4, PROBLEMS_E, "the easy rung for twenty concepts that had only medium / hard scenario items"], [5, PROBLEMS_F, "the hard and medium rungs the concepts were still missing"], [6, PROBLEMS_G, "the last missing rungs — every runnable concept at easy, medium and hard"], [7, PROBLEMS_H, "the gaps: SQL and shell written as code, the pandas set over rows, the JavaScript-language set on an explicit clock"], [8, PROBLEMS_I, "concurrency on an explicit scheduler — who may proceed, who waits"], [9, REWRITES, "the scenario rewrites of the 49 v1 problems still in the statement format (their tests and solutions kept)"], [10, PROBLEMS_K, "depth — the thin concepts' missing rungs and combinations that take the covered concepts to deep"], [11, PROBLEMS_L, "the last two concepts to deep — one more shell pipeline, two more data-frame reshapes"], [12, [...PROBLEMS_M1, ...PROBLEMS_M2, ...PROBLEMS_M3, ...PROBLEMS_M4, ...PROBLEMS_M5], "coding problems for Volume I lessons that had none — bits, hardware, networks, signals, security, money, media, devices, intelligence (D210 P4)"]];
const later = [];
for (const [v, list, about] of LATER) later.push({ v, about, items: list.map((p, i) => build(p, all.length + v2.length + later.reduce((s, b) => s + b.items.length, 0) + i + 1)) });
const scen = [...v2, ...later.flatMap((b) => b.items)];
// ⭐ 47s P4 — the dedupe rule (docs/COVERAGE.md §7): a scenario item on the SAME primary reference supersedes the v1 statement
// item — the list shows one; the old address still opens and its progress is kept
for (const p of all) { const s = scen.find((q) => q.leetcode === p.leetcode); if (s) p.supersededBy = s.id; }
const file = { version: 1, note: "The Playground's first 56 problems — two per Atlas pattern, in draft's own words. Served once content/playground/approvals.json lists version 1.", problems: all };
const out = path.resolve("content/playground/problems-v1.json");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(file, null, 2) + "\n");

// ⭐ 47s P4 — batch 2: the first scenario items (the owner's 12-01 format)
const out2 = path.resolve("content/playground/problems-v2.json");
fs.writeFileSync(out2, JSON.stringify({ version: 2, note: "The Playground's first SCENARIO items (owner 12-01): a scenario that never names the idea, the task in draft's words, code on every item; what it teaches, where it is used and its foundations open with the solution. Every expected answer comes from a written brute-force oracle (scripts/playground/problemsC.mjs). Served once content/playground/approvals.json lists version 2.", problems: v2 }, null, 2) + "\n");
const md2 = ["# Playground review — problems v2 (scenario format)", "", "> The first items in the owner's 12-01 format. Every expected answer comes from a slow written oracle; every JS and Python solution passes every test (`node scripts/playground/checkProblems.mjs`). Approved by the agent after the checks (owner 12-01: \"let the agent approve batches itself too\") — un-approve in content/playground/approvals.json.", ""];
for (const p of v2) {
  md2.push(`## ${p.n}. ${p.title} — ${p.difficulty} · ${p.concepts.join(" + ")}`, "", `_Covers: ${p.covers.join(", ")}_`, "", "**Scenario.** " + p.scenario.join(" "), "", "**Task.** " + p.statement.join(" "), "");
  md2.push(`**Learn.** ${[].concat(p.teach.learn).join(" ")}`, "", `**Used.** ${[].concat(p.teach.realWorld).join(" ")}`, "", `**Foundations.** ${[].concat(p.teach.foundations).join(" ")}`, "", `Walk: ${p.solution.walk.map(w => `${w.name} (${w.time})`).join(" → ")} · ${p.tests.visible.length + p.tests.hidden.length} tests`, "");
}
fs.writeFileSync(path.resolve("docs/review/playground-v2.md"), md2.join("\n"));
console.log(`wrote ${out2}: ${v2.length} scenario items`);
for (const b of later) {
  fs.writeFileSync(path.resolve(`content/playground/problems-v${b.v}.json`), JSON.stringify({ version: b.v, note: `Playground batch ${b.v} (owner 12-01 scenario format): ${b.about}. Every expected answer comes from a written brute-force oracle or a slow reference class (scripts/playground/problems*.mjs). Served once content/playground/approvals.json lists version ${b.v}.`, problems: b.items }, null, 2) + "\n");
  const md3 = [`# Playground review — problems v${b.v} (scenario format)`, "", `> ${b.about}. Every JS and Python solution passes every test (\`node scripts/playground/checkProblems.mjs\`); approved by the agent after the checks — un-approve in content/playground/approvals.json.`, ""];
  for (const p of b.items) {
    md3.push(`## ${p.n}. ${p.title} — ${p.difficulty} · ${p.concepts.join(" + ")}`, "", `_Covers: ${p.covers.join(", ")}_`, "", "**Scenario.** " + p.scenario.join(" "), "", "**Task.** " + p.statement.join(" "), "");
    md3.push(`**Learn.** ${[].concat(p.teach.learn).join(" ")}`, "", `**Used.** ${[].concat(p.teach.realWorld).join(" ")}`, "", `**Foundations.** ${[].concat(p.teach.foundations).join(" ")}`, "", `Walk: ${p.solution.walk.map(w => `${w.name} (${w.time})`).join(" → ")} · ${p.tests.visible.length + p.tests.hidden.length} tests`, "");
  }
  fs.writeFileSync(path.resolve(`docs/review/playground-v${b.v}.md`), md3.join("\n"));
  console.log(`wrote problems-v${b.v}.json: ${b.items.length} scenario items`);
}

const md = ["# Playground review — problems v1", "", "> Draft content for the owner's review (cdx-03b). Nothing is served until `content/playground/approvals.json` lists version 1. Every statement is draft's own; the classic name is only for the Practice elsewhere link. Each solution passes every test in JavaScript and Python (`node scripts/playground/checkProblems.mjs`).", ""];
for (const p of all) {
  md.push(`## ${p.n}. ${p.title} — ${p.difficulty} · ${p.pattern}`, "", `_Classic: ${p.alsoKnownAs}_`, "", ...p.statement.map(s => s + "\n"));
  for (const e of p.examples) md.push(`- \`${e.input}\` → \`${e.output}\`${e.explanation ? ` — ${e.explanation}` : ""}`);
  md.push("", `**Solution** (${p.solution.time} time, ${p.solution.space} space): ${p.solution.idea.join(" ")}`, "", `Walk: ${p.solution.walk.map(w => `${w.name} (${w.time})`).join(" → ")} · ${p.tests.visible.length + p.tests.hidden.length} tests`, "");
}
fs.mkdirSync(path.resolve("docs/review"), { recursive: true });
fs.writeFileSync(path.resolve("docs/review/playground-v1.md"), md.join("\n"));
const by = all.reduce((m, p) => (m[p.difficulty] = (m[p.difficulty] || 0) + 1, m), {});
console.log(`wrote ${out}: ${all.length} problems`, by);
