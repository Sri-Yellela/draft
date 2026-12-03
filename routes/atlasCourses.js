// ⭐ 47q · D204 ATLAS COURSES API. Reads are public (signed out: no progress); progress needs a session. No model (D190).
// GET  /api/atlas/courses                          { courses: [{ id, title, region, line, done, total, sections: [{ n, title, done, total }] }],
//                                                    groups: [{ id, kind (tier | track), title, line, path, courses: [id] }] }   ⭐ 47s P2
// GET  /api/atlas/courses/:course                  the outline (sections → lessons with steps count, minutes, your state)
// GET  /api/atlas/courses/:course/:lesson          the lesson's steps, the lessons either side, your place
// POST /api/atlas/courses/:course/:lesson/progress { step } → { progress } (done when the last step is reached)
// GET  /api/atlas/volume/:lesson/walk              ⭐ D210 P4 { walk: { id, title, minutes, teaches, playground, steps }, teachLinks } | 404
// POST /api/atlas/volume/:lesson/walk/progress     ⭐ D210 P6 { step } → { progress } (a Volume walk's place, so the A–Z map lights it)
// GET  /api/atlas/map                              ⭐ D210 P6 { courses, stations: [{ key, course, lesson, title, layered, builds_on, done }], here }
import { visibleCourses, findCourse, courseOutline, courseLesson, recordStep, libraryGroups } from "../services/learn/atlasCourses.js";
import { teachLinks } from "../services/atlas/atlasTeachLinks.js";
import { resolveTerms } from "../services/atlas/atlasStore.js";
import { volumeWalk } from "../services/learn/volumeWalks.js";   // ⭐ D210 P4: Volume I's written walk-throughs
import { atlasMap, recordWalkStep } from "../services/learn/atlasMap.js";   // ⭐ D210 P6: the A–Z map

const drafts = (req) => ({ drafts: !!req.user?.isAdmin });
// ⭐ 47s coverage: where each "teaches" word lives in the Atlas (a pattern page, a published term, or null = no link) — the page
// had linked <base>/gazetteer/<word>, an address that only takes a lesson id
const linksFor = (db, words) => teachLinks(words, (ws) => resolveTerms(db, ws));

export default function atlasCourseRoutes(app, db, requireAuth) {
  // ⭐ D210 P4 (47t): a Volume I lesson's drawn walk-through (written content; public like the courses) — 404 = not written yet
  app.get("/api/atlas/volume/:lesson/walk", (req, res) => {
    try {
      const walk = volumeWalk(String(req.params.lesson || "").slice(0, 40));
      if (!walk) return res.status(404).json({ error: "no_walk", message: "This lesson's walk-through isn't written yet." });
      res.json({ walk, teachLinks: linksFor(db, walk.teaches) });
    } catch { res.status(500).json({ error: "read_failed", message: "The walk-through could not be read." }); }
  });

  // ⭐ D210 P6 (idea 3): the A–Z map — public (signed out: nothing lit, no "you are here")
  app.get("/api/atlas/map", (req, res) => {
    try { res.json(atlasMap(db, req.user?.id ?? null)); } catch { res.status(500).json({ error: "read_failed", message: "The map could not be read." }); }
  });

  app.post("/api/atlas/volume/:lesson/walk/progress", requireAuth, (req, res) => {
    try {
      const r = recordWalkStep(db, req.user.id, String(req.params.lesson || "").slice(0, 40), Number(req.body?.step));
      if (r.error) return res.status(r.error === "no_lesson" ? 404 : 400).json({ error: r.error });
      res.json(r);
    } catch { res.status(500).json({ error: "save_failed", message: "Your place could not be saved." }); }
  });

  app.get("/api/atlas/courses", (req, res) => {
    try {
      const courses = visibleCourses(drafts(req)).map(e => {
        const o = courseOutline(db, req.user?.id ?? null, e);
        return { id: o.id, title: o.title, region: o.region, line: o.line, draft: o.draft, done: o.done, total: o.total, ready: o.sections.reduce((n, s) => n + s.lessons.filter(l => l.steps).length, 0),
          sections: o.sections.map(s => ({ n: s.n, id: s.id, title: s.title, done: s.done, total: s.total })) };
      });
      res.json({ courses, groups: libraryGroups(drafts(req)) });
    } catch { res.status(500).json({ error: "read_failed", message: "The courses could not be read." }); }
  });

  app.get("/api/atlas/courses/:course", (req, res) => {
    try {
      const e = findCourse(req.params.course, drafts(req));
      if (!e) return res.status(404).json({ error: "no_course", message: "No such course." });
      const course = courseOutline(db, req.user?.id ?? null, e);
      res.json({ course, teachLinks: linksFor(db, course.sections.flatMap(sec => sec.lessons.flatMap(l => l.teaches || []))) });
    } catch { res.status(500).json({ error: "read_failed", message: "The course could not be read." }); }
  });

  app.get("/api/atlas/courses/:course/:lesson", (req, res) => {
    try {
      const e = findCourse(req.params.course, drafts(req));
      const out = e && courseLesson(db, req.user?.id ?? null, e, req.params.lesson);
      if (!out) return res.status(404).json({ error: "no_lesson", message: "No such lesson." });
      res.json({ ...out, teachLinks: linksFor(db, out.lesson?.teaches || []) });
    } catch { res.status(500).json({ error: "read_failed", message: "The lesson could not be read." }); }
  });

  app.post("/api/atlas/courses/:course/:lesson/progress", requireAuth, (req, res) => {
    try {
      const e = findCourse(req.params.course, drafts(req));
      if (!e) return res.status(404).json({ error: "no_course" });
      const r = recordStep(db, req.user.id, e, req.params.lesson, Number(req.body?.step));
      if (r.error) return res.status(r.error === "no_lesson" ? 404 : 400).json({ error: r.error });
      res.json(r);
    } catch { res.status(500).json({ error: "save_failed", message: "Your place could not be saved." }); }
  });
}
