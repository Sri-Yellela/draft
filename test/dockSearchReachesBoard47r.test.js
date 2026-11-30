// ⛔⛔ 47r (owner 11-30: "the main search is broken, i tried various searches and all of them are broken and returns nothing").
// Cause: the dock's search hands its words to the board through lib/boardSearch.js, and the only listener (BoardSearchBar)
// had been mounted nowhere since 47q-MARKET retired the market's search row — every search was announced to nobody. Then a
// profile restore wiped a search handed over at mount, and on the market the dock's default scope hid every name it found.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { at } from "../test-support/sourceAnchors.js";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const APP = read("client/src/App.jsx");
const PANEL = read("client/src/panels/JobsPanel.jsx");
const FIND = read("client/src/components/DockFind.jsx");
const fn = (src, name) => { const i = at(src, `function ${name}(`), j = src.slice(i + 10).search(/\nfunction /); return src.slice(i, j < 0 ? src.length : i + 10 + j); };

test("dockSearchHasAListener — the market mounts the handed-search listener", () => {
  assert.match(fn(APP, "MarketSectionSlot"), /<BoardSearchListener\/>/);
  assert.match(APP, /function BoardSearchListener\(\) \{ useHandedBoardSearch\(\); return null; \}/);
  const hook = fn(APP, "useHandedBoardSearch");
  assert.match(hook, /window\.addEventListener\(BOARD_SEARCH_EVENT, on\)/);
  assert.match(hook, /apply\.current\(takePendingBoardSearch\(\)\)/);
  assert.match(hook, /applyBarFilters\(\{ query: String\(d\.query\) \}, \{ fields: \["query"\] \}\)/);
});

test("dockSearchRoleWaitsForTheBoard — a role or skill picked before the board's headline exists is applied when it arrives", () => {
  const hook = fn(APP, "useHandedBoardSearch");
  assert.match(hook, /if \(!boardHeadline\?\.onPatch\) \{ waiting\.current = d; return; \}/);
  assert.match(hook, /useEffect\(\(\) => \{ if \(waiting\.current && boardHeadline\?\.onPatch\) apply\.current\(waiting\.current\); \}, \[boardHeadline\]\)/);
});

test("dockSearchSurvivesProfileRestore — the profile snapshot keeps this visit's search (A126 (6) still drops the SAVED one)", () => {
  assert.match(PANEL, /barQueryRef\.current = barFilters\?\.query \|\| "";/);
  assert.match(PANEL, /setLocalSearch\(String\(barQueryRef\.current \|\| ""\)\);/);
  assert.doesNotMatch(PANEL, /\n    setLocalSearch\(""\);\n    setSortBy\(sortFromCachedSnapshot/);
});

test("dockSearchShowsNamesOnTheMarket — This page lists companies, titles, roles, skills and Atlas too; no answer says so", () => {
  assert.match(FIND, /const show = \(k\) => scope === k \|\| scope === "everywhere" \|\| scope === "page";/);
  assert.match(FIND, /data-find-group="titles"/);
  assert.match(FIND, /\{wide && \(g\?\.roles\?\.length \|\| g\?\.technologies\?\.length\)/);
  assert.match(FIND, /data-find-none=""/);
});
