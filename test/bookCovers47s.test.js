// ⭐ 47s P3 (owner 12-01: "for the books in the atlas, get their cover for the thumbnail and neatly frame it to give a sharp
// look") — each Atlas book's cover pinned once (content/atlas/book-covers.json), fetched at the large size and STORED (never
// hot-linked), re-fetched when the pin changes; the Library's book cards draw it framed. The network is an injected fetch.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import Database from "better-sqlite3";
import { MIGRATIONS } from "../scripts/migrations.js";
import { thumbPlan, resolveThumb, refreshThumbs, coverNote, bookCovers } from "../services/thumbs/resourceThumbs.js";

const JPG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(40, 3)]);
const db0 = () => { const db = new Database(":memory:"); for (const m of MIGRATIONS) db.exec(m.sql); return db; };
function fakeFetch(routes) {
  const calls = [];
  const fn = async (url) => {
    calls.push(url);
    const r = routes[url];
    if (r === undefined) return { ok: false, status: 404, url, arrayBuffer: async () => new ArrayBuffer(0) };
    const buf = Buffer.isBuffer(r) ? r : Buffer.from(JSON.stringify(r));
    return { ok: true, status: 200, url, arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length) };
  };
  fn.calls = calls;
  return fn;
}
const BOOK = { id: "b1", k: "Book", t: "A Book: With a Subtitle", s: "Ada Writer", u: "https://openlibrary.org/search?q=A%20Book" };

test("P3: a pinned cover is fetched directly at the LARGE size — no title search; a null pin draws the type cover; no pin searches as before", () => {
  const p = thumbPlan(BOOK, null, { b1: { cover: 123 } });
  assert.deepEqual(p, { kind: "book", cover: 123, image: "https://covers.openlibrary.org/b/id/123-L.jpg" });
  assert.deepEqual(thumbPlan(BOOK, null, { b1: { cover: null } }), { kind: "book", cover: null });
  assert.match(thumbPlan(BOOK, null, {}).api, /^https:\/\/openlibrary\.org\/search\.json\?/);
});

test("P3: the pinned cover is stored with its note; a refresh re-fetches a book whose pin changed, not one that matches", async () => {
  const db = db0();
  // resolveThumb reads the shipped map — use a book id it pins
  const shipped = Object.entries(bookCovers()).find(([, c]) => c.cover);
  assert.ok(shipped, "the shipped map has pinned covers");
  const [id, pin] = shipped;
  const real = { ...BOOK, id };
  const routes = fakeFetch({ [`https://covers.openlibrary.org/b/id/${pin.cover}-L.jpg`]: JPG });
  const t = await resolveThumb(db, real, { fetchImpl: routes });
  assert.ok(t.src, "stored and shown");
  assert.equal(db.prepare(`SELECT note, attribution FROM resource_thumbs`).get().note, coverNote(pin.cover));
  assert.deepEqual(routes.calls, [`https://covers.openlibrary.org/b/id/${pin.cover}-L.jpg`], "one request, the cover itself");
  // fresh and matching → not due; a stale note (the pin moved) → due now, whatever its age
  const again = fakeFetch({ [`https://covers.openlibrary.org/b/id/${pin.cover}-L.jpg`]: JPG });
  assert.equal((await refreshThumbs(db, [real], { fetchImpl: again, pauseMs: 0 })).checked, 0);
  db.prepare(`UPDATE resource_thumbs SET note = 'cover 1'`).run();
  assert.equal((await refreshThumbs(db, [real], { fetchImpl: again, pauseMs: 0 })).checked, 1);
});

test("P3: every Atlas book has a pin entry; the covers are Open Library ids; online-only books are null, not missing", () => {
  const doc = JSON.parse(fs.readFileSync("content/learn/silicon-to-software.json", "utf8"));
  const ids = new Set();
  for (const p of doc.PARTS) for (const ph of p.phases || []) for (const st of ph.steps || []) for (const it of st.items || []) if (it.k === "Book") ids.add(it.id);
  const map = JSON.parse(fs.readFileSync("content/atlas/book-covers.json", "utf8")).covers;
  for (const id of ids) {
    assert.ok(Object.prototype.hasOwnProperty.call(map, id), `${id} pinned`);
    assert.ok(map[id].cover === null || Number.isInteger(map[id].cover), id);
  }
  assert.ok(Object.values(map).filter((c) => c.cover).length >= 40);
});

test("P3: the Library's book cards draw the cover framed; only books get one; the picture is the stored copy", () => {
  const lib = fs.readFileSync("client/src/plate/AtlasLibrary.jsx", "utf8"), vol = fs.readFileSync("client/src/pages/atlas/AtlasVolume.jsx", "utf8");
  const css = fs.readFileSync("client/src/plate/atlasPlate.css", "utf8");
  assert.match(lib, /export function BookCover\(/);
  assert.match(lib, /cover !== undefined \? <BookCover src=\{cover\}/);
  assert.match(vol, /x\.kind === "Book" \? \{ cover: thumbs\[x\.url\]\?\.src \|\| "" \}/);
  assert.match(vol, /useLearnThumbs\(\)/);
  assert.match(css, /\.pl-at-cover \{[^}]*aspect-ratio: 2 \/ 3;[^}]*border: var\(--pl-border\);[^}]*box-shadow: var\(--pl-s3\)/);
  assert.ok(!/covers\.openlibrary\.org/.test(lib + vol), "never hot-linked from the client");
});
