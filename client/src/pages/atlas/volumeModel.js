// client/src/pages/atlas/volumeModel.js — ⭐ D197 Wave 1 #5–#7 (47h, lane atlas) · VOLUME I AS DATA: the pure half of Atlas's
// front page (Home board), a region (Map board) and the Library (Library board).
//
// Everything comes from what Atlas already serves — nothing is invented:
//   · the volume = the course "From silicon to software" (GET /api/learn/course/silicon-to-software): its 8 modules are
//     the 8 REGIONS, its 108 lessons the PLACES, each lesson's curated links the Library's OUTSIDE RESOURCES (typed by
//     their kind: Video, Book, Article, Course, Playlist, Practice, Sandbox, Lab, Guide — Build / Project / Atlas items are
//     things the learner makes, not resources, so they stay out of the Library);
//   · what is LIT = the reader's earned marks (GET /api/learn/earned) read with the ONE rule (libraryModel.lessonState →
//     shared/learnStepState.js stepState): a place lights only when its links are opened, its checkpoints explained in the
//     reader's own words and its build linked — never a tick (D117 C8);
//   · a place's checks = its checkpoints (+ its build), the squares the board draws (explained / built = lit);
//   · the trails between places = the circle's "Before this" links (GET /api/learn/circle, D117) inside the region, the
//     lessons' own order where a region has none; an INTERCHANGE (⇄) = a "Before this" / "After this" link into another
//     region.
// The regions' short names, emblem kinds and one-line blurbs are the approved Home board's (docs/sketches/final/project/
// Home.dc.html); region II's board name is a placeholder ("[Part 2 name]"), so it keeps its module's own title.
import { lessonState } from "./libraryModel.js";
import { panelHref } from "./atlasPanels.js";

export const VOLUME = Object.freeze({ roman: "I", name: "Computing", course: "silicon-to-software", title: "From silicon to software" });

/** The board's eight regions, in the course's module order (I–VIII). `blurb` is the board's line; II has its own. */
export const REGION_META = Object.freeze([
  { roman: "I", kind: "found", name: "Foundations", blurb: "Signals, logic and the first machines." },
  { roman: "II", kind: "bits", name: null, blurb: "Electricity, silicon and the hardware inside." },
  { roman: "III", kind: "tree", name: "Algorithms", blurb: "Searching, sorting and the shapes of data." },
  { roman: "IV", kind: "net", name: "Systems & networks", blurb: "How machines talk, wait and scale." },
  { roman: "V", kind: "lock", name: "Security & money", blurb: "Trust, keys and how payments move." },
  { roman: "VI", kind: "code", name: "Languages & media", blurb: "Code, sound and pictures as data." },
  { roman: "VII", kind: "world", name: "The physical world", blurb: "Sensors, power and the stuff underneath." },
  { roman: "VIII", kind: "mind", name: "Intelligence", blurb: "Models that learn, predict and act." },
]);

/** The four stages (elevation bands) — Start · Build · Deepen · Master (the board's and D201's one scale). */
export const STAGES = Object.freeze([
  { id: "start", label: "Start", caps: "Start" },
  { id: "build", label: "Build", caps: "Build" },
  { id: "deepen", label: "Deepen", caps: "Deepen" },
  { id: "master", label: "Master", caps: "Master" },
]);

