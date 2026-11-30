// ⭐ 47r (owner 11-30): "add a local search bar for the postings in the market as well and line the search bar, the deck button,
// sort button, the import button, the starred button all in lane such that search bar opening up would take up the lane
// temporarily over the other buttons and retracts otherwise just like the dock". Source pins; the browser tier walks it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const APP = read("client/src/App.jsx");
const CSS = read("client/src/plate/plate.css");
const fn = (name) => { const i = APP.indexOf(`function ${name}(`); assert.ok(i >= 0, name); return APP.slice(i, APP.indexOf("\nfunction ", i + 10)); };

test("marketLaneOneRow — search · The deck · sort · Import a job · Starred, in that order", () => {
  const lane = fn("MarketLane");
  const order = ["<MarketLaneSearch", "{deckButton}", "<SortIconButton/>", "{importButton}", "<StarredLaneButton/>"];
  let last = -1;
  for (const x of order) { const at = lane.indexOf(x); assert.ok(at > last, `${x} in order`); last = at; }
  assert.match(fn("MarketSectionSlot"), /<BoardHeadlineSlot aside=\{<MarketLane deckButton=\{deckButton\} importButton=\{importButton\}\/>\}\/>/);
});

test("marketLaneSearchIsTheBoardsLocalSearch — the field writes localSearch (the board's debounced refetch)", () => {
  const s = fn("MarketLaneSearch");
  assert.match(s, /const \{ localSearch, applyBarFilters \} = useJobBoard\(\)/);
  assert.match(s, /const setLocalSearch = \(v\) => applyBarFilters\(\{ query: v \}, \{ fields: \["query"\] \}\)/);
  assert.match(s, /onChange=\{\(e\) => setLocalSearch\(e\.target\.value\)\}/);
  assert.match(s, /aria-label="Search the postings"/);
});

test("marketLaneSearchCoversTheLane — opened, it covers the lane; the buttons keep their room, hidden", () => {
  assert.match(CSS, /\.pl-lane__field \{ position: absolute; inset: 0;/);
  assert.match(CSS, /\.pl-lane\[data-searching="true"\] \.pl-lane__rest \{ visibility: hidden; \}/);
  assert.match(CSS, /@media \(prefers-reduced-motion: reduce\) \{ \.pl-lane__field \{ animation: none; \} \}/);
});

test("marketLaneSearchRetracts — Esc clears then closes, an empty blur closes, and an applied search stays visible", () => {
  const s = fn("MarketLaneSearch");
  assert.match(s, /if \(e\.key === "Escape"\) \{[^}]*if \(localSearch\) setLocalSearch\(""\); else close\(\);/);
  assert.match(s, /onBlur=\{\(\) => \{ if \(!\(localSearch \|\| ""\)\.trim\(\)\) close\(\); \}\}/);
  assert.match(s, /has \? <span className="pl-lane__q">\{localSearch\}<\/span> : null/);
});

test("marketLaneStarred — Starred toggles the board between your starred and every posting", () => {
  const s = fn("StarredLaneButton");
  assert.match(s, /aria-pressed=\{on\}/);
  assert.match(s, /setBoardTab\?\.\(on \? "all" : "saved"\)/);
});
