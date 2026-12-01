// ⭐ 47q · D204 ATLAS COURSES API. Reads are public (signed out: no progress); progress needs a session. No model (D190).
// GET  /api/atlas/courses                          { courses: [{ id, title, region, line, done, total, sections: [{ n, title, done, total }] }],
//                                                    groups: [{ id, kind (tier | track), title, line, path, courses: [id] }] }   ⭐ 47s P2
// GET  /api/atlas/courses/:course                  the outline (sections → lessons with steps count, minutes, your state)
// GET  /api/atlas/courses/:course/:lesson          the lesson's steps, the lessons either side, your place
// POST /api/atlas/courses/:course/:lesson/progress { step } → { progress } (done when the last step is reached)
import { visibleCourses, findCourse, courseOutline, courseLesson, recordStep, libraryGroups } from "../services/learn/atlasCourses.js";

const drafts = (req) => ({ drafts: !!req.user?.isAdmin });

export default function atlasCourseRoutes(app, db, requireAuth) {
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
      res.json({ course: courseOutline(db, req.user?.id ?? null, e) });
    } catch { res.status(500).json({ error: "read_failed", message: "The course could not be read." }); }
  });

  app.get("/api/atlas/courses/:course/:lesson", (req, res) => {
    try {
      const e = findCourse(req.params.course, drafts(req));
      const out = e && courseLesson(db, req.user?.id ?? null, e, req.params.lesson);
      if (!out) return res.status(404).json({ error: "no_lesson", message: "No such lesson." });
      res.json(out);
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
