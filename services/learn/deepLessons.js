// ⭐ D210 P5 (47t) · THE LAYERED LESSONS — every lesson rewritten to be understood from nothing (owner 12-02: "the lessons
// dont make sense, no real depth or explanation … explaining it by breaking it down to a molecular level such that a child
// could understand it and then add the science and math to it to make it whole, do this for all the lessons and do in a
// sequence so that the user when they follow this sequence they will learn from A to Z").
//
// WRITTEN CONTENT, never generated (D190): content/atlas/deep/<course>/<lesson>.json, one lesson each —
//   { course, lesson, depth: "layered", builds_on: ["<course>/<lesson>", …], steps: [step …] }
// A step is D204's step plus `layer` — "plain" (the idea in everyday words, from its smallest parts) → "science" (what the
// real thing does, named with its real words) → "math" (the numbers: `math: { lines }`, a worked example) → "whole" (the
// idea put back together, and where it leads). `code` is optional in a layered lesson. scripts/atlas/checkCourses.mjs
// validates them (deepProblems); `builds_on` must name lessons EARLIER in the A–Z sequence (atlasSequence()).
//
// An overlay, not an edit: the course files are written by their build scripts (buildDsaCourse.mjs, coursesIC4.mjs) and
// Volume I's walks by hand, so a layered lesson REPLACES the steps it names when it is read (withDeep). Read once, cached.
import fs from "node:fs";
import path from "node:path";

export const DEEP_DIR = path.resolve("content/atlas/deep");
export const LEARN_SEQUENCE_FILE = path.resolve("content/learn/silicon-to-software.json");
export const VOLUME_COURSE_ID = "silicon-to-software";
/** The six courses after Volume I, in the order they are meant to be taken (foundations → code → design → systems → running it → you). */
export const COURSE_ORDER = Object.freeze(["data-structures-and-algorithms", "object-oriented-design", "system-design",
  "distributed-systems-basics", "operational-excellence", "behavioural-stories"]);
const KEY = /^[a-z0-9-]+\/[a-z0-9-]+$/i;

let cache = null;
const safe = (fn, dflt) => { try { return fn(); } catch { return dflt; } };

// ⭐ D210 P6 (idea 1, "one picture that zooms in"): a lesson may pair its plain words with the real names they become —
// names: [["seat", "index"], ["where the row starts", "base address"]] — the player shows the pair as the layer deepens
const namesOf = (x) => (Array.isArray(x) ? x.filter((p) => Array.isArray(p) && p.length === 2 && p.every((w) => typeof w === "string" && w.trim())).slice(0, 8) : []);

/** Every layered lesson on disk → Map("<course>/<lesson>" → { builds_on, steps }). */
export function deepLessons({ dir = DEEP_DIR } = {}) {
  if (cache && cache.dir === dir) return cache.map;
  const map = new Map();
  for (const course of safe(() => fs.readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort(), [])) {
    for (const f of safe(() => fs.readdirSync(path.join(dir, course)).filter((x) => x.endsWith(".json")).sort(), [])) {
      const doc = safe(() => JSON.parse(fs.readFileSync(path.join(dir, course, f), "utf8")), null);
      if (!doc || doc.course !== course || `${doc.lesson}.json` !== f || !Array.isArray(doc.steps) || !doc.steps.length) continue;
      map.set(`${course}/${doc.lesson}`, { builds_on: (doc.builds_on || []).filter((k) => KEY.test(k)), steps: doc.steps, names: namesOf(doc.names) });
    }
  }
  cache = { dir, map };
  return map;
}

/** A lesson with its layered version laid over it (the same object when there is none). */
export function withDeepLesson(courseId, lesson, opts) {
  const d = lesson?.id ? deepLessons(opts).get(`${courseId}/${lesson.id}`) : null;
  return d ? { ...lesson, depth: "layered", builds_on: d.builds_on, steps: d.steps, names: d.names } : lesson;
}

/** A whole course (D204 shape) with every layered lesson laid over it. */
export function withDeep(course, opts) {
  if (!course || !Array.isArray(course.sections)) return course;
  return { ...course, sections: course.sections.map((s) => ({ ...s, lessons: (s.lessons || []).map((l) => withDeepLesson(course.id, l, opts)) })) };
}

/** Volume I's lesson ids in the order the volume teaches them (its parts → phases → steps). */
export function volumeOrder({ file = LEARN_SEQUENCE_FILE } = {}) {
  const doc = safe(() => JSON.parse(fs.readFileSync(file, "utf8")), {});
  return (doc.PARTS || []).flatMap((p) => (p.phases || []).flatMap((ph) => (ph.steps || []).map((st) => st.id))).filter(Boolean);
}

/** THE A–Z SEQUENCE: Volume I's lessons, then each course's in its own order — ["<course>/<lesson>", …]. */
export function atlasSequence({ coursesDir = path.resolve("content/atlas/courses"), file } = {}) {
  const out = volumeOrder({ file }).map((id) => `${VOLUME_COURSE_ID}/${id}`);
  for (const id of COURSE_ORDER) {
    const c = safe(() => JSON.parse(fs.readFileSync(path.join(coursesDir, `${id}.json`), "utf8")), null);
    for (const s of c?.sections || []) for (const l of s.lessons || []) out.push(`${id}/${l.id}`);
  }
  return out;
}

let titles = null;
/** "<course>/<lesson>" keys → [{ key, title }] for a lesson's "Builds on" line (titles from Volume I's steps and the courses). */
export function buildsOnOf(keys = [], { coursesDir = path.resolve("content/atlas/courses"), file = LEARN_SEQUENCE_FILE } = {}) {
  if (!titles) {
    titles = new Map();
    const doc = safe(() => JSON.parse(fs.readFileSync(file, "utf8")), {});
    for (const p of doc.PARTS || []) for (const ph of p.phases || []) for (const st of ph.steps || []) if (st.id) titles.set(`${VOLUME_COURSE_ID}/${st.id}`, st.t || st.id);
    for (const id of COURSE_ORDER) {
      const c = safe(() => JSON.parse(fs.readFileSync(path.join(coursesDir, `${id}.json`), "utf8")), null);
      for (const s of c?.sections || []) for (const l of s.lessons || []) titles.set(`${id}/${l.id}`, l.title);
    }
  }
  // ⭐ D210 P6 (idea 3, "Remember…"): each earlier lesson's one-line reminder — the first sentence of its "whole" step
  return (keys || []).filter((k) => titles.has(k)).map((key) => ({ key, title: titles.get(key), recall: recallOf(key) }));
}

/** The first sentence of a layered lesson's "Putting it together" step (null when the lesson is not layered). */
export function recallOf(key, opts) {
  const whole = deepLessons(opts).get(key)?.steps?.find((st) => st.layer === "whole");
  const t = String(whole?.say?.[0] || "").trim();
  if (!t) return null;
  const m = t.match(/^.+?[.!?](?=\s+[A-Z(“"]|$)/);   // a full stop followed by a new sentence (not "2.58" or "e.g.")
  const one = m ? m[0] : t;
  return one.length <= 240 ? one : `${one.slice(0, one.lastIndexOf(" ", 236))} …`;
}

export const _resetDeep = () => { cache = null; titles = null; };