/** The Library's collections (the board's sidebar, in its order) and which link kinds file into each. `test` refines a kind. */
const PAPER = /\bpaper\b|\bPDF\b|\bRFC\b/i;
const LECTURE = /lecture|youtube\.com/i;
export const COLLECTIONS = Object.freeze([
  { id: "notes", label: "Videos", icon: "notes", files: (x) => x.kind === "Video" },
  { id: "sources", label: "Papers", icon: "sources", files: (x) => x.kind === "Article" && PAPER.test(`${x.title} ${x.by || ""}`) },
  { id: "lectures", label: "Lectures", icon: "lectures", files: (x) => x.kind === "Playlist" || (x.kind === "Course" && LECTURE.test(`${x.title} ${x.url || ""}`)) },
  { id: "books", label: "Books", icon: "books", files: (x) => x.kind === "Book" },
  // ⭐ D209 (owner 12-02: "the courses tab can be added into the courses tab inside library and can be grouped as by atlas, by
  // harvard etc and grouped by domain"): Courses takes the place of the empty "Courses elsewhere" — it holds Atlas's own
  // courses too (courseShelf) — and Subjects follows it (the volumes + their regions). Every other collection is untouched.
  { id: "courses", label: "Courses", icon: "courses", files: (x) => x.kind === "Course" && !LECTURE.test(`${x.title} ${x.url || ""}`) },
  { id: "subjects", label: "Subjects", icon: "subjects", files: () => false },
  { id: "essays", label: "Essays", icon: "essays", files: (x) => x.kind === "Article" && !PAPER.test(`${x.title} ${x.by || ""}`) },
  { id: "grounds", label: "Practice sites", icon: "grounds", files: (x) => x.kind === "Practice" || x.kind === "Sandbox" || x.kind === "Lab" },
  { id: "guides", label: "Guides to follow", icon: "guides", files: (x) => x.kind === "Guide" },
  // the Glossary is Atlas's own (A10) — the drawer points there instead of holding outside items
  { id: "glossary", label: "Glossary", icon: "glossary", files: () => false, href: "glossary" },
]);
/** How a collection's items are drawn: field notes as posters, the rest as catalogue cards. */
export const collectionView = (id) => (id === "notes" ? "notes" : id === "glossary" ? "glossary" : id === "courses" ? "courses" : id === "subjects" ? "subjects" : "cards");

/** ⭐ D209 · the Courses collection's four groupings (owner: "by atlas, by harvard etc … by domain and other relevant grouping"). */
export const COURSE_GROUPINGS = Object.freeze([
  { id: "provider", label: "By provider" }, { id: "domain", label: "By domain" }, { id: "level", label: "By level" }, { id: "format", label: "By format" },
]);
const PROVIDERS = [[/harvard|cs50|edx\.org\/.*harvard/i, "Harvard"], [/ocw\.mit|mit\.edu/i, "MIT OpenCourseWare"], [/stanford/i, "Stanford"],
  [/berkeley/i, "UC Berkeley"], [/cmu\.edu|carnegie/i, "Carnegie Mellon"], [/coursera/i, "Coursera"], [/edx\.org/i, "edX"], [/udacity/i, "Udacity"],
  [/khanacademy/i, "Khan Academy"], [/freecodecamp/i, "freeCodeCamp"], [/nand2tetris/i, "Nand2Tetris"]];
/** Who offers an outside course: a known school or site from its address / maker, else the site's own name. */
export function providerOf(item) {
  const hay = `${item.url || ""} ${item.by || ""}`;
  const hit = PROVIDERS.find(([re]) => re.test(hay));
  if (hit) return hit[1];
  if (item.by) return String(item.by).split(/[,·]/)[0].trim();
  try { return new URL(item.url).hostname.replace(/^www\./, ""); } catch { return "Elsewhere"; }
}
/** A lesson's level from where it sits in its region (first third Start, then Build, then Deepen) — the board's stage scale. */
const levelAt = (i, n) => (n <= 1 ? "Start" : i / n < 1 / 3 ? "Start" : i / n < 2 / 3 ? "Build" : "Deepen");

/** ⭐ D209 · every course the Courses collection holds: Atlas's own (opened in place) + the outside ones the lessons link to
 *  (opened on their own site, never hosted). → [{ id, title, line, provider, domain: region, level, format, href, own }] */
