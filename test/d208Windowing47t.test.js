// ⭐ D208 L3 + L4 + the first-load budget (47t, owner 12-02: "they are not lazy loading and causing delay").
//   d208WindowRange        — the rows near the viewport, from measured heights + an estimate; spacers keep the full height
//   d208WindowWhole        — a short letter, or find-in-page, draws every row
//   d208AzWindowed         — the Gazetteer's A–Z columns are windowed (WindowedRows), the letter resets the measures
//   d208InViewSections     — the Atlas home's regions + footer and the Library's third region's videos on wait for the screen
//   d208InViewNoObserver   — with no IntersectionObserver a section draws at once (never stuck behind its placeholder)
//   d208FirstLoadBudget    — the entry script ≤ 450 KB gzipped and its CSS ≤ 90 KB (measured 414 / 78 after L1 + the route
//                            split); read from client/dist — skipped, with its reason, when the client is not built
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { windowRange, drawsWhole, WINDOW_MIN, ROW_ESTIMATE } from "../client/src/plate/windowing.js";

const read = (f) => fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");

test("D208 L4 · d208WindowRange — the rows within the overscan of the viewport, the spacers summing to the rest", () => {
  const count = 226;
  // the list starts 300 px below the viewport's top: rows from 0, up to 300 + 900 + overscan below
  const a = windowRange({ count, top: -300, height: 900, overscan: 400, estimate: 100 });
  assert.equal(a.start, 0);
  assert.equal(a.before, 0);
  assert.equal(a.end, 10, "(-300 + 900 + 400) / 100 rows");
  assert.equal(a.before + (a.end - a.start) * 100 + a.after, count * 100, "the column keeps its full height");
  // scrolled 5,000 px into the list
  const b = windowRange({ count, top: 5000, height: 900, overscan: 400, estimate: 100 });
  assert.equal(b.start, 46);
  assert.equal(b.before, 4600);
  assert.equal(b.end, 63);
  assert.equal(b.before + (b.end - b.start) * 100 + b.after, count * 100);
  // measured heights win over the estimate
  const heights = Array.from({ length: count }, (_, i) => (i < 10 ? 200 : undefined));
  const c = windowRange({ count, heights, top: 1500, height: 100, overscan: 0, estimate: 100 });
  assert.equal(c.start, 7, "rows 0–6 measure 1,400 px");
  assert.equal(c.before, 1400);
  // past the end: the last row stays drawn; an empty list draws nothing
  const d = windowRange({ count: 5, top: 99999, height: 900, overscan: 0, estimate: 100 });
  assert.deepEqual([d.start, d.end, d.after], [4, 5, 0]);
  assert.deepEqual(windowRange({ count: 0 }), { start: 0, end: 0, before: 0, after: 0 });
  assert.ok(ROW_ESTIMATE > 40 && ROW_ESTIMATE < 200);
});

test("D208 L4 · d208WindowWhole — a short letter or find-in-page draws every row", () => {
  assert.equal(drawsWhole(WINDOW_MIN, false), true);
  assert.equal(drawsWhole(WINDOW_MIN + 1, false), false);
  assert.equal(drawsWhole(500, true), true, "⌘F / Ctrl+F draws the whole letter so the browser finds any word");
  const src = read("client/src/plate/windowing.js");
  assert.match(src, /\(e\.metaKey \|\| e\.ctrlKey\) && String\(e\.key\)\.toLowerCase\(\) === "f"\) setFinding\(true\)/);
  assert.match(src, /window\.addEventListener\("scroll", onScroll, \{ passive: true \}\)/);
});

test("D208 L4 · d208AzWindowed — the A–Z page's two columns are windowed, reset by the letter", () => {
  const gz = read("client/src/pages/atlas/AtlasGazetteer.jsx");
  assert.match(gz, /import \{ useWindowedRows \} from "\.\.\/\.\.\/plate\/windowing\.js";/);
  assert.match(gz, /<WindowedRows key="w1" rows=\{page\.slice\(0, half\)\} render=\{row\} resetKey=\{letter\}\/>/);
  assert.match(gz, /<WindowedRows key="w2" rows=\{page\.slice\(half\)\} render=\{row\} resetKey=\{letter\}\/>/);
  assert.match(gz, /function WindowedRows\(\{ rows, render, resetKey \}\) \{\n  const ref = useRef\(null\);\n  const w = useWindowedRows\(ref, rows\.length, resetKey\);/);
  assert.match(gz, /<div aria-hidden="true" style=\{\{ height: w\.before \}\}\/>/);
});

test("D208 L3 · d208InViewSections — below-the-fold sections wait for the screen, the first ones ship with the page", () => {
  const vol = read("client/src/pages/atlas/AtlasVolume.jsx");
  assert.match(vol, /<InView minHeight=\{720\} anchor="pl-at-regions-title"><RegionPlates /, "the hero's link to the regions still lands (the placeholder carries the id)");
  assert.match(vol, /<InView minHeight=\{260\}><AtlasFooter /);
  const lib = read("client/src/plate/AtlasLibrary.jsx");
  assert.match(lib, /return ri < 2 \? drawer : <InView key=\{r\.roman\} minHeight=\{300\}>\{drawer\}<\/InView>;/, "two regions' videos ship, the rest on view");
  const src = read("client/src/plate/windowing.js");
  assert.match(src, /new window\.IntersectionObserver\(/);
  assert.match(src, /export const IN_VIEW_MARGIN = "400px";/, "D208 L3: ~400 px from the viewport");
  assert.match(src, /createElement\("div", \{ ref, id: anchor \|\| undefined, style: \{ minHeight \}, "data-in-view-wait": "" \}\)/, "a fixed-height placeholder: no shift");
});

test("D208 L3 · d208InViewNoObserver — with no IntersectionObserver the section draws at once", () => {
  const src = read("client/src/plate/windowing.js");
  assert.match(src, /const canObserve = typeof window !== "undefined" && typeof window\.IntersectionObserver === "function";\n  const \[seen, setSeen\] = useState\(force \|\| !canObserve\);/);
});

test("D208 · d208FirstLoadBudget — the entry script ≤ 450 KB gzipped, its CSS ≤ 90 KB", (t) => {
  const html = path.resolve("client/dist/index.html");
  if (!fs.existsSync(html)) { t.skip("client/dist is not built — run `npx vite build` in client/ to measure the budget"); return; }
  const page = fs.readFileSync(html, "utf8");
  const js = /<script type="module" crossorigin src="\/([^"]+\.js)"/.exec(page)?.[1];
  const css = [...page.matchAll(/<link rel="stylesheet" crossorigin href="\/([^"]+\.css)"/g)].map((m) => m[1]);
  assert.ok(js, "the entry script in index.html");
  const gz = (f) => zlib.gzipSync(fs.readFileSync(path.resolve("client/dist", f))).length;
  const jsGz = gz(js);
  const cssGz = css.reduce((a, f) => a + gz(f), 0);
  assert.ok(jsGz <= 450_000, `the entry script is ${Math.round(jsGz / 1000)} KB gzipped — over the 450 KB budget (D208: it was 867 KB before L1)`);
  assert.ok(cssGz <= 90_000, `the entry CSS is ${Math.round(cssGz / 1000)} KB gzipped — over the 90 KB budget`);
});
