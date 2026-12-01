// ⭐ D197 Wave 1 #5–#7 (47h, lane atlas) · ATLAS IN THE PLATE SYSTEM — the three approved boards on real data:
//   /atlas                 Volume I, Atlas's front page (board `Home`)       → AtlasVolumeHome
//   /atlas/region/<n>      a region: Terrain · Route · Index (board `Map`)   → AtlasRegionPage
//   /atlas/library         the Library, outside resources only (`Library`)  → AtlasLibraryPage
// and Atlas's area nav (the shell's ShellAreaNav slot, the Shell board's figure C: the VOL. I pill + its volumes panel ·
// Your map · Library · Today's question · League (with its switch) · More · search · the run chip) → useAtlasAreaNav.
// The data is Atlas's own (pages/atlas/volumeModel.js says where each number comes from); the plate components draw it
// (plate/AtlasHome.jsx · AtlasRegion.jsx · AtlasLibrary.jsx). Nothing that was reachable before is lost (D200 Rule 1):
// every other Atlas place stays at its address and in the nav's More (docs/revamp/atlas.md, "where each row lives now").
import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { api } from "../../lib/api.js";
import PlateRoot from "../../plate/PlateRoot.jsx";
import { AtlasHero, RegionPlates, AtlasFooter, VolumesPanel } from "../../plate/AtlasHome.jsx";
import { RegionHeader, RegionViews } from "../../plate/AtlasRegion.jsx";
import { LibraryAside, LibraryShelfView } from "../../plate/AtlasLibrary.jsx";
import { useLearnThumbs } from "../../components/ResourceTile.jsx";   // ⭐ 47s P3: the stored book covers
import { atlasPlaces, volumeOf, volumeStats, VOLUME, regionPlaces, regionTrails, placeStatus, STATUS_WORD, STAGES, libraryOf, COLLECTIONS, collectionView, callNumber } from "./volumeModel.js";
import { learnStepHref, panelHref } from "./atlasPanels.js";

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
    ...(summit && summit.id !== here.id ? { ahead: { kicker: `Later: ${summit.title}`, line: `The last lesson in ${here.region.name}`, href: regionHref(base, here.module, summit.id), onClick: () => go(regionHref(base, here.module, summit.id)) } } : {}),
  } : {};
  const resume = here ? regionHref(base, here.module, here.id) : regionHref(base, 1);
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
        <RegionPlates regions={regions} note={REGIONS_NOTE} onGo={go}/>
      )}
      <AtlasFooter groups={atlasPlaces(base, compete)} onGo={go}/>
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
let coursesLive = null, coursesAsk = null;
function useCoursesLive() {
  const [live, setLive] = useState(coursesLive);
  useEffect(() => {
    if (coursesLive != null) return undefined;
    let on = true;
    coursesAsk ||= api("/api/atlas/courses").then((r) => { coursesLive = (r?.courses?.length || 0) > 0; return coursesLive; }).catch(() => { coursesAsk = null; return null; });
    coursesAsk.then((v) => { if (on && v != null) setLive(v); });
    return () => { on = false; };
  }, []);
  return live;
}

export function useAtlasAreaNav({ base = "/app/atlas", signedIn = true, compete = null } = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  const v = useVolume(signedIn, { run: true });
  const go = routerGo(navigate);
  const slug = decodeURIComponent(location.pathname.slice(base.length).replace(/^\/+|\/+$/g, ""));
  const vol = v.course ? volumeOf(v.course, v.marks) : null;
  // ⭐ D201 (6) (47m, lane gaz): Atlas's nav shrinks to the five — Your map (Volume I, the physical map) · Gazetteer · Routes ·
  // Library · Your survey (+ the run chip). Every other place stays in More (D200 Rule 1: nothing lost).
  // ⭐ 47q · D204 (owner 11-29, answer (2)): the nav is Courses · Gazetteer · Library. Your map, Routes and Your survey move into
  // More (D200 Rule 1: nothing lost) until their forwards land — Routes fold into Courses, Your map's regions become the
  // course outline's colours, Your survey goes (its claimed / proven states were removed in 47p).
  const views = [
    { id: "courses", label: "Courses", href: `${base}/courses`, icon: "route" },
    { id: "gazetteer", label: "Gazetteer", href: `${base}/gazetteer`, icon: "gazetteer" },
    { id: "library", label: "Library", href: panelHref(base, "library"), icon: "library" },
  ];
  const folded = [
    { id: "map", label: "Your map", href: base, icon: "map" },
    { id: "routes", label: "Routes", href: `${base}/routes`, icon: "route" },
    { id: "survey", label: "Your survey", href: panelHref(base, "your-map"), icon: "plots" },
  ];
  const current = slug === "courses" || slug.startsWith("courses/") ? "courses"
    : !slug || slug.startsWith("region/") ? undefined
    : slug === "gazetteer" || slug.startsWith("gazetteer/") ? "gazetteer"
    : slug === "routes" || slug.startsWith("routes/") ? undefined
    : slug === "your-map" || slug === "your-route" || slug.startsWith("family/") ? undefined
    : slug === "library" ? "library"
    : /^(your-run|todays-question|the-audit|this-weeks-market|league|challenges|overview|check|library\/.+|bar\/.+)$/.test(slug) ? undefined
    : "gazetteer";   // a term's entry, /atlas/<slug>, is the Gazetteer's
  const inViews = new Set(["your-map", "library"]);
  const coursesShown = useCoursesLive() !== false;
  const navViews = coursesShown ? views : views.filter((x) => x.id !== "courses");
  const navFolded = coursesShown ? folded : [views[0], ...folded];
  const more = [...navFolded, ...atlasPlaces(base, compete).flatMap((g) => g.links).filter((l) => !inViews.has(l.id))];
  const week = runWeek(v.run);
  return {
    area: "Atlas", views: navViews, current, more, placeholder: "Look up a term…",
    pill: { tag: `VOL. ${VOLUME.roman}`, name: VOLUME.name,
      panel: <VolumesPanel regions={vol ? withHrefs(base, vol.regions) : []} onGo={go}
        volume={{ tag: `VOL. ${VOLUME.roman}`, name: VOLUME.name, href: base, line: vol ? `${VOLUME.title} · ${vol.regions.length} regions · ${vol.lessons} lessons` : VOLUME.title }}/> },
    chip: week ? { kind: "run", days: week, href: panelHref(base, "your-run"), onGo: go,
      label: `Your streak: practised ${week.filter((d) => d === "lit").length} of 7 days this week` } : null,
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
  const [mod, setMod] = useState("all");
  const vol = useMemo(() => (v.course ? volumeOf(v.course, v.marks) : null), [v.course, v.marks]);
  const items = useMemo(() => (v.course ? libraryOf(v.course, v.marks, vol) : []), [v.course, v.marks, vol]);
  const [opened, setOpened] = useState({});
  const setCat = (id) => { const q = new URLSearchParams(location.search); q.set("c", id); setMod("all"); navigate(`${location.pathname}?${q}`, { replace: true }); };
  const counts = Object.fromEntries(COLLECTIONS.map((c) => [c.id, items.filter((x) => x.collection === c.id).length]));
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
          shelfHref={`${base}/library/shelf`} onShelf={() => go(`${base}/library/shelf`)}/>
      </div>
    </PlateRoot>
  );
}
