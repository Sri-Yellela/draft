// ⭐ 47q · cdx-03d — the Playground's pure words and addresses (its own module, owner 11-28: "playground needs to be its own
// thing not to be twirled with interview"): /app/playground (the problems) · /app/playground/<problem> · the views.
export const PLAYGROUND_PATH = "/app/playground";
export const PLAYGROUND_VIEWS = Object.freeze([
  { id: "problems", label: "Problems", href: "/app/playground" },
  { id: "paths", label: "Paths", href: "/app/playground?view=paths" },   // ⭐ 47s P4: role paths + the FAAMG superset tier
  { id: "pattern", label: "By pattern", href: "/app/playground?view=pattern" },
  { id: "progress", label: "Your progress", href: "/app/playground?view=progress" },
  // ⭐ D209 (c) (owner 12-02: "KEEP spaced review" — as a "due again" list inside the Playground)
  { id: "due", label: "Due again", href: "/app/playground?view=due" },
  // ⭐ D209 (c): the 3-minute audit and Challenges + the League (behind their switches) are practice too — here, in one module
  { id: "checks", label: "Checks", href: "/app/playground?view=checks" },
]);
export const playgroundPath = (id) => (id ? `${PLAYGROUND_PATH}/${encodeURIComponent(id)}` : PLAYGROUND_PATH);
/** /app/playground[/<id>] → { id } (null id = the list); anything else → undefined. */
export function playgroundRouteOf(routeKey) {
  const m = /^playground(?:\/([a-z0-9][a-z0-9-]*))?$/.exec(routeKey || "");
  return m ? { id: m[1] || null } : undefined;
}
export const viewOf = (search) => (/[?&]view=(paths|pattern|progress|due|checks)\b/.exec(search || "")?.[1] || "problems");

