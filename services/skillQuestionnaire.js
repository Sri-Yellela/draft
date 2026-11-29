// ⭐ 47q · cdx-06 — THE SKILLS QUESTIONNAIRE (the approved board SkillQuestionnaire, owner 11-29: "the questionare sketch is
// approved"; 11-29: "if they complete their semantic questionairre the skill can be added just like linked in, its their resume
// we cant gate it. No inventions here they initiate the skill claim they get it and we record it as such").
// Four answers — WHERE (a role on the résumé, a project, or somewhere else), WHAT YOU DID (multi), HOW RECENTLY, IN YOUR WORDS
// (optional, ≤ 160, kept exactly as typed) — then the skill goes into the Skills section (source 'user') and, when a role was
// chosen, one line goes under that role. ⛔ NO MODEL (D190): with no typed line the bullet is composed ONLY from the person's
// own choices by the fixed template below; nothing is inferred, rewritten or invented. Never gated, never checked. Logged
// (services/skillLog.js) with source 'questionnaire'.
import { readProfile, saveSection } from "./structuredProfile.js";
import { logSkill } from "./skillLog.js";

export { DID, RECENCY, composeLine } from "../shared/skillQuestionnaireLine.js";
import { DID, RECENCY, composeLine } from "../shared/skillQuestionnaireLine.js";
const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();

/** Validate the four answers. Returns { error } or the cleaned answers. */
export function readAnswers(body = {}, profile) {
  const skill = clean(body.skill).slice(0, 60);
  if (!skill) return { error: "skill_required" };
  const where = body.where && typeof body.where === "object" ? body.where : { kind: "other" };
  const roles = profile?.sections?.experience || [];
  if (where.kind === "role" && !(Number.isInteger(where.index) && roles[where.index])) return { error: "bad_role" };
  if (!["role", "project", "other"].includes(where.kind)) return { error: "bad_where" };
  const did = (Array.isArray(body.did) ? body.did : []).filter((k) => Object.hasOwn(DID, k));
  const recency = RECENCY.includes(body.recency) ? body.recency : null;
  return { skill, where, did, recency, line: clean(body.line).slice(0, 160) };
}

/** Apply the answers: the skill into Skills (when not already there), the line under the chosen role, both logged as theirs. */
export function addFromQuestionnaire(db, userId, body) {
  const profile = readProfile(db, userId);
  const a = readAnswers(body, profile);
  if (a.error) return a;
  const s = profile.sections || {};
  const skills = (s.skills || []).map((x) => ({ name: x.name, category: x.category || null }));
  const have = skills.some((x) => String(x.name).toLowerCase() === a.skill.toLowerCase());
  const line = a.where.kind === "role" ? composeLine(a) : null;
  if (line) {
    const items = (s.experience || []).map((x, i) => ({ company: x.company, title: x.title, location: x.location, start: x.start, end: x.end, current: !!x.current,
      bullets: i === a.where.index ? [...(x.bullets || []), line] : [...(x.bullets || [])] }));
    saveSection(db, userId, "experience", { items });
  }
  if (!have) saveSection(db, userId, "skills", { items: [...skills, { name: a.skill }], logSource: "questionnaire" });
  else logSkill(db, { userId, skill: a.skill, action: "add", source: "questionnaire" });   // already listed: the answers are still theirs, recorded
  return { added: a.skill, line, role: a.where.kind === "role" ? a.where.index : null, profile: readProfile(db, userId) };
}

/** The day each skill was last added by hand and is still on the list: { [lower-case name]: unix seconds }. */
export function addedDays(db, userId) {
  let rows = [];
  try { rows = db.prepare(`SELECT skill, action, created_at AS at FROM profile_skill_log WHERE user_id = ? ORDER BY created_at, id`).all(userId); } catch { return {}; }
  const out = {};
  for (const r of rows) { const k = String(r.skill).toLowerCase(); if (r.action === "add") out[k] = r.at; else delete out[k]; }
  return out;
}
