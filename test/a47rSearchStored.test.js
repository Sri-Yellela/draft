// ⭐ 47r (owner 11-30: "the main search is broken, i tried various searches and all of them are broken and returns nothing").
// Measured on the 100k fixture: every new word took 10–13 s (the facets 48 s) — the per-job normalised-text cache (20k) wiped
// itself on a 49k-posting board, so each search re-normalised every description in JS, with the board loading all the while.
// Migration 288 stores the normalised text (job_search_text + a contentless FTS5 index); boardSearchSql({ stored: true })
// matches it in SQLite. These pin that the stored path gives EXACTLY the JS tier's answer, and that it stays fresh.
import test from "node:test";
import assert from "node:assert/strict";
import Database from "better-sqlite3";
import { registerBoardSearch, boardSearchSql, searchVariants, fillSearchText, searchTier } from "../services/jobs/boardSearch.js";
import { MIGRATIONS } from "../scripts/migrations.js";

const ROWS = [
  ["a", "ML Engineer", "Acme", '["python"]', "", "we build models in C++ and C#"],
  ["b", "Data Analyst", "Machine Co", '["node js","sql"]', "", ""],
  ["c", "Maintenance tech", "Fix", "[]", "", "machine learning stuff"],
  ["d", "Clerk", "Zed", '["node","js x"]', "summary ends with machine", "learning begins here"],
  ["e", "Senior Mobile Engineer (iOS)", "Café Ltd", "[]", "Mobile-first team", ""],
  ["f", "Site Reliability Engineer", "Summit Logistics", '[{"skill":"Kubernetes"}]', "", "on call for the AI platform"],
];
const TERMS = ["ml", "machine learning", "node js", "js", "ai", "python", "c++", "c#", "mobile", "engineer", "café", "senior mobile",
  "summit logistics", "kubernetes", "site reliability", "zyxwvutq", "learning begins"];

function fresh() {
  const db = new Database(":memory:");
  registerBoardSearch(db);
  db.exec("CREATE TABLE scraped_jobs (job_id TEXT PRIMARY KEY, is_active INT, title TEXT, company TEXT, skills_json TEXT, summary TEXT, description TEXT, updated_at TEXT)");
  for (const id of ["288_job_search_text", "289_job_search_triggers_no_conflict"]) db.exec(MIGRATIONS.find((m) => m.id === id).sql);
  const ins = db.prepare("INSERT INTO scraped_jobs VALUES (?, 1, ?, ?, ?, ?, ?, 1)");
  for (const r of ROWS) ins.run(...r);
  return db;
}
const fillAll = (db) => { let r; do r = fillSearchText(db, { limit: 2 }); while (!r.done); };
// every posting's tier, through the WHERE filter and the tier expression both — they must agree on every row
function tiers(db, term, stored) {
  const b = boardSearchSql(searchVariants(term), { stored });
  const rows = db.prepare(`SELECT job_id, ${b.sql} AS tier FROM scraped_jobs sj ORDER BY job_id`).all(...b.params);
  const kept = new Set(db.prepare(`SELECT job_id FROM scraped_jobs sj WHERE ${b.filter.sql}`).all(...b.filter.params).map((r) => r.job_id));
  for (const r of rows) assert.equal(r.tier != null, kept.has(r.job_id), `"${term}": the filter and the tier disagree on ${r.job_id}`);
  return Object.fromEntries(rows.map((r) => [r.job_id, r.tier ?? null]));
}
const pure = (term) => Object.fromEntries(ROWS.map(([id, title, company, skillsJson, summary, description]) =>
  [id, searchTier({ title, company, skillsJson, summary, description }, searchVariants(term))]));

test("the stored path answers exactly as the JS tier — before the fill, after it, and the pure searchTier", () => {
  const db = fresh();
  for (const t of TERMS) assert.deepEqual(tiers(db, t, true), pure(t), `"${t}" before the fill (all postings fall back to JS)`);
  fillAll(db);
  assert.equal(db.prepare("SELECT count(*) n FROM job_search_text").get().n, ROWS.length);
  for (const t of TERMS) {
    assert.deepEqual(tiers(db, t, true), pure(t), `"${t}" from the stored text`);
    assert.deepEqual(tiers(db, t, false), pure(t), `"${t}" with stored off`);
  }
});

