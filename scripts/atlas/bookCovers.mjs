// ⭐ 47s P3 — PIN EACH ATLAS BOOK'S COVER (owner 12-01: "for the books in the atlas, get their cover for the thumbnail and
// neatly frame it to give a sharp look"). D119 already stores a book's picture server-side (never hot-linked), but it FINDS
// the cover by a title search on every refresh, which can land on the wrong edition or none. This script asks Open Library
// ONCE per book (title + author; the first result that has a cover), and writes content/atlas/book-covers.json:
// item id → { cover (Open Library cover id), olTitle, olAuthor, year }. services/thumbs/resourceThumbs.js then fetches that
// exact cover at the large size. Re-run only to add books; review the matches it prints (a wrong match → set "cover": null
// or the right id by hand — a hand entry is never overwritten: --keep is the default).
// Open Library's covers are free to use with attribution ("Cover: Open Library", shown on every tile). One request at a time,
// a pause between, a descriptive User-Agent (the thumbnails' own). No model (D190).
import fs from "node:fs";
import path from "node:path";
import { THUMB_UA } from "../../services/thumbs/resourceThumbs.js";

const OUT = path.resolve("content/atlas/book-covers.json");
const doc = JSON.parse(fs.readFileSync("content/learn/silicon-to-software.json", "utf8"));
const books = [];
for (const p of doc.PARTS || []) for (const ph of p.phases || []) for (const st of ph.steps || []) for (const it of st.items || []) if (it.k === "Book" && !books.some(b => b.id === it.id)) books.push(it);
const prev = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")).covers || {} : {};
const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const covers = { ...prev };
let asked = 0;
for (const b of books) {
  if (Object.prototype.hasOwnProperty.call(prev, b.id)) continue;           // a kept (or hand-set) entry stays
  const title = String(b.t).split(":")[0].trim(), author = String(b.s || "").split(/,| and /)[0].replace(/\bfree online\b/i, "").trim();
  const q = `https://openlibrary.org/search.json?limit=8&fields=cover_i,title,author_name,first_publish_year,edition_count&title=${encodeURIComponent(title)}${author ? `&author=${encodeURIComponent(author)}` : ""}`;
  if (asked++) await new Promise(r => setTimeout(r, 700));
  try {
    const r = await fetch(q, { headers: { "user-agent": THUMB_UA, accept: "application/json" }, signal: AbortSignal.timeout(15000) });
    const j = await r.json();
    // the best match: a cover, the title's words all present, the most editions (the canonical work)
    const want = norm(title).split(" ").filter(w => w.length > 2);
    const docs = (j.docs || []).filter(d => d.cover_i && want.every(w => norm(d.title).includes(w))).sort((x, y) => (y.edition_count || 0) - (x.edition_count || 0));
    const d = docs[0];
    covers[b.id] = d ? { cover: d.cover_i, title: b.t, olTitle: d.title, olAuthor: (d.author_name || [])[0] || null, year: d.first_publish_year || null } : { cover: null, title: b.t, note: "no matching cover on Open Library" };
    console.log(`${d ? "✓" : "·"} ${b.id.padEnd(14)} ${b.t.slice(0, 50).padEnd(50)} → ${d ? `${d.cover_i} ${d.title} / ${(d.author_name || [])[0]}` : "none"}`);
  } catch (e) { console.log(`✗ ${b.id} ${e.message}`); }
}
fs.writeFileSync(OUT, JSON.stringify({ note: "⭐ 47s P3 — each Atlas book's pinned Open Library cover id (scripts/atlas/bookCovers.mjs). services/thumbs/resourceThumbs.js fetches covers.openlibrary.org/b/id/<cover>-L.jpg once and stores it (never hot-linked). Attribution: \"Cover: Open Library\". A null cover = the typographic tile. Hand edits are kept on re-runs.", covers }, null, 2) + "\n");
console.log(`${books.length} books · ${Object.values(covers).filter(c => c.cover).length} with a cover · written ${OUT}`);
