// ⭐ 47q · cdx-03b — checks content/playground/problems-v*.json: the shape of every problem, and every written solution
// (JavaScript in this process, Python through one `python` child) against EVERY test, visible and hidden, through the same
// contract the browser runner uses (shared/playgroundHarness.js). Exits 1 on any problem. `--no-python` skips Python.
// `problemShape` is pure — test/playground47q.test.js imports it.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { runOneJs, PY_HARNESS } from "../../shared/playgroundHarness.js";

const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const TYPES = ["json", "list", "tree"], COMPARE = ["exact", "unordered", "unordered-deep", "float"];

export function problemShape(p) {
  const e = [], need = (ok, m) => { if (!ok) e.push(`${p?.id || "?"}: ${m}`); };
  need(KEBAB.test(p?.id || ""), "id kebab");
  need(Number.isInteger(p.n), "n");
  for (const k of ["title", "alsoKnownAs", "leetcode", "pattern"]) need(typeof p[k] === "string" && p[k], k);
  need(["easy", "medium", "hard"].includes(p.difficulty), "difficulty");
  need(Array.isArray(p.statement) && p.statement.length, "statement");
  need(Array.isArray(p.examples) && p.examples.length >= 1, "examples");
  need(["function", "design"].includes(p.kind), "kind");
  need(p.entry?.js && p.entry?.py, "entry js + py");
  need(Array.isArray(p.argTypes) && p.argTypes.every(t => TYPES.includes(t)), "argTypes");
  need(TYPES.includes(p.returnType), "returnType");
  need(COMPARE.includes(p.compare), "compare");
  need(p.starter?.js && p.starter?.py, "starter js + py");
  need(Array.isArray(p.tests?.visible) && p.tests.visible.length >= 1, "visible tests");
  need(Array.isArray(p.tests?.hidden) && p.tests.hidden.length >= 1, "hidden tests");
  need(Array.isArray(p.solution?.idea) && p.solution.time && p.solution.space && Array.isArray(p.solution.walk) && p.solution.walk.length, "solution idea / time / space / walk");
  need(p.solution?.code?.js && p.solution?.code?.py, "solution code js + py");
  need(Array.isArray(p.concepts) && p.concepts.length && p.concepts.every(c => KEBAB.test(c)), "concepts (ids from docs/COVERAGE.md §1)");
  need(Array.isArray(p.covers) && p.covers.length, "covers (reference slugs)");
  if (p.format === "scenario") {
    // ⭐ 47s P4 (owner 12-01): the scenario leads, never naming the idea; what it teaches opens with the solution
    need(Array.isArray(p.scenario) && p.scenario.length, "scenario");
    for (const k of ["learn", "realWorld", "foundations"]) need([].concat(p.teach?.[k] || []).join("").length > 20, `teach.${k}`);
    const told = [...(p.scenario || []), ...(p.statement || [])].join(" ");
    const hit = GIVEAWAYS.find(rx => rx.test(told));
    need(!hit, `the scenario / task names the idea (${hit})`);
  }
  return e;
}

/** Words that would name the idea before the person finds it (a scenario must arrive unlabelled). */
export const GIVEAWAYS = [/hash ?(map|table|set)/i, /\bheap\b/i, /priority queue/i, /\bstack\b/i, /\bdeque\b/i, /\btrie\b|prefix tree/i, /dynamic programming|\bDP\b|memoi[sz]/i,
  /breadth[- ]first|depth[- ]first|\bBFS\b|\bDFS\b/i, /\bgraph\b/i, /two pointers?/i, /sliding window/i, /dijkstra|bellman|floyd/i, /topolog/i, /union[- ]find|disjoint set/i,
  /\bgcd\b|greatest common divisor|euclid/i, /binary search/i, /backtrack/i, /greedy/i, /sweep line/i, /monotonic/i, /\brecursion\b/i];

/** Compile a JS solution in this process (our own written content only — never a person's code). */
export function compileJs(p, code) {
  // eslint-disable-next-line no-new-func
  return new Function(`${code}\nreturn ${p.entry.js};`)();
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const dir = path.resolve("content/playground");
  const files = fs.readdirSync(dir).filter(f => /^problems-v\d+\.json$/.test(f));
  const problems = files.flatMap(f => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")).problems);
  let bad = 0;
  const ids = new Set();
  for (const p of problems) {
    const errs = problemShape(p);
    if (ids.has(p.id)) errs.push(`${p.id}: id repeated`);
    ids.add(p.id);
    for (const m of errs) { console.log("  shape · " + m); bad++; }
    const tests = [...p.tests.visible, ...p.tests.hidden];
    const entry = compileJs(p, p.solution.code.js);
    tests.forEach((t, i) => {
      const r = runOneJs(p, entry, t);
      if (!r.ok) { bad++; console.log(`  js · ${p.id} test ${i + 1}: got ${JSON.stringify(r.got)} expected ${JSON.stringify(t.expected)} ${r.error || ""}`); }
    });
  }
  if (!process.argv.includes("--no-python")) {
    const payload = JSON.stringify(problems.map(p => ({ problem: { ...p, solution: undefined }, code: p.solution.code.py, tests: [...p.tests.visible, ...p.tests.hidden] })));
    const prog = PY_HARNESS + "\nimport sys\nfor item in json.loads(sys.stdin.read()):\n    print(json.dumps({'id': item['problem']['id'], 'results': _run(item['problem'], item['code'], item['tests'])}))\n";
    const r = spawnSync("python", ["-I", "-c", prog], { input: payload, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    if (r.status !== 0) { console.log("  python failed: " + (r.stderr || r.error)); bad++; }
    for (const line of (r.stdout || "").split(/\r?\n/).filter(Boolean)) {
      const { id, results } = JSON.parse(line);
      results.forEach((x, i) => { if (!x.ok) { bad++; console.log(`  py · ${id} test ${i + 1}: got ${JSON.stringify(x.got)} expected ${JSON.stringify(x.expected)} ${x.error || ""}`); } });
    }
  }
  const by = problems.reduce((m, p) => (m[p.difficulty] = (m[p.difficulty] || 0) + 1, m), {});
  console.log(`${problems.length} problems ${JSON.stringify(by)} · ${bad ? bad + " failure(s)" : "every solution passes every test in JS" + (process.argv.includes("--no-python") ? "" : " and Python")}`);
  process.exit(bad ? 1 : 0);
}
