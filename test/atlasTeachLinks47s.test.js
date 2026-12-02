// ⭐ 47s coverage · a course's "teaches …" words never link a dead address. They linked <base>/gazetteer/<word>, which only
// takes a lesson id ("There's no Gazetteer entry by that name"). Now the server sends teachLinks: a pattern → its pattern page,
// another word → its PUBLISHED term page, neither → null (the word is drawn without a link).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { teachLinks, atlasPatterns } from "../services/atlas/atlasTeachLinks.js";

const ATLAS = JSON.parse(fs.readFileSync("content/learn/silicon-to-software.json", "utf8")).ATLAS;

test("47s · a pattern word links its pattern page; a term links only when published; anything else is unlinked", () => {
  assert.equal(atlasPatterns().size, ATLAS.length);
  const published = { recursion: "recursion", "cap theorem": "cap-theorem" };
  const seen = [];
  const out = teachLinks(["bit-manipulation", "graphs-bfs-and-dfs", "recursion", "cap-theorem", "sharding"], (ws) => { seen.push(...ws); return Object.fromEntries(ws.filter((w) => published[w]).map((w) => [w, published[w]])); });
  assert.deepEqual(out, { "bit-manipulation": "gazetteer/pattern-bits", "graphs-bfs-and-dfs": "gazetteer/pattern-graphs", recursion: "recursion", "cap-theorem": "cap-theorem", sharding: null });
  assert.deepEqual(seen, ["recursion", "cap theorem", "sharding"]);   // patterns never hit the database
  assert.deepEqual(teachLinks(["cache"], () => { throw new Error("before the atlas tables"); }), { cache: null });
  assert.deepEqual(teachLinks(["cache"]), { cache: null });
});

test("47s · every course pattern word maps to a real pattern id", () => {
  const ids = new Set(ATLAS.map((p) => `gazetteer/pattern-${p.id}`));
  const words = new Set();
  for (const f of fs.readdirSync("content/atlas/courses").filter((f) => f.endsWith(".json") && f !== "approvals.json"))
    for (const l of JSON.parse(fs.readFileSync(`content/atlas/courses/${f}`, "utf8")).sections.flatMap((s) => s.lessons)) (l.teaches || []).forEach((t) => words.add(t));
  const links = Object.values(teachLinks([...words])).filter(Boolean);
  assert.ok(links.length >= 24, `${links.length} pattern words`);
  for (const h of links) assert.ok(ids.has(h), h);
});

test("47s · the course routes send teachLinks and the page links only through them", () => {
  const route = fs.readFileSync("routes/atlasCourses.js", "utf8");
  assert.match(route, /teachLinks: linksFor\(db, out\.lesson/);
  assert.match(route, /teachLinks: linksFor\(db, course\.sections/);
  const page = fs.readFileSync("client/src/pages/atlas/AtlasCourses.jsx", "utf8");
  assert.doesNotMatch(page, /\/gazetteer\/\$\{(t|w)\}/);
  assert.match(page, /export const teachHref = \(base, links, t\)/);
});
