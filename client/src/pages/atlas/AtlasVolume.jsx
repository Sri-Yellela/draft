// ⭐ D197 Wave 1 #5–#7 (47h, lane atlas) · ATLAS IN THE PLATE SYSTEM — the three approved boards on real data:
//   /atlas                 Volume I, Atlas's front page (board `Home`)       → AtlasVolumeHome
//   /atlas/region/<n>      a region: Terrain · Route · Index (board `Map`)   → AtlasRegionPage
//   /atlas/library         the Library, outside resources only (`Library`)  → AtlasLibraryPage
// and Atlas's area nav → useAtlasAreaNav — ⭐ D209 (owner 12-02): Your map · Library ▾ (its collections, a panel beside each) ·
// Gazetteer ▾ · More · search · the run chip (the VOL. I pill is the Library's Subjects collection now).
// The data is Atlas's own (pages/atlas/volumeModel.js says where each number comes from); the plate components draw it
// (plate/AtlasHome.jsx · AtlasRegion.jsx · AtlasLibrary.jsx). Nothing that was reachable before is lost (D200 Rule 1):
// every other Atlas place stays at its address and in the nav's More (docs/revamp/atlas.md, "where each row lives now").
import { useCallback, useEffect, useMemo, useState } from "react";
import { InView } from "../../plate/windowing.js";   // ⭐ D208 L3 (47t): below-the-fold sections draw as they near the screen
import { useLocation, useNavigate } from "react-router-dom";
import { api } from "../../lib/api.js";
import PlateRoot from "../../plate/PlateRoot.jsx";
import { AtlasHero, RegionPlates, AtlasFooter, BarPanel, LibraryMenu } from "../../plate/AtlasHome.jsx";
import { RegionHeader, RegionViews } from "../../plate/AtlasRegion.jsx";
import { LibraryAside, LibraryShelfView } from "../../plate/AtlasLibrary.jsx";
import { useLearnThumbs } from "../../components/ResourceTile.jsx";   // ⭐ 47s P3: the stored book covers
import { atlasPlaces, volumeOf, volumeStats, VOLUME, regionPlaces, regionTrails, placeStatus, STATUS_WORD, STAGES, libraryOf, COLLECTIONS, collectionView, callNumber,
  courseShelf, groupCourses, COURSE_GROUPINGS } from "./volumeModel.js";
import { learnStepHref, panelHref } from "./atlasPanels.js";
import { CHUNK_FOR_VIEW, prefetchOnIntent } from "./atlasChunks.js";   // ⭐ D208 L1: prefetch a page's chunk on hover intent

const COURSE_URL = `/api/learn/course/${VOLUME.course}`;
// One load shared by the area nav and the page on the same view (both mount together); a fresh one after 20 s, so a mark
// earned on a lesson shows on the way back.
const shared = new Map();
function loadOnce(key, fn) {
  const hit = shared.get(key);
  if (hit && Date.now() - hit.at < 20000) return hit.p;
  const p = fn().catch((e) => { shared.delete(key); throw e; });
  shared.set(key, { at: Date.now(), p });
  return p;
}

/** The volume's data: { status, course, marks, circle, run, error, retry }. `circle` / `run` only when asked for. */
export function useVolume(signedIn, { circle = false, run = false } = {}) {
  const [s, setS] = useState({ status: "loading", course: null, marks: {}, circle: null, run: null, error: null });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    Promise.all([
      loadOnce("course", () => api(COURSE_URL)),
      signedIn ? loadOnce("earned", () => api("/api/learn/earned")).catch(() => ({ marks: {} })) : Promise.resolve({ marks: {} }),
      circle ? loadOnce("circle", () => api("/api/learn/circle")).catch(() => null) : Promise.resolve(null),
      run && signedIn ? loadOnce("run", () => api("/api/atlas/run")).catch(() => null) : Promise.resolve(null),
    ]).then(([course, earned, c, r]) => live && setS({ status: "ready", course, marks: earned?.marks || {}, circle: c, run: r, error: null }))
      .catch((e) => live && setS((p) => ({ ...p, status: "error", error: e.message })));
    return () => { live = false; };
  }, [signedIn, circle, run, tick]);
  const retry = useCallback(() => { shared.clear(); setTick((t) => t + 1); }, []);
  return { ...s, retry };
}

