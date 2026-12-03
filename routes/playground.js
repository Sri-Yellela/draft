// ⭐ 47q · THE PLAYGROUND API (cdx-03b). Reads are public (signed out: no progress); the person's progress needs a session.
// GET  /api/playground/problems          { problems: [row + your status], drafts: n waiting on the owner }
// GET  /api/playground/problems/:id      { problem (statement, examples, starter, tests, solution), progress }
// POST /api/playground/problems/:id/run  { language: js|py, code, solved } → { progress }
// GET  /api/playground/lesson/:id        ⭐ D210 P2 { lesson, concepts, course, problems: [row + your status] } — a lesson's practice
// GET  /api/playground/paths             ⭐ 47s P4 { paths: [{ id, kind (role | tier), name, line, stops: [{ concept, name, items }] }] }
// No code runs here (the runner is the browser's worker); no model (D190).
import { playgroundProblems, listedProblems, playgroundPaths, problemRow, draftCount, progressFor, recordRun, atlasEntriesFor, lessonPractice } from "../services/playground/problems.js";
import { teachesByStep } from "../services/learn/learnCircle.js";
import { volumeWalkDocs } from "../services/learn/volumeWalks.js";   // ⭐ D210 P4: a walk-through's own problems count too
import { visibleCourses } from "../services/learn/atlasCourses.js";

const isAdmin = (req) => !!req.user?.isAdmin;

export default function playgroundRoutes(app, db, requireAuth) {
  app.get("/api/playground/problems", (req, res) => {
    try {
      const mine = progressFor(db, req.user?.id ?? null);
      const problems = listedProblems({ drafts: isAdmin(req) }).map(p => ({ ...problemRow(p), status: mine[p.id]?.status || null }));
      res.json({ problems, drafts: draftCount() });
    } catch { res.status(500).json({ error: "read_failed", message: "The problems could not be read." }); }
  });

  app.get("/api/playground/problems/:id", (req, res) => {
    try {
      // ⭐ 47s P4: next / prev walk the listed problems (a superseded v1 item still opens; it steps into the list from its place)
      const every = playgroundProblems({ drafts: isAdmin(req) }), all = listedProblems({ drafts: isAdmin(req) });
      const problem = every.find(p => p.id === req.params.id);
      if (!problem) return res.status(404).json({ error: "no_problem", message: "No such problem." });
      const progress = progressFor(db, req.user?.id ?? null)[problem.id] || null;
      const prev = all.filter(p => p.n < problem.n).at(-1)?.id || null, next = all.find(p => p.n > problem.n)?.id || null;
      // ⭐ 47s coverage: the Atlas entries that teach it (a course lesson, the Gazetteer's pattern page) — never a dead address
      res.json({ problem, of: all.length, prev, next, progress, entries: atlasEntriesFor(problem, { courses: visibleCourses({ drafts: isAdmin(req) }) }) });
    } catch { res.status(500).json({ error: "read_failed", message: "The problem could not be read." }); }
  });

  // ⭐ D210 P2 (47t): the Playground filtered to one lesson (/app/playground?lesson=<id>) — the problems teaching what it teaches
  app.get("/api/playground/lesson/:id", (req, res) => {
    try {
      const id = String(req.params.id || "").slice(0, 80);
      const list = listedProblems({ drafts: isAdmin(req) });
      let terms = [];
      try { terms = teachesByStep(db).get(id) || []; } catch { terms = []; }
      const r = lessonPractice({ lessonId: id, terms, courses: [...visibleCourses({ drafts: isAdmin(req) }), ...volumeWalkDocs()], list });
      const mine = progressFor(db, req.user?.id ?? null), byId = new Map(list.map(p => [p.id, p]));
      res.json({ lesson: id, concepts: r.concepts, course: r.courseLesson,
        problems: r.ids.map(pid => ({ ...problemRow(byId.get(pid)), status: mine[pid]?.status || null })) });
    } catch { res.status(500).json({ error: "read_failed", message: "The lesson's practice could not be read." }); }
  });

  app.get("/api/playground/paths", (req, res) => {
    try {
      const mine = progressFor(db, req.user?.id ?? null);
      const rows = Object.fromEntries(listedProblems({ drafts: isAdmin(req) }).map(p => [p.id, { ...problemRow(p), status: mine[p.id]?.status || null }]));
      res.json({ paths: playgroundPaths({ drafts: isAdmin(req) }).map(p => ({ ...p, stops: p.stops.map(s => ({ ...s, items: s.items.map(id => rows[id]).filter(Boolean) })) })) });
    } catch { res.status(500).json({ error: "read_failed", message: "The paths could not be read." }); }
  });

  app.post("/api/playground/problems/:id/run", requireAuth, (req, res) => {
    try {
      const r = recordRun(db, req.user.id, req.params.id, { language: req.body?.language, code: req.body?.code, solved: req.body?.solved === true });
      if (r.error) return res.status(r.error === "no_problem" ? 404 : 400).json({ error: r.error });
      res.json(r);
    } catch { res.status(500).json({ error: "save_failed", message: "Your run could not be saved." }); }
  });
}
