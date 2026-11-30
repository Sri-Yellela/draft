// services/jobs/boardSearch.js — THE BOARD'S SEARCH: ranked, local, whole-word (A72, owner 10-03).
//
// ⛔ WHAT IT REPLACED, MEASURED. The board searched with `title LIKE %q% OR company LIKE %q% OR
// description LIKE %q%` — a SUBSTRING filter that ranked nothing. "ai" matched 2,525 of 2,616
// active postings (96.5%: maint-AI-n, det-AI-ls, av-AI-lable), so searching for it changed
// nothing a user could see. Even the title alone matched 280, mostly "Maintenance" and "Retail".
//
// ⭐ THE OWNER'S RANKING, and the whole of it:
//   1  the title STARTS WITH the term
//   2  the title CONTAINS the term
//   3  another structured field holds it — the company, or a skill extracted at enrichment
//   4  only the description (or the enrichment summary, which is prose about the description)
//   ⛔ anything else is OMITTED — not ranked last, omitted.
// Within a tier: ATS match, descending (the board's fit keys — services/jobs/jobCursor.js).
//
// ⛔ WHOLE WORDS, ON NORMALISED TEXT. Both the term and every field are lower-cased and every run
// of characters outside [a-z0-9+#] becomes one space, then matched with spaces on both sides — so
// "ai" matches "AI", "AI/ML" and "(AI)", and never "maintain". "node.js" and "Node JS" are the
// same text. No regular expression is built from user input.
//
// ⭐ SYNONYMS, EQUAL WEIGHT, FROM THE ONE TABLE. ai ≡ artificial intelligence, ml ≡ machine
// learning (the owner's two, migration 123) come from `skill_synonyms` through
// loadConfirmedSynonyms — the map the scorer already reads since CC3. ⛔ There is no second
// synonym table here: a variant is a peer of the typed term, and a title starting with "Machine
// Learning" is tier 1 for "ml" exactly as "ML Engineer" is.
//
// "requirements": the owner named it as a structured field; no column holds requirements apart
// from the description, so it is searched there (tier 4). Said here rather than implied.
//
// THE COST. The tier is a SQL function so the database filters, orders and pages on it with the
// keyset cursor unchanged. Normalising every description is the expensive part (137 ms cold over
// 2,616 rows, measured); the normalised text is cached per job and re-made only when the row's
// stamp moves, so the count, the list and the cursor projection do not each pay it.

import { normaliseAtsTerm } from "../localAtsScorer.js";

export const SEARCH_TIER = Object.freeze({ TITLE_START: 1, TITLE: 2, STRUCTURED: 3, DESCRIPTION: 4 });

/** At most this many phrases per search: the term and its synonyms. */
const MAX_VARIANTS = 8;
/** Bound on the per-job normalised-text cache (entries, not bytes; ~11 MB at today's board). */
const CACHE_LIMIT = 20000;