export function courseShelf({ outside = [], atlas = [], regions = [], course = null, base = "/atlas" } = {}) {
  const regionOf = (roman) => regions.find((r) => r.roman === roman) || null;
  const pos = {};
  for (const m of course?.modules || []) m.lessons.forEach((l, i) => { pos[l.id] = levelAt(i, m.lessons.length); });
  const own = atlas.map((c) => ({ id: `atlas:${c.id}`, title: c.title, line: c.line || "", provider: "Atlas", domain: regionOf(c.region) || regionOf("III"),
    level: c.level || "Start", format: "Interactive", href: `${base}/courses/${c.id}`, own: true, lessons: c.total || 0, done: c.done || 0 }));
  const away = outside.map((x) => ({ id: x.id, title: x.title, line: x.lesson?.goal || x.lesson?.title || "", provider: providerOf(x), domain: x.region,
    level: pos[x.lesson?.id] || "Start", format: /video|lecture|youtube/i.test(`${x.title} ${x.url}`) ? "Video lectures" : "Online course", href: x.url, own: false,
    lesson: x.lesson }));
  return [...own, ...away];
}
const LEVEL_ORDER = ["Start", "Build", "Deepen", "Master"];
/** The shelf grouped one way → [{ id, title, items }] — providers with Atlas first, domains in region order, levels in order. */
export function groupCourses(items = [], by = "provider") {
  const keyOf = { provider: (x) => x.provider, domain: (x) => (x.domain ? `Region ${x.domain.roman} · ${x.domain.name}` : "Other"), level: (x) => x.level, format: (x) => x.format }[by] || ((x) => x.provider);
  const groups = new Map();
  for (const x of items) { const k = keyOf(x); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(x); }
  const rank = (k) => (by === "provider" ? (k === "Atlas" ? -1 : 0) : by === "level" ? LEVEL_ORDER.indexOf(k) : by === "domain" ? (REGION_META.findIndex((r) => r.roman === k.split(" ")[1]) + 1 || 99) : 0);
  return [...groups.entries()].map(([title, list]) => ({ id: title, title, items: list }))
    .sort((a, b) => rank(a.title) - rank(b.title) || (by === "provider" || by === "format" ? b.items.length - a.items.length || a.title.localeCompare(b.title) : 0));
}

const lessonsOf = (course) => (course?.modules || []).flatMap((m) => m.lessons.map((l) => ({ ...l, module: m.n })));

/** A lesson's checks: its checkpoints (+ its build) — lit when explained / built. → { squares: bool[], done, total } */
export function placeChecks(lesson, marks = {}) {
  const ids = [...(lesson.checks || []), ...(lesson.build ? [lesson.build] : [])];
  const squares = ids.map((id) => !!marks[id]);
  return { squares, done: squares.filter(Boolean).length, total: squares.length };
}

/** The volume: { regions, lessons, notes, here, next } — `here` = the lesson you're on (started, or the first unlit). */
export function volumeOf(course, marks = {}) {
  const modules = course?.modules || [];
  let here = null, next = null;
  const regions = modules.map((m, i) => {
    const meta = REGION_META[i] || { roman: String(m.n), kind: "net", name: null, blurb: "" };
    const states = m.lessons.map((l) => lessonState(l, marks));
    const lit = states.filter((s) => s.complete).length;
    return { n: m.n, roman: meta.roman, kind: meta.kind, region: meta.roman, name: meta.name || m.title, title: m.title, blurb: meta.blurb,
      lit, total: m.lessons.length, squares: states.map((s) => (s.complete ? "lit" : null)) };
  });
  const all = lessonsOf(course);
  const st = all.map((l) => lessonState(l, marks));
  const started = all.findIndex((l, i) => st[i].started && !st[i].complete);
  const firstOpen = all.findIndex((l, i) => !st[i].complete);
  const hi = started >= 0 ? started : firstOpen;
  if (hi >= 0) {
    here = { ...all[hi], region: regions[all[hi].module - 1] };
    const ni = all.findIndex((l, i) => i > hi && !st[i].complete);
    if (ni >= 0) next = { ...all[ni], region: regions[all[ni].module - 1] };
  }
  const notes = all.reduce((a, l) => a + (l.links || []).filter((x) => x.kind === "Video").length, 0);
  return { regions, lessons: all.length, notes, here, next, lit: regions.reduce((a, r) => a + r.lit, 0) };
}

