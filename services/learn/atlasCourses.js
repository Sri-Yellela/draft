// ⭐ 47q · D204 ATLAS COURSES (owner 11-29: "approved, go with your recs on the courses questions"). A course is WRITTEN
// CONTENT — content/atlas/courses/<course-id>.json (format below; scripts/atlas/checkCourses.mjs validates it) — never
// generated (D190). content/atlas/courses/approvals.json lists the courses the owner approved (the decks' pattern): an
// unapproved course is a DRAFT, served only to an admin's preview. A steady boot writes nothing — the files are read and
// cached; the only table is the person's own place in each lesson (migration 287_lesson_progress).
// Done = every step walked (the owner's answer (4)); a lesson's check question never gates.
//
// { id, title, region, line, version, sections: [{ n, id, title, line, lessons: [{ id, title, minutes, teaches: [slug],
//   playground: [problem id], steps: [{ title, tag, say: [..], callout?: { kicker, text }, scene: { primitive, state },
//   code: { lines: [..], lit: [n] } }] }] }] }   — a lesson with steps: [] is listed (a title), not yet walkable.
import fs from "node:fs";
import path from "node:path";
import { withDeep, buildsOnOf } from "./deepLessons.js";   // ⭐ D210 P5: a layered lesson replaces the steps it names

export const COURSES_DIR = path.resolve("content/atlas/courses");
export const PRIMITIVES = Object.freeze(["slots", "array", "stack", "queue", "tree", "heap", "graph", "grid", "bars"]);
const ID = /^[a-z0-9][a-z0-9-]{0,80}$/;

let cache = null;
const safe = (fn, dflt) => { try { return fn(); } catch { return dflt; } };

/** Every course on disk: [{ course, approved }]. Cached; tests reset with _resetCourses. */
// deepDir: where the layered lessons are read from (a test points it at an empty folder to pin the built course's own steps)
export function courseFiles({ dir = COURSES_DIR, deepDir } = {}) {
  if (cache && cache.dir === dir && cache.deepDir === deepDir) return cache.list;
  const approvals = safe(() => JSON.parse(fs.readFileSync(path.join(dir, "approvals.json"), "utf8")).approved || {}, {});
  const list = safe(() => fs.readdirSync(dir).filter(f => f.endsWith(".json") && f !== "approvals.json").sort(), [])
    .map(f => safe(() => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")), null))
    .filter(c => c && ID.test(String(c.id || "")) && Array.isArray(c.sections))
    .map(course => ({ course: withDeep(course, deepDir ? { dir: deepDir } : undefined), approved: !!approvals[course.id] }));
  cache = { dir, deepDir, list };
  return list;
}

/** ⭐ 47s P2 — the library's groups (content/atlas/library-groups.json): each group fans out to courses (only the ones a
 *  person may see) and, where it fits, a Playground path. A group with no visible course is left out. */
export const LIBRARY_GROUPS_FILE = path.resolve("content/atlas/library-groups.json");
export function libraryGroups({ drafts = false, dir, file = LIBRARY_GROUPS_FILE } = {}) {
  const groups = safe(() => JSON.parse(fs.readFileSync(file, "utf8")).groups, []) || [];
  const seen = new Set(visibleCourses({ drafts, dir }).map(c => c.course.id));
  return groups.map(g => ({ id: g.id, kind: g.kind, title: g.title, line: g.line || "", path: g.path || null, courses: (g.courses || []).filter(id => seen.has(id)) }))
    .filter(g => g.courses.length);
}

export const visibleCourses = ({ drafts = false, dir, deepDir } = {}) => courseFiles({ dir, deepDir }).filter(c => c.approved || drafts);
export const findCourse = (id, opts) => visibleCourses(opts).find(c => c.course.id === id) || null;

/** The person's progress in one course: { lessonId: { step, done } }. */
export function courseProgress(db, userId, courseId) {
  if (userId == null) return {};
  const rows = safe(() => db.prepare(`SELECT lesson_id, step_reached, done_at FROM lesson_progress WHERE user_id = ? AND course_id = ?`).all(userId, courseId), []);
  return Object.fromEntries(rows.map(r => [r.lesson_id, { step: r.step_reached, done: r.done_at != null }]));
}

const lessonRow = (l, mine) => ({ id: l.id, title: l.title, minutes: l.minutes ?? null, steps: (l.steps || []).length,
  teaches: l.teaches || [], playground: l.playground || [], step: mine?.step ?? 0, done: !!mine?.done });

/** The contents page (AtlasCourse): sections → lessons with your state, done / total per section. */
export function courseOutline(db, userId, entry) {
  const c = entry.course, mine = courseProgress(db, userId, c.id);
  const sections = c.sections.map(s => {
    const lessons = (s.lessons || []).map(l => lessonRow(l, mine[l.id]));
    return { n: s.n, id: s.id, title: s.title, line: s.line || "", lessons, done: lessons.filter(l => l.done).length, total: lessons.length };
  });
  return { id: c.id, title: c.title, region: c.region || null, kicker: c.kicker || null, line: c.line || "", draft: !entry.approved, sections,
    done: sections.reduce((n, s) => n + s.done, 0), total: sections.reduce((n, s) => n + s.total, 0) };
}

/** One lesson (AtlasLesson): its steps, where it sits, the lessons either side, your place. */
export function courseLesson(db, userId, entry, lessonId) {
  const c = entry.course, flat = [];
  for (const s of c.sections) for (const l of s.lessons || []) flat.push({ s, l });
  const i = flat.findIndex(x => x.l.id === lessonId);
  if (i < 0) return null;
  const { s, l } = flat[i], mine = courseProgress(db, userId, c.id)[l.id];
  const near = (x) => x ? { id: x.l.id, title: x.l.title, ready: (x.l.steps || []).length > 0 } : null;
  return { course: { id: c.id, title: c.title, region: c.region || null }, section: { n: s.n, id: s.id, title: s.title },
    lesson: { ...lessonRow(l, mine), depth: l.depth || null, builds_on: buildsOnOf(l.builds_on), names: l.names || [], steps: l.steps || [] }, prev: near(flat[i - 1]), next: near(flat[i + 1]), draft: !entry.approved };
}

/** A step walked: the furthest step reached only grows; reaching the last step marks the lesson done (idempotent). */
export function recordStep(db, userId, entry, lessonId, step, now = Math.floor(Date.now() / 1000)) {
  const at = courseLesson(db, null, entry, lessonId);
  if (!at) return { error: "no_lesson" };
  const n = at.lesson.steps.length;
  if (!n) return { error: "not_ready" };
  if (!Number.isInteger(step) || step < 1 || step > n) return { error: "bad_step" };
  db.prepare(`INSERT INTO lesson_progress (user_id, course_id, lesson_id, step_reached, done_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT (user_id, course_id, lesson_id) DO UPDATE SET step_reached = MAX(step_reached, excluded.step_reached),
      done_at = COALESCE(done_at, excluded.done_at), updated_at = excluded.updated_at`)
    .run(userId, entry.course.id, lessonId, step, step === n ? now : null, now);
  return { progress: courseProgress(db, userId, entry.course.id)[lessonId] };
}

export const _resetCourses = () => { cache = null; };