/** ' word word ' — lower-case, [a-z0-9+#] runs only, padded so a phrase matches on word edges. */
export function normaliseSearchText(value) {
  const s = String(value ?? "").normalize("NFKC").toLowerCase().replace(/[^a-z0-9+#]+/g, " ").trim();
  return s ? ` ${s} ` : "";
}

/** The phrase form (unpadded) of a term, or "" when nothing searchable is left. */
const phrase = (value) => normaliseSearchText(value).trim();

/**
 * The phrases a search matches, the typed term FIRST, each with equal weight.
 *
 * @param term      what the user typed
 * @param synonyms  Map<normalisedTerm, string[]> — loadConfirmedSynonyms(db), the scorer's own map
 *
 * A synonym of the whole term is a variant ("ml" → "machine learning"); so is the term with one of
 * its words or phrases swapped for a synonym ("ml engineer" → "machine learning engineer").
 */
export function searchVariants(term, synonyms = null) {
  const base = phrase(term);
  if (!base) return [];
  const out = [base];
  const add = (v) => { const p = phrase(v); if (p && !out.includes(p) && out.length < MAX_VARIANTS) out.push(p); };
  if (synonyms instanceof Map && synonyms.size) {
    // The map's keys are the scorer's normalisation; look the whole term up that way first.
    for (const eq of synonyms.get(normaliseAtsTerm(term)) || []) add(eq);
    // Then a synonym for any whole-word part of a longer term.
    for (const [key, eqs] of synonyms) {
      const k = phrase(key);
      if (!k || k === base || !` ${base} `.includes(` ${k} `)) continue;
      for (const eq of eqs) add(` ${base} `.replace(` ${k} `, ` ${phrase(eq)} `));
    }
  }
  return out;
}

function skillNames(skillsJson) {
  if (!skillsJson) return [];
  try {
    const v = JSON.parse(skillsJson);
    if (!Array.isArray(v)) return [];
    return v.map(s => (typeof s === "string" ? s : s?.skill ?? s?.name ?? "")).filter(Boolean);
  } catch { return []; }
}

/**
 * The tier of one posting for these phrases — pure; the SQL function below is this plus a cache.
 * @returns 1 | 2 | 3 | 4 | null   (null = omitted)
 */
export function searchTier({ title, company, skillsJson, summary, description }, variants) {
  if (!variants?.length) return null;
  return tierOfRow(normaliseRow(title, company, skillsJson, summary, description), variants);
}

function normaliseRow(title, company, skillsJson, summary, description) {
  return {
    title: normaliseSearchText(title),
    company: normaliseSearchText(company),
    // Each skill on its own, so the end of one and the start of the next never make a phrase.
    skills: skillNames(skillsJson).map(normaliseSearchText),
    prose: normaliseSearchText(summary) + normaliseSearchText(description),
  };
}

// job_id → the row's fields, normalised once. Re-made when the stamp (updated_at and each field's
// length) moves, so an enriched or re-crawled posting is never matched stale. The function runs up
// to four times per row per request (the count, the filter, the order, the cursor projection), so
// without this each pass re-normalised every description — 1.0 s warm for "ai", measured.
//
// ⚡ 10-06 (33): THE STAMP IS COMPUTED IN SQL, AND THE DESCRIPTION CROSSES ONLY ON A MISS. The cache made
// normalising cheap, but SQLite still copied every posting's description (~5 KB) into JS on every pass
// — ~80 of each ~100 ms pass on 2,616 rows, measured — and a search request makes ~10 passes (the
// board's count, list, order and cursor, and each facet clause): ~1 s per search. The stamp is now
// updated_at plus each field's BYTE length (octet_length reads the record header, not the text), and
// the SQL hands the description over only when draft_search_cached says this row's stamp is not held.
const rowCache = new Map();
function cachedRow(jobId, stamp, title, company, skillsJson, summary, description) {
  const key = String(jobId);
  const hit = rowCache.get(key);
  if (hit && hit.stamp === stamp) return hit;
  if (rowCache.size >= CACHE_LIMIT) rowCache.clear();
  const row = { stamp, ...normaliseRow(title, company, skillsJson, summary, description) };
  rowCache.set(key, row);
  return row;
}
const isCached = (jobId, stamp) => rowCache.get(String(jobId))?.stamp === stamp;

/** THE tier rules — searchTier and the SQL function both come here. */
function tierOfRow(row, variants) {
  const w = variants.map(v => ` ${v} `);
  if (w.some(v => row.title.startsWith(v))) return SEARCH_TIER.TITLE_START;
  if (w.some(v => row.title.includes(v))) return SEARCH_TIER.TITLE;
  if (w.some(v => row.company.includes(v))) return SEARCH_TIER.STRUCTURED;
  if (row.skills.some(s => w.some(v => s.includes(v)))) return SEARCH_TIER.STRUCTURED;
  if (w.some(v => row.prose.includes(v))) return SEARCH_TIER.DESCRIPTION;
  return null;
}

export const SEARCH_TIER_FN = "draft_search_tier";
export const SEARCH_CACHED_FN = "draft_search_cached";

/** Register the tier function on a database handle. Idempotent per handle. */
const registered = new WeakSet();
export function registerBoardSearch(db) {
  if (registered.has(db)) return;
  let lastJson = null, lastVariants = null;   // one search per statement: parse its phrases once
  db.function(SEARCH_TIER_FN, { deterministic: true },
    (jobId, stamp, title, company, skillsJson, summary, description, variantsJson) => {
      if (variantsJson !== lastJson) {
        let v = null;
        try { v = JSON.parse(variantsJson); } catch { v = null; }
        lastJson = variantsJson;
        lastVariants = Array.isArray(v) && v.length && v.every(x => typeof x === "string" && x) ? v : null;
      }
      if (!lastVariants) return null;
      return tierOfRow(cachedRow(jobId, stamp, title, company, skillsJson, summary, description), lastVariants);
    });
  // 1 when this row's normalised text is held for this stamp — the SQL then passes NULL for the
  // description instead of copying it. Not deterministic: its answer changes as the cache fills.
  db.function(SEARCH_CACHED_FN, (jobId, stamp) => (isCached(jobId, stamp) ? 1 : 0));
  registered.add(db);
}

/**
 * The tier as a SQL expression over the board's `sj` alias, with its one bound parameter.
 * Used as the WHERE predicate (`IS NOT NULL` — the omission) and as the leading ORDER key.
 */
const STAMP_SQL = `(COALESCE(sj.updated_at, '') || '|' || COALESCE(octet_length(sj.title), '') || '|' || COALESCE(octet_length(sj.company), '')
  || '|' || COALESCE(octet_length(sj.skills_json), '') || '|' || COALESCE(octet_length(sj.summary), '') || '|' || COALESCE(octet_length(sj.description), ''))`;
/** @param stored  true when the database has migration 288's job_search_text / job_search_fts (server.js always does);
 *                false keeps the JS tier alone — a bare test database, or a handle opened before the migration. */
export function boardSearchSql(variants, { stored = false } = {}) {
  const js = `${SEARCH_TIER_FN}(sj.job_id, ${STAMP_SQL}, sj.title, sj.company, sj.skills_json, sj.summary, `
    + `CASE WHEN ${SEARCH_CACHED_FN}(sj.job_id, ${STAMP_SQL}) THEN NULL ELSE sj.description END, ?)`;
  const jsParams = [JSON.stringify(variants)];
  const w = (variants || []).map(v => ` ${v} `);
  if (!w.length || !stored) return { sql: js, params: jsParams, filter: { sql: `${js} IS NOT NULL`, params: jsParams } };
  // ⭐ 47r (owner 11-30: "the main search is broken … returns nothing"): the STORED text, matched in SQLite. At 49k active
  // postings the per-job cache below (20k) wiped itself on every search, so each new word re-normalised every description
  // in JS — 10–13 s a search, 48 s for the facets, measured on the 100k fixture, with the board empty all the while.
  // job_search_text holds each posting's normalised title / company / skills (small: a scan of it is milliseconds), and
  // job_search_fts the normalised summary and description as a contentless FTS5 index — its tokens are tierOfRow's words
  // ([a-z0-9+#] runs), so a phrase query is the same whole-word rule. Triggers on scraped_jobs drop a posting whose text
  // changed, so a stored row IS fresh. A posting not stored yet falls through to the JS tier: the same answer, the old cost.
  const p = [];
  const any = (col, test) => w.map((v) => { p.push(v); return test(col); }).join(" OR ");
  const fts = `t.id IN (SELECT rowid FROM ${SEARCH_FTS_TABLE} WHERE ${SEARCH_FTS_TABLE} MATCH ?)`;
  // the tier (the ORDER key and the projection — computed for the rows the filter kept)
  const tierSql = `(SELECT CASE WHEN ${any("t.title", c => `instr(${c}, ?) = 1`)} THEN 1`
    + ` WHEN ${any("t.title", c => `instr(${c}, ?) > 0`)} THEN 2`
    + ` WHEN ${any("t.company", c => `instr(${c}, ?) > 0`)} OR ${any("t.skills", c => `instr(${c}, ?) > 0`)} THEN 3`
    + ` WHEN ${(p.push(ftsQuery(variants)), fts)} THEN 4 ELSE 0 END FROM ${SEARCH_TEXT_TABLE} t WHERE t.job_id = sj.job_id)`;
  const tierParams = p.splice(0);
  // the filter (the WHERE): the stored set, matched once per statement rather than once per posting
  const setSql = `SELECT t.job_id FROM ${SEARCH_TEXT_TABLE} t WHERE ${any("t.title", c => `instr(${c}, ?) > 0`)}`
    + ` OR ${any("t.company", c => `instr(${c}, ?) > 0`)} OR ${any("t.skills", c => `instr(${c}, ?) > 0`)}`
    + ` UNION SELECT t.job_id FROM ${SEARCH_TEXT_TABLE} t WHERE ${(p.push(ftsQuery(variants)), fts)}`;
  const setParams = p.splice(0);
  return {
    sql: `NULLIF(COALESCE(${tierSql}, ${js}), 0)`,
    params: [...tierParams, ...jsParams],
    filter: {
      // ⛔ a CASE, not `NOT EXISTS (…) AND js IS NOT NULL`: SQLite evaluated the JS function first in that AND — every
      // posting paid the old cost again (4.3 s, measured). The CASE runs the JS tier only for a posting not stored; as a
      // per-posting OR it cost 380 ms, as a second set ~200 ms (100k fixture).
      // Both halves are SETS, built once a statement (the unstored half is the JS tier over postings not stored yet).
      sql: `(sj.job_id IN (${setSql}) OR sj.job_id IN (SELECT sj.job_id FROM scraped_jobs sj WHERE CASE WHEN EXISTS (SELECT 1 FROM ${SEARCH_TEXT_TABLE} t WHERE t.job_id = sj.job_id) THEN 0 ELSE ${js} IS NOT NULL END))`,
      params: [...setParams, ...jsParams],
    },
  };
}

/** The FTS5 query for the phrases: each a quoted phrase (normalised text holds no quote), OR'd — equal weight. */
export function ftsQuery(variants) {
  return (variants || []).map(v => `"${String(v).replace(/"/g, '""')}"`).join(" OR ");
}

// ─── the stored normalised text (47r) ────────────────────────────────────────────────────────────
export const SEARCH_TEXT_TABLE = "job_search_text";
export const SEARCH_FTS_TABLE = "job_search_fts";
export const SEARCH_DIRTY_TABLE = "job_search_dirty";

/** One posting's stored fields: tierOfRow's, skills joined by "|" so no phrase spans two skills. The summary and the
 *  description stay two FTS columns: a phrase never spans columns, as tierOfRow's " summary  description " never does. */
export function searchTextRow(title, company, skillsJson, summary, description) {
  const r = normaliseRow(title, company, skillsJson, "", "");
  return { title: r.title, company: r.company, skills: r.skills.length ? `|${r.skills.join("|")}|` : "",
    summary: normaliseSearchText(summary), description: normaliseSearchText(description) };
}

function storeRows(db, rows) {
  const put = db.prepare(`INSERT OR IGNORE INTO ${SEARCH_TEXT_TABLE} (job_id, title, company, skills) VALUES (?, ?, ?, ?)`);
  const putFts = db.prepare(`INSERT INTO ${SEARCH_FTS_TABLE} (rowid, summary, description) VALUES (?, ?, ?)`);
  let n = 0;
  db.transaction(() => {
    for (const r of rows) {
      const t = searchTextRow(r.title, r.company, r.skills_json, r.summary, r.description);
      const res = put.run(String(r.job_id), t.title, t.company, t.skills);
      if (res.changes) { putFts.run(res.lastInsertRowid, t.summary, t.description); n++; }
    }
  })();
  return n;
}

const COLS = "sj.rowid AS rid, sj.job_id, sj.title, sj.company, sj.skills_json, sj.summary, sj.description";
const sweepAt = new WeakMap();   // db → the backfill sweep's last scraped_jobs rowid (per process: a boot sweeps once)

/**
 * One batch of work: the dirty queue first (postings inserted, changed or re-activated since), then the boot sweep over the
 * active postings in rowid order. Each batch reads and writes at most `limit` postings.
 * @returns { stored, dirty, swept, done } — done when the sweep has finished and the queue is empty
 */
export function fillSearchText(db, { limit = 40 } = {}) {
  const ids = db.prepare(`SELECT job_id FROM ${SEARCH_DIRTY_TABLE} LIMIT ?`).all(limit).map(r => r.job_id);
  let stored = 0, swept = 0;
  if (ids.length) {
    const marks = ids.map(() => "?").join(",");
    const rows = db.prepare(`SELECT ${COLS} FROM scraped_jobs sj WHERE sj.job_id IN (${marks}) AND sj.is_active = 1
       AND NOT EXISTS (SELECT 1 FROM ${SEARCH_TEXT_TABLE} t WHERE t.job_id = sj.job_id)`).all(...ids);
    stored += storeRows(db, rows);
    db.prepare(`DELETE FROM ${SEARCH_DIRTY_TABLE} WHERE job_id IN (${marks})`).run(...ids);
  }
  const room = limit - ids.length;
  let at = sweepAt.get(db) ?? 0;
  if (room > 0 && at !== Infinity) {
    const page = db.prepare(`SELECT sj.rowid AS rid, sj.job_id FROM scraped_jobs sj WHERE sj.rowid > ? AND sj.is_active = 1 ORDER BY sj.rowid LIMIT ?`).all(at, room);
    if (!page.length) at = Infinity;
    else {
      at = page[page.length - 1].rid; swept = page.length;
      const want = page.filter(r => !db.prepare(`SELECT 1 FROM ${SEARCH_TEXT_TABLE} WHERE job_id = ?`).get(r.job_id)).map(r => r.rid);
      if (want.length) stored += storeRows(db, db.prepare(`SELECT ${COLS} FROM scraped_jobs sj WHERE sj.rowid IN (${want.map(() => "?").join(",")})`).all(...want));
    }
    sweepAt.set(db, at);
  }
  return { stored, dirty: ids.length, swept, done: at === Infinity && ids.length < limit };
}

/**
 * The background filler: small batches (each well under 100 ms of the one thread — memory: board reads freeze the site),
 * back to back while there is work, then a look at the dirty queue every 15 s. Returns stop().
 */
export function startSearchTextFill(db, { batch = 40, busyMs = 30, idleMs = 15000, log = console } = {}) {
  let timer = null, stopped = false, total = 0, t0 = Date.now();
  const tick = () => {
    if (stopped) return;
    let r = { stored: 0, done: true };
    try { r = fillSearchText(db, { limit: batch }); } catch (err) { log.warn?.(`[search-text] fill failed: ${err.message}`); }
    total += r.stored;
    if (r.done && total) { log.log?.(`[search-text] stored ${total} posting(s) in ${Math.round((Date.now() - t0) / 1000)} s`); total = 0; }
    if (r.done) t0 = Date.now() + idleMs;
    timer = setTimeout(tick, r.done ? idleMs : busyMs);
    timer.unref?.();
  };
  timer = setTimeout(tick, busyMs); timer.unref?.();
  return () => { stopped = true; clearTimeout(timer); };
}