/** The volume's stats strip (the board's: 8 REGIONS · 108 LESSONS · 13 FIELD NOTES) — the course's own counts. */
export const volumeStats = (v) => [
  { value: v.regions.length, label: "Regions" },
  { value: v.lessons, label: "Lessons" },
  { value: v.notes, label: "Videos" },
];

/** The region's squares on its plate card / the run chip: one per place, lit = done. */
export const regionSquares = (r) => r.squares;

/** The grid reference on the 1400 × 720 terrain (columns A… every 200 px, rows 1… every 140 px), as the board writes it. */
export const gridOf = (x, y) => `${"ABCDEFG".charAt(Math.floor(x / 200))}${1 + Math.floor(y / 140)}`;

// The terrain's climb: lowlands (bottom left) to the summit (top right, at the bands' centre, 1240 × 150), places spread
// along it in the region's order and staggered either side, so every label has room. Pure, so the same place lands on
// the same spot on every visit.
const CLIMB = [[150, 600], [520, 560], [820, 380], [1240, 140]];
function climbAt(t) {
  const [p0, p1, p2, p3] = CLIMB, u = 1 - t;
  const x = u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0];
  const y = u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1];
  return [x, y];
}

/**
 * A region's places: [{ id, name, stage, state: lit | next | open | later, x, y, grid, checks, notes, summit, interchange }].
 * `next` = the first unlit place in order (one per region); `open` = started, not lit; `later` = not started.
 * `circle` (optional) = /api/learn/circle → trails from its "Before this" links; `regions` = the volume's, for interchanges.
 */
export function regionPlaces(module, marks = {}, { circle = null, regions = [], course = null } = {}) {
  const lessons = module?.lessons || [];
  const n = lessons.length;
  const moduleOf = new Map(lessonsOf(course).map((l) => [l.id, l.module]));
  let nextSet = false;
  const places = lessons.map((l, i) => {
    const s = lessonState(l, marks);
    let state = s.complete ? "lit" : s.started ? "open" : "later";
    if (!s.complete && !nextSet) { state = "next"; nextSet = true; }
    const stage = STAGES[Math.min(3, Math.floor((4 * i) / Math.max(1, n)))].id;
    const t = n > 1 ? i / (n - 1) : 0;
    const [cx, cy] = climbAt(t);
    const off = i === n - 1 ? 0 : (i % 2 ? 1 : -1) * (40 + (i % 3) * 18);
    const x = Math.round(Math.min(1340, Math.max(70, cx + off * 0.45)));
    const y = Math.round(Math.min(680, Math.max(60, cy + off)));
    const checks = placeChecks(l, marks);
    const notes = (l.links || []).filter((x2) => x2.kind === "Video").length;
    const pc = circle?.pieces?.[l.id];
    const away = [...(pc?.needs || []).map((x2) => x2.id), ...(pc?.opens || [])].map((id) => moduleOf.get(id)).find((m) => m && m !== module.n);
    const ir = away ? regions[away - 1] : null;
    return { id: l.id, name: l.title, goal: l.goal || "", stage, state, x, y, grid: gridOf(x, y), checks, notes, summit: i === n - 1,
      interchange: ir ? { n: ir.n, roman: ir.roman, name: ir.name, region: ir.roman } : null };
  });
  return places;
}

/** The trails: the circle's "Before this" links inside the region (walked = both lit; to the next = clay, marching). */
export function regionTrails(places, circle = null) {
  const at = new Map(places.map((p) => [p.id, p]));
  const pairs = [];
  for (const p of places) for (const nd of circle?.pieces?.[p.id]?.needs || []) if (at.has(nd.id)) pairs.push([nd.id, p.id]);
  if (!pairs.length) for (let i = 1; i < places.length; i++) pairs.push([places[i - 1].id, places[i].id]);
  return pairs.map(([a, b]) => {
    const A = at.get(a), B = at.get(b);
    const walked = A.state === "lit" && B.state === "lit", toNext = A.state === "lit" && B.state === "next";
    return { id: `${a}>${b}`, d: `M${A.x} ${A.y} Q${(A.x + B.x) / 2} ${(A.y + B.y) / 2 - 30} ${B.x} ${B.y}`, kind: walked ? "walked" : toNext ? "next" : "ahead" };
  });
}