/** A plain click (not a new tab / window) → the router; anything else is the browser's. */
export const routerGo = (navigate) => (href) => navigate(href);

const regionHref = (base, n, at) => `${base}/region/${n}${at ? `?at=${encodeURIComponent(at)}` : ""}`;
const withHrefs = (base, regions) => regions.map((r) => ({ ...r, href: regionHref(base, r.n) }));

/** The board's five turning words, each on its region's tape. */
const TAPES = [{ text: "computers.", region: "I" }, { text: "the internet.", region: "IV" }, { text: "money.", region: "V" }, { text: "the physical world.", region: "VII" }, { text: "AI.", region: "VIII" }];
const LEAD = "Atlas lays out computing as eight topic areas, each a set of short lessons you take in order. A square fills in as you finish each lesson.";
const REGIONS_NOTE = "Pick a region to see its lessons. A filled square is a lesson you’ve finished.";

/** /atlas — Volume I. */
export function AtlasVolumeHome({ base, signedIn, compete }) {
  const navigate = useNavigate();
  const go = routerGo(navigate);
  const v = useVolume(signedIn);
  const vol = useMemo(() => (v.course ? volumeOf(v.course, v.marks) : null), [v.course, v.marks]);
  const regions = vol ? withHrefs(base, vol.regions) : [];
  const here = vol?.here, next = vol?.next;
  const started = !!vol && (vol.lit > 0 || Object.keys(v.marks || {}).length > 0);
  const summit = here ? v.course.modules[here.module - 1]?.lessons.slice(-1)[0] : null;
  const tags = vol && here ? {
    here: { kicker: started ? "You are here" : "Start here", line: here.title, href: learnStepHref(base, here.id), onClick: () => go(learnStepHref(base, here.id)),
      squares: here.region.squares },
    ...(next ? { next: { kicker: `Next: ${next.title}`, line: `Region ${next.region.roman} · ${next.region.name}`, href: learnStepHref(base, next.id), onClick: () => go(learnStepHref(base, next.id)) } } : {}),
    ...(summit && summit.id !== here.id ? { ahead: { kicker: `Later: ${summit.title}`, line: `The last lesson in ${here.region.name}`, href: learnStepHref(base, summit.id), onClick: () => go(learnStepHref(base, summit.id)) } } : {}),
  } : {};
  // ⛔ owner 12-02 (47t, "this is the kind of loop we need to avoid"): a lesson tag and Resume open the LESSON, not the map
  const resume = here ? learnStepHref(base, here.id) : regionHref(base, 1);
  return (
    <PlateRoot region="I" className="pl-at-page" data-atlas-volume="">
      <AtlasHero tapes={TAPES} lead={LEAD} onGo={(href) => (href.includes("#") ? document.getElementById(href.split("#")[1])?.scrollIntoView({ behavior: "smooth", block: "start" }) : go(href))}
        actions={{ primary: { label: started ? "Continue where you left off" : "Start the first lesson", href: resume, onClick: () => go(resume) },
          secondary: { label: "See every region", href: regionHref(base, 1), onClick: () => go(regionHref(base, 1)) } }}
        stats={vol ? volumeStats(vol).map((c, i) => ({ ...c, href: [`${base}#pl-at-regions-title`, `${base}/library/${VOLUME.course}`, `${base}/library`][i] })) : []}
        tags={tags} caption={["Map of Volume I: computing", "— done   - - not yet   ◆ last lesson"]}/>
      {v.status === "error" ? (
        <p className="pl-at-msg" role="alert">The regions didn’t load. <button type="button" className="pl-btn" onClick={v.retry}>Try again</button></p>
      ) : v.status === "loading" ? (
        <p className="pl-at-msg" role="status">Opening the regions…</p>
      ) : (
        <InView minHeight={720} anchor="pl-at-regions-title"><RegionPlates regions={regions} note={REGIONS_NOTE} onGo={go}/></InView>
      )}
      <InView minHeight={260}><AtlasFooter groups={atlasPlaces(base, compete)} onGo={go}/></InView>
    </PlateRoot>
  );
}

