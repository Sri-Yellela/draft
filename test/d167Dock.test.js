// ⭐ D197 Wave 1 #1 (47i) · THE SHELL — the dock in the plate system, to the owner-approved canvas board `Shell`
// (docs/sketches/final/project/Shell.dc.html; the design doc's addendum shell bullet; A237). ⛔ CHANGED ON PURPOSE from D167's
// dock (this file pinned D167 from 11-06 to 47h): the rail is the PLATE's (paper rail, 1.5 px ink border, 20 px radius, 4 px
// hard shadow, 84 px wide; the active item a white tile with a 1.5 px ink border and a 3 px ink shadow; badges ink mono tags;
// the /d logo an ink d with a clay slash on a white 1.5 px-bordered 44 px tile), drawn by the plate library's ONE Dock
// (plate/Shell.jsx) that components/AppNav.jsx renders; on wide screens a vertical RAIL at the LEFT, 14 px from the edge, the
// area nav across the top of the content column beside it (plate content centred in its 1,180 px column; at 2560 the extra
// width is margin, never a dock on top); below 980 px the rail becomes the phone's bottom bar and the area nav's top bar holds
// the /d tile and search. Every D167 item is kept (D200 Rule 1): the places and their order and badges, Profile's quick peek
// (now with the notifications list, A236 (b)), M, the Esc chain, Tiny floating (D190), the dock's search (now in the area nav:
// Ctrl K; the phone's search button). RETIRED with the 60 px rail (the board draws the names always): the hover-expand to
// 196 px and the /d → /draft draw-out — the checks that pinned them now pin "names always shown, one width".
// The real-Chrome tests read `scripts/fidelityShots.mjs --styles dock167` (2560 + 1280, reduced motion at "rm") and
// `--styles dock167place` (1280 · 1440 · 1920 · 2560 · 980 · 979 · 390, and a resize across 980).
// The look itself is gated pixel by pixel against the board: scripts/d196Regress.mjs pairs shell-rail / shell-active /
// shell-areanav / shell-phonebar (D196 F5, ≤ 2 %).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { at } from "../test-support/sourceAnchors.js";
import { probe as fidelityProbe } from "../test-support/fidelityProbe.mjs";

const read = (p) => fs.readFileSync(p, "utf8").replace(/\r\n/g, "\n");
const NAV = read("client/src/components/AppNav.jsx");
const CSS = read("client/src/components/AppNav.css");
const SHELL = read("client/src/plate/Shell.jsx");
const PLATE = read("client/src/plate/plate.css");
const TOP = read("client/src/components/TopBar.jsx");
const SIZES = ["2560", "1280", "rm"];

const probes = {};
function run(t, screen) {
  if (!(screen in probes)) probes[screen] = fidelityProbe(screen);
  if (probes[screen].skipped) { t.skip(probes[screen].skipped); return null; }
  return probes[screen];
}
const measured = (t) => run(t, "dock167");
const placed = (t) => run(t, "dock167place");

