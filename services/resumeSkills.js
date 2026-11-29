// services/resumeSkills.js — ⭐ the person's skills, with no claiming, no proving and no gate (47p, owner 11-28: "i would
// like to get rid off claiming a skill … and prove a skill"; 11-29: "its their resume we cant gate it. No inventions here
// they initiate the skill claim they get it and we record it as such").
//
// What is left of D169 (services/yourSkills.js, deleted in 47p):
//   · THE PERSON'S SKILLS — one list, one state: the Profile's own skills (profile_skills). Your map, the skill map, the
//     company match, the extension's facts, the run's deck pick and the Assistant read this one list, so they never
//     disagree. A skill the person adds by hand is theirs at once — and logged (services/skillLog.js).
//   · baseResumeText / skillOnResume — the base résumé's text and whether it names a skill (whole word, term or alias).
// ⛔ The résumé gate (gateClaimsForResume / gatedDomainProfile / resumeClaims) is GONE: what the person entered goes into
// their résumé and job profile as they gave it. ⛔ D17 / D190: no model, nothing invented.

import { aliasesOf, termOf } from "./atlas/atlasStore.js";
import { readProfile } from "./structuredProfile.js";

const safe = (fn, fallback) => { try { return fn(); } catch { return fallback; } };
export const skillKey = (s) => termOf(String(s ?? "")) || String(s ?? "").trim().toLowerCase();
const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// ── on the résumé ──────────────────────────────────────────────────────────────────────────────

/** The text a tailored résumé is made from: the active job profile's base résumé, else the account's base. */
export function baseResumeText(db, userId) {
  const row = safe(() => db.prepare(`SELECT pbr.content FROM profile_base_resumes pbr JOIN domain_profiles dp ON dp.id = pbr.profile_id
      WHERE pbr.user_id = ? AND dp.is_active = 1 AND TRIM(COALESCE(pbr.content, '')) != '' LIMIT 1`).get(userId), null)
    || safe(() => db.prepare(`SELECT content FROM base_resume WHERE user_id = ? AND TRIM(COALESCE(content, '')) != ''`).get(userId), null);
  return row?.content || "";
}

const plain = (text) => String(text ?? "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").toLowerCase();

/** PURE. Does the text name this term as a whole word ("Java" is not in "JavaScript"; "C++" and "C#" work)? */
export function textNamesTerm(text, term) {
  const t = String(term ?? "").toLowerCase().trim();
  if (!t) return false;
  return new RegExp(`(^|[^a-z0-9+#])${esc(t)}(?![a-z0-9+#])`, "i").test(plain(text));
}

/** Is this skill on the résumé — by its own words, its normalised term, or a confirmed alias? */
export function skillOnResume(db, resumeText, name) {
  if (!String(resumeText ?? "").trim()) return false;
  const term = skillKey(name);
  const forms = new Set([clean(name).toLowerCase(), term, ...safe(() => aliasesOf(db, term), [])]);
  for (const f of forms) if (textNamesTerm(resumeText, f)) return true;
  return false;
}

// ── the person's skills ────────────────────────────────────────────────────────────────────────

/** The Profile's skills exist once it has been opened — open it the way the Profile does (D120 P1: from the résumé). */
function ensureProfileSkills(db, userId) {
  if (safe(() => db.prepare(`SELECT 1 FROM profile_sections WHERE user_id = ?`).get(userId), null)) return;
  safe(() => readProfile(db, userId), null);
}

/**
 * ⭐ The person's skills — the Profile's list, in its order. One state: these are the person's; everything else is not.
 * A READ never writes unless `seed` (the Profile page opens the Profile first). @returns [{ name, key }]
 */
export function yourSkillList(db, userId, { seed = false } = {}) {
  if (seed) ensureProfileSkills(db, userId);
  const out = new Map();
  for (const r of safe(() => db.prepare(`SELECT name FROM profile_skills WHERE user_id = ? ORDER BY position, id`).all(userId), [])) {
    const k = skillKey(r.name);
    if (k && !out.has(k)) out.set(k, { name: clean(r.name), key: k });
  }
  return [...out.values()];
}

/**
 * ⭐ 47p (owner 11-29: "a skill the person adds is theirs") · the skills the person added BY HAND (profile_skills source
 * 'user') in the claims shape the tailoring service and the BYOM patch guard take ({ skills, actionVerbs }) — so what they
 * entered goes into their résumé as they gave it, with no gate. Nothing inferred. @returns {{ skills: string[], actionVerbs: [] }}
 */
export function handAddedSkills(db, userId) {
  const names = safe(() => db.prepare(`SELECT name FROM profile_skills WHERE user_id = ? AND source = 'user' ORDER BY position, id`).pluck().all(userId), []);
  return { skills: [...new Set(names.map(clean).filter(Boolean))], actionVerbs: [] };
}