/** The run chip's seven days: this week Monday → Sunday from Your run's month (lit = practised that day, today clay). */
export function runWeek(run) {
  const month = run?.month || [];
  if (!month.length) return null;
  const today = month[month.length - 1];
  const wd = (new Date(`${today.day}T12:00:00Z`).getUTCDay() + 6) % 7;   // Monday = 0
  const week = month.slice(-(wd + 1)).map((d) => (d.lit ? "lit" : d.today ? "today" : null));
  while (week.length < 7) week.push(null);
  return week;
}

/** Atlas's area nav (ShellAreaNav's props): the VOL. I pill and its panel, the four views, More, search, the run chip. */
// ⛔ 47q audit (a): until a course is approved the Courses tab led to a coming-soon page — it waits in More until one is live.
// One read per page load (the list is cached here); before it answers the tab shows, as D204 placed it.
// ⭐ D209: the list itself is kept too — the Library's Courses collection and its bar panel list Atlas's own courses.
let coursesList = null, coursesAsk = null;
export function useAtlasCourses() {
  const [list, setList] = useState(coursesList);
  useEffect(() => {
    if (coursesList != null) return undefined;
    let on = true;
    coursesAsk ||= api("/api/atlas/courses").then((r) => { coursesList = r?.courses || []; return coursesList; }).catch(() => { coursesAsk = null; return null; });
    coursesAsk.then((v) => { if (on && v != null) setList(v); });
    return () => { on = false; };
  }, []);
  return list;
}

const gzRegionHref = (base, roman) => `${base}/gazetteer?by=region&region=${encodeURIComponent(roman)}`;
const libHref = (base, c, extra = "") => `${panelHref(base, "library")}?c=${c}${extra}`;
const regionRow = (r, href, line) => ({ key: `${r.roman}:${href}`, kind: r.kind, region: r.roman, label: `Region ${r.roman}`, name: r.name, line, href });

/** ⭐ D209 · the Library's dropdown: its own collections, in the Library page's order, each with a panel beside it. Pure. */
export function libraryMenuSections({ base, vol = null, items = [], atlasCourses = [] }) {
  const regions = vol?.regions || [];
  const count = (id) => items.filter((x) => x.collection === id).length;
  return COLLECTIONS.map((c) => {
    const href = libHref(base, c.id);
    if (c.id === "courses") {
      // ⛔ D210 P1 (47t, moved on purpose): Atlas's own courses left the Library for the bar's Courses — this collection is the
      // outside courses the lessons link to (the Library is outside resources only)
      return { id: c.id, label: c.label, href, count: count("courses") ? String(count("courses")) : null, panel: { kicker: "Courses", "data-bar-panel": "courses",
        cards: COURSE_GROUPINGS.map((g, i) => ({ tag: g.label.toUpperCase(), name: g.label.replace(/^By /, ""), line: ["Atlas, Harvard, MIT …", "The region it teaches", "Start · Build · Deepen", "Interactive or video"][i],
          href: libHref(base, "courses", `&by=${g.id}`) })),
        rows: [] } };
    }
    if (c.id === "subjects") {
      return { id: c.id, label: c.label, href, count: "1", panel: { kicker: "Subjects", "data-bar-panel": "subjects",
        cards: [{ tag: `VOL. ${VOLUME.roman}`, name: VOLUME.name, line: vol ? `${VOLUME.title} · ${regions.length} regions · ${vol.lessons} lessons` : VOLUME.title, href: base },
          { tag: "VOL. II", name: "In preparation", line: "Added here when it’s ready" }],
        rows: regions.map((r) => regionRow(r, gzRegionHref(base, r.roman), `${r.lit} of ${r.total} done`)) } };
    }
    if (c.id === "glossary") return { id: c.id, label: c.label, href: `${base}/gazetteer`, count: null, panel: null };
    const n = count(c.id);
    const held = regions.filter((r) => items.some((x) => x.collection === c.id && x.region?.roman === r.roman));
    return { id: c.id, label: c.label, href, count: n ? String(n) : null, panel: n ? { kicker: c.label, "data-bar-panel": c.id,
      // ⛔ owner 12-02: "library > courses > and then courses again … the second redundant one can be removed and the sub items
      // brought forward" — no card repeating the collection's name; its regions are the panel
      cards: [],
      rows: held.map((r) => regionRow(r, libHref(base, c.id, `&r=${r.roman}`), `${items.filter((x) => x.collection === c.id && x.region?.roman === r.roman).length} here`)) } : null };
  });
}