// ── pure ──────────────────────────────────────────────────────────────────────────────────────────────────────────
test("d197ShellOneDock (pure): the live dock IS the plate's Dock — D167's places, names and badges, Profile → the peek, Ask draft → Tiny", () => {
  assert.match(NAV, /import \{ Dock, AreaNav \} from "\.\.\/plate\/Shell\.jsx";/);   // ⛔ 47q-MARKET e (changed on purpose): no area-nav search shortcut — "/" opens the dock's search
  assert.match(NAV, /<Dock home=\{home\} items=\{items\} ask=\{ask\} current=\{current\} bar=\{bar\} onGo=\{go\} navRef=\{dockRef\}/);
  assert.doesNotMatch(NAV, /function NavItems|function ProfileItem|className="appnav-dock"/, "no second dock (A93)");
  // the places, in D167's order (DOCK_PLACES), and their names (DOCK_NAMES) — Network · Feed · Messages under the switch (D180 / 46f)
  assert.match(NAV, /export const DOCK_PLACES = Object\.freeze\(\["today", "auto-apply", "atlas", "interview", "playground", "profile"\]\);/);   // ⛔ 47q (changed on purpose): + the Playground, its own dock item — owner 11-28
  assert.match(NAV, /export const DOCK_NAMES = Object\.freeze\(\{ today: "draft", "auto-apply" : "Home", atlas: "Atlas", interview: "Interview", playground: "Playground", network: "Network", feed: "Feed", messages: "Messages" \}\);/);   // ⛔ 47q (changed on purpose): + Playground
  assert.match(NAV, /const DOCK_ICON = Object\.freeze\(\{ "auto-apply" : "home", atlas: "atlas", interview: "interview", playground: "playground", network: "network", feed: "feed", messages: "messages" \}\);/);   // ⛔ 47q (changed on purpose): + Playground
  assert.match(NAV, /export const INTERVIEW_PATH = "\/app\/interview";/);
  // the /d tile is the jobs' entry (the market); Profile is a button that opens the peek; the rail's Ask draft opens Tiny
  assert.match(NAV, /attrs: \{ "data-nav-item": brand\.id, "data-nav-brand": "" \}/);
  assert.match(NAV, /items\.push\(\{ id: "profile", label: "Profile", onPress: pressProfile, itemRef: profRef/);
  assert.match(NAV, /const ask = bar \? null : \{ onPress: pressAsk, attrs: \{ "data-nav-item": "ask", "aria-expanded": !!askOpen, "aria-controls": "appnav-ask"/);
  assert.match(NAV, /<TinyBubble open=\{askOpen\} onPress=\{pressAsk\} btnRef=\{askBtnRef\} \/>/, "Tiny's own bubble stays (D190)");
  // the dock's draw: the board's look, from plate tokens (no theme colour in the dock's own rules)
  assert.match(PLATE, /\.pl-dock \{ flex: 0 0 auto; width: var\(--pl-dock-width\);[^}]*border: var\(--pl-border\); border-radius: var\(--pl-r-plate\); box-shadow: var\(--pl-s4\);/);
  assert.match(PLATE, /\.pl-dock__item\[aria-current="page"\], \.plate a\.pl-dock__item\[aria-current="page"\] \{ background: var\(--pl-card\); border: var\(--pl-border\); box-shadow: var\(--pl-s3\); \}/);
  assert.match(PLATE, /\.pl-badge \{ position: absolute;[^}]*font-family: var\(--pl-mono\);[^}]*background: var\(--pl-ink\); color: var\(--pl-on-ink\);/);
  const place = CSS.slice(at(CSS, "/* ⭐ D197 Wave 1 #1 · A237 · THE SHELL"), at(CSS, "/* ⛔ 47j w1-shell: the side panel's rules"));   // ⛔ 47j w1-shell (changed on purpose): the side panel's rules are deleted; the anchor is the note left in their place
  assert.doesNotMatch(place, /--c-|#[0-9a-f]{3,6}\b|rgba?\(/i, "the placing rules carry no colour (FIX-1)");
});

test("d197ShellPlace (pure): the rail from 980 px up, the bottom bar below; the shell padded by the rail, never under it", async () => {
  const { dockPlace, SIDE_MIN_PX, DOCK_RAIL_PX, DOCK_EDGE_PX } = await import("../client/src/components/dockPlace.js");
  assert.equal(SIDE_MIN_PX, 980); assert.equal(DOCK_RAIL_PX, 84); assert.equal(DOCK_EDGE_PX, 14);
  for (const vw of [980, 1280, 1920, 2560, 5120]) assert.equal(dockPlace({ vw }), "side", vw);
  for (const vw of [979, 600, 390, 320]) assert.equal(dockPlace({ vw }), "phone", vw);
  // ⛔ D204 (owner 11-29 / 11-30, changed on purpose): ON TOP where the page's top is free (the market), at the side where an
  // area nav holds the top or the person pins a side; the phone's bar whatever the setting
  for (const vw of [980, 1280, 2560]) {
    assert.equal(dockPlace({ vw, topFree: true }), "top", vw);
    assert.equal(dockPlace({ vw, topFree: false }), "side", vw);
    assert.equal(dockPlace({ vw, topFree: true, pref: "left" }), "side", vw);
    assert.equal(dockPlace({ vw, topFree: true, pref: "right" }), "side", vw);
  }
  assert.equal(dockPlace({ vw: 390, topFree: true, pref: "right" }), "phone");
  const { dockSide } = await import("../client/src/components/dockPlace.js");
  assert.equal(dockSide("auto"), "left"); assert.equal(dockSide("left"), "left"); assert.equal(dockSide("right"), "right");
  assert.match(NAV, /const topFree = isJobs\(activeTab\);/, "the market's top is free (it draws no area nav)");
  assert.match(CSS, /\.appnav-plate > nav\[data-nav-dock\]\[data-place="top"\] \{\n  position: fixed; top: 10px; left: 50%; transform: translateX\(-50%\); margin: 0;/);
  assert.match(CSS, /\.appnav-plate > nav\[data-nav-dock\]\[data-place="side"\] \{\n  position: fixed; left: 10px; top: 10px; margin: 0;/);
  assert.match(CSS, /\.appnav-plate > nav\[data-nav-dock\]\[data-place="side"\]\[data-side="right"\] \{ left: auto; right: 10px; \}/);
  assert.match(CSS, /\.appnav-plate > nav\[data-nav-dock\]\[data-place="phone"\] \{\n  position: fixed; left: 0; right: 0; bottom: 0;/);
  assert.match(CSS, /:root\[data-dock-place="top"\] \[data-app-shell\] \{ padding-top: 84px; \}/, "the content starts under the top dock");
  assert.match(CSS, /:root\[data-dock-place="side"\] \[data-app-shell\] \{ padding-left: 78px; \}/, "10 + 64: the content column starts beside the strip");
  assert.match(CSS, /:root\[data-dock-place="side"\]\[data-dock-side="right"\] \[data-app-shell\] \{ padding-left: 0; padding-right: 78px; \}/);
  assert.match(NAV, /window\.addEventListener\("resize", schedule\);/, "re-placed on every resize");
  assert.doesNotMatch(CSS + NAV, /data-dock-push|--appnav-rail-w|--appnav-top-reserve/, "the D167 push and the top reserve are gone");
  // the chrome strip reserves nothing: the area nav is the content column's first thing (the board)
  assert.match(TOP, /height: 0,/);
  // Tiny (D190) floats: the bubble at the bottom-right, a perfect circle; on the bottom bar it sits above the bar
  assert.match(CSS, /\.appnav-tiny \{\n  position: fixed; right: 20px; bottom: 20px;/);
  assert.match(CSS, /width: 60px; height: 60px; aspect-ratio: 1; border-radius: 50%;/);
  assert.match(CSS, /:root\[data-dock-place="phone"\] \.appnav-tiny \{ bottom: calc\(86px \+ env\(safe-area-inset-bottom, 0px\)\); \}/);
  assert.doesNotMatch(CSS, /\[data-ask-open="true"\][^{]*\[data-app-(shell|chrome)\][^{]*\{[^}]*padding/, "the shell is never padded for Tiny");
});

test("d197ShellKeys (pure): M into the dock and out; Esc — the peek, then Tiny, then the dock; one Ctrl K; the area nav's menus close", () => {
  const keys = NAV.slice(at(NAV, "  // ⛔ 45n (owner 11-08, decision (10)): the dock is the one navigation. ⭐ D197 #1"));
  assert.match(keys, /if \(e\.key === "Escape" && peekOpen\) \{ closePeek\(\); profRef\.current\?\.focus\(\{ preventScroll: true \}\); return; \}/);
  assert.match(keys, /if \(e\.key === "Escape" && askOpen\) \{ setAskOpen\(false\);/);
  assert.match(keys, /if \(el\?\.closest\?\.\("input,textarea,select,\[contenteditable=''\],\[contenteditable='true'\]"\)\) return;/, "never while typing");
  assert.match(NAV, /"aria-keyshortcuts": "M"/);
  // §6 item 5: ONE window listener for Ctrl / Cmd K (plate/Shell.jsx), not one per search
  assert.equal((SHELL.match(/window\.addEventListener\("keydown"/g) || []).length, 1);
  assert.match(SHELL, /if \(SHORTCUT_TARGETS\.length === 1\) window\.addEventListener\("keydown", onShortcut\);/);
  assert.match(SHELL, /const onDown = \(e\) => \{ if \(!rootRef\.current\?\.contains\(e\.target\)\) setOpen\(null\); \};/, "a press outside closes an area-nav menu");
  assert.match(SHELL, /if \(e\.key !== "Escape"\) return;\n      e\.stopPropagation\(\);\n      setOpen\(null\);/, "Esc closes it");
});

// ⛔ 47q-MARKET e (changed on purpose, owner 11-29: "search is part of the dock that take the whole dock when typing or retracts")
test("d197ShellSearch → 47q-MARKET e (pure): search lives in the DOCK — its first item (and \"/\") opens the full-dock search; the area nav has none", () => {
  assert.match(NAV, /items\.unshift\(\{ id: "search", label: "Search", icon: "search", onPress: \(\) => setFinding\(true\)/);
  assert.match(NAV, /if \(e\.key === "\/" && !e\.ctrlKey/, "\"/\" opens it");
  assert.match(NAV, /finding \? createPortal\(<PlateRoot className="appnav-plate appnav-find"><DockFind market=\{isJobs\(activeTab\)\} onClose=\{\(\) => setFinding\(false\)\}\/><\/PlateRoot>, body\)/);
  assert.match(NAV, /const search = null;/, "the area nav carries a search again");
  assert.doesNotMatch(NAV, /export function ShellSearchInput|function DockSearch/, "the retired header search is back");
  const df = read("client/src/components/DockFind.jsx");
  assert.match(df, /\/api\/public\/suggest\?q=/, "the same answer as the old search (companies, people, roles, technologies)");
  for (const s of ['"This page"', '"Companies"', '"Atlas"', '"Everywhere"']) assert.ok(df.includes(s), s);
  // 47j R2 (changed on purpose): the market's views are always the plate's; the switch reaches only the ledger's nav
  // ⛔ 47j w1-retire (changed on purpose): R3 retired the switch — the ledger's nav is Home's always, so no prop carries it
  assert.match(read("client/src/App.jsx"), /<AppAreaNavSlot activeTab=\{home \? "today" : activeTab\} onHome=/);
  assert.doesNotMatch(read("client/src/App.jsx"), /ledgerPlate|useMarketPlate/);
});

test("d167ProfilePeekBasics → d197 (pure): the peek's items link to Profile's panels; the mode switch; the notifications list (A236 (b))", () => {
  for (const id of ["answers", "connections", "appearance", "notifications"]) assert.ok(NAV.includes(`link("${id}", `), id);
  assert.match(NAV, /<a href=\{ABOUT_HREF\} className="appnav-peek__name"/);
  assert.match(NAV, /export const profileHref = \(panel\) => \(panel \? `\/app\/profile\/\$\{panel\}` : "\/app\/profile"\);/);
  assert.match(NAV, /onClick=\{\(\) => \{ if \(fullAuto\) setApplyMode\?\.\("semi"\); \}\}>Ask me first<\/button>/);
  assert.match(NAV, /onClick=\{mode\.selectable \? \(\) => \{ if \(!fullAuto\) setApplyMode\?\.\("auto"\); \} : undefined\}>Apply for me<\/button>/);
  assert.match(NAV, /data-peek-notifs="" aria-expanded=\{notifsOpen\}/);
  assert.match(NAV, /onClick=\{\(\) => profile\.onMarkAll\?\.\(\)\}>Mark all read<\/button>/);
  assert.match(TOP, /notifs, onLoadNotifs: loadNotifs, onMarkAll: markAll \} : null\} \/>/, "the badge's own hook feeds the list — one state");
  assert.match(TOP, /email: user\.email \|\| "", onSignOut: onLogout,/);
  const peek = CSS.slice(at(CSS, "THE PROFILE QUICK PEEK"));
  assert.doesNotMatch(peek, /999px|border-radius: 50%;[^}]*(button|seg)/, "no pills");
  assert.match(peek, /border-radius: var\(--pl-r-plate\); background: var\(--pl-card\); color: var\(--pl-ink\);\n  border: var\(--pl-border\); box-shadow: var\(--pl-s4\);/, "the plate's card");
});

// ── real Chrome ───────────────────────────────────────────────────────────────────────────────────────────────────
test("d197ShellRail (real Chrome): the places in order, the board's rule and Ask draft, names always shown, the plate look", { timeout: 300000 }, (t) => {
  const out = measured(t); if (!out) return;
  for (const s of SIZES) {
    const r = out[s].dock.rest;
    assert.deepEqual(r.places, ["today", "search", "auto-apply", "atlas", "interview", "playground", "profile", "ask"], s);   // ⛔ 47q: + Playground (owner 11-28); + Search first (47q-MARKET e)
    assert.deepEqual(r.labels, ["Search", "Home", "Atlas", "Interview", "Playground", "Profile", "Ask draft"], `${s}: the jobs' name is the /d tile itself`);
    assert.equal(r.shown, 7, `${s}: every name shown at rest (the board)`);   // ⛔ 47q: 5 → 6 (the Playground)
    assert.equal(r.rule, true); assert.equal(r.sep, true);
    // ⛔ D204 (owner 11-29 / 11-30, changed on purpose): the market's top is free, so the dock sits ON TOP, centred
    assert.equal(r.place, "top", s);
    assert.equal(Math.round(r.rail.top), 10, `${s}: 10 px from the top`);
    assert.ok(Math.abs(r.rail.left + r.rail.right - r.vw) <= 2, `${s}: centred (${r.rail.left} / ${r.rail.right} / ${r.vw})`);
    assert.match(r.border, /^1(\.5)?px$/, "1.5 px (Chrome computes 1 px at DPR 1, as on the board)"); assert.equal(r.radius, "20px"); assert.match(r.shadow, /4px 4px 0px/);
    assert.equal(r.current.id, "today", `${s}: the market is current (the /d tile)`);
    // ⛔ 47t (changed on purpose): owner 12-02 "when its on the top or bottom let it read draft not just the short logo" — the
    // top dock draws the whole /draft wordmark in the /d tile's place, so the tile is not drawn (0 × 0; it was 38, D204)
    assert.equal(r.logo.w, 0, `${s}: the /d tile gives way to the wordmark`); assert.equal(r.logo.h, 0);
    assert.equal(r.logo.text, "/d");
    assert.equal(Math.round(out[s].dock.hoverWidth), Math.round(r.rail.width), `${s}: hovering never widens the top dock`);
  }
});

test("d197ShellKeys (real Chrome): M takes the keyboard into the dock and out; \"/\" opens the dock's search", { timeout: 300000 }, (t) => {
  const out = measured(t); if (!out) return;
  for (const s of SIZES) {
    const d = out[s].dock;
    assert.equal(d.mIn.inDock, true, `${s}: M → the dock`); assert.equal(d.mIn.item, "today"); assert.equal(d.mIn.open, "true");
    assert.equal(d.mOut.inDock, false, `${s}: M again → out`); assert.equal(d.mOut.open, null);
    // ⛔ 47q-MARKET e (changed on purpose): "/" → the full-dock search, never the area nav
    assert.equal(d.ctrlK.open, true, `${s}: "/" → the dock's search`); assert.equal(d.ctrlK.focused, true); assert.equal(d.ctrlK.inAreaNav, false);
  }
});

test("d197ShellPlace → D204 (real Chrome): on the market the dock ON TOP at every wide width, a pinned side remembered; the bottom bar below 980; no sideways scroll", { timeout: 300000 }, (t) => {
  const out = placed(t); if (!out) return;
  for (const s of ["1280", "1440", "1920", "2560", "980"]) {
    const r = out[s].node.rest;
    // ⛔ D204 (owner 11-29 / 11-30, changed on purpose): the market draws no area nav, so its top is free — the dock sits ON
    // TOP there (d204DockTopByDefault), centred, the shell padded under it
    assert.equal(r.place, "top", s); assert.equal(r.bar, false); assert.equal(r.dockPosition, "fixed");
    assert.equal(Math.round(r.dock.top), 10, `${s}: 10 px from the top`);
    assert.ok(Math.abs(r.dock.left + r.dock.right - r.vw) <= 2, `${s}: centred (${r.dock.left} / ${r.dock.right})`);
    // ⛔ 47r (changed on purpose, owner 11-30 17dac5f8): the dock floats over the market map — the shell drops its 84 px pad and the
    // map's own empty sea band (--pl-finder-band) keeps the dock clear of the land
    assert.equal(r.shellPadTop, "0px", `${s}: the market's map runs under the floating dock`); assert.equal(r.shellPadLeft, "0px");
    assert.ok(r.dock.bottom <= 84, `${s}: the dock fits the pad (${r.dock.bottom})`);
    assert.equal(r.areaNav, null, `${s}: the market draws no area nav (owner 11-30: no section button, no Import dropdown, no drafts count)`);
    assert.ok(r.scrollW <= r.vw, `${s}: no sideways scroll (${r.wide})`);
    const p = out[s].node.peek;
    assert.equal(p.open, "true"); assert.ok(p.top >= p.dockBottom + 8, `${s}: the peek under the top dock`);
  }
  // d204DockSideRemembered: the person pins a side (the peek's setting) — left, then right; the shell padded on that side
  const L = out["1280"].node.pinnedLeft, R = out["1280"].node.pinnedRight;
  assert.equal(L.rest.place, "side"); assert.equal(L.rest.side, "left");
  assert.equal(Math.round(L.rest.dock.left), 10); assert.equal(L.rest.shellPadLeft, "78px");
  assert.ok(L.peek.left >= L.peek.dockRight + 8, `pinned left: the peek beside the strip (${JSON.stringify(L.peek)})`);
  assert.deepEqual(L.peek.pref, [["auto", "false"], ["left", "true"], ["right", "false"]], "the setting says left");
  assert.equal(R.rest.place, "side"); assert.equal(R.rest.side, "right");
  assert.equal(Math.round(R.rest.vw - R.rest.dock.right), 10, "pinned right: 10 px from the right");
  assert.equal(R.rest.shellPadRight, "78px"); assert.equal(R.rest.shellPadLeft, "0px");
  assert.ok(R.peek.right <= R.peek.dockLeft - 8, "pinned right: the peek left of the strip");
  for (const s of ["979", "phone"]) {
    const r = out[s].node.rest;
    assert.equal(r.place, "phone", s); assert.equal(r.bar, true);
    assert.equal(Math.round(r.dock.left), 0); assert.equal(Math.round(r.dock.right), r.vw, `${s}: the bar spans the screen`);
    assert.equal(Math.round(r.dock.bottom), r.vh, `${s}: at the foot`);
    assert.deepEqual(r.labels, ["Market", "Search", "Home", "Atlas", "Interview", "Profile"], `${s}: the same items (⛔ 47q, owner 11-29: the phone gets no Playground; Search leads) (Ask draft by Tiny's bubble)`);
    assert.equal(r.shellPadLeft, "0px");
    assert.ok(parseFloat(r.shellPadBottom) >= r.dock.height - 1, `${s}: the shell keeps the bar's height free at its end (${r.shellPadBottom} vs ${r.dock.height})`);
    // ⛔ 47q-MARKET (changed on purpose, owner 11-29): search is the bar's own Search item — the top bar carries none
    // ⛔ owner 11-30 (changed on purpose): the market draws no area nav — no top bar on the phone either (the bar's Market item is home)
    assert.equal(r.areaNav, null, `${s}: no area nav on the market`); assert.equal(r.searchButton, false, `${s}: no second search`);
    assert.ok(r.tiny.bottom <= r.dock.top, `${s}: Tiny's bubble above the bar`);
    assert.ok(r.scrollW <= r.vw, `${s}: no sideways scroll (${r.wide})`);
    const p = out[s].node.peek;
    assert.equal(p.open, "true"); assert.ok(p.bottom <= p.dockTop - 8, `${s}: the peek above the bar`); assert.ok(p.left >= 0 && p.right <= p.vw);
  }
  assert.equal(out["1920"].node.resized.place, "phone", "1920 → 900: the bar");
  assert.equal(out.phone.node.resized.place, "top", "390 → 1280: the dock on top (the market's top is free)");
});

test("d167TinyFloats → d197 (real Chrome): the fox bubble opens a card OVER the page; the rail's Ask draft opens it too", { timeout: 300000 }, (t) => {
  const out = measured(t); if (!out) return;
  for (const s of SIZES) {
    const a = out[s].dock.ask;
    assert.equal(a.open, "true"); assert.equal(a.html, "true"); assert.equal(a.stub, true);
    assert.equal(a.bubble.width, 60); assert.equal(a.bubble.height, 60);
    assert.equal(a.bubble.right, 20); assert.equal(a.bubble.bottom, 20);
    assert.equal(a.position, "fixed"); assert.equal(a.width, 380);
    assert.equal(a.vw - a.right, 20, `${s}: the card lines up with the bubble`);
    assert.equal(a.shellPadRight, "0px"); assert.equal(a.contentRight, a.contentRightShut, `${s}: the page keeps its width`);
    assert.equal(a.dockAsk, "true", `${s}: the rail's Ask draft says Tiny is open`);
    assert.equal(out[s].dock.askAfterEsc.open, "false");
    assert.equal(out[s].dock.askFromDock.open, "true", `${s}: the rail's Ask draft opens Tiny`);
  }
});

test("d167ProfilePeekBasics → d197 (real Chrome): beside the rail, the person, the links, the mode, the notifications list, Sign out", { timeout: 300000 }, (t) => {
  const out = measured(t); if (!out) return;
  for (const s of SIZES) {
    const d = out[s].dock, p = d.peekRest;
    assert.equal(d.peekAt150, "false", `${s}: a pass over the picture does not open it`);
    assert.equal(p.open, "true", `${s}: resting ≈ 350 ms opens it`);
    assert.ok(p.top >= p.dockBottom + 8, `${s}: under the top dock, never over it (${p.top} vs ${p.dockBottom})`);
    assert.equal(p.name, "Ada Lovelace"); assert.equal(p.email, "ada@example.invalid");
    assert.deepEqual(p.links.map(([, h]) => h), ["/app/profile/about#profile-about", ...["answers", "connections", "appearance"].map((x) => `/app/profile/${x}`), "/app/profile"]);
    assert.deepEqual(p.mode.map(([l, pr]) => [l, pr]), [["Ask me first", "true"], ["Apply for me", "false"]]);
    assert.deepEqual(d.modeAfterApplyForMe, ["false", "true"]);
    assert.equal(p.signOut, true);
    assert.match(p.border, /^1(\.5)?px$/); assert.equal(p.radius, "20px"); assert.match(p.shadow, /4px 4px 0px/);
    // A236 (b): the list, in place
    assert.match(p.notifRow, /^Notifications\s*1\b/);
    const n = d.peekNotifs;
    assert.deepEqual(n.list.map(([st]) => st), ["unread", "read"]);
    assert.match(n.list[0][1], /Kestrel Payments needs one answer from you/);
    assert.equal(n.markAll, true);
    assert.ok(n.links.some(([l, h]) => l === "What to send me" && h === "/app/profile/notifications"), "what to send stays one link away");
    assert.deepEqual(d.peekAfterMarkAll.list, ["read", "read"]); assert.equal(d.peekAfterMarkAll.badge, null, `${s}: Mark all read clears the badge`);
  }
});

test("d167PeekClosesEscOutsideLeave (real Chrome): leaving it, Esc, a press outside", { timeout: 300000 }, (t) => {
  const out = measured(t); if (!out) return;
  for (const s of SIZES) {
    const d = out[s].dock;
    assert.equal(d.peekAfterLeave, "false", `${s}: leaving closes it`);
    assert.equal(d.peekAfterPress, "true", `${s}: a press opens it`);
    assert.equal(d.peekAfterEsc, "false", `${s}: Esc closes it`);
    assert.equal(d.peekAfterPress2, "true");
    assert.equal(d.peekAfterOutside, "false", `${s}: a press outside closes it`);
  }
});

test("d204SideDockBorderlessBlur + d204SideDockLabelsOnHover + d204SideDockReducedMotion (real Chrome): pinned to a side the dock is borderless over a blur strip; its names open on hover", { timeout: 300000 }, (t) => {
  const out = measured(t); if (!out) return;
  for (const s of SIZES) {
    const { rest, hover } = out[s].dock.side;
    assert.equal(rest.place, "side", s);
    assert.equal(Math.round(rest.left), 10, `${s}: 10 px from the left`); assert.equal(Math.round(rest.top), 10);
    assert.equal(rest.width, 64, `${s}: the strip is 64 px at rest`);
    assert.ok(rest.border === "0px" || rest.borderStyle === "none", `${s}: no border (${rest.border} ${rest.borderStyle})`);
    assert.equal(rest.shadow, "none", `${s}: no hard shadow`);
    assert.match(rest.blur, /blur\(14px\)/, `${s}: a backdrop blur`);
    assert.doesNotMatch(rest.bg, /^rgb\(/, `${s}: a translucent tint, not an opaque card (${rest.bg})`);
    assert.equal(rest.shown, 0, `${s}: the names wait for hover / focus`);
    assert.equal(hover.width, 196, `${s}: hover opens it`);
    assert.equal(hover.shown, 7, `${s}: every name slides out`);
    if (s === "rm") assert.equal(rest.transition, "0s", "reduced motion: no slide");
  }
});
