// ⭐ 47r (owner 11-30): "add a local search bar for the postings in the market as well and line the search bar, the deck button,
// sort button, the import button, the starred button all in lane such that search bar opening up would take up the lane
// temporarily over the other buttons and retracts otherwise just like the dock". Source pins; the browser tier walks it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { at } from "../test-support/sourceAnchors.js";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const APP = read("client/src/App.jsx");
const CSS = read("client/src/plate/plate.css");
const fn = (name) => { const i = at(APP, `function ${name}(`), j = APP.slice(i + 10).search(/\nfunction /); return APP.slice(i, j < 0 ? APP.length : i + 10 + j); };

// ⛔ 47s (owner 12-01, changed on purpose — seventh pass: "the lane's own search button is gone — its words are the market's one
// search"; the MarketOneBand sketch: no deck): the lane is sort · Import a job · Starred; the search is the finder's MarketSearch,
// writing the board's own local search
test("marketLaneOneRow → 47s — sort · Import a job · Starred, in that order; no deck button, no lane search", () => {
  const lane = fn("MarketLane");
  const order = ["<SortIconButton/>", "{importButton}", "<StarredLaneButton/>"];
  let last = -1;
  for (const x of order) { const at = lane.indexOf(x); assert.ok(at > last, `${x} in order`); last = at; }
  assert.ok(!/deckButton|MarketLaneSearch/.test(APP), "the deck button and the lane's own search are gone");
  assert.match(APP, /sentence=\{<MarketSentence onPreview=\{setPreview\}\/>\} tools=\{<MarketTools\/>\}/);
});

test("marketLaneSearchIsTheBoardsLocalSearch → 47s — the market's one search writes localSearch (the board's debounced refetch)", () => {
  const s = fn("MarketHeroSlot");
  assert.match(s, /const \{ localSearch, applyBarFilters \} = useJobBoard\(\)/);
  assert.match(s, /const setLocalSearch = useCallback\(\(v\) => applyBarFilters\(\{ query: v \}, \{ fields: \["query"\] \}\), \[applyBarFilters\]\)/);
  assert.match(s, /text=\{localSearch \|\| ""\} onText=\{setLocalSearch\}/);
});

test("marketLaneSearchCoversTheLane — opened, it covers the lane; the buttons keep their room, hidden", () => {
  assert.match(CSS, /\.pl-lane__field \{ position: absolute; inset: 0;/);
  assert.match(CSS, /\.pl-lane\[data-searching="true"\] \.pl-lane__rest \{ visibility: hidden; \}/);
  assert.match(CSS, /\.plate \.pl-tape__word, \.pl-lane__field \{ animation: none; \}/);   // in the plate's one reduced-motion block (d196ReducedMotionStill)
});

// ⛔ 47s (changed on purpose): the search is MarketSearch — Esc clears the words, then leaves the field; an applied search
// stays in the field (never an invisible filter)
test("marketLaneSearchRetracts → 47s — Esc clears then leaves; the applied words stay in the field", () => {
  const ms = read("client/src/plate/MarketFinderMap.jsx");
  const s = ms.slice(at(ms, "export function MarketSearch("));
  assert.match(s, /else if \(e\.key === "Escape"\) \{ e\.preventDefault\(\); e\.stopPropagation\(\); if \(q\) onText\?\.\(""\); else e\.currentTarget\.blur\(\);/);
  assert.match(s, /<input type="search" value=\{q\}/);
});

test("marketLaneStarred — Starred toggles the board between your starred and every posting", () => {
  const s = fn("StarredLaneButton");
  assert.match(s, /aria-pressed=\{on\}/);
  assert.match(s, /setBoardTab\?\.\(on \? "all" : "saved"\)/);
});
