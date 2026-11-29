// services/skillLog.js — ⭐ 47p (owner 11-29: "they initiate the skill claim they get it and we record it as such. we can
// instead log this") · THE SKILL LOG: every skill the person adds or removes BY HAND is recorded — who, what, when, from
// where. Append-only (migration 286, profile_skill_log); nothing reads it to gate anything. Today's one writer is the
// Profile's skills editor (structuredProfile.saveSection 'skills'); a later skills questionnaire writes here too.
// ⛔ D17 / D190: no model. Only what the person entered is recorded — nothing is inferred or invented.

const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
export const SKILL_LOG_ACTIONS = Object.freeze(["add", "remove"]);

/** Record one hand change. Never throws (a database before migration 286 has no table — the edit itself still stands). */
export function logSkill(db, { userId, skill, action, source = "profile", now = Math.floor(Date.now() / 1000) }) {
  const name = clean(skill).slice(0, 60);
  if (userId == null || !name || !SKILL_LOG_ACTIONS.includes(action)) return false;
  try {
    db.prepare(`INSERT INTO profile_skill_log (user_id, skill, action, source, created_at) VALUES (?, ?, ?, ?, ?)`)
      .run(userId, name, action, String(source || "profile").slice(0, 40), now);
    return true;
  } catch { return false; }
}

/** PURE. The hand changes between two lists of skill names (case-insensitive): { added, removed }. */
export function skillChanges(before = [], after = []) {
  const key = (s) => clean(s).toLowerCase();
  const b = new Set(before.map(key)), a = new Set(after.map(key));
  const seen = new Set();
  const added = after.filter(s => { const k = key(s); if (!k || b.has(k) || seen.has(k)) return false; seen.add(k); return true; });
  seen.clear();
  const removed = before.filter(s => { const k = key(s); if (!k || a.has(k) || seen.has(k)) return false; seen.add(k); return true; });
  return { added, removed };
}

/** The person's log, newest first (their export carries the table; this is for a reader that wants it). */
export function skillLogOf(db, userId, { limit = 200 } = {}) {
  try {
    return db.prepare(`SELECT skill, action, source, created_at AS at FROM profile_skill_log WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT ?`)
      .all(userId, Math.max(1, Math.min(1000, limit)));
  } catch { return []; }
}
