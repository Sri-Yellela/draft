// ⭐ 47q · THE PLAYGROUND (cdx-03b) — the problems are WRITTEN CONTENT, never generated (D190: no model anywhere).
// content/playground/problems-vN.json holds them (the format: scripts/playground/checkProblems.mjs validates it and runs
// every solution against every test); content/playground/approvals.json lists the batches the owner approved — the decks'
// pattern (content/decks/approvals.json): an unapproved batch is a DRAFT, never served. A steady boot writes nothing — the
// files are read, cached, and the only table is the person's own progress (migration 285_playground_progress).
// ⛔ No code runs on the server: the runner is a browser worker (client/src/pages/playground/runner.js).
import fs from "node:fs";
import path from "node:path";
import { visibleCourses } from "../learn/atlasCourses.js";
import { atlasPatterns } from "../atlas/atlasTeachLinks.js";

export const PLAYGROUND_DIR = path.resolve("content/playground");
const FILE = /^problems-v(\d+)\.json$/;
export const LANGUAGES = Object.freeze(["js", "py"]);
export const DIFFICULTIES = Object.freeze(["easy", "medium", "hard"]);
const MAX_CODE = 20000;

let cache = null;
const safe = (fn, dflt) => { try { return fn(); } catch { return dflt; } };

/** Every batch on disk with its approval: [{ version, approved, problems }]. Cached; tests reset with _resetPlayground. */
export function playgroundBatches({ dir = PLAYGROUND_DIR } = {}) {
  if (cache && cache.dir === dir) return cache.batches;
  const approvals = safe(() => JSON.parse(fs.readFileSync(path.join(dir, "approvals.json"), "utf8")).approved || {}, {});
  const files = safe(() => fs.readdirSync(dir).filter(f => FILE.test(f)).sort((a, b) => +a.match(FILE)[1] - +b.match(FILE)[1]), []);
  const batches = files.map(f => {
    const b = safe(() => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")), null);
    const version = +f.match(FILE)[1];
    return { version, file: f, approved: !!approvals[String(version)], problems: Array.isArray(b?.problems) ? b.problems : [] };
  });
  cache = { dir, batches };
  return batches;
}

/** The problems a person may see: approved batches only (or every batch when drafts are asked for — Admin's preview). */
export function playgroundProblems({ drafts = false, dir } = {}) {
  const seen = new Set(), out = [];
  for (const b of playgroundBatches({ dir })) {
    if (!b.approved && !drafts) continue;
    for (const p of b.problems) if (p?.id && !seen.has(p.id)) { seen.add(p.id); out.push({ ...p, draft: !b.approved }); }
  }
  return out.sort((a, b) => (a.n ?? 999) - (b.n ?? 999));
}

/** ⭐ 47s P4: the list a person browses — a v1 item superseded by its scenario rewrite is left out (it still opens by address). */
export function listedProblems(opts) {
  const all = playgroundProblems(opts), ids = new Set(all.map(p => p.id));
  return all.filter(p => !p.supersededBy || !ids.has(p.supersededBy));
}

/** ⭐ 47s P4: the upskilling paths (content/playground/paths.json) with each stop's served items, easiest first. */
const DIFF_ORDER = { easy: 0, medium: 1, hard: 2 };
export function playgroundPaths({ drafts = false, dir = PLAYGROUND_DIR } = {}) {
  const paths = safe(() => JSON.parse(fs.readFileSync(path.join(dir, "paths.json"), "utf8")).paths, []) || [];
  const names = Object.fromEntries((safe(() => JSON.parse(fs.readFileSync(path.join(dir, "concepts.json"), "utf8")).concepts, []) || []).map(c => [c.id, c.name]));
  const list = listedProblems({ drafts, dir });
  return paths.map(p => ({
    id: p.id, kind: p.kind, role: p.role || null, name: p.name, line: p.line,
    stops: p.stops.map(c => ({ concept: c, name: names[c] || c,
      items: list.filter(q => (q.concepts || [q.pattern]).includes(c)).sort((a, b) => DIFF_ORDER[a.difficulty] - DIFF_ORDER[b.difficulty] || a.n - b.n).map(q => q.id) })),
  }));
}

/** The list row — no tests, no solution. */
export const problemRow = (p) => ({ id: p.id, n: p.n, title: p.title, difficulty: p.difficulty, pattern: p.pattern, format: p.format || null, draft: !!p.draft });

/** How many problems wait on the owner's approval (the page says so instead of showing an empty list as broken). */
export const draftCount = ({ dir } = {}) => playgroundBatches({ dir }).filter(b => !b.approved).reduce((n, b) => n + b.problems.length, 0);

/**
 * ⭐ 47s coverage · "Learn it in the Atlas" — the places that teach a problem, as { word, href, line }. The page used to link
 * /app/atlas/gazetteer/<concept>, an address the Gazetteer never had (its pattern pages are `pattern-<id>`), so every
 * problem's Atlas link said "no Gazetteer entry". Now: the course lessons that list this problem (or its v1 twin / rewrite)
 * in their `playground`, then each concept's Gazetteer pattern page (the Learn document's ATLAS, matched by name). A problem
 * with neither gets the Gazetteer itself — never a dead address.
 */
export function atlasEntriesFor(problem, { courses = visibleCourses(), base = "/app/atlas" } = {}) {
  const out = [], seen = new Set();
  const ids = new Set([problem.id, problem.supersededBy, problem.supersedes].filter(Boolean));
  for (const { course } of courses) {
    for (const l of (course.sections || []).flatMap(s => s.lessons || [])) {
      if (out.length >= 2) break;
      if (!(l.playground || []).some(id => ids.has(id))) continue;
      const href = `${base}/courses/${course.id}/${l.id}`;
      if (!seen.has(href)) { seen.add(href); out.push({ word: l.title.charAt(0).toLowerCase() + l.title.slice(1), href, line: `The lesson in ${course.title} that teaches it.` }); }
    }
  }
  for (const c of new Set([problem.pattern, ...(problem.concepts || [])])) {
    const p = atlasPatterns().get(c);
    if (!p) continue;
    const href = `${base}/gazetteer/pattern-${p.id}`;
    if (!seen.has(href)) { seen.add(href); out.push({ word: p.n.charAt(0).toLowerCase() + p.n.slice(1), href, line: p.line || "The idea this problem practises." }); }
  }
  return out.length ? out : [{ word: "the Gazetteer", href: `${base}/gazetteer`, line: "Look the idea up in the Atlas." }];
}

/**
 * ⭐ D210 P2 (47t) · a lesson's practice: the problems that teach what the lesson teaches. Two links, both written content:
 *   (1) a walk-through lesson (D204) that lists problems in its `playground` — the lesson itself, or one teaching the same term;
 *   (2) a Playground concept whose id, name or tag is one of the lesson's taught terms (the Atlas node's name or slug too).
 * `terms` are the lesson's taught terms as the circle resolves them ([{ term, slug, name }]). Pure; returns problem ids in the
 * list's order (easiest first within it) and the concepts that matched, by name.
 */
const normTerm = (s) => String(s || "").toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, " ").trim();
export function lessonPractice({ lessonId, terms = [], courses = visibleCourses(), list = listedProblems(), concepts = playgroundConcepts() }) {
  const words = new Set(terms.flatMap(t => [t?.term, t?.name, t?.slug]).map(normTerm).filter(Boolean));
  const slugs = new Set(terms.map(t => t?.slug).filter(Boolean));
  const fromCourse = new Set(), courseLesson = { hit: null };
  for (const { course } of courses) for (const l of (course.sections || []).flatMap(s => s.lessons || [])) {
    const own = l.id === lessonId, shared = (l.teaches || []).some(s => slugs.has(s));
    if (!own && !shared) continue;
    if (own && !courseLesson.hit) courseLesson.hit = { course: course.id, courseTitle: course.title, title: l.title };
    for (const id of l.playground || []) fromCourse.add(id);
  }
  const matched = concepts.filter(c => [c.id, c.name, ...(c.tags || [])].some(w => words.has(normTerm(w))));
  const ids = new Set(matched.map(c => c.id));
  const items = list.filter(p => fromCourse.has(p.id) || fromCourse.has(p.supersedes) || (p.concepts || [p.pattern]).some(c => ids.has(c)))
    .sort((a, b) => DIFF_ORDER[a.difficulty] - DIFF_ORDER[b.difficulty] || a.n - b.n);
  return { ids: items.map(p => p.id), concepts: matched.map(c => c.name), courseLesson: courseLesson.hit };
}
/** The Playground's concepts (content/playground/concepts.json): [{ id, name, tags }]. */
export function playgroundConcepts({ dir = PLAYGROUND_DIR } = {}) {
  return safe(() => JSON.parse(fs.readFileSync(path.join(dir, "concepts.json"), "utf8")).concepts, []) || [];
}

