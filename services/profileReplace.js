// ── D183 P2 · REPLACING THE RÉSUMÉ (owner 11-08; spec docs/sketches/Profile redesign.html, third board) ──────────────
//
// A new base résumé re-fills EVERY section straight away (A140's path, widened), then says what changed, and can be
// undone for 30 days. The rules:
//   · HAND EDITS SURVIVE. An item the person added or changed carries source 'user' (structuredProfile.saveSection marks
//     only what changed); a replace keeps those items, and a hand item wins over the résumé's item with the same key
//     (experience: company + title · education: school · skills: name · links: address). A hand-edited summary stays.
//   · (47p, owner 11-28: proving a skill is gone — the old "proven never reverts" rule went with it; a skill added by
//     hand is kept by the hand-edit rule above.)
//   · Projects are the person's own (the résumé parse reads none) — never touched. Achievements added by hand — never.
//   · UNTOUCHED: applications already sent and tailored résumés already used (a replace never writes those tables).
//   · UNDO restores the snapshot taken before the replace: the sections (with their sources), the summary, the base
//     résumé text and name, the job profile's role / domain / level / titles / lists, and the contact fields a résumé
//     may have moved. The route then re-extracts the signals from the restored text.
// ⛔ No model reads the résumé here — the parse is the same deterministic one the page already uses.
import { profileFromResume, writeResumeProjects } from "./structuredProfile.js";
import { PROJECT_SECTION_TITLES, sectionHeadingOf, techLineOf } from "./resumeFormatter.js";   // A255
import { splitSkillPhrase } from "./payloadResume.js";   // A255
import { activeTrialSampleId } from "./sampleResumes.js";   // A255: a trial sample is not the person (A140)
import { profilePage } from "./profilePage.js";
import { PREFILL_FIELDS } from "../shared/resumePrefill.js";

export const UNDO_DAYS = 30;
const DAY = 86400;
const safe = (fn, d) => { try { return fn(); } catch { return d; } };
const bad = (status, code, message) => Object.assign(new Error(message), { status, code });
const low = (s) => String(s ?? "").trim().toLowerCase();
const hasCol = (db, t, c) => safe(() => !!db.prepare(`SELECT 1 FROM pragma_table_info('${t}') WHERE name = ?`).get(c), false);

// ⭐ (B)-2 (45o): + the placement (migration 255) — Undo puts the role, the level AND the placement back together.
const DP_BASE = ["profile_name", "role_family", "domain", "seniority", "target_titles", "selected_keywords", "selected_verbs", "selected_tools"];
const DP_PLACEMENT = ["placement_category", "placement_subcategory", "placement_level", "placement_also", "placement_confidence", "placed_at",
  "apply_paused_at", "apply_paused_from"];   // (B)-3: Undo lifts a family pause with the rest
const dpFields = (db) => DP_BASE.concat(DP_PLACEMENT.filter(c => hasCol(db, "domain_profiles", c)));

/** Everything a replace may change, as it is NOW — what Undo puts back. */
export function snapshotForReplace(db, userId, profileId, { content = "", name = null } = {}) {
  const rows = (t) => safe(() => db.prepare(`SELECT * FROM ${t} WHERE user_id = ? ORDER BY position, id`).all(userId), []);
  const sec = safe(() => db.prepare(`SELECT * FROM profile_sections WHERE user_id = ?`).get(userId), null);
  const dp = profileId != null ? safe(() => db.prepare(`SELECT ${dpFields(db).join(", ")} FROM domain_profiles WHERE id = ? AND user_id = ?`).get(profileId, userId), null) : null;
  const up = safe(() => db.prepare(`SELECT * FROM user_profile WHERE user_id = ?`).get(userId), null) || {};
  const contact = Object.fromEntries(PREFILL_FIELDS.filter(f => f in up).map(f => [f, up[f]]).concat("location" in up ? [["location", up.location]] : []));
  return {
    sections: { summary: sec?.summary ?? null, summarySource: sec?.summary_source ?? null, importedBasis: sec?.imported_basis ?? null,
      experience: rows("profile_experience"), education: rows("profile_education"), skills: rows("profile_skills"), links: rows("profile_links"),
      projects: rows("profile_projects") },   // A255: a replace now writes the résumé's projects too — Undo puts them back
    base: { profileId, content: String(content || ""), name },
    domainProfile: dp,
    contact,
  };
}

