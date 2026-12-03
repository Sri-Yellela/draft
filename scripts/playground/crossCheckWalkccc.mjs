// ⭐ 47t (the owner's pointer, 12-01: github.com/walkccc/LeetCode, MIT; 12-02: "do the coverage") · THE SECOND ORACLE.
// Our items' expected answers are written by draft and checked against draft's own solutions (checkProblems.mjs). This runs an
// INDEPENDENT solution — walkccc's Python for the item's `leetcode` problem — against the same tests, through the same harness
// (shared/playgroundHarness.js PY_HARNESS), so a wrong expected answer of ours shows up as a disagreement.
//   · walkccc's code is a REFERENCE only: fetched to tmp/walkccc/ (untracked), never copied into the repo or served.
//   · Each item runs in its own `python -I` child with a time limit (third-party code, isolated from the repo's modules).
//   · Its `class Solution` is called through a wrapper named as our entry: def <entry.py>(*a): return Solution().<method>(*a).
//   · Comparable only where the item kept the problem's own signature (arity) and isn't a design item; the rest are listed.
//   · A disagreement is a REVIEW item, never an automatic change: a scenario item may legitimately ask for something else
//     (an order, a tie-break), so each one is read before any expected answer moves.
// Writes docs/coverage/walkccc-crosscheck.md. Usage: node scripts/playground/crossCheckWalkccc.mjs [--offline]
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { PY_HARNESS } from "../../shared/playgroundHarness.js";

const CACHE = path.resolve("tmp/walkccc");
const RAW = "https://raw.githubusercontent.com/walkccc/LeetCode/main/solutions";
const PRELUDE = [
  // the star imports first, the modules after: `from bisect import *` would otherwise leave `bisect` the function, and
  // walkccc calls bisect.bisect_left
  "from typing import *", "from collections import *", "from heapq import *", "from bisect import *", "from functools import *",
  "from itertools import *", "from math import *",
  "import collections, heapq, bisect, math, itertools, functools, string, re, operator", "inf = float('inf')",
].join("\n");

const read = (p) => JSON.parse(fs.readFileSync(path.resolve(p), "utf8"));

/** Disagreements read by hand (47t, 12-02) — each one's verdict; a NEW disagreement has none and stays a review item. */
export const REVIEWED = {
  "longest-repeated-passage": "reshaped: ours returns the LENGTH (0 when none), walkccc the substring",
  "deploy-order": "reshaped: `[a, b]` means b needs a (LeetCode's pair is the other way) and the scenario pins the lowest-number tie-break",
  "routes-around-roadworks": "reshaped: the grid is strings of `.` / `#`, not 0 / 1",
  "both-ends-playlist": "reshaped: ours returns the reordered list; walkccc reorders a linked list in place and returns None",
  "stakes-on-one-line": "ours checked by hand on every test (e.g. the axis case [[0,0],[0,1],[0,2],[1,0],[2,0]] is 3 — two lines of 3)",
  "first-badge-seen-twice": "reshaped: ours returns the first repeated badge, walkccc a yes / no",
  "best-run-of-days": "reshaped: ours returns the best k-day TOTAL, walkccc the average",
  "take-one-two-or-three": "reshaped: the players are \"first\" / \"second\", not Alice / Bob",
  "an-unknown-alphabet": "reshaped: the statement pins the alphabetically smallest valid order; LeetCode accepts any",
};
/** walkccc's Python file for a problem id, from the repo's tree: solutions/<id>. <Title>/<id>.py (no zero padding; the title
 *  folder is walkccc's own spelling, so it is looked up by id, never built from our index's title). */
export function walkcccPathFrom(paths, id) {
  const pre = `solutions/${Number(id)}. `, file = `/${Number(id)}.py`;
  const hit = paths.find((x) => x.startsWith(pre) && x.endsWith(file) && x.split("/").length === 3);
  return hit ? hit.slice("solutions/".length) : null;
}

async function treePaths(offline) {
  const file = path.join(CACHE, "_tree.json");
  if (!fs.existsSync(file)) {
    if (offline) return [];
    const res = await fetch("https://api.github.com/repos/walkccc/LeetCode/git/trees/main?recursive=1", { headers: { "user-agent": "playground-crosscheck" } });
    if (res.status !== 200) throw new Error(`walkccc tree: HTTP ${res.status}`);
    fs.mkdirSync(CACHE, { recursive: true });
    fs.writeFileSync(file, await res.text());
  }
  return JSON.parse(fs.readFileSync(file, "utf8")).tree.map((x) => x.path);
}

/** The public method a `class Solution` exposes (its first non-underscore def), or null. */
export function solutionMethod(code) {
  const cls = /class\s+Solution\b[^\n]*:\n([\s\S]*)/.exec(String(code || ""));
  if (!cls) return null;
  const m = /^\s+def\s+([A-Za-z]\w*)\s*\(\s*self\b([^)]*)\)/m.exec(cls[1]);
  if (!m) return null;
  const arity = m[2].split(",").map((x) => x.trim()).filter((x) => x && !x.startsWith("*")).length;
  return { name: m[1], arity };
}

/** The wrapped program for our harness: walkccc's code + a function under our item's Python entry name. */
export const wrapped = (code, entryPy, method) => `${PRELUDE}\n${code}\n\ndef ${entryPy}(*a):\n    r = Solution().${method}(*a)\n    return list(r) if hasattr(r, "__next__") or isinstance(r, (type({}.values()), type({}.keys()))) else r\n`;