/** ⭐ D210 P1 · the bar's Courses menu: every course (Volume I's first), each with its sections in a panel beside it — a section
 *  opens its first lesson (Volume I: a region's first lesson; a D204 course: its contents). Pure. */
export function coursesMenuSections({ base, vol = null, course = null, atlasCourses = [] }) {
  const regions = vol?.regions || [];
  const volume = { id: VOLUME.course, label: VOLUME.title, href: base, count: vol ? String(vol.lessons) : null, panel: { kicker: `Volume ${VOLUME.roman} · ${VOLUME.title}`, "data-bar-panel": "course-volume",
    cards: [],
    rows: regions.map((r, i) => { const first = course?.modules?.[i]?.lessons?.[0];
      return regionRow(r, first ? learnStepHref(base, first.id) : `${base}/region/${r.n}`, `${r.total} lessons${r.lit ? ` · ${r.lit} done` : ""}`); }) } };
  const own = atlasCourses.map((k) => {
    const r = regions.find((x) => x.roman === k.region) || regions[2] || { roman: "III", kind: "tree" };
    return { id: k.id, label: k.title, href: `${base}/courses/${k.id}`, count: String(k.total || "") || null, panel: { kicker: k.title, "data-bar-panel": `course-${k.id}`,
      cards: [],
      rows: (k.sections || []).map((sec) => ({ key: `${k.id}:${sec.n}`, kind: r.kind, region: r.roman, label: `Section ${String(sec.n).padStart(2, "0")}`, name: sec.title,
        line: `${sec.total} lessons${sec.done ? ` · ${sec.done} done` : ""}`, href: `${base}/courses/${k.id}` })) } };
  });
  return [volume, ...own];
}

/** ⭐ D209 · the Gazetteer's dropdown (D208's panel, kept): Search · By region · By role, then the regions → the Gazetteer by region. */
export function gazetteerPanel({ base, vol = null }) {
  const regions = vol?.regions || [];
  return { kicker: "Gazetteer", "data-bar-panel": "gazetteer",
    cards: [{ tag: "SEARCH", name: "Look anything up", line: "Every term, A–Z", href: `${base}/gazetteer` },
      { tag: "BY REGION", name: "By region", line: "The eight regions’ entries", href: `${base}/gazetteer?by=region` },
      { tag: "BY ROLE", name: "By role", line: "What each role’s jobs ask for", href: `${base}/gazetteer?by=role` }],
    rows: regions.map((r) => regionRow(r, gzRegionHref(base, r.roman), r.blurb || `${r.total} lessons`)) };
}

