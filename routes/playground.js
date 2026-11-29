// ⭐ 47q · THE PLAYGROUND API (cdx-03b). Reads are public (signed out: no progress); the person's progress needs a session.
// GET  /api/playground/problems          { problems: [row + your status], drafts: n waiting on the owner }
// GET  /api/playground/problems/:id      { problem (statement, examples, starter, tests, solution), progress }
// POST /api/playground/problems/:id/run  { language: js|py, code, solved } → { progress }
// No code runs here (the runner is the browser's worker); no model (D190).
import { playgroundProblems, problemRow, draftCount, progressFor, recordRun } from "../services/playground/problems.js";

const isAdmin = (req) => !!req.user?.isAdmin;

export default function playgroundRoutes(app, db, requireAuth) {
  app.get("/api/playground/problems", (req, res) => {
    try {
      const mine = progressFor(db, req.user?.id ?? null);
      const problems = playgroundProblems({ drafts: isAdmin(req) }).map(p => ({ ...problemRow(p), status: mine[p.id]?.status || null }));
      res.json({ problems, drafts: draftCount() });
    } catch { res.status(500).json({ error: "read_failed", message: "The problems could not be read." }); }
  });

  app.get("/api/playground/problems/:id", (req, res) => {
    try {
      const all = playgroundProblems({ drafts: isAdmin(req) });
      const i = all.findIndex(p => p.id === req.params.id);
      if (i < 0) return res.status(404).json({ error: "no_problem", message: "No such problem." });
      const progress = progressFor(db, req.user?.id ?? null)[all[i].id] || null;
      res.json({ problem: all[i], of: all.length, prev: all[i - 1]?.id || null, next: all[i + 1]?.id || null, progress });
    } catch { res.status(500).json({ error: "read_failed", message: "The problem could not be read." }); }
  });

  app.post("/api/playground/problems/:id/run", requireAuth, (req, res) => {
    try {
      const r = recordRun(db, req.user.id, req.params.id, { language: req.body?.language, code: req.body?.code, solved: req.body?.solved === true });
      if (r.error) return res.status(r.error === "no_problem" ? 404 : 400).json({ error: r.error });
      res.json(r);
    } catch { res.status(500).json({ error: "save_failed", message: "Your run could not be saved." }); }
  });
}
