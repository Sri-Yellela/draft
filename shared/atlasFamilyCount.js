// shared/atlasFamilyCount.js — ⭐ D178-2 · ONE sentence for a family's count, read by the server's tree tag
// (services/atlas/atlasTree.js) and the client's family list: "3 on your résumé · 1 learned · of 8"; with nothing yet,
// "none yet · of 8". (⛔ 47p, owner 11-28: no "proven" / "claimed" split — one state, the skill is yours or not.)
export function familyCountLine({ haveCount = 0, learnedCount = 0, total = 0 } = {}) {
  const parts = [];
  if (haveCount) parts.push(`${haveCount} on your résumé`);
  if (learnedCount) parts.push(`${learnedCount} learned`);
  return `${parts.length ? parts.join(" · ") : "none yet"} · of ${total}`;
}