/** A place's status line on its field card (the board's four). `from` = the place the trail comes from. */
export function placeStatus(p, from = null) {
  if (p.state === "lit") return "Done. You’ve finished this lesson.";
  if (p.state === "next") return from ? `Your next lesson. It follows ${from}.` : "Your next lesson.";
  if (p.state === "open") return "Started. Answer the remaining questions to finish it.";
  return "Not started yet. It comes after the lessons before it.";
}
export const STATUS_WORD = Object.freeze({ lit: "Done", next: "Up next", open: "Started", later: "Not started" });

/** The Library's items: every outside link of the course, filed by collection and region. */
export function libraryOf(course, marks = {}, volume = volumeOf(course, marks)) {
  const items = [];
  for (const m of course?.modules || []) {
    const r = volume.regions[m.n - 1];
    for (const l of m.lessons) {
      const explained = (l.checks || []).length > 0 && (l.checks || []).every((id) => marks[id]);
      for (const x of l.links || []) {
        if (!x.url) continue;
        const c = COLLECTIONS.find((k) => k.files(x));
        if (!c) continue;
        items.push({ id: x.id, collection: c.id, title: x.title, by: x.source?.name || x.by || null, url: x.url, kind: x.kind, optional: !!x.optional,
          region: r, lesson: { id: l.id, title: l.title, goal: l.goal || "" }, opened: !!marks[x.id], explained });
      }
    }
  }
  return items;
}

/** A catalogue card's call number: the region's numeral, its place in the drawer, the first three letters of who made it. */
export function callNumber(item, i) {
  const first = String(item.by || item.title || "").split(/,| and /)[0].replace(/\bet al\.?/i, "");
  const who = first.replace(/[^A-Za-z ]/g, " ").trim().split(/\s+/).filter((w) => w.length > 1).pop() || "";
  return `${item.region.roman}.${i + 1}${who ? ` ${who.slice(0, 3).toUpperCase()}` : ""}`;
}

/** Atlas's place list for the footer and More — every panel, so none is lost. `compete` = the switches. */
export function atlasPlaces(base, compete = null) {
  const p = (id, label) => ({ id, label, href: panelHref(base, id) });
  // ⭐ D201 (47m, lane gaz): the Gazetteer (with its A–Z, its browse by role and the entries' Why it works) is where Roles and
  // skills, the Glossary and How it works live now; Routes is where the courses, guides and pathways live (their old addresses
  // forward there — AtlasPage). Every other place keeps its own address.
  const groups = [
    { label: "You", links: [{ id: "your-run", label: "Your run", href: "/app/playground?view=progress" }, p("your-map", "Your survey")] },   // ⛔ owner 12-02: Your run (the Logbook) is the Playground's
    { label: "Grow", links: [{ id: "gazetteer", label: "Gazetteer", href: `${base}/gazetteer` }, { id: "routes", label: "Routes", href: `${base}/routes` }, p("library", "Library"),
      { id: "the-audit", label: "The audit", href: "/app/playground?view=checks" }] },   // ⛔ D209 (b): Today's question removed · (c): the audit runs in the Playground
    { label: "Compete", links: [...(compete?.league ? [p("league", "League")] : []), ...(compete?.challenges ? [p("challenges", "Challenges")] : [])] },
    { label: "Explore", links: [{ id: "roles", label: "Roles in the Gazetteer", href: `${base}/gazetteer?by=role` }, p("this-weeks-market", "This week’s market"),
      { id: "az", label: "The A–Z", href: `${base}/gazetteer` },
      // the old overview's address is /atlas/overview now (panelHref sends "overview" to the mount, which is Volume I since 47h)
      { id: "overview", label: "Overview", href: `${base}/overview` }] },
  ];
  return groups.filter((g) => g.links.length);
}


