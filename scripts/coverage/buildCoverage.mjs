// ⭐ 47s P4 — THE COVERAGE MAP (owner 12-01: "we just make sure the 2k problems are referred to to make sure we cover
// everything"). Reads the stored LeetCode reference index (content/playground/reference/leetcode-index.json — titles, slugs,
// difficulty, tags; no statements), the concept registry (content/playground/concepts.json), every Playground batch and the
// paths, and:
//   1. maps every reference problem to ONE concept — an item that lists its slug in `covers` wins; otherwise the first concept
//      (in the registry's order, most specific first) whose tags it carries; otherwise "untagged";
//   2. lands it on ONE draft item — the covering item, or the concept's served item nearest its difficulty — or marks it a gap;
//   3. writes docs/coverage/leetcode-reference.md (every reference problem, by concept) and content/playground/reference/
//      coverage.json (slug → concept, item), and regenerates docs/COVERAGE.md's measured blocks between
//      <!-- coverage:NAME --> … <!-- /coverage:NAME --> markers.
// Pure counting — no model (D190). Run after every content batch: node scripts/coverage/buildCoverage.mjs
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const DIFF = { E: "easy", M: "medium", H: "hard" }, RANK = { easy: 0, medium: 1, hard: 2 };

/** Pure: the map. `index` = the stored reference file, `concepts` = the registry list, `items` = every served item. */
// ⭐ 47t (owner 12-02: "leet code need not tag them, we can do it based off what the problems pertain to"): `ours` = our own tags
// (content/playground/reference/our-tags.json) for a problem LeetCode has not tagged — used only while its own list is empty;
// an entry may name a concept directly (one with no tags, like functions-and-closures).
export function coverageMap({ index, concepts, items, ours = {} }) {
  const col = Object.fromEntries(index.columns.map((c, i) => [c, i]));
  const byTag = new Map();
  concepts.forEach((c, order) => c.tags.forEach(t => { if (!byTag.has(t)) byTag.set(t, order); }));
  const coverer = new Map();
  for (const it of items) for (const slug of it.covers || []) if (!coverer.has(slug)) coverer.set(slug, it);
  const inConcept = (cid) => items.filter(it => (it.concepts || [it.pattern]).includes(cid));
  const rows = index.rows.map(r => {
    const slug = r[col.slug], difficulty = DIFF[r[col.difficulty]] || "medium";
    const own = (r[col.tags] || []).length ? null : ours[slug] || null;
    const tags = own?.tags || r[col.tags] || [];
    const direct = coverer.get(slug);
    let concept = direct ? (direct.concepts || [direct.pattern])[0] : null;
    if (!concept && own?.concept && concepts.some(c => c.id === own.concept)) concept = own.concept;
    if (!concept) { let best = Infinity; for (const t of tags) if (byTag.has(t) && byTag.get(t) < best) best = byTag.get(t); concept = best === Infinity ? "untagged" : concepts[best].id; }
    let item = direct || null;
    if (!item) {
      const pool = inConcept(concept);
      item = pool.sort((a, b) => Math.abs(RANK[a.difficulty] - RANK[difficulty]) - Math.abs(RANK[b.difficulty] - RANK[difficulty]) || (b.format === "scenario") - (a.format === "scenario") || a.n - b.n)[0] || null;
    }
    return { id: r[col.id], slug, title: r[col.title], difficulty, paid: !!r[col.paidOnly], tags, ourTags: !!own, walkccc: !!r[col.walkccc], concept, item: item?.id || null, how: direct ? "direct" : item ? "concept" : "gap", scenario: item?.format === "scenario" };
  });
  return rows;
}

const tally = (rows, key) => rows.reduce((m, r) => { const k = key(r); (m[k] ||= { total: 0, covered: 0, direct: 0, scenario: 0 }); m[k].total++; if (r.item) m[k].covered++; if (r.how === "direct") m[k].direct++; if (r.scenario) m[k].scenario++; return m; }, {});

