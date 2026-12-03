// ⭐ D210 P6 (47t, owner 12-03: "build steps 1 through 6") · IDEA 3 · THE A–Z MAP — every lesson of the A–Z sequence as a
// station (Volume I, then the six courses in COURSE_ORDER), the lines between them the lessons' `builds_on`, the stations you
// have walked lit, "you are here" the first one you have not. Read from the same files the lessons are (deepLessons.js,
// the course JSON, Volume I's sequence) and the person's lesson_progress rows; nothing is generated (D190).
// A Volume I walk-through records its place in lesson_progress too (course_id "silicon-to-software"), so its station lights.
import { atlasSequence, deepLessons, buildsOnOf, COURSE_ORDER, VOLUME_COURSE_ID } from "./deepLessons.js";
import { courseProgress, findCourse } from "./atlasCourses.js";
import { volumeWalk } from "./volumeWalks.js";

export const VOLUME_TITLE = "Volume I · From silicon to software";

/** { courses: [{ id, title, count, done }], stations: [{ key, course, lesson, title, layered, builds_on, done }], here } */
export function atlasMap(db, userId, opts = {}) {
  const seq = atlasSequence(opts), deep = deepLessons(opts);
  const titles = new Map(buildsOnOf(seq).map((x) => [x.key, x.title]));
  const mine = new Map([VOLUME_COURSE_ID, ...COURSE_ORDER].map((id) => [id, courseProgress(db, userId, id)]));
  const stations = seq.map((key) => {
    const [course, lesson] = key.split("/");
    const d = deep.get(key);
    return { key, course, lesson, title: titles.get(key) || lesson, layered: !!d, builds_on: (d?.builds_on || []).filter((k) => titles.has(k)),
      done: !!mine.get(course)?.[lesson]?.done };
  });
  const courses = [VOLUME_COURSE_ID, ...COURSE_ORDER].map((id) => {
    const of = stations.filter((s) => s.course === id);
    return { id, title: id === VOLUME_COURSE_ID ? VOLUME_TITLE : (findCourse(id, { drafts: true })?.course?.title || id), count: of.length, done: of.filter((s) => s.done).length };
  }).filter((c) => c.count);
  const here = userId == null ? null : (stations.find((s) => !s.done)?.key ?? null);
  return { courses, stations, here };
}

/** A Volume I walk-through's step walked (the course lesson's rule: the furthest step only grows; the last step = done). */
export function recordWalkStep(db, userId, lessonId, step, now = Math.floor(Date.now() / 1000)) {
  const walk = volumeWalk(lessonId);
  if (!walk) return { error: "no_lesson" };
  const n = walk.steps.length;
  if (!Number.isInteger(step) || step < 1 || step > n) return { error: "bad_step" };
  db.prepare(`INSERT INTO lesson_progress (user_id, course_id, lesson_id, step_reached, done_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT (user_id, course_id, lesson_id) DO UPDATE SET step_reached = MAX(step_reached, excluded.step_reached),
      done_at = COALESCE(done_at, excluded.done_at), updated_at = excluded.updated_at`)
    .run(userId, VOLUME_COURSE_ID, walk.id, step, step === n ? now : null, now);
  return { progress: courseProgress(db, userId, VOLUME_COURSE_ID)[walk.id] };
}
