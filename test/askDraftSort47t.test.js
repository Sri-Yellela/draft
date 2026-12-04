// ⭐ 47t · ASK DRAFT SORTS THE BOARD (owner 12-04: "try to do a ats fit wise sort along with other instrcutions in ask draft so
// that we can show the best fitting jobs on the page"). One sentence names the filters AND the order — "remote jobs in New
// York, best fit first" — and the board's own Best fit (SORT_PANEL's atsScore) is set through the bridge, with Undo. Without a
// base résumé there is nothing to rank by: the order is left alone and the reply says why. No model is called (D190).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createAssistant } from "../shared/assistantEngine.js";
import { createDraftHandlers, sentenceToFilters, mergeFilters, SORT_WORDS } from "../client/src/lib/assistantDraft.js";
import { SORT_PANEL } from "../shared/filterSentence.js";

const read = (p) => fs.readFileSync(p, "utf8").replace(/\r\n/g, "\n");
const COMMANDS = JSON.parse(read("content/assistant/commands-v1.json"));

function harness(cur) {
  const st = { cur: { experience_levels: [], work_models: [], places: [], search: "", sort: "", fitSortAvailable: true, ...cur }, applied: [] };
  const actions = { setFilters: (f) => { st.applied.push(f); st.cur = { ...st.cur, ...f }; }, getFilters: () => ({ ...st.cur }) };
  const h = createDraftHandlers({ navigate: () => {}, api: async () => ({}), action: (n) => actions[n] || null, sleep: async () => {} });
  return { st, bot: createAssistant({ commands: COMMANDS, site: "draft", handlers: h, fallback: h.fallback }) };
}

test("askDraftSort47t · the sentence names the order — only SORT_PANEL's values, and only when said", () => {
  const values = new Set(SORT_PANEL.map((o) => o.value));
  for (const [, v] of SORT_WORDS) assert.ok(values.has(v), `${v} is a board order`);
  assert.deepEqual(sentenceToFilters("remote jobs in New York, best fit first"), { experience_levels: [], work_models: ["remote"], places: ["metro:nyc"], search: "", sort: "atsScore" });
  assert.deepEqual(sentenceToFilters("data analyst jobs by best match"), { experience_levels: [], work_models: [], places: [], search: "data analyst", sort: "atsScore" });
  assert.equal(sentenceToFilters("senior backend jobs newest first").sort, "dateDesc");
  assert.equal(sentenceToFilters("product manager jobs, highest pay first").sort, "compHigh");
  assert.equal("sort" in sentenceToFilters("backend senior in Boston"), false, "no order named → no sort key (the board keeps its own)");
  assert.equal("sort" in mergeFilters({ sort: "dateDesc" }, { experience_levels: [], work_models: [], places: [], search: "x" }), false);
});

test("askDraftSort47t · 'show me remote jobs in New York, best fit first' sets the filters and Best fit, says so, and Undo puts the order back", async () => {
  const { st, bot } = harness({ sort: "dateDesc" });
  const m = await bot.handle("show me remote jobs in New York, best fit first");
  const last = st.applied.at(-1);
  assert.equal(last.sort, "atsScore"); assert.deepEqual(last.work_models, ["remote"]); assert.deepEqual(last.places, ["metro:nyc"]);
  assert.match(m.text, /remote jobs in New York\. Sorted: best fit first\./, "the engine splits at the comma: the order is its own reply");
  await m.undo();
  assert.equal(st.cur.sort, "dateDesc", "Undo restores the order the board had");
  const { st: st2, bot: bot2 } = harness({});
  const m2 = await bot2.handle("show me remote jobs in New York best fit first");
  assert.equal(st2.cur.sort, "atsScore"); assert.match(m2.text, /remote jobs in New York, best fit first\./);
});

test("askDraftSort47t · no base résumé: the order is not changed and the reply says why (never a silent no-op)", async () => {
  const { st, bot } = harness({ fitSortAvailable: false });
  const m = await bot.handle("show me remote jobs, best fit first");
  assert.equal("sort" in st.applied.at(-1), false);
  assert.match(m.text, /Best fit needs your base résumé/);
});

test("askDraftSort47t · the board's bridge reads and sets its sort", () => {
  const src = read("client/src/panels/JobsPanel.jsx");
  assert.match(src, /assistantStateRef\.current = \{[^}]*sortBy, atsSortAvailable \}/);
  assert.match(src, /getFilters: \(\) => \{[^\n]*sort: st\.sortBy \|\| "", fitSortAvailable: st\.atsSortAvailable !== false/);
  assert.match(src, /setFilters: \(f\) => \{[^\n]*if \(typeof f\.sort === "string"\) setSortBy\(f\.sort\);/);
});