function replaceBlock(md, name, body) {
  const a = `<!-- coverage:${name} -->`, b = `<!-- /coverage:${name} -->`;
  const i = md.indexOf(a), j = md.indexOf(b);
  if (i < 0 || j < 0) throw new Error(`docs/COVERAGE.md has no ${a} … ${b} block`);
  return md.slice(0, i + a.length) + "\n" + body.trim() + "\n" + md.slice(j);
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const read = (p) => JSON.parse(fs.readFileSync(path.resolve(p), "utf8"));
  const index = read("content/playground/reference/leetcode-index.json");
  const { concepts } = read("content/playground/concepts.json");
  const approved = read("content/playground/approvals.json").approved || {};
  const batches = fs.readdirSync("content/playground").filter(f => /^problems-v\d+\.json$/.test(f)).map(f => ({ v: +f.match(/\d+/)[0], ...read(`content/playground/${f}`) }));
  const every = batches.flatMap(b => b.problems.map(p => ({ ...p, batch: b.v, approved: !!approved[b.v] })));
  const items = every.filter(p => !p.supersededBy);
  const { paths } = read("content/playground/paths.json");
  const ours = fs.existsSync("content/playground/reference/our-tags.json") ? read("content/playground/reference/our-tags.json").tags || {} : {};
  const rows = coverageMap({ index, concepts, items, ours });
  const name = Object.fromEntries(concepts.map(c => [c.id, c]));
  const byConcept = tally(rows, r => r.concept), byDiff = tally(rows, r => r.difficulty);
  const covered = rows.filter(r => r.item).length, direct = rows.filter(r => r.how === "direct").length, scen = rows.filter(r => r.scenario).length;
  const pct = (a, b) => (b ? `${Math.round((a / b) * 1000) / 10} %` : "—");

  fs.writeFileSync("content/playground/reference/coverage.json", JSON.stringify({ note: "Generated by scripts/coverage/buildCoverage.mjs — slug → [concept, draft item or null, how]. Do not edit by hand.", built: new Date().toISOString().slice(0, 10), map: Object.fromEntries(rows.map(r => [r.slug, [r.concept, r.item, r.how]])) }).replace(/\],"/g, '],\n"') + "\n");

  // the full reference list, by concept
  const ref = ["# LeetCode reference set → draft coverage", "", `> Generated by \`node scripts/coverage/buildCoverage.mjs\` from the stored index (${index.total} problems, fetched ${index.fetched}). Titles and tags only — no statements. **direct** = a draft item names this problem in \`covers\`; **concept** = landed on the concept's nearest-difficulty item; **gap** = its concept has no served item yet. ⓦ = github.com/walkccc/LeetCode (MIT) has a reference solution, used only to cross-check draft's tests. 🔒 = LeetCode Premium.`, ""];
  const order = [...concepts.map(c => c.id), "untagged"];
  for (const cid of order) {
    const list = rows.filter(r => r.concept === cid);
    if (!list.length) continue;
    const t = byConcept[cid];
    ref.push(`## ${name[cid]?.name || "Untagged (no topic tags on LeetCode yet)"} — \`${cid}\` · ${t.covered} / ${t.total} landed${name[cid]?.playground === false ? ` · taught by ${name[cid].taughtBy}` : ""}`, "", "| # | Problem | Diff | Draft item | How |", "|---|---|---|---|---|");
    for (const r of list) ref.push(`| ${r.id} | ${r.title}${r.paid ? " 🔒" : ""}${r.walkccc ? " ⓦ" : ""} | ${r.difficulty[0].toUpperCase()} | ${r.item ? `\`${r.item}\`` : "—"} | ${r.how} |`);
    ref.push("");
  }
  fs.mkdirSync("docs/coverage", { recursive: true });
  fs.writeFileSync("docs/coverage/leetcode-reference.md", ref.join("\n"));

  // the measured blocks in docs/COVERAGE.md
  const mdRaw = fs.readFileSync("docs/COVERAGE.md", "utf8"), mdCrlf = mdRaw.includes("\r\n");
  let md = mdRaw.split("\r\n").join("\n");
  const itemsOf = (cid) => items.filter(p => (p.concepts || [p.pattern]).includes(cid));
  // ⭐ 47s coverage run (12-02): ⭐ deep = covered AND ≥ 5 scenario items, ≥ 2 of them combinations (the item teaches another concept too)
  const status = (cid) => { const its = itemsOf(cid), sc = its.filter(p => p.format === "scenario"), d = new Set(sc.map(p => p.difficulty)); if (name[cid]?.playground === false) return "📘 course, not runnable"; if (!its.length) return "⬜ none"; if (sc.length >= 3 && d.size === 3) return sc.length >= 5 && sc.filter(p => (p.concepts || []).length > 1).length >= 2 ? "⭐ deep" : "🟢 covered"; return `🟡 ${its.length} item${its.length === 1 ? "" : "s"}${sc.length ? ` (${sc.length} scenario)` : " (v1 format)"}`; };
  md = replaceBlock(md, "concepts", ["| Concept id | Domain | Name | draft items | Reference problems landed | Status |", "|---|---|---|---|---|---|",
    ...concepts.map(c => `| \`${c.id}\` | ${c.domain} | ${c.name} | ${itemsOf(c.id).map(p => `#${p.n}`).join(", ") || "—"} | ${byConcept[c.id] ? `${byConcept[c.id].covered} / ${byConcept[c.id].total}` : "0"} | ${status(c.id)} |`)].join("\n"));
  const domains = [...new Set(concepts.map(c => c.domain))];
  md = replaceBlock(md, "domains", ["| Domain | Concepts | With items | Scenario items | Reference landed |", "|---|---|---|---|---|",
    ...domains.map(d => { const cs = concepts.filter(c => c.domain === d); const ref2 = cs.reduce((a, c) => [a[0] + (byConcept[c.id]?.covered || 0), a[1] + (byConcept[c.id]?.total || 0)], [0, 0]); return `| ${d} | ${cs.length} | ${cs.filter(c => itemsOf(c.id).length).length} | ${new Set(cs.flatMap(c => itemsOf(c.id).filter(p => p.format === "scenario").map(p => p.id))).size} | ${ref2[0]} / ${ref2[1]} |`; }),
    "| System design · distributed systems · operations · behavioural | — | — | — | the course library (§3c — not LeetCode-shaped) |"].join("\n"));
  // ⭐ 47s P2 — the course library: every course, its groups, how much is written
  const courseDir = "content/atlas/courses", capp = read(`${courseDir}/approvals.json`).approved || {};
  const lib = fs.existsSync("content/atlas/library-groups.json") ? read("content/atlas/library-groups.json").groups : [];
  const courses = fs.readdirSync(courseDir).filter(f => f.endsWith(".json") && f !== "approvals.json").map(f => read(`${courseDir}/${f}`));
  md = replaceBlock(md, "courses", ["| Course | Groups | Sections | Lessons | Walkable | Words it teaches | Approved |", "|---|---|---|---|---|---|---|",
    ...courses.map(c => { const ls = c.sections.flatMap(s => s.lessons); return `| ${c.title} (\`${c.id}\`) | ${lib.filter(g => g.courses.includes(c.id)).map(g => g.title).join(" · ") || "—"} | ${c.sections.length} | ${ls.length} | ${ls.filter(l => l.steps.length).length} | ${new Set(ls.flatMap(l => l.teaches)).size} | ${capp[c.id] ? `✅ ${capp[c.id].by}` : "draft"} |`; })].join("\n"));
  md = replaceBlock(md, "paths", ["| Path | Kind | Stops | Stops with an item | Items |", "|---|---|---|---|---|",
    ...paths.map(p => { const st = p.stops.map(itemsOf); return `| ${p.name} (\`${p.id}\`) | ${p.kind} | ${p.stops.length} | ${st.filter(x => x.length).length} | ${new Set(st.flat().map(x => x.id)).size} |`; })].join("\n"));
  // ⭐ 47s coverage run (12-02) · §3 by role and §4 by skill, generated: a role's concepts are its path's stops (content/playground/
  // paths.json); a skill is a concept, with its served items per difficulty
  const roleList = fs.existsSync("content/atlas/roles.json") ? Object.keys(read("content/atlas/roles.json").roles || {}).map((id) => ({ id })) : [];   // { family id → its job titles }
  const pathFor = (rid) => paths.find(p => p.role === rid) || null, tier = paths.find(p => p.kind === "tier");
  const roleRow = (label, p) => { if (!p) return `| ${label} | — | — | — | — | ➡ the Playground's **Checks** (the role's 3-minute audit) — no coding path (agent's pick 12-02, D209 (c)) |`; const st = p.stops.map(status); return `| ${label} | ${p.stops.length} | ${st.filter(s => /🟢|⭐/.test(s)).length} | ${st.filter(s => /🟡/.test(s)).length} | ${st.filter(s => /⬜|📘/.test(s)).length} | ${p.name} (\`${p.id}\`) |`; };
  if (md.includes("<!-- coverage:roles -->")) md = replaceBlock(md, "roles", ["| Role | Concepts needed | Covered 🟢/⭐ | Thin 🟡 | Missing ⬜ / course | Path |", "|---|---|---|---|---|---|",
    roleRow("SDE II / IC4 (the FAAMG superset tier)", tier), ...roleList.map(r => roleRow(r.label || r.name || r.id, pathFor(r.id)))].join("\n"));
  if (md.includes("<!-- coverage:skills -->")) md = replaceBlock(md, "skills", ["| Skill | Concept id | Easy | Medium | Hard | Combinations | Status |", "|---|---|---|---|---|---|---|",
    ...concepts.map(c => { const sc = itemsOf(c.id).filter(p => p.format === "scenario"), n = (d) => sc.filter(p => p.difficulty === d).length; return `| ${c.name} | \`${c.id}\` | ${n("easy")} | ${n("medium")} | ${n("hard")} | ${sc.filter(p => (p.concepts || []).length > 1).length} | ${status(c.id)} |`; })].join("\n"));
  md = replaceBlock(md, "items", [`${every.length} items in ${batches.length} batches (${batches.map(b => `v${b.v} ${approved[b.v] ? `✅ ${approved[b.v].by}` : "draft"}`).join(" · ")}); ${every.filter(p => p.supersededBy).length} v1 items superseded by their scenario rewrite (listed, not served in the list).`, "",
    "| # | draft id | Concepts | Diff | Primary reference | Covers | Format | Batch |", "|---|---|---|---|---|---|---|---|",
    ...every.map(p => `| ${p.n} | \`${p.id}\`${p.supersededBy ? ` → \`${p.supersededBy}\`` : ""} | ${(p.concepts || [p.pattern]).map(c => `\`${c}\``).join(" ")} | ${p.difficulty} | \`${p.leetcode}\` | ${(p.covers || []).length} | ${p.format === "scenario" ? "scenario" : "v1 statement"} | v${p.batch} ${p.approved ? "✅" : "draft"} |`)].join("\n"));
  md = replaceBlock(md, "reference", ["| Measure | Value |", "|---|---|",
    `| Reference problems in the snapshot | ${index.total} (fetched ${index.fetched}; ${rows.filter(r => r.paid).length} Premium; ${rows.filter(r => r.walkccc).length} with a walkccc reference) |`,
    `| Landed on a draft item | ${covered} (${pct(covered, rows.length)}) |`,
    `| …named directly by an item's \`covers\` | ${direct} |`,
    `| …landed on a scenario-format item | ${scen} (${pct(scen, rows.length)}) |`,
    `| Gaps (concept has no served item) | ${rows.length - covered} — ${Object.entries(byConcept).filter(([, t]) => t.covered < t.total).map(([c, t]) => `\`${c}\` ${t.total - t.covered}`).join(" · ")} |`,
    `| By difficulty (landed / total) | ${["easy", "medium", "hard"].map(d => `${d} ${byDiff[d]?.covered || 0} / ${byDiff[d]?.total || 0}`).join(" · ")} |`,
    "", "Every reference problem, by concept: [`docs/coverage/leetcode-reference.md`](coverage/leetcode-reference.md); the machine map: `content/playground/reference/coverage.json`."].join("\n"));
  fs.writeFileSync("docs/COVERAGE.md", mdCrlf ? md.split("\n").join("\r\n") : md);
  console.log(`${rows.length} reference problems · ${covered} landed (${direct} direct, ${scen} on scenario items) · ${rows.length - covered} gaps`);
}