export function useAtlasAreaNav({ base = "/app/atlas", signedIn = true, compete = null } = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  const v = useVolume(signedIn);   // ⛔ owner 12-02: no run read — the bar's progress chip is gone
  const go = routerGo(navigate);
  const slug = decodeURIComponent(location.pathname.slice(base.length).replace(/^\/+|\/+$/g, ""));
  const vol = v.course ? volumeOf(v.course, v.marks) : null;
  const atlasCourses = useAtlasCourses() || [];
  const items = useMemo(() => (v.course && vol ? libraryOf(v.course, v.marks, vol) : []), [v.course, v.marks, vol]);
  // ⭐ D209 (owner 12-02, the bar final + CORRECTED): Atlas's bar = Your map · Library ▾ · Gazetteer ▾ (+ search). The VOL. I
  // subjects pill leaves the bar (Subjects is a Library collection now) and Courses moves into the Library's Courses collection.
  // Your map has no dropdown; Library's hover opens a menu of its collections with a panel beside each; Gazetteer's hover opens
  // its panel; a click on either goes to its page. Every other place stays in More (D200 Rule 1: nothing lost).
  const views = [
    { id: "map", label: "Your map", href: panelHref(base, "your-map"), icon: "map" },
    // ⭐ D210 P1 (47t, owner 12-02: "courses should be part of the top bar since it has many subsections and that way we can have
    // another subset menu dock like the one we have inside library"): Courses is its own item — every course (Volume I's
    // From silicon to software first) with its sections in a panel beside it; the lessons live inside their courses
    { id: "courses", label: "Courses", href: `${base}/courses`, icon: "courses",
      drop: <LibraryMenu sections={coursesMenuSections({ base, vol, course: v.course, atlasCourses })} onGo={go} label="Courses"/> },
    { id: "library", label: "Library", href: panelHref(base, "library"), icon: "library",
      drop: <LibraryMenu sections={libraryMenuSections({ base, vol, items, atlasCourses })} onGo={go}/> },
    { id: "gazetteer", label: "Gazetteer", href: `${base}/gazetteer`, icon: "gazetteer",
      drop: <BarPanel {...gazetteerPanel({ base, vol })} onGo={go}/> },
  ];
  // ⭐ D208 L1: each view prefetches its page's chunk on hover / focus intent (~150 ms), once
  for (const view of views) if (CHUNK_FOR_VIEW[view.id]) view.prefetch = prefetchOnIntent(CHUNK_FOR_VIEW[view.id]);
  const folded = [
    { id: "home", label: "Atlas home", href: base, icon: "map" },
    { id: "routes", label: "Routes", href: `${base}/routes`, icon: "route" },
  ];
  const current = slug === "your-map" || slug === "your-route" || slug.startsWith("family/") ? "map"
    : slug === "courses" || slug.startsWith("courses/") ? "courses"
    : slug === "library" ? "library"
    : !slug || slug.startsWith("region/") ? undefined
    : slug === "gazetteer" || slug.startsWith("gazetteer/") ? "gazetteer"
    : slug === "routes" || slug.startsWith("routes/") ? undefined
    : /^(your-run|todays-question|the-audit|this-weeks-market|league|challenges|overview|check|library\/.+|bar\/.+)$/.test(slug) ? undefined
    : "gazetteer";   // a term's entry, /atlas/<slug>, is the Gazetteer's
  const inViews = new Set(["your-map", "courses", "library", "gazetteer"]);
  const more = [...folded, ...atlasPlaces(base, compete).flatMap((g) => g.links).filter((l) => !inViews.has(l.id))];
  // ⛔ owner 12-02: "remove the progress indicator on the top right, it doesnt have any purpose, now that practise is not a part of
  // atlas" — no streak chip; practice progress (the Logbook) lives in the Playground's Your progress.
  return {
    area: "Atlas", views, current, more, placeholder: "Look up a term…", pill: null, chip: null,
    onGo: (id, href) => go(href),
  };
}

// ── /atlas/region/<n> ─────────────────────────────────────────────────────────────────────────────────────────────────
const VIEWS = [
  { id: "terrain", label: "Map", sub: "lessons on a map" },
  { id: "route", label: "In order", sub: "lessons one after another" },
  { id: "index", label: "List", sub: "find a lesson by name" },
];

