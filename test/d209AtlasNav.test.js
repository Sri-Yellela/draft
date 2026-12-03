// ⭐ D209 (owner 12-02) · THE ATLAS / INTERVIEW NAVIGATION AUDIT, as built:
//   the bar = Your map · Library ▾ · Gazetteer ▾ (+ search) — the VOL. I pill and Courses leave it; hover opens a dropdown,
//   a click goes to the page, leaving the bar closes it · the Library keeps its approved collections and adds Courses (Atlas's
//   own + outside, grouped by provider · domain · level · format) and Subjects · no "explained" toggle / counter on the cards ·
//   Today's question removed (the card, the nav row, the reminder sweep, the settings row) · Your map opens on today's role ·
//   the four "coming soon" Interview pieces hidden · practice points at the Playground.
// The pages render to static markup with esbuild (no browser — the fast tier); hover is pinned at its source.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { courseOf } from "../services/learn/learnCourse.js";
import { volumeOf, libraryOf, COLLECTIONS, collectionView, courseShelf, groupCourses, COURSE_GROUPINGS, providerOf, atlasPlaces } from "../client/src/pages/atlas/volumeModel.js";
import { ATLAS_NAV, panelFor, isPanelSlug } from "../client/src/pages/atlas/atlasPanels.js";
import { INTERVIEW_HOMES, interviewSectionOf } from "../client/src/pages/interview/interviewModel.js";
import { NOTIFY_EVENTS } from "../services/notify.js";

const ROOT = path.resolve(".");
const read = (p) => fs.readFileSync(p, "utf8").replace(/\r\n/g, "\n");
/** A carve's anchor — throws when it is missing (sourceAnchorGuard: a bare indexOf reads -1 as "from the end"). */
const at = (src, anchor, from = 0) => { const i = src.indexOf(anchor, from); if (i < 0) throw new Error(`anchor not found: ${anchor}`); return i; };
const doc = JSON.parse(read("content/learn/silicon-to-software.json"));
const course = courseOf(doc, { sources: [] });
const vol = volumeOf(course, {});
const items = libraryOf(course, {}, vol);

