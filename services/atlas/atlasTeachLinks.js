// ⭐ 47s coverage · where a taught word lives in the Atlas — ONE resolver for the Playground's "Learn it in the Atlas" and the
// courses' "teaches …" words. Both had linked `<base>/gazetteer/<slug>`, an address that only takes a lesson id, so every such
// link said "There's no Gazetteer entry by that name". A pattern (the Learn document's ATLAS, matched by its name's slug) →
// `gazetteer/pattern-<id>`; any other word → its PUBLISHED term page (resolveTerms: by term or confirmed alias) → `<slug>`;
// neither → null, and the page draws the word without a link. Paths are relative to the Atlas mount (`/app/atlas`).
import fs from "node:fs";
import path from "node:path";

export const slugOf = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

let patterns = null;
/** concept / pattern slug → { id, n, line } of the Learn document's ATLAS (cached; the file is content, read once). */
export function atlasPatterns() {
  if (!patterns) {
    let list = [];
    try { list = JSON.parse(fs.readFileSync(path.resolve("content/learn/silicon-to-software.json"), "utf8")).ATLAS || []; } catch { list = []; }
    patterns = new Map(list.map((p) => [slugOf(p.n), p]));
  }
  return patterns;
}

/** { slug: "gazetteer/pattern-<id>" | "<term slug>" | null } for a lesson's `teaches` slugs. `resolve(words)` is the
 *  published-term lookup (atlasStore's resolveTerms bound to the db — passed in, so this file stays light); a failure leaves
 *  the terms unlinked. */
export function teachLinks(slugs, resolve = null) {
  const out = {}, words = [];
  for (const s of new Set(slugs || [])) {
    const p = atlasPatterns().get(s);
    if (p) out[s] = `gazetteer/pattern-${p.id}`;
    else { out[s] = null; words.push(s); }
  }
  if (words.length && resolve) {
    let found = {};
    try { found = resolve(words.map((w) => w.replace(/-/g, " "))); } catch { found = {}; }
    for (const w of words) out[w] = found[w.replace(/-/g, " ")] || null;
  }
  return out;
}