/** A region of Volume I: the plate header (emblem, name, its places, the dial), the next waypoint, then Terrain · Route · Index. */
export function AtlasRegionPage({ base, n, signedIn }) {
  const navigate = useNavigate();
  const location = useLocation();
  const go = routerGo(navigate);
  const v = useVolume(signedIn, { circle: true });
  const params = new URLSearchParams(location.search);
  const view = VIEWS.some((x) => x.id === params.get("view")) ? params.get("view") : "terrain";
  const vol = useMemo(() => (v.course ? volumeOf(v.course, v.marks) : null), [v.course, v.marks]);
  const module = v.course?.modules?.[n - 1] || null;
  const region = vol?.regions?.[n - 1] || null;
  const places = useMemo(() => (module && vol ? regionPlaces(module, v.marks, { circle: v.circle, regions: vol.regions, course: v.course }) : []), [module, vol, v.marks, v.circle, v.course]);
  const trails = useMemo(() => regionTrails(places, v.circle), [places, v.circle]);
  const setView = (id) => { const q = new URLSearchParams(location.search); q.set("view", id); navigate(`${location.pathname}?${q}`, { replace: true }); };
  const at = params.get("at");
  if (v.status === "error") return <PlateRoot className="pl-at-page"><p className="pl-at-msg" role="alert">This region didn’t load. <button type="button" className="pl-btn" onClick={v.retry}>Try again</button></p></PlateRoot>;
  if (v.status === "loading") return <PlateRoot className="pl-at-page"><p className="pl-at-msg" role="status">Opening the region…</p></PlateRoot>;
  if (!module || !region) return <PlateRoot className="pl-at-page"><p className="pl-at-msg" role="status" data-atlas-missing="">There’s no region {n} in Atlas. <a href={base} onClick={(e) => { e.preventDefault(); go(base); }}>Back to Atlas</a></p></PlateRoot>;
  const nextP = places.find((p) => p.state === "next") || null;
  const fromOf = (p) => { const t = trails.find((x) => x.id.endsWith(`>${p.id}`)); return t ? places.find((q) => q.id === t.id.split(">")[0])?.name : null; };
  const notes = places.reduce((a, p) => a + p.notes, 0);
  const placeHref = (p) => learnStepHref(base, p.id);
  const stage = Object.fromEntries(STAGES.map((s) => [s.id, s]));
  return (
    <PlateRoot region={region.roman} className="pl-at-page" data-atlas-region-page={region.n}>
      <main className="pl-at-region" id="region">
        <RegionHeader emblem={region.kind} roman={region.roman} name={region.name} lead={`${region.blurb} Lessons run from ${places[0]?.name} to ${places[places.length - 1]?.name}.`}
          chips={[`${places.length} lesson${places.length === 1 ? "" : "s"}`, `${notes} video${notes === 1 ? "" : "s"}`, `${region.lit} done`]} lit={region.lit} total={region.total}
          waypoint={nextP ? { grid: nextP.grid, name: nextP.name, line: `${nextP.checks.total} question${nextP.checks.total === 1 ? "" : "s"}${fromOf(nextP) ? ` · after ${fromOf(nextP)}` : ""}`,
            href: placeHref(nextP), onClick: () => go(placeHref(nextP)) } : null}/>
        <RegionViews views={VIEWS} view={view} onView={setView} roman={region.roman} places={places} trails={trails} initial={at}
          card={(p) => ({ grid: p.grid, stage: stage[p.stage], name: p.name, checks: p.checks, status: placeStatus(p, fromOf(p)), notes: p.notes, href: placeHref(p), onOpen: () => go(placeHref(p)) })}
          statusWord={STATUS_WORD} onInterchange={(ir) => go(regionHref(base, ir.n))} interchangeHref={(ir) => regionHref(base, ir.n)}/>
      </main>
    </PlateRoot>
  );
}