/** The person's progress by problem id. */
export function progressFor(db, userId) {
  if (userId == null) return {};
  const rows = safe(() => db.prepare(`SELECT problem_id, status, language, code_js, code_py, runs, solved_at, updated_at FROM playground_progress WHERE user_id = ?`).all(userId), []);
  return Object.fromEntries(rows.map(r => [r.problem_id, { status: r.status, language: r.language, code: { js: r.code_js, py: r.code_py }, runs: r.runs, solvedAt: r.solved_at, updatedAt: r.updated_at }]));
}

/**
 * One run or submit, recorded: attempted on the first run, solved once a submit passes every test (it stays solved). The
 * verdict comes from the person's own browser — this is practice, nothing is at stake, so it is taken as given.
 */
export function recordRun(db, userId, problemId, { language, code, solved = false, now = Math.floor(Date.now() / 1000) } = {}) {
  if (!playgroundProblems({ drafts: true }).some(p => p.id === problemId)) return { error: "no_problem" };
  if (!LANGUAGES.includes(language)) return { error: "bad_language" };
  // ⭐ 47q: the page keeps the person's code in their own browser and sends none (the board: "nothing you type leaves this
  // page"); a caller that does send it (≤ 20 kB) has it kept as before.
  if (code != null && (typeof code !== "string" || code.length > MAX_CODE)) return { error: "bad_code" };
  const col = language === "js" ? "code_js" : "code_py";
  db.prepare(`INSERT INTO playground_progress (user_id, problem_id, status, language, ${col}, runs, solved_at, updated_at)
      VALUES (?, ?, ?, ?, ?, 1, ?, ?)
    ON CONFLICT (user_id, problem_id) DO UPDATE SET language = excluded.language, ${col} = COALESCE(excluded.${col}, ${col}), runs = runs + 1,
      status = CASE WHEN status = 'solved' OR excluded.status = 'solved' THEN 'solved' ELSE 'attempted' END,
      solved_at = COALESCE(solved_at, excluded.solved_at), updated_at = excluded.updated_at`)
    .run(userId, problemId, solved ? "solved" : "attempted", language, code ?? null, solved ? now : null, now);
  return { progress: progressFor(db, userId)[problemId] };
}

export const _resetPlayground = () => { cache = null; };