async function fetchCached(rel, offline) {
  const file = path.join(CACHE, rel.replace(/[\\/:*?"<>|]/g, "_"));
  if (fs.existsSync(file)) return fs.readFileSync(file, "utf8");
  if (offline) return null;
  const res = await fetch(`${RAW}/${rel.split("/").map(encodeURIComponent).join("/")}`, { headers: { "user-agent": "playground-crosscheck" } });
  if (res.status !== 200) return null;
  const text = await res.text();
  fs.mkdirSync(CACHE, { recursive: true });
  fs.writeFileSync(file, text);
  return text;
}

async function main() {
  const offline = process.argv.includes("--offline");
  const index = read("content/playground/reference/leetcode-index.json");
  const col = Object.fromEntries(index.columns.map((c, i) => [c, i]));
  const bySlug = new Map(index.rows.map((r) => [r[col.slug], r]));
  const batches = fs.readdirSync("content/playground").filter((f) => /^problems-v\d+\.json$/.test(f));
  const items = batches.flatMap((f) => read(`content/playground/${f}`).problems).filter((p) => !p.supersededBy);
  const tree = await treePaths(offline);
  const out = { agree: [], disagree: [], error: [], skipped: [] };
  for (const p of items) {
    const row = bySlug.get(p.leetcode);
    if (p.kind === "design") { out.skipped.push({ p, why: "a design item (a sequence of calls)" }); continue; }
    if (!row || !row[col.walkccc]) { out.skipped.push({ p, why: "no walkccc solution for its problem" }); continue; }
    const rel = walkcccPathFrom(tree, row[col.id]);
    if (!rel) { out.skipped.push({ p, why: "no Python solution in walkccc's tree for its id" }); continue; }
    const code = await fetchCached(rel, offline);
    if (!code) { out.skipped.push({ p, why: "walkccc's file not found at the expected path" }); continue; }
    const m = solutionMethod(code);
    if (!m) { out.skipped.push({ p, why: "no class Solution method" }); continue; }
    if (m.arity !== (p.params || []).length) { out.skipped.push({ p, why: `a different signature (${m.arity} vs our ${(p.params || []).length} arguments) — the scenario reshaped it` }); continue; }
    const tests = [...(p.tests?.visible || []), ...(p.tests?.hidden || [])];
    const prog = PY_HARNESS + "\nimport sys\nitem = json.loads(sys.stdin.read())\nprint(json.dumps(_run(item['problem'], item['code'], item['tests'])))\n";
    const r = spawnSync("python", ["-I", "-c", prog], { input: JSON.stringify({ problem: p, code: wrapped(code, p.entry.py, m.name), tests }), encoding: "utf8",
      timeout: 30000, maxBuffer: 16 * 1024 * 1024, cwd: CACHE });
    if (r.status !== 0 || !r.stdout) { out.error.push({ p, why: (r.error?.code === "ETIMEDOUT" ? "timed out" : String(r.stderr || r.error || "no output").trim().split("\n").pop()).slice(0, 160) }); continue; }
    const res = JSON.parse(r.stdout.trim().split(/\r?\n/).pop());
    const errs = res.filter((x) => x.error), wrong = res.filter((x) => !x.ok && !x.error);
    if (!errs.length && !wrong.length) out.agree.push({ p, n: res.length });
    else if (wrong.length) out.disagree.push({ p, wrong: wrong.slice(0, 3), n: res.length, bad: wrong.length });
    else out.error.push({ p, why: errs[0].error.slice(0, 160) });
    await new Promise((s) => setTimeout(s, 60));
  }
  const line = (x) => `| \`${x.p.id}\` | [${x.p.leetcode}](https://leetcode.com/problems/${x.p.leetcode}/) |`;
  const md = [
    "# The walkccc cross-check (the second oracle)", "",
    `Generated by \`scripts/playground/crossCheckWalkccc.mjs\` on ${new Date().toISOString().slice(0, 10)} — walkccc/LeetCode (MIT) run against our items' tests as an independent solution. A reference only: never copied or served. A disagreement is reviewed by hand before any expected answer changes (a scenario may ask for a different order or tie-break).`, "",
    `**${items.length} served items:** ${out.agree.length} agree · ${out.disagree.length} disagree · ${out.error.length} could not run · ${out.skipped.length} not comparable.`, "",
    `## Disagree — ${out.disagree.filter((x) => !REVIEWED[x.p.id]).length} not yet reviewed`, "", "| Item | Problem | Tests that differ | First difference | Verdict |", "|---|---|---|---|---|",
    ...out.disagree.map((x) => `${line(x)} ${x.bad} of ${x.n} | walkccc ${JSON.stringify(x.wrong[0].got).slice(0, 80)} · ours ${JSON.stringify(x.wrong[0].expected).slice(0, 80)} | ${REVIEWED[x.p.id] || "⚠ REVIEW"} |`),
    "", "## Could not run", "", "| Item | Problem | Why |", "|---|---|---|",
    ...out.error.map((x) => `${line(x)} ${String(x.why).replace(/\|/g, "\\|")} |`),
    "", "## Not comparable", "", "| Item | Problem | Why |", "|---|---|---|",
    ...out.skipped.map((x) => `${line(x)} ${x.why} |`),
    "", "## Agree", "", out.agree.map((x) => `\`${x.p.id}\``).join(" · "), "",
  ].join("\n");
  fs.mkdirSync("docs/coverage", { recursive: true });
  fs.writeFileSync("docs/coverage/walkccc-crosscheck.md", md);
  console.log(`${items.length} items · ${out.agree.length} agree · ${out.disagree.length} disagree · ${out.error.length} error · ${out.skipped.length} not comparable`);
}

if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) main();
