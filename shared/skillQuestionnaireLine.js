// ⭐ 47q · cdx-06 — THE SKILLS QUESTIONNAIRE'S LINE, one copy for the server (services/skillQuestionnaire.js) and the sheet's
// preview (components/SkillQuestionnaire.jsx), so "the résumé after" shows exactly what will be added. ⛔ No model (D190): the
// person's own words, or a fixed template over their own choices, or nothing.
export const DID = Object.freeze({
  built: "Built",
  production: "ran it in production",
  setup: "set it up",
  used: "used what others built with it",
  learned: "learned it",
});
export const RECENCY = Object.freeze(["this_year", "one_to_three", "longer"]);
const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();

/**
 * PURE. The line that goes under the role: the person's own words when typed (exactly, trimmed, ≤ 160), otherwise the fixed
 * template over their choices — "Built with Kafka and ran it in production." — or null when nothing was chosen.
 */
export function composeLine({ skill, did = [], line = "" }) {
  const own = clean(line).slice(0, 160);
  if (own) return own;
  const name = clean(skill);
  const picked = Object.keys(DID).filter((k) => did.includes(k));
  if (!name || !picked.length) return null;
  const parts = picked.map((k) => (k === "built" ? `built with ${name}` : k === "learned" ? `learned ${name}` : DID[k]));
  if (!picked.includes("built") && !picked.includes("learned")) parts[0] = `${parts[0].replace(" it", ` ${name}`)}`;
  const text = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}` : parts[0];
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
}

