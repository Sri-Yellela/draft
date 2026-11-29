// services/atlas/roleReadiness.js — ⭐ D178-3 (owner's pick 11-07) · A ROLE AGAINST YOUR RÉSUMÉ: the share of that role's
// demand that is ON YOUR RÉSUMÉ, each skill weighted by how often it appears in the role's live postings (the Atlas's own
// counts, roleFitReading's top skills). Every skill not yours yet says what it would add and its next step (Learn it). A
// role with too few postings shows no %.
// ⛔ 47p (owner 11-28: "get rid off claiming a skill … and prove a skill"): there is no proven / claimed split any more —
// one state, the person's skills (services/resumeSkills.js yourSkillList — the Profile's list + the ATS card claims, the
// same reader Your map uses) vs not. No "+N% waiting", no "Prove it".
// ⛔ Copy rule (D178): never "expertise", never a guarantee — from this week's postings, with the scope shown.
import { roleFitReading } from "./atlasRoleFit.js";
import { resolveTerms } from "./atlasStore.js";
import { yourSkillList } from "../resumeSkills.js";

export const READINESS = Object.freeze({
  /** fewer live postings for the role than this → "not enough postings yet", no % (owner's suggestion: < 30) */
  MIN_POSTINGS: 30,
  /** tiers by share of the role's postings */
  MUST: 60, COMMON: 30,
});
const safe = (fn, d) => { try { return fn(); } catch { return d; } };
/** The one sentence: how much of the role's demand is on the person's résumé. */
export const lineOf = (ready, name) => `${ready}% of what ${name} asks for is on your résumé`;
export const tierOf = (share) => (share >= READINESS.MUST ? "must" : share >= READINESS.COMMON ? "common" : "nice");

/**
 * Pure: the reading from a role's top skills (each { slug, name, share }) and the person's skills by slug ("have").
 * @returns { ready, tiers: { must|common|nice: { share, have, of, skills } }, moves: [...] }
 */
export function readinessOf(top = [], stateBySlug = new Map()) {
  const total = top.reduce((a, s) => a + (s.share || 0), 0);
  const part = (n) => (total ? Math.floor((n / total) * 100) : 0);
  const skills = top.map(s => ({ slug: s.slug, name: s.name, share: s.share || 0, tier: tierOf(s.share || 0),
    state: stateBySlug.get(s.slug) || "missing", page: s.page || null }));
  const sum = (f) => skills.filter(f).reduce((a, s) => a + s.share, 0);
  const tiers = {};
  for (const t of ["must", "common", "nice"]) {
    const in_ = skills.filter(s => s.tier === t);
    tiers[t] = { share: part(in_.reduce((a, s) => a + s.share, 0)), have: in_.filter(s => s.state === "have").length, of: in_.length, skills: in_ };
  }
  const moves = skills.filter(s => s.state !== "have").sort((a, b) => b.share - a.share)
    .map(s => ({ slug: s.slug, name: s.name, adds: part(s.share), state: s.state, action: "learn", page: s.page }));
  return { ready: part(sum(s => s.state === "have")), tiers, moves };
}

/** The person's skills by Atlas slug — every one "have" (one state since 47p). */
export function statesBySlug(db, userId) {
  const mine = safe(() => yourSkillList(db, userId), []);
  const slugs = safe(() => resolveTerms(db, mine.map(s => s.name)), {});
  const out = new Map();
  for (const s of mine) {
    const slug = slugs[s.name];
    if (slug) out.set(slug, "have");
    out.set(`tech:${String(s.name).toLowerCase()}`, "have");   // a subcategory's technology with no Atlas page
  }
  return out;
}

/**
 * One role against one person's résumé. @returns { found, role, thin, ready?, tiers?, moves?, scope } or { found: false }
 */
export function roleReadiness(db, userId, role) {
  const f = safe(() => roleFitReading(db, { role, userId }), null);
  if (!f?.found) return { found: false, reason: f?.reason || "unknown_role" };
  const scope = { postings: f.role.postings, level: "all levels", line: `from ${f.role.postings} live posting${f.role.postings === 1 ? "" : "s"} for ${f.role.name}, all levels` };
  const base = { found: true, role: f.role, scope };
  if (f.role.postings < READINESS.MIN_POSTINGS) return { ...base, thin: true, line: "Not enough postings yet to say how ready you are." };
  const r = readinessOf(f.top, statesBySlug(db, userId));
  return { ...base, thin: false, ...r,
    line: lineOf(r.ready, f.role.name) };
}


/**
 * ⭐ D179 P6 (45l) · READINESS FOR A SUBCATEGORY — each subcategory of the approved taxonomy is a role here. Its demand is
 * read from its own open postings: each technology's share = the postings that name it (job_tech) of the subcategory's open
 * postings (job_taxonomy); a technology with an Atlas page carries that page's slug, so the person's skills
 * apply to it exactly as to an Atlas role. Same MIN_POSTINGS, same tiers.
 */
export function subcategoryReadiness(db, userId, subId, { top = 15 } = {}) {
  let tax = null; try { tax = deps.taxonomy(); } catch { return { found: false, reason: "unknown_role" }; }
  let role = null;
  for (const c of tax.categories) { if (c.held) continue; const s = c.subs.find(x => x.id === subId && !x.general); if (s) { role = { id: s.id, name: s.name, category: c.name }; break; } }
  if (!role) return { found: false, reason: "unknown_role" };
  const OPEN = "sj.is_active = 1 AND sj.duplicate_of IS NULL AND sj.board_category IS NOT NULL AND sj.board_category <> 'held'";
  const postings = safe(() => db.prepare(`SELECT COUNT(*) FROM scraped_jobs sj JOIN job_taxonomy jt ON jt.job_id = sj.job_id WHERE ${OPEN} AND jt.subcategory = ?`).pluck().get(subId), 0) || 0;
  const scope = { postings, level: "all levels", line: `from ${postings} live posting${postings === 1 ? "" : "s"} for ${role.name}, all levels` };
  const base = { found: true, role: { slug: `sub:${role.id}`, name: role.name, postings, page: false, category: role.category }, scope };
  if (postings < READINESS.MIN_POSTINGS) return { ...base, thin: true, line: "Not enough postings yet to say how ready you are." };
  const rows = safe(() => db.prepare(`SELECT jk.tech AS tech, COUNT(*) AS n FROM scraped_jobs sj JOIN job_taxonomy jt ON jt.job_id = sj.job_id
      JOIN job_tech jk ON jk.job_id = sj.job_id WHERE ${OPEN} AND jt.subcategory = ? GROUP BY jk.tech ORDER BY n DESC LIMIT ?`).all(subId, top), []);
  const slugs = new Map(safe(() => deps.atlasLinksFor(db, rows.map(r => r.tech), 40), []).map(a => [String(a.name).toLowerCase(), a.slug]));
  const topSkills = rows.map(r => ({ slug: slugs.get(String(r.tech).toLowerCase()) || `tech:${String(r.tech).toLowerCase()}`, name: r.tech,
    share: Math.round((r.n / postings) * 100) }));
  const r = readinessOf(topSkills, statesBySlug(db, userId));
  return { ...base, thin: false, ...r, line: lineOf(r.ready, role.name) };
}
// Injected so this module keeps no import of the jobs layer at load (set by routes/atlas.js).
const deps = { taxonomy: () => { throw new Error("no taxonomy"); }, atlasLinksFor: () => [] };
export function setSubcategoryDeps(d) { Object.assign(deps, d); }
