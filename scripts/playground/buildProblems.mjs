// ⭐ 47q · cdx-03b — builds content/playground/problems-v1.json (56 problems: two per Atlas pattern) and the owner's review
// copy docs/review/playground-v1.md. ⛔ Every statement, example and walk is draft's OWN text (LeetCode's statements are
// copyrighted; the classic name is kept only as `alsoKnownAs` / `leetcode` for the "Practice elsewhere" link). No model (D190).
// Then: node scripts/playground/checkProblems.mjs — runs every JS and Python solution against every test.
import fs from "node:fs";
import path from "node:path";
import { PROBLEMS_A } from "./problemsA.mjs";
import { PROBLEMS_B } from "./problemsB.mjs";

const snake = (s) => s.replace(/([A-Z])/g, "_$1").toLowerCase();
const show = (v) => JSON.stringify(v).replace(/,/g, ", ").replace(/:/g, ": ");

function build(p, n) {
  const kind = p.kind || "function";
  const entry = kind === "design" ? { js: p.fn, py: p.fn } : { js: p.fn, py: snake(p.fn) };
  const params = p.params || [];
  const starter = kind === "design"
    ? { js: p.starterJs, py: p.starterPy }
    : { js: `function ${entry.js}(${params.join(", ")}) {\n  \n}\n`, py: `def ${entry.py}(${params.join(", ")}):\n    pass\n` };
  const vis = p.tests.slice(0, 2), hidden = p.tests.slice(2);
  const examples = kind === "design"
    ? vis.map((t, i) => ({ input: t.ops.map((o, j) => `${o}(${t.args[j].map(show).join(", ")})`).join(" → "), output: show(t.expected), explanation: p.explain?.[i] || "" }))
    : vis.map((t, i) => ({ input: params.map((k, j) => `${k} = ${show(t.args[j])}`).join(", "), output: show(t.expected), explanation: p.explain?.[i] || "" }));
  return {
    id: p.id, n, title: p.title, alsoKnownAs: p.aka, leetcode: p.lc, difficulty: p.diff, pattern: p.pattern,
    statement: p.statement, examples, constraints: p.constraints || [], kind, entry, params,
    argTypes: p.argTypes || params.map(() => "json"), returnType: p.returnType || "json", compare: p.compare || "exact",
    starter, tests: { visible: vis, hidden },
    solution: { idea: p.idea, time: p.time, space: p.space, walk: p.walk, code: { js: p.js.trim() + "\n", py: p.py.trim() + "\n" } },
  };
}

const all = [...PROBLEMS_A, ...PROBLEMS_B].map((p, i) => build(p, i + 1));
const file = { version: 1, note: "The Playground's first 56 problems — two per Atlas pattern, in draft's own words. Served once content/playground/approvals.json lists version 1.", problems: all };
const out = path.resolve("content/playground/problems-v1.json");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(file, null, 2) + "\n");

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
