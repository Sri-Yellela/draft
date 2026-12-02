// ⭐ 47s (owner 12-01: "make the map 50% of the screen and the deck 50 percent") · the market's split (the map the left half, the deck
//   the right half, stacked on a phone). ⛔ 12-01 second pass ("remove the role families wheel and make the wheel part of the filtering
//   sentence"): the side wheel is gone — every filter word in the sentence becomes a wheel of its options (PlateBearing wheelItems).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd(), CLIENT = path.join(ROOT, "client");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8").replace(/\r\n/g, "\n");
let bundle = null;
async function load() {
  if (bundle) return bundle;
  const esbuild = createRequire(path.join(CLIENT, "package.json"))("esbuild");
  const out = path.join(ROOT, "tmp", "split47s-render", `r-${process.pid}.mjs`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await esbuild.build({
    stdin: { resolveDir: CLIENT, loader: "jsx", contents: `
      export { wheelItems } from ${JSON.stringify(path.join(CLIENT, "src", "plate", "PlateBearing.jsx"))};
    ` },
    bundle: true, platform: "node", format: "esm", outfile: out, jsx: "automatic", logLevel: "silent",
    loader: { ".css": "empty", ".woff2": "empty", ".woff": "empty", ".svg": "empty", ".png": "empty" }, define: { "process.env.NODE_ENV": '"production"' },
    nodePaths: [path.join(CLIENT, "node_modules")],
    banner: { js: 'import { createRequire as __cr } from "node:module"; const require = __cr(import.meta.url);' },
  });
  bundle = await import(pathToFileURL(out).href);
  return bundle;
}
const FACETS = { total: 5133, clauses: { role: [
  { groupId: "se", group: "Software engineering", value: "fe", label: "Frontend", count: 900 },
  { groupId: "se", group: "Software engineering", value: "be", label: "Backend", count: 1200 },
  { groupId: "data", group: "Data", value: "de", label: "Data engineer", count: 300 }] } };

test("47s · a word's wheel: the role word = all + every role, biggest first; the sector word = the families; a pick is a patch", async () => {
  const B = await load();
  const role = B.wheelItems("domain", { params: { subcategory: "fe" }, facets: FACETS });
  assert.deepEqual(role.items.map((x) => x.id), ["", "be", "fe", "de"]);
  assert.equal(role.at, "fe");
  assert.deepEqual(role.items[3].patch, { category: "data", subcategory: "de" });
  assert.deepEqual(role.items[0].patch, { category: "", subcategory: "" });
  const sector = B.wheelItems("sector", { params: { category: "se" }, facets: FACETS });
  assert.deepEqual(sector.items.map((x) => [x.id, x.count]), [["se", 2100], ["data", 300]]);
  assert.deepEqual(sector.items[1].patch, { category: "data", subcategory: "" });
});

test("47s · the split: the map and the deck share the screen; no deck sheet, no side wheel; the words are wheels; stacked on a phone", () => {
  const a = read("client/src/App.jsx"), css = read("client/src/plate/plate.css"), bearing = read("client/src/plate/PlateBearing.jsx");
  // ⛔ 47s (owner 12-01, changed on purpose — the MarketOneBand sketch: "remove the deck entirely"): ONE band, no deck half
  assert.ok(a.includes('<PlateRoot className="pl-marketpage" data-plate-page="market"><MarketSplit/><MarketSectionSlot index={homeBoard} /></PlateRoot>'));
  assert.ok(!/data-market-deck=""/.test(a), "no deck half");
  assert.ok(!/RoleFamilyWheel/.test(a) && !/pl-deck-sheet/.test(a), "no side wheel, no deck sheet");
  assert.match(a, /facets=\{facets\} onPatch=\{onPatch\}/, "the sentence's wheels read the facets and pick through the board's patch");
  assert.match(bearing, /<WheelWord word=\{s\.key === slots\[0\]\?\.key/, "every sentence word is a wheel word");
  // ⛔ owner 12-01 fourth pass: the sentence opens on the count (no "discovering all"); the box is sized only while its wheel is open
  // 47s fix: scoped to the finder's sentence (the market's); the older cartouche branch below it keeps its own verb
  const cut = bearing.search(/<PlateRoot className="pl-bearing" data-plate-bearing="">/);
  assert.ok(cut > 0, "the cartouche branch is where it was");
  const finder = bearing.slice(0, cut);
  assert.ok(finder.length > 0 && !/<span>\{verb\}<\/span>/.test(finder), "no 'discovering' verb before the count");
  assert.match(bearing, /\{open && usable \? <span className="pl-ww__sizer"/, "closed, a word is its own width");
  assert.match(css, /\.pl-market-split \{[^}]*grid-template-columns: minmax\(0, 1fr\);/, "one band (owner 12-01)");
  assert.match(css, /@media \(max-width: 900px\) \{\n  \.pl-market-split \{ grid-template-columns: minmax\(0, 1fr\); \}/, "one column on a phone");
  assert.match(css, /\.pl-ww__list \{[^}]*scroll-snap-type: y mandatory/, "the word wheel snaps");
  // ⛔ owner 12-01 third pass: no glide — the box is fixed at its widest option and the wheel opens over the word
  assert.match(css, /\.pl-ww__pop \{ position: absolute;/, "the wheel opens over the word");
  // ⛔ 47s (owner 12-01, changed on purpose, b113750f: "the wheels pick only on a click or a leave"): no hover timer opens a wheel
  assert.ok(!/WHEEL_HOVER_MS/.test(bearing), "no held-hover opening");
});