/** ⭐ D210 P2 (47t) · the lesson a "Practise it" handoff names (/app/playground?lesson=<id>) — null = no lesson. */
export const lessonOf = (search) => { const m = /[?&]lesson=([^&#]+)/.exec(search || ""); try { return m ? decodeURIComponent(m[1]).slice(0, 80) : null; } catch { return null; } };
/** ⭐ D210 P2 · the lesson's own page, to go back to: a walk-through lesson in its course, else Volume I's lesson. */
export const lessonBackHref = (id, course = null, atlasBase = "/app/atlas") =>
  `${atlasBase}/courses/${encodeURIComponent(course || "silicon-to-software")}/${encodeURIComponent(id)}`;
/** ⭐ D210 P2 · a Volume I lesson's title and region from the course (GET /api/learn/course/silicon-to-software). */
export function volumeLessonName(course, id) {
  for (const m of course?.modules || []) for (const l of m.lessons || []) if (l.id === id) return { title: l.title, region: m.n };
  return null;
}

/** ⭐ D209 (c) · the person's local day (the checks are counted per local day, as the Gazetteer reads them). */
export const todayLocal = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** ⭐ D209 (c) · DUE AGAIN: the lessons whose questions are due for review (GET /api/learn/checks → pieces[id].due), most overdue
 *  first, each named from the course and opening its practice. → [{ id, title, region, due, href }] */
export function dueAgain(checks, course, atlasBase = "/app/atlas") {
  const lessons = new Map();
  for (const m of course?.modules || []) for (const l of m.lessons || []) lessons.set(l.id, { title: l.title, region: m.n });
  return Object.entries(checks?.pieces || {}).filter(([, v]) => (v?.due || 0) > 0)
    // ⛔ D210 P3 (47t, moved on purpose): a due lesson links its LESSON — the Gazetteer entry asks no questions now
    .map(([id, v]) => ({ id, title: lessons.get(id)?.title || id, region: lessons.get(id)?.region || null, due: v.due, href: lessonBackHref(id, null, atlasBase) }))
    .sort((a, b) => b.due - a.due || a.title.localeCompare(b.title));
}
/** ≈ minutes a review takes (the Gazetteer's own rate: 1.5 min a question). */
export const dueMinutesOf = (n) => Math.max(1, Math.round(n * 1.5));

export const DIFFICULTY = Object.freeze({ easy: "Easy", medium: "Medium", hard: "Hard" });
export const LANGUAGES = Object.freeze([{ id: "js", label: "JavaScript" }, { id: "py", label: "Python" }]);

/** A pattern slug's name, as the Atlas calls it ("arrays-and-hashing" → "Arrays and hashing"). */
export const patternName = (slug) => String(slug || "").replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase()).replace(/ bfs and dfs$/, ": BFS and DFS").replace(/fast slow/, "fast/slow");
/** The Atlas entry for a pattern (the Gazetteer's own address). */
export const patternHref = (slug) => `/app/atlas/gazetteer/${slug}`;

/** The squares a problem lights: attempted = 1, solved = 3 (the Gazetteer's three squares). */
export const squaresOf = (status) => (status === "solved" ? 3 : status === "attempted" ? 1 : 0);
export const statusWords = (status) => (status === "solved" ? "Solved" : status === "attempted" ? "Attempted" : "New");

/** The list grouped by pattern, in the problems' own order. */
export function byPattern(problems) {
  const m = new Map();
  for (const p of problems || []) { if (!m.has(p.pattern)) m.set(p.pattern, []); m.get(p.pattern).push(p); }
  return [...m].map(([pattern, list]) => ({ pattern, name: patternName(pattern), list, solved: list.filter((p) => p.status === "solved").length }));
}

/** Your progress: solved / attempted / new counts, overall and by difficulty. */
export function progressTotals(problems) {
  const t = { solved: 0, attempted: 0, fresh: 0, total: 0, by: {} };
  for (const p of problems || []) {
    t.total++;
    const k = p.status === "solved" ? "solved" : p.status === "attempted" ? "attempted" : "fresh";
    t[k]++;
    const d = (t.by[p.difficulty] ||= { solved: 0, total: 0 });
    d.total++; if (k === "solved") d.solved++;
  }
  return t;
}

/** The console's lines for one run: a summary and one line per test. */
export function consoleSummary(results, { hidden = 0 } = {}) {
  const pass = (results || []).filter((r) => r.ok).length, n = (results || []).length;
  return { pass, n, all: n > 0 && pass === n, hidden };
}

/** Tab in the editor: two spaces at the caret (or before each selected line). Pure — returns the new text and caret. */
export function indentAt(text, start, end, outdent = false) {
  const lineStart = text.lastIndexOf("\n", start - 1) + 1;
  if (start === end && !outdent) return { text: `${text.slice(0, start)}  ${text.slice(end)}`, start: start + 2, end: start + 2 };
  const block = text.slice(lineStart, end);
  const lines = block.split("\n");
  const next = lines.map((l) => (outdent ? l.replace(/^ {1,2}/, "") : `  ${l}`)).join("\n");
  const delta = next.length - block.length;
  const first = outdent ? Math.max(lineStart, start - (lines[0].match(/^ {1,2}/)?.[0].length || 0)) : start + 2;
  return { text: text.slice(0, lineStart) + next + text.slice(end), start: first, end: end + delta };
}

/** ⭐ 47s P4: the ?path= a Paths view opens (null = the list of paths). */
export const pathOf = (search) => /[?&]path=([a-z0-9-]+)/.exec(search || "")?.[1] || null;
/** A path's progress: stops with an item, items solved, the next item to do (the first unsolved, in stop order). */
export function pathProgress(path) {
  const seen = new Set();
  const unique = (path?.stops || []).flatMap((s) => s.items).filter((i) => (seen.has(i.id) ? false : (seen.add(i.id), true)));
  return { stops: path?.stops?.length || 0, ready: (path?.stops || []).filter((s) => s.items.length).length, items: unique.length,
    solved: unique.filter((i) => i.status === "solved").length, next: unique.find((i) => i.status !== "solved")?.id || null };
}