// ── ⭐ D210 P1 (47t) · A VOLUME I LESSON AS A LESSON OF ITS COURSE ──────────────────────────────────────────────────────────
// The owner (12-02): "each lesson should be part of a course and path that completes the picture and in place is also part of a
// bigger picture fitting together" · "shouldn't the lessons be a part of the courses?". A lesson of *From silicon to software*
// is drawn in the course lesson's frame (the board AtlasVolumeLesson): where it is (Volume › region › lesson k of n), the
// lessons either side, what it needs and opens (each a LESSON), its material in order, its build, the optional extras.
const STEP_WORD = { Watch: "WATCH", Read: "READ", Try: "TRY" };
const BUILD_KIND = new Set(["Build", "Project"]);
/** Every lesson of the volume in order, with its region (n, roman, name) and its place in it (k of n). */
export function volumeLessons(course) {
  const out = [];
  (course?.modules || []).forEach((m, mi) => {
    const meta = REGION_META[mi] || { roman: String(m.n), kind: "net", name: null };
    const region = { n: m.n, roman: meta.roman, kind: meta.kind, name: m.title || meta.name };
    m.lessons.forEach((l, i) => out.push({ ...l, region, k: i + 1, of: m.lessons.length }));
  });
  return out;
}
/**
 * One lesson → { lesson, region, k, of, prev, next, needs, opens, teaches, steps, build, deeper, outline } | null.
 * `circle` = GET /api/learn/circle (needs / opens / teaches); `marks` = the reader's earned marks. Pure.
 */
export function volumeLessonOf(course, id, { circle = null, marks = {}, base = "/atlas", hrefOf = (x) => `${base}/courses/${VOLUME.course}/${x}` } = {}) {
  const all = volumeLessons(course);
  const i = all.findIndex((l) => l.id === id);
  if (i < 0) return null;
  const l = all[i], byId = new Map(all.map((x) => [x.id, x]));
  const ref = (x) => (x ? { id: x.id, title: x.title, roman: x.region.roman, k: x.k, of: x.of, href: hrefOf(x.id), where: `Region ${x.region.roman} · lesson ${x.k}` } : null);
  const pc = circle?.pieces?.[id] || null;
  const links = l.links || [];
  const steps = links.filter((x) => !x.optional && x.url && !BUILD_KIND.has(x.kind))
    .map((x) => ({ id: x.id, word: STEP_WORD[x.type] || "READ", title: x.title, by: x.by || x.source?.name || "", kind: x.kind, url: x.url, opened: !!marks[x.id] }));
  const b = links.find((x) => !x.optional && BUILD_KIND.has(x.kind));
  const done = (x) => lessonState(x, marks).complete;
  const sections = (course?.modules || []).map((m, mi) => {
    const ls = all.filter((x) => x.region.n === m.n);
    return { n: m.n, mark: (REGION_META[mi] || {}).roman || String(m.n), title: m.title, done: ls.filter(done).length, total: ls.length,
      lessons: ls.map((x) => ({ id: x.id, title: x.title, done: done(x) })) };
  });
  return {
    lesson: l, region: l.region, k: l.k, of: l.of,
    prev: ref(all[i - 1]), next: ref(all[i + 1]),
    needs: (pc?.needs || []).map((n) => ref(byId.get(n.id))).filter(Boolean),
    opens: (pc?.opens || []).map((o) => ref(byId.get(o))).filter(Boolean),
    teaches: (pc?.teaches || []).map((t) => ({ name: t.name || t.term, slug: t.slug || null })),
    steps, opened: steps.filter((x) => x.opened).length,
    build: l.build ? { id: l.build, step: l.id, title: b?.title || "Build it", brief: b?.by || "" } : null,
    deeper: links.filter((x) => x.optional && x.url).map((x) => ({ id: x.id, word: STEP_WORD[x.type] || "READ", title: x.title, by: x.by || x.source?.name || "", url: x.url })),
    outline: { title: VOLUME.title, total: all.length, sections },
  };
}