test("whole words only, and no phrase across two skills or across the summary and the description", () => {
  const db = fresh(); fillAll(db);
  assert.equal(tiers(db, "ai", true).a, null, "'maintain'-style substrings never match");
  assert.equal(tiers(db, "ai", true).f, 4, "AI in the description is tier 4");
  assert.equal(tiers(db, "js", true).d, 3, "the skill 'js x' holds the word js");
  assert.equal(tiers(db, "node js", true).d, null, "'node' + 'js x' are two skills, not the phrase");
  assert.equal(tiers(db, "machine learning", true).d, null, "summary 'machine' + description 'learning' is not the phrase");
  assert.equal(tiers(db, "senior mobile", true).e, 1, "a title that starts with the phrase is tier 1");
});

test("a posting whose text changes loses its stored row and is re-stored from the dirty queue; a deleted one leaves no index", () => {
  const db = fresh(); fillAll(db);
  db.prepare("UPDATE scraped_jobs SET description = 'now about machine learning' WHERE job_id = 'a'").run();
  assert.equal(db.prepare("SELECT count(*) n FROM job_search_text WHERE job_id = 'a'").get().n, 0, "the trigger dropped the stale row");
  assert.equal(tiers(db, "machine learning", true).a, 4, "meanwhile the JS tier answers for it");
  const r = fillSearchText(db, { limit: 10 });
  assert.equal(r.stored, 1);
  assert.equal(tiers(db, "machine learning", true).a, 4, "and the re-stored row gives the same answer");
  db.prepare("UPDATE scraped_jobs SET updated_at = 2 WHERE job_id = 'b'").run();
  assert.equal(db.prepare("SELECT count(*) n FROM job_search_text WHERE job_id = 'b'").get().n, 1, "a change outside the searched text keeps the row");
  db.prepare("DELETE FROM scraped_jobs WHERE job_id = 'e'").run();
  assert.equal(db.prepare("SELECT count(*) n FROM job_search_text").get().n, ROWS.length - 1);
  assert.equal(db.prepare("SELECT count(*) n FROM job_search_fts").get().n, ROWS.length - 1, "the FTS row went with it");
  db.prepare("INSERT INTO scraped_jobs VALUES ('g', 1, 'Mobile Developer', 'New Co', '[]', '', '', 1)").run();
  fillSearchText(db, { limit: 10 });
  assert.equal(tiers(db, "mobile", true).g, 1, "a new posting is stored from the queue");
});

test("an inactive posting is not stored, and is queued again when it comes back", () => {
  const db = fresh();
  db.prepare("UPDATE scraped_jobs SET is_active = 0 WHERE job_id = 'c'").run();
  fillAll(db);
  assert.equal(db.prepare("SELECT count(*) n FROM job_search_text WHERE job_id = 'c'").get().n, 0);
  db.prepare("UPDATE scraped_jobs SET is_active = 1 WHERE job_id = 'c'").run();
  fillSearchText(db, { limit: 10 });
  assert.equal(db.prepare("SELECT count(*) n FROM job_search_text WHERE job_id = 'c'").get().n, 1);
});

test("a batch never does more than its limit, and says when there is nothing left", () => {
  const db = fresh();
  const first = fillSearchText(db, { limit: 2 });
  assert.ok(first.dirty + first.swept <= 2 && !first.done);
  fillAll(db);
  assert.deepEqual(fillSearchText(db, { limit: 2 }), { stored: 0, dirty: 0, swept: 0, done: true });
});

test("⛔ 289: an UPSERT of a posting already queued does not throw (288's OR IGNORE was overridden by the outer statement)", () => {
  const db = fresh();
  assert.equal(db.prepare("SELECT count(*) n FROM job_search_dirty WHERE job_id = 'a'").get().n, 1, "queued by the insert");
  const up = db.prepare(`INSERT INTO scraped_jobs (job_id, is_active, title, company, skills_json, summary, description, updated_at)
    VALUES ('a', 1, 'ML Engineer II', 'Acme', '[]', '', 'x', 2) ON CONFLICT(job_id) DO UPDATE SET title = excluded.title, description = excluded.description`);
  assert.doesNotThrow(() => up.run());
  assert.doesNotThrow(() => up.run());
  assert.equal(db.prepare("SELECT count(*) n FROM job_search_dirty WHERE job_id = 'a'").get().n, 1);
});
