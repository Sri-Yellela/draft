// ⭐ D210 P4 (47t) · VOLUME I'S WALK-THROUGHS — the drawn, step-by-step lessons for From silicon to software, in D204's format
// (scripts/atlas/checkCourses.mjs validates them as it validates the courses). WRITTEN CONTENT, never generated (D190):
// content/atlas/volume/region-<n>.json, one course-shaped document per region whose lesson ids are the Volume lesson ids
// ("o3", "s1b" …). They are not a course of their own — the Courses list never shows them; a Volume lesson page reads its walk
// (GET /api/atlas/volume/:lesson/walk). A lesson whose walk-through already exists in a D204 course links that one instead
// (the plan: "the 11 that already exist are linked rather than duplicated"). Read once, cached; a steady boot writes nothing.
import fs from "node:fs";
import path from "node:path";
import { withDeepLesson, buildsOnOf, VOLUME_COURSE_ID } from "./deepLessons.js";   // ⭐ D210 P5: the layered lessons

export const VOLUME_WALKS_DIR = path.resolve("content/atlas/volume");
const FILE = /^region-[1-8](-[a-z0-9]+)?\.json$/;   // a region may come in parts (region-4-b.json) — smaller files
let cache = null;

/** The region documents on disk: [{ course }] — the shape visibleCourses() returns, so lessonPractice() can read them too. */
export function volumeWalkDocs({ dir = VOLUME_WALKS_DIR } = {}) {
  if (cache && cache.dir === dir) return cache.docs;
  let docs = [];
  try {
    docs = fs.readdirSync(dir).filter((f) => FILE.test(f)).sort()
      .map((f) => { try { return { course: JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) }; } catch { return null; } })
      .filter((d) => Array.isArray(d?.course?.sections));
  } catch { docs = []; }
  cache = { dir, docs, byId: null };
  return docs;
}

/** One Volume lesson's walk-through: { id, title, minutes, teaches, playground, steps } — null when none is written yet. */
export function volumeWalk(id, opts) {
  const docs = volumeWalkDocs(opts);
  if (!cache.byId) {
    cache.byId = new Map();
    for (const { course } of docs) for (const s of course.sections) for (const l of s.lessons || []) if (l?.id && Array.isArray(l.steps) && l.steps.length && !cache.byId.has(l.id)) cache.byId.set(l.id, l);
  }
  const l = withDeepLesson(VOLUME_COURSE_ID, cache.byId.get(String(id || "")));
  return l ? { id: l.id, title: l.title, minutes: l.minutes, teaches: l.teaches || [], playground: l.playground || [], depth: l.depth || null, builds_on: buildsOnOf(l.builds_on), names: l.names || [], steps: l.steps } : null;
}

/** How many Volume lessons have a written walk-through (Admin / the page's own count). */
export const volumeWalkCount = (opts) => { volumeWalk("", opts); return cache.byId.size; };

export const _resetVolumeWalks = () => { cache = null; };
