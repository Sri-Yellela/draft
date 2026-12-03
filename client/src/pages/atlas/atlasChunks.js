// ⭐ D208 L1 (47t) · ATLAS'S PAGES AS THEIR OWN CHUNKS — the Gazetteer (index + entries + Routes), the courses (a course and
// its lesson player) and Your map's survey stack (the skill map, the track board, the Logbook) load only when a page asks for
// them, and the bar prefetches a page's chunk on hover / focus intent (~150 ms) so the click lands on a loaded page.
// One promise per chunk: React.lazy (AtlasPage.jsx) and the bar's prefetch (AtlasVolume.jsx) share it, so nothing loads twice.
const once = (fn) => { let p = null; return () => (p ||= fn().catch((e) => { p = null; throw e; })); };

export const loadGazetteer = once(() => import("./AtlasGazetteer.jsx"));
export const loadCourses = once(() => import("./AtlasCourses.jsx"));
export const loadYourMap = once(() => Promise.all([import("./SkillMap.jsx"), import("./Logbook.jsx"), import("./TrackBoard.jsx")]));

/** Which chunk a bar view's page needs (null = none of these). */
export const CHUNK_FOR_VIEW = Object.freeze({ gazetteer: loadGazetteer, map: loadYourMap, library: loadCourses, courses: loadCourses });   // ⭐ D210 P1: the bar's Courses

/** A prefetch on intent: wait ~150 ms (a pointer passing over isn't intent), then load; cancel when the pointer leaves first. */
export function prefetchOnIntent(load, delay = 150) {
  let t = null;
  return {
    start() { if (!load || t) return; t = setTimeout(() => { t = null; load().catch(() => {}); }, delay); },
    cancel() { if (t) { clearTimeout(t); t = null; } },
  };
}