let bundle = null;
async function load() {
  if (bundle) return bundle;
  const CLIENT = path.join(ROOT, "client"), src = path.join(CLIENT, "src");
  const require = createRequire(path.join(CLIENT, "package.json"));
  const esbuild = require("esbuild");
  const out = path.join(ROOT, "tmp", "d209-render", `nav-${process.pid}.mjs`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const entry = `
    import * as React from "react";
    import { renderToStaticMarkup } from "react-dom/server";
    export * from ${JSON.stringify(path.join(src, "plate/AtlasHome.jsx"))};
    export { LibraryShelfView, LibrarySource, CoursesShelf, SubjectsShelf, LibraryAside } from ${JSON.stringify(path.join(src, "plate/AtlasLibrary.jsx"))};
    export { AreaNav } from ${JSON.stringify(path.join(src, "plate/Shell.jsx"))};
    export { libraryMenuSections, gazetteerPanel } from ${JSON.stringify(path.join(src, "pages/atlas/AtlasVolume.jsx"))};
    export const render = (C, props) => renderToStaticMarkup(React.createElement(C, props));
    export { React };
  `;
  await esbuild.build({
    stdin: { contents: entry, resolveDir: CLIENT, loader: "jsx" }, bundle: true, platform: "node", format: "esm", outfile: out, jsx: "automatic", logLevel: "silent",
    loader: { ".css": "empty", ".woff2": "empty", ".woff": "empty", ".png": "empty", ".svg": "empty", ".jpg": "empty" },
    define: { "process.env.NODE_ENV": '"production"' }, nodePaths: [path.join(CLIENT, "node_modules")],
    banner: { js: 'import { createRequire as __cr } from "node:module"; const require = __cr(import.meta.url);' },
  });
  bundle = await import(pathToFileURL(out).href);
  try { fs.unlinkSync(out); } catch { /* untracked tmp/ */ }
  return bundle;
}

const base = "/app/atlas";
const atlasCourses = [{ id: "data-structures-and-algorithms", title: "Data structures and algorithms", region: "III", line: "The patterns.", total: 82, done: 3 }];

test("d209GazetteerOwnBarItem · the bar is Your map · Library ▾ · Gazetteer ▾ — no VOL. I pill, no Courses, the Gazetteer its own item", () => {
  const nav = read("client/src/pages/atlas/AtlasVolume.jsx");
  const body = nav.slice(at(nav, "export function useAtlasAreaNav("), at(nav, "// ── /atlas/region/<n>"));
  const ids = [...body.slice(at(body, "const views = ["), at(body, "const folded")).matchAll(/\{ id: "([a-z-]+)", label: "([^"]+)"/g)].map((m) => [m[1], m[2]]);
  // ⛔ 47t D210 P1 (moved on purpose, owner 12-02: "courses should be part of the top bar since it has many subsections and that way
  // we can have another subset menu dock like the one we have inside library" · "shouldn't the lessons be a part of the courses?")
  assert.deepEqual(ids, [["map", "Your map"], ["courses", "Courses"], ["library", "Library"], ["gazetteer", "Gazetteer"]]);
  assert.match(body, /id: "courses"[\s\S]*?drop: <LibraryMenu sections=\{coursesMenuSections\(/, "Courses drops its own menu: each course, its sections beside it");
  assert.match(body, /id: "library"[\s\S]*?drop: <LibraryMenu/, "Library drops its menu of collections");
  assert.match(body, /id: "gazetteer"[\s\S]*?drop: <BarPanel/, "the Gazetteer drops its own panel (not a Library section)");
  assert.ok(!/id: "map"[^\n]*drop:/.test(body), "Your map has no dropdown");
  assert.match(body, /pill: null/, "the VOL. I subjects pill leaves the bar");
  // (47t D210 P1: Courses is a bar item again — above)
  assert.match(body, /current = slug === "your-map"[^\n]*\? "map"/);
  assert.match(body, /slug === "courses" \|\| slug\.startsWith\("courses\/"\) \? "courses"/, "a course page (and its lessons) lights Courses");
});

test("d209LibraryLayoutUnchanged · the approved collections stay, in order, with Courses in Courses elsewhere's place and Subjects after it", () => {
  assert.deepEqual(COLLECTIONS.map((c) => c.id), ["notes", "sources", "lectures", "books", "courses", "subjects", "essays", "grounds", "guides", "glossary"]);
  assert.equal(COLLECTIONS.find((c) => c.id === "courses").label, "Courses");
  assert.equal(collectionView("notes"), "notes");
  assert.equal(collectionView("books"), "cards");
  assert.equal(collectionView("glossary"), "glossary");
  const page = read("client/src/plate/AtlasLibrary.jsx");
  for (const piece of ["export function LibraryAside", "export function LibraryChips", "export function NotesDrawer", "export function LibrarySource", "export function EmptyDrawer"]) assert.ok(page.includes(piece), piece);
});

test("d209LibraryAddsCoursesAndSubjects · Courses holds Atlas's own courses + the outside ones; Subjects lists the volume and its 8 regions", async () => {
  const { render, LibraryShelfView, SubjectsShelf } = await load();
  const shelf = courseShelf({ outside: items.filter((x) => x.collection === "courses"), atlas: atlasCourses, regions: vol.regions, course, base });
  const own = shelf.filter((x) => x.own);
  assert.equal(own.length, 1);
  assert.equal(own[0].provider, "Atlas");
  assert.equal(own[0].href, `${base}/courses/data-structures-and-algorithms`, "an Atlas course opens in place");
  for (const x of shelf.filter((c) => !c.own)) assert.match(x.href, /^https?:\/\//, "an outside course links out (never hosted)");
  const html = render(LibraryShelfView, { status: "ready", cat: COLLECTIONS.find((c) => c.id === "courses"), view: "courses", items: [],
    courses: { groupings: COURSE_GROUPINGS, by: "provider", groups: groupCourses(shelf, "provider") } });
  assert.match(html, /data-courses-shelf="provider"/);
  assert.match(html, /data-course-group="Atlas"/);
  assert.match(html, /href="\/app\/atlas\/courses\/data-structures-and-algorithms"/);
  const subj = render(SubjectsShelf, { volume: { tag: "VOL. I", name: "Computing", href: base, line: "x" },
    regions: vol.regions.map((r) => ({ ...r, href: `${base}/gazetteer?by=region&region=${r.roman}`, line: "y" })) });
  assert.match(subj, /data-volume="VOL. I"/);
  assert.match(subj, /VOL\. II/);
  assert.equal((subj.match(/gazetteer\?by=region&amp;region=/g) || []).length, 8, "each region opens the Gazetteer by region");
});

test("d209CoursesGroupBy · provider · domain · level · format — Atlas first, domains in region order, levels in order", () => {
  assert.deepEqual(COURSE_GROUPINGS.map((g) => g.id), ["provider", "domain", "level", "format"]);
  const fake = [
    { id: "a", provider: "Atlas", domain: vol.regions[2], level: "Start", format: "Interactive", own: true },
    { id: "b", provider: "Harvard", domain: vol.regions[0], level: "Deepen", format: "Online course" },
    { id: "c", provider: "MIT OpenCourseWare", domain: vol.regions[3], level: "Build", format: "Video lectures" },
    { id: "d", provider: "Harvard", domain: vol.regions[0], level: "Start", format: "Online course" },
  ];
  assert.equal(groupCourses(fake, "provider")[0].title, "Atlas");
  assert.deepEqual(groupCourses(fake, "domain").map((g) => g.title.split(" ")[1]), ["I", "III", "IV"]);
  assert.deepEqual(groupCourses(fake, "level").map((g) => g.title), ["Start", "Build", "Deepen"]);
  assert.deepEqual(groupCourses(fake, "format").map((g) => g.title).sort(), ["Interactive", "Online course", "Video lectures"]);
  assert.equal(providerOf({ url: "https://cs50.harvard.edu/x/" }), "Harvard");
  assert.equal(providerOf({ url: "https://ocw.mit.edu/courses/6-006/" }), "MIT OpenCourseWare");
  assert.equal(providerOf({ url: "https://www.example.org/course" }), "example.org");
});

test("d209HoverOpensClickNavigates · a view with a drop opens on hover / focus; its link keeps its href and navigates on click", async () => {
  const shell = read("client/src/plate/Shell.jsx");
  assert.match(shell, /onPointerEnter=\{\(\) => \{ setOpen\(`view:\$\{v\.id\}`\); v\.prefetch\?\.start\(\); \}\}/, "hover opens the drop (and prefetches its page, D208 L1)");
  assert.match(shell, /onFocus=\{!phone && v\.drop \? \(\) => \{ setOpen\(`view:\$\{v\.id\}`\);/, "focus opens the drop (keyboard)");
  assert.match(shell, /onClick=\{\(e\) => go\(e, v\)\}/, "a click goes to the view's page (not a toggle)");
  const { render, AreaNav, React } = await load();
  const html = render(AreaNav, { area: "Atlas", views: [
    { id: "map", label: "Your map", href: `${base}/your-map`, icon: "map" },
    { id: "library", label: "Library", href: `${base}/library`, icon: "library", drop: React.createElement("div", { "data-x": "lib" }) },
    { id: "gazetteer", label: "Gazetteer", href: `${base}/gazetteer`, icon: "gazetteer", drop: React.createElement("div", { "data-x": "gz" }) }], current: "library" });
  assert.match(html, /href="\/app\/atlas\/library"[^>]*aria-haspopup="true"/);
  assert.match(html, /href="\/app\/atlas\/gazetteer"[^>]*aria-haspopup="true"/);
  assert.ok(!/href="\/app\/atlas\/your-map"[^>]*aria-haspopup/.test(html), "Your map: no dropdown");
  assert.ok(!html.includes('data-x="lib"'), "closed until hovered");
  const phone = render(AreaNav, { area: "Atlas", phone: true, views: [{ id: "library", label: "Library", href: `${base}/library`, drop: React.createElement("div", { "data-x": "lib" }) }] });
  assert.ok(!phone.includes("aria-haspopup"), "the phone draws plain links");
});

test("d209MenuClosesOnLeave · leaving the bar closes a view's drop; Esc and a press outside close it too; one open at a time", () => {
  const shell = read("client/src/plate/Shell.jsx");
  assert.match(shell, /<header className="pl-areanav" ref=\{rootRef\} onPointerLeave=\{\(\) => setOpen\(\(o\) => \(String\(o \|\| ""\)\.startsWith\("view:"\) \? null : o\)\)\}>/);
  assert.match(shell, /onBlur=\{\(e\) => \{ if \(!e\.currentTarget\.contains\(e\.relatedTarget\)\) setOpen/, "tabbing out closes it");
  assert.match(shell, /if \(e\.key !== "Escape"\) return;/);
  assert.match(shell, /const \[open, setOpen\] = useState\(null\);/, "one `open` — one panel at a time");
});

test("D209 · the Library's dropdown lists its own collections, each with a panel in the subjects menu's anatomy; every card and row links", async () => {
  const { render, LibraryMenu, BarPanel, libraryMenuSections, gazetteerPanel } = await load();
  const sections = libraryMenuSections({ base, vol, items, atlasCourses });
  assert.deepEqual(sections.map((s) => s.id), COLLECTIONS.map((c) => c.id), "the Library's collections, in its order");
  const courses = sections.find((s) => s.id === "courses");
  // ⛔ 47t D210 P5 (moved on purpose, owner 12-02: "the courses are again divided into 2 sections … fix this"): ONE Courses page —
  // the Library's Courses (and each grouping card) open the bar's Courses page
  assert.equal(courses.href, `${base}/courses`);
  assert.deepEqual(courses.panel.cards.map((c) => c.href), COURSE_GROUPINGS.map((g) => `${base}/courses?by=${g.id}`));
  // ⛔ 47t D210 P1 (moved on purpose, owner 12-02: "courses should be part of the top bar since it has many subsections and that way
  // we can have another subset menu dock like the one we have inside library" · "shouldn't the lessons be a part of the courses?") — the Library's Courses are the outside ones; Atlas's own are the bar's Courses menu
  assert.deepEqual(courses.panel.rows, []);
  const subjects = sections.find((s) => s.id === "subjects");
  assert.equal(subjects.panel.rows.length, 8);
  assert.equal(subjects.panel.cards[0].href, base, "VOL. I opens Atlas home");
  const html = render(LibraryMenu, { sections });
  assert.match(html, /data-library-menu=""/);
  assert.match(html, /class="pl-at-vols pl-at-vols--bar"[^>]*data-library-panel="notes"/, "the first collection's panel shows beside the menu");
  assert.ok(!/aria-current="true"[^>]*class="pl-at-vols__vol"|class="pl-at-vols__vol"[^>]*aria-current="true"/.test(html), "owner 12-02: no card lit by default — clay marks the hovered one");
  assert.ok(!sections.find((s) => s.id === "notes").panel.cards.length, "owner 12-02: no card repeating the collection's name");
  const gz = render(BarPanel, gazetteerPanel({ base, vol }));
  assert.match(gz, /data-bar-panel="gazetteer"/);
  assert.equal((gz.match(/class="pl-at-vols__row"/g) || []).length, 8);
  assert.ok(!/<a [^>]*class="pl-at-vols__(row|vol)"(?![^>]*href=)/.test(gz), "every card and row is a link");
});

test("d209NoExplainedToggle · the catalogue cards carry no explained toggle, stamp, pressed state or N-of-M counter", async () => {
  const src = read("client/src/plate/AtlasLibrary.jsx");
  assert.ok(!/I can explain it|EXPLAINED|Lesson done|lessons done|aria-pressed=\{explained|data-explained/.test(src));
  const { render, LibrarySource } = await load();
  const html = render(LibrarySource, { call: "I.1 KNU", venue: "Book", title: "TAOCP", authors: "Knuth", why: "why", region: vol.regions[0], href: "https://example.org", action: { label: "Go to its lesson", href: "/x" } });
  assert.match(html, /Go to its lesson/);
  assert.ok(!/aria-pressed|explained/i.test(html));
});

test("D209 (b) · Today's question is removed: no card, no nav row, no place link, no reminder sweep, no settings row; its address opens Your map", () => {
  assert.ok(!fs.existsSync("client/src/pages/atlas/TodayCard.jsx"));
  assert.ok(!ATLAS_NAV.flatMap((g) => g.panels).some((p) => p.id === "todays-question"));
  assert.equal(panelFor("todays-question"), "your-map");
  assert.ok(isPanelSlug("todays-question"), "the address stays reserved (no node can take it)");
  assert.ok(!atlasPlaces(base).flatMap((g) => g.links).some((l) => l.id === "todays-question"));
  assert.ok(!/TodayCard/.test(read("client/src/pages/atlas/AtlasPage.jsx").replace(/\{\/\*[\s\S]*?\*\/\}/g, "")));
  assert.ok(!/todays-question/.test(read("client/src/pages/audit/AuditPage.jsx")), "the audit leads into the Playground");
  assert.equal(NOTIFY_EVENTS.daily_question.retired, true);
  assert.match(read("routes/notify.js"), /\.filter\(\(\[, e\]\) => !e\.retired &&/);
  assert.match(read("server.js"), /if \(process\.env\.DAILY_REMINDERS === "on"\) setInterval\(\(\) => \{\n\s*runDailyReminders/);
});

test("D209 · Your map opens on the person's current role (role=current), the aim one chip away", () => {
  assert.match(read("client/src/pages/atlas/SkillMap.jsx"), /const \[role, setRole\] = useState\("current"\);/);
  const svc = read("services/atlas/skillMap.js");
  assert.match(svc, /if \(String\(asked \?\? ""\)\.trim\(\) === "current"\) \{\n\s*roleId = \(currentId != null && index\.roles\.has\(currentId\) \? currentId : null\);\n\s*asked = null;/);
});

test("D209 · Interview hides its four coming-soon pieces (guides' drawer, mock, coach, past); their addresses open the view; drills go to the Playground", () => {
  const pg = read("client/src/pages/interview/ProvingGround.jsx");
  assert.ok(!/data-coming=|data-past-empty|iv-mock|iv-past/.test(pg));
  assert.match(pg, /\{companies\.length \? \(\n\s*<section className="pl-section pl-section--last" aria-labelledby="iv-guides-t"/);
  assert.match(pg, /href="\/app\/playground" onClick=\{go\("\/app\/playground"\)\} data-interview-playground=""/);
  for (const id of ["mock", "coach", "past"]) { assert.ok(INTERVIEW_HOMES[id], id); assert.equal(interviewSectionOf(id), null, id); }
});

test("D209 (c) · every Gazetteer entry links its practice in the Playground", () => {
  assert.match(read("client/src/pages/atlas/AtlasGazetteer.jsx"),
    // ⛔ 47t D210 P2 (moved on purpose): a taught term opens ITS lesson's practice (/app/playground?lesson=<id>)
    /<GoLink className="pl-btn" href=\{n\?\.kind === "pattern" \? "\/app\/playground\?view=pattern" : practiseLesson \? `\/app\/playground\?lesson=\$\{encodeURIComponent\(practiseLesson\)\}` : "\/app\/playground"\} onGo=\{go\} data-atlas-playground="">Practise this in the Playground<\/GoLink>/);
});