/** A short reading of the page for the before / after comparison. */
export function pageDigest(db, userId) {
  const p = safe(() => profilePage(db, userId), null);
  if (!p) return null;
  return {
    headline: p.header.headline || null,
    placement: p.header.placement && !p.header.placement.asks ? {   // (B)-1: "couldn't place you" is no placement here
      path: `${p.header.placement.categoryName} › ${p.header.placement.subName}`, sub: p.header.placement.subName,
      level: p.header.placement.levelLabel } : null,
    experience: (p.sections.experience.items || []).map(x => ({ company: x.company, title: x.title, start: x.start, end: x.current ? null : x.end,
      current: !!x.current, bullets: (x.bullets || []).length, logo: !!x.logo })),
    fromResume: (p.sections.skills.fromResume || []).map(s => s.name),
    projects: (p.sections.projects?.items || []).map(x => x.name),   // A255
  };
}

/**
 * Re-fill every section from the current base résumé, keeping hand edits. Returns
 * { ok, kept: { hand, summary } } — ok false when the résumé could not be read (nothing is changed then).
 */
export function refillFromResume(db, userId) {
  const parsed = profileFromResume(db, userId);
  if (!parsed?.ok) return { ok: false };
  const rows = (t) => safe(() => db.prepare(`SELECT * FROM ${t} WHERE user_id = ? ORDER BY position, id`).all(userId), []);
  const hand = (r) => r.source === "user";
  const linksSrc = hasCol(db, "profile_links", "source");
  const sumSrc = hasCol(db, "profile_sections", "summary_source");
  const kept = { hand: 0, summary: false };

  // merge(list from résumé, hand rows, key): hand rows win on their key; résumé items fill the rest, in résumé order.
  const merge = (fromResume, handRows, keyOf) => {
    const handKeys = new Set(handRows.map(keyOf));
    kept.hand += handRows.length;
    return [...fromResume.filter(x => !handKeys.has(keyOf(x))).map(x => ({ ...x, source: "resume" })), ...handRows.map(r => ({ ...r, source: "user" }))];
  };
  const exp = merge(parsed.experience, rows("profile_experience").filter(hand).map(r => ({ company: r.company, title: r.title, location: r.location,
    start: r.start_ym, end: r.end_ym, current: !!r.is_current, bullets: JSON.parse(r.bullets_json || "[]") })), x => `${low(x.company)}|${low(x.title)}`);
  const edu = merge(parsed.education, rows("profile_education").filter(hand).map(r => ({ school: r.school, degree: r.degree, field: r.field,
    start: r.start_ym, end: r.end_ym })), x => low(x.school));
  const skills = merge(parsed.skills, rows("profile_skills").filter(hand).map(r => ({ name: r.name, category: r.category })), x => low(x.name));
  const links = linksSrc
    ? merge(parsed.links, rows("profile_links").filter(hand).map(r => ({ kind: r.kind, url: r.url })), x => low(x.url).replace(/\/+$/, ""))
    : parsed.links.map(x => ({ ...x, source: "resume" }));
  const sec = safe(() => db.prepare(`SELECT summary${sumSrc ? ", summary_source" : ""} FROM profile_sections WHERE user_id = ?`).get(userId), null);
  const keepSummary = sumSrc && sec?.summary_source === "user" && String(sec.summary || "").trim();
  if (keepSummary) kept.summary = true;

  db.transaction(() => {
    db.prepare(`INSERT INTO profile_sections (user_id, summary, imported_basis, updated_at) VALUES (?, ?, ?, unixepoch())
      ON CONFLICT(user_id) DO UPDATE SET summary = excluded.summary, imported_basis = excluded.imported_basis, updated_at = unixepoch()`)
      .run(userId, keepSummary ? sec.summary : parsed.summary, parsed.basis);
    for (const t of ["profile_experience", "profile_education", "profile_skills", "profile_links"]) db.prepare(`DELETE FROM ${t} WHERE user_id = ?`).run(userId);
    exp.forEach((x, i) => db.prepare(`INSERT INTO profile_experience (user_id, company, title, location, start_ym, end_ym, is_current, bullets_json, position, source)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(userId, x.company, x.title, x.location, x.start, x.current ? null : x.end, x.current ? 1 : 0, JSON.stringify(x.bullets || []), i, x.source));
    edu.forEach((x, i) => db.prepare(`INSERT INTO profile_education (user_id, school, degree, field, start_ym, end_ym, position, source)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(userId, x.school, x.degree, x.field, x.start, x.end, i, x.source));
    skills.forEach((x, i) => db.prepare(`INSERT INTO profile_skills (user_id, name, category, position, source) VALUES (?, ?, ?, ?, ?)`)
      .run(userId, x.name, x.category ?? null, i, x.source));
    links.forEach((x, i) => (linksSrc
      ? db.prepare(`INSERT INTO profile_links (user_id, kind, url, position, source) VALUES (?, ?, ?, ?, ?)`).run(userId, x.kind, x.url, i, x.source)
      : db.prepare(`INSERT INTO profile_links (user_id, kind, url, position) VALUES (?, ?, ?, ?)`).run(userId, x.kind, x.url, i)));
    // ⭐ A255: the résumé's projects (its own section, never experience); the person's own projects are kept.
    writeResumeProjects(db, userId, parsed.projects || []);
  })();
  return { ok: true, kept };
}

// ── ⭐ A255 (owner 11-29) · RE-READ WHAT THE OLD PARSER GOT WRONG — ON THE PERSON'S OWN NEXT READ ──────────────────
// The stored sections were written by the old parse; a fixed parser changes nothing on the page until they are written
// again. So the page's own read (GET /api/profile/page · /sections — never a boot pass over every profile, which froze
// production before: 45q / A158) checks the résumé-sourced rows for the old parser's four marks, and when the FIXED parse
// no longer has them, re-fills through THIS file's replace flow — hand edits kept (A140), What changed recorded, Undo for
// 30 days. One-shot by construction: after the refill the marks are gone, and a parse that still has them is left alone.
const PROJECTS_WORDS = (s) => { const h = sectionHeadingOf(s || ""); return !!h && PROJECT_SECTION_TITLES.includes(h.title); };
/** PURE. The old parser's marks on a profile's résumé rows: a projects heading as a row, a stack line as a company, a
 *  wrapped bullet's tail as a company, two skills joined by "and" — the first one found, or null. */
export function staleSignature({ experience = [], skills = [] } = {}) {
  for (const r of experience) {
    if (PROJECTS_WORDS(r.company) || PROJECTS_WORDS(r.title)) return "projects_heading_row";
    const co = String(r.company || "").trim();
    if (co && String(co).split(/\s*(?:,|·|•|\|)\s*/).length >= 3 && techLineOf(co)) return "stack_as_company";
    if (/^[a-z]{2}/.test(co) && co.split(/\s+/).length >= 5) return "bullet_tail_as_company";
  }
  if (skills.some(s => splitSkillPhrase(s.name ?? s).length > 1)) return "joined_skill";
  return null;
}
const fromResumeRow = (r) => r.source == null || r.source === "resume";

/** The re-read, when the stored rows carry a mark and the fixed parse does not. Returns the replacement's id, or null. */
export function reparseIfStale(db, userId) {
  if (safe(() => activeTrialSampleId(db, userId), null)) return null;
  const stored = {
    experience: safe(() => db.prepare(`SELECT company, title, source FROM profile_experience WHERE user_id = ?`).all(userId), []).filter(fromResumeRow),
    skills: safe(() => db.prepare(`SELECT name, source FROM profile_skills WHERE user_id = ?`).all(userId), []).filter(fromResumeRow),
  };
  const why = staleSignature(stored);
  if (!why) return null;
  // Undone once = the person's answer: never re-read it again on their behalf (they can still Replace résumé).
  if (safe(() => db.prepare(`SELECT 1 FROM profile_replacements WHERE user_id = ? AND status = 'undone' AND changes_json LIKE '%"what":"reread"%' LIMIT 1`).get(userId), null)) return null;
  const parsed = safe(() => profileFromResume(db, userId), null);
  if (!parsed?.ok || staleSignature(parsed)) return null;   // the fixed parse reads it the same way — nothing to correct
  const base = safe(() => db.prepare(`SELECT pbr.profile_id AS profileId, pbr.content, pbr.name FROM profile_base_resumes pbr JOIN domain_profiles dp ON dp.id = pbr.profile_id
    WHERE pbr.user_id = ? AND dp.is_active = 1 AND TRIM(COALESCE(pbr.content, '')) != '' LIMIT 1`).get(userId), null)
    || safe(() => ({ profileId: null, ...db.prepare(`SELECT content, name FROM base_resume WHERE user_id = ?`).get(userId) }), null) || {};
  const snap = snapshotForReplace(db, userId, base.profileId ?? null, { content: base.content || "", name: base.name || null });
  const before = pageDigest(db, userId);
  const refill = refillFromResume(db, userId);
  if (!refill.ok) return null;
  const projects = safe(() => db.prepare("SELECT COUNT(*) FROM profile_projects WHERE user_id = ? AND source = 'user'").pluck().get(userId), 0) || 0;
  const changes = whatChanged(before, pageDigest(db, userId), refill.kept, { projects });
  changes.lines.unshift({ kind: "changed", what: "reread", text: "Your résumé was read again with a corrected reader",
    detail: "projects sit under Projects, not Experience · skills joined by “and” are separate · wrapped bullets are whole" });
  console.log(`[a255] user ${userId}: profile re-read (${why})`);
  return Number(recordReplacement(db, userId, base.profileId ?? null, snap, changes, { name: base.name || null }));
}

/** PURE. The What changed lines from two digests and what the refill kept. */
export function whatChanged(before, after, kept = {}, { handAchievements = 0, projects = 0 } = {}) {
  const lines = [];
  if (!before || !after) return { lines, kept: [], untouched: UNTOUCHED };
  if ((before.headline || "") !== (after.headline || "")) lines.push({ kind: "changed", what: "headline", text: `Headline: ${after.headline || "—"}`, was: before.headline || null });
  const keyOf = (x) => `${low(x.company)}|${low(x.title)}`;
  const was = new Map(before.experience.map(x => [keyOf(x), x]));
  const byCompany = new Map(before.experience.map(x => [low(x.company), x]));
  for (const x of after.experience) {
    const b = was.get(keyOf(x));
    const range = `${x.start ? x.start.slice(0, 4) : ""}${x.current ? " – now" : x.end ? ` – ${x.end.slice(0, 4)}` : ""}`;
    if (!b) {
      const sameCo = byCompany.get(low(x.company));
      lines.push({ kind: sameCo ? "changed" : "added", what: "experience",
        text: `Experience: ${x.company} · ${x.title || "—"}${range ? ` · ${range}` : ""}`,
        detail: [x.logo ? "its logo found" : null, `${x.bullets} bullet${x.bullets === 1 ? "" : "s"}`].filter(Boolean).join(" · ") });
    } else if (b.end !== x.end || b.current !== x.current || b.start !== x.start || b.bullets !== x.bullets) {
      lines.push({ kind: "changed", what: "experience",
        text: `Experience: ${x.company} ${x.current ? "is current" : x.end ? `now ends ${x.end.slice(0, 4)}` : "dates changed"}${b.bullets !== x.bullets ? ` · ${x.bullets} bullets` : ""}` });
    }
  }
  const afterKeys = new Set(after.experience.map(keyOf));
  for (const b of before.experience) if (!afterKeys.has(keyOf(b))) lines.push({ kind: "removed", what: "experience", text: `Experience: ${b.company} · ${b.title || "—"}`, detail: "no longer in the résumé" });
  const bs = new Set(before.fromResume.map(low)), as = new Set(after.fromResume.map(low));
  const addedS = after.fromResume.filter(n => !bs.has(low(n))), removedS = before.fromResume.filter(n => !as.has(low(n)));
  if (addedS.length) lines.push({ kind: "added", what: "skills", text: `Skills from your résumé: ${addedS.join(" · ")}` });
  if (removedS.length) lines.push({ kind: "removed", what: "skills", text: `Skills from your résumé: ${removedS.join(" · ")}`, detail: "no longer in the résumé" });
  // A255: projects read from the résumé (a digest from before A255 has no list — nothing is said then).
  if (Array.isArray(before.projects) && Array.isArray(after.projects)) {
    const bp = new Set(before.projects.map(low));
    const addedP = after.projects.filter(n => !bp.has(low(n)));
    if (addedP.length) lines.push({ kind: "added", what: "projects", text: `Projects from your résumé: ${addedP.join(" · ")}` });
  }
  const bp = before.placement, ap = after.placement;
  if ((bp?.path || "") !== (ap?.path || "") || (bp?.level || "") !== (ap?.level || "")) {
    lines.push({ kind: "changed", what: "fit",
      text: `Where you fit: ${ap ? `${ap.path} · ${bp && bp.level !== ap.level ? `${bp.level} → ${ap.level}` : ap.level}` : "not placed"}`,
      // ⭐ (B)-2 (45o): what followed, said plainly (all of it undone by Undo).
      detail: ap ? `your board now shows ${ap.path} jobs · the sentence follows the résumé (its role, level and city; all workstyles unless you set them — your own later edits win until the next résumé) · today's picks are dealt again from it · best fit re-scores against the new résumé · Atlas's target follows (unless you set your own aim) · Apply for me looks for the same` : "your job profiles, search terms and the board follow it" });
  }
  const keptParts = [];
  if (projects) keptParts.push(projects === 1 ? "your project" : `your ${projects} projects`);
  const handN = (kept.hand || 0) + handAchievements;
  if (handN) keptParts.push(`${handN} item${handN === 1 ? "" : "s"} you added or edited by hand`);
  if (kept.summary) keptParts.push("the summary you wrote");
  return { lines, kept: keptParts, untouched: UNTOUCHED };
}
const UNTOUCHED = "applications already sent, and tailored résumés already used";

export function recordReplacement(db, userId, profileId, snapshot, changes, { name = null } = {}) {
  return db.prepare(`INSERT INTO profile_replacements (user_id, profile_id, snapshot_json, changes_json) VALUES (?, ?, ?, ?)`)
    .run(userId, profileId ?? null, JSON.stringify(snapshot), JSON.stringify({ ...changes, name })).lastInsertRowid;
}

const shape = (r, now) => r && {
  id: r.id, status: r.status, at: r.created_at, ...JSON.parse(r.changes_json || "{}"),
  undoable: r.status !== "undone" && now - r.created_at <= UNDO_DAYS * DAY,
  undoUntil: r.created_at + UNDO_DAYS * DAY,
};

/** The newest replace still waiting for "Looks right" (status applied, within the undo window), or null. */
export function latestReplacement(db, userId, now = Math.floor(Date.now() / 1000)) {
  const r = safe(() => db.prepare(`SELECT * FROM profile_replacements WHERE user_id = ? AND status = 'applied' AND created_at >= ? ORDER BY created_at DESC, id DESC LIMIT 1`)
    .get(userId, now - UNDO_DAYS * DAY), null);
  // 45o: `.get()` answers undefined for no row — the route's JSON then had no `replacement` key at all; null says "none".
  return r ? shape(r, now) : null;
}

/** "Looks right" — the summary is put away; Undo is still offered from the replace's own record until the window ends. */
export function keepReplacement(db, userId, id) {
  const n = db.prepare(`UPDATE profile_replacements SET status = 'kept', settled_at = unixepoch() WHERE id = ? AND user_id = ? AND status = 'applied'`).run(Number(id), userId).changes;
  if (!n) throw bad(404, "not_found", "Nothing to confirm.");
}

/**
 * Undo — put back everything the replace changed. Returns { profileId, content, name } so the route re-extracts the
 * signals from the restored text. Refused after UNDO_DAYS, for someone else's record, or twice.
 */
/** ⭐ (B)-2 · today's picks (daily_drafts) for one profile, cleared so the next read deals them again from the current placement.
 *  The deal of the last 36 hours only — what was dealt before stays as history. */
export function dealAgain(db, userId, profileId, now = Math.floor(Date.now() / 1000)) {
  try { return db.prepare("DELETE FROM daily_drafts WHERE user_id = ? AND profile_id = ? AND dealt_at >= ?").run(userId, profileId, now - 36 * 3600).changes; }
  catch { return 0; }
}

export function undoReplacement(db, userId, id, now = Math.floor(Date.now() / 1000)) {
  const r = db.prepare(`SELECT * FROM profile_replacements WHERE id = ? AND user_id = ?`).get(Number(id), userId);
  if (!r) throw bad(404, "not_found", "No such change.");
  if (r.status === "undone") throw bad(409, "already_undone", "That change was already undone.");
  if (now - r.created_at > UNDO_DAYS * DAY) throw bad(409, "too_late", `Undo works for ${UNDO_DAYS} days.`);
  const s = JSON.parse(r.snapshot_json);
  const linksSrc = hasCol(db, "profile_links", "source");
  const sumSrc = hasCol(db, "profile_sections", "summary_source");
  db.transaction(() => {
    const sec = s.sections;
    db.prepare(`INSERT INTO profile_sections (user_id, summary, imported_basis, updated_at) VALUES (?, ?, ?, unixepoch())
      ON CONFLICT(user_id) DO UPDATE SET summary = excluded.summary, imported_basis = excluded.imported_basis, updated_at = unixepoch()`)
      .run(userId, sec.summary, sec.importedBasis);
    if (sumSrc) db.prepare(`UPDATE profile_sections SET summary_source = ? WHERE user_id = ?`).run(sec.summarySource, userId);
    for (const t of ["profile_experience", "profile_education", "profile_skills", "profile_links"]) db.prepare(`DELETE FROM ${t} WHERE user_id = ?`).run(userId);
    sec.experience.forEach((x) => db.prepare(`INSERT INTO profile_experience (user_id, company, title, location, start_ym, end_ym, is_current, bullets_json, position, source)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(userId, x.company, x.title, x.location, x.start_ym, x.end_ym, x.is_current, x.bullets_json, x.position, x.source));
    sec.education.forEach((x) => db.prepare(`INSERT INTO profile_education (user_id, school, degree, field, start_ym, end_ym, position, source)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(userId, x.school, x.degree, x.field, x.start_ym, x.end_ym, x.position, x.source));
    sec.skills.forEach((x) => db.prepare(`INSERT INTO profile_skills (user_id, name, category, position, source) VALUES (?, ?, ?, ?, ?)`)
      .run(userId, x.name, x.category, x.position, x.source));
    sec.links.forEach((x) => (linksSrc
      ? db.prepare(`INSERT INTO profile_links (user_id, kind, url, position, source) VALUES (?, ?, ?, ?, ?)`).run(userId, x.kind, x.url, x.position, x.source ?? null)
      : db.prepare(`INSERT INTO profile_links (user_id, kind, url, position) VALUES (?, ?, ?, ?)`).run(userId, x.kind, x.url, x.position)));
    // A255: a snapshot taken before A255 has no projects (the replace did not touch them then) — they are left as they are.
    if (Array.isArray(sec.projects) && hasCol(db, "profile_projects", "name")) {
      db.prepare(`DELETE FROM profile_projects WHERE user_id = ?`).run(userId);
      sec.projects.forEach((x) => db.prepare(`INSERT INTO profile_projects (user_id, name, description, position, source) VALUES (?, ?, ?, ?, ?)`)
        .run(userId, x.name, x.description, x.position, x.source));
    }
    if (s.domainProfile && s.base.profileId != null) {
      // Only the fields the snapshot holds (a snapshot taken before 255 has no placement — it is left as it is).
      const f = dpFields(db).filter(k => k in s.domainProfile);
      db.prepare(`UPDATE domain_profiles SET ${f.map(k => `${k} = ?`).join(", ")} WHERE id = ? AND user_id = ?`)
        .run(...f.map(k => s.domainProfile[k]), s.base.profileId, userId);
      // ⭐ (B)-2: the board follows the restored placement — today's picks are dealt again from it.
      dealAgain(db, userId, s.base.profileId);
    }
    const cols = Object.keys(s.contact || {});
    if (cols.length) db.prepare(`UPDATE user_profile SET ${cols.map(c => `${c} = ?`).join(", ")} WHERE user_id = ?`).run(...cols.map(c => s.contact[c]), userId);
    db.prepare(`UPDATE profile_replacements SET status = 'undone', settled_at = unixepoch() WHERE id = ?`).run(r.id);
  })();
  return { profileId: s.base.profileId, content: s.base.content, name: s.base.name };
}