// ── /atlas/library ────────────────────────────────────────────────────────────────────────────────────────────────────
/** The Library: every outside resource the course links to, filed by collection and region (never draft's own lessons). */
export function AtlasLibraryPage({ base, signedIn }) {
  const navigate = useNavigate();
  const location = useLocation();
  const go = routerGo(navigate);
  const v = useVolume(signedIn);
  const params = new URLSearchParams(location.search);
  const thumbs = useLearnThumbs();
  const cat = COLLECTIONS.some((c) => c.id === params.get("c")) ? params.get("c") : "notes";
  const [mod, setMod] = useState(params.get("r") || "all");   // ⭐ D209: the bar panel's region rows open ?c=…&r=<roman>
  useEffect(() => { setMod(params.get("r") || "all"); }, [location.search]);   // eslint-disable-line react-hooks/exhaustive-deps
  const atlasCourses = useAtlasCourses() || [];
  const by = COURSE_GROUPINGS.some((g) => g.id === params.get("by")) ? params.get("by") : "provider";
  const vol = useMemo(() => (v.course ? volumeOf(v.course, v.marks) : null), [v.course, v.marks]);
  const items = useMemo(() => (v.course ? libraryOf(v.course, v.marks, vol) : []), [v.course, v.marks, vol]);
  const [opened, setOpened] = useState({});
  const setCat = (id) => { const q = new URLSearchParams(location.search); q.set("c", id); q.delete("r"); q.delete("by"); setMod("all"); navigate(`${location.pathname}?${q}`, { replace: true }); };
  const setBy = (id) => { const q = new URLSearchParams(location.search); q.set("by", id); navigate(`${location.pathname}?${q}`, { replace: true }); };
  const counts = Object.fromEntries(COLLECTIONS.map((c) => [c.id, items.filter((x) => x.collection === c.id).length]));
  counts.courses += atlasCourses.length;   // ⭐ D209: Atlas's own courses are in the Courses collection
  counts.subjects = 1;
  const shelf = useMemo(() => courseShelf({ outside: items.filter((x) => x.collection === "courses"), atlas: [],   /* ⛔ D210 P1: Atlas's courses are the bar's Courses */ regions: vol?.regions || [], course: v.course, base }),
    [items, atlasCourses, vol, v.course, base]);
  const pool = items.filter((x) => x.collection === cat);
  // ⭐ D117 C8: opening an outside link FROM DRAFT is an earned mark (the course page records it the same way)
  const open = (x) => {
    if (!signedIn) return;
    setOpened((o) => ({ ...o, [x.id]: true }));
    api("/api/learn/opened", { method: "POST", body: JSON.stringify({ id: x.id }), keepalive: true }).catch(() => {});
  };
  const c = COLLECTIONS.find((k) => k.id === cat);
  return (
    <PlateRoot region="I" className="pl-at-page" data-atlas-library="">
      <div className="pl-at-lib" id="lib">
        <LibraryAside cats={COLLECTIONS.map((k) => ({ id: k.id, label: k.label, icon: k.icon, count: k.id === "glossary" ? "—" : v.status === "ready" ? (counts[k.id] ? String(counts[k.id]) : "—") : "…" }))}
          current={cat} onCat={setCat}/>
        <LibraryShelfView status={v.status} error={v.error} onRetry={v.retry} cat={c} view={collectionView(cat)} items={pool.map((x) => ({ ...x, opened: x.opened || !!opened[x.id], ...(x.kind === "Book" ? { cover: thumbs[x.url]?.src || "" } : {}) }))}
          mod={mod} onMod={setMod} onOpen={open} callNumber={callNumber}
          lessonHref={(x) => learnStepHref(base, x.lesson.id)} onLesson={(x) => go(learnStepHref(base, x.lesson.id))}
          glossaryHref={panelHref(base, "glossary")} onGlossary={() => go(panelHref(base, "glossary"))}
          shelfHref={`${base}/library/shelf`} onShelf={() => go(`${base}/library/shelf`)} onGo={go}
          courses={cat === "courses" ? { groupings: COURSE_GROUPINGS, by, onBy: setBy, groups: groupCourses(shelf.map((c) => ({ ...c, thumb: c.own ? "" : thumbs[c.href]?.src || "" })), by) } : null}
          subjects={cat === "subjects" ? { volume: { tag: `VOL. ${VOLUME.roman}`, name: VOLUME.name, href: base, line: vol ? `${VOLUME.title} · ${vol.regions.length} regions · ${vol.lessons} lessons` : VOLUME.title },
            regions: (vol?.regions || []).map((r) => ({ ...r, href: gzRegionHref(base, r.roman), line: `${r.lit} of ${r.total} done · its entries in the Gazetteer` })) } : null}/>
      </div>
    </PlateRoot>
  );
}
