// ⭐ 47s (owner 12-01: "make the map 50% of the screen and the deck 50 percent and also add a scrollable index wheel of role
//   families to select from") · the market's split (the map with the wheel the left half, the deck the right half, stacked on a
//   phone) and the role-family wheel (plate/MarketFinderMap.jsx RoleFamilyWheel).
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
      import * as React from "react";
      import { renderToStaticMarkup } from "react-dom/server";
      import { RoleFamilyWheel } from ${JSON.stringify(path.join(CLIENT, "src", "plate", "MarketFinderMap.jsx"))};
      export const wheel = (props) => renderToStaticMarkup(React.createElement(RoleFamilyWheel, props));
    ` },
    bundle: true, platform: "node", format: "esm", outfile: out, jsx: "automatic", logLevel: "silent",
    loader: { ".css": "empty" }, define: { "process.env.NODE_ENV": '"production"' }, nodePaths: [path.join(CLIENT, "node_modules")],
    banner: { js: 'import { createRequire as __cr } from "node:module"; const require = __cr(import.meta.url);' },
  });
  bundle = await import(pathToFileURL(out).href);
  return bundle;
}
const SECTORS = [{ id: "data", name: "Data", count: 300 }, { id: "software-engineering", name: "Software engineering", count: 4793 }, { id: "design", name: "Design", count: 40 }];

test("47s · the wheel: All roles on top, then the families biggest first, the picked one selected (the board's category)", async () => {
  const B = await load();
  const html = B.wheel({ sectors: SECTORS, picked: "data" });
  assert.deepEqual([...html.matchAll(/data-family="([^"]+)"/g)].map((m) => m[1]), ["all", "software-engineering", "data", "design"]);
  assert.match(html, /role="listbox"/);
  assert.match(html, /aria-selected="true"[^>]*data-family="data"/);
  assert.equal((html.match(/aria-selected="true"/g) || []).length, 1);
  assert.match(html, /data-family="all"[^>]*>.*?5,133/, "All roles counts every family");
  assert.match(B.wheel({ sectors: SECTORS }), /aria-selected="true"[^>]*data-family="all"/, "no category: All roles");
  assert.equal(B.wheel({ sectors: [] }), "", "no families counted yet: no wheel");
});

test("47s · the split: the map (the wheel beside it) and the deck share the screen; the deck sheet is gone; stacked on a phone", () => {
  const a = read("client/src/App.jsx"), css = read("client/src/plate/plate.css");
  assert.ok(a.includes('<PlateRoot className="pl-marketpage" data-plate-page="market"><MarketSplit deck={homeDeck}/><MarketSectionSlot index={homeBoard} /></PlateRoot>'));
  assert.match(a, /<RoleFamilyWheel sectors=\{sectors\} picked=\{params\.category \|\| ""\} onPick=\{pickSector\}\/>/, "the wheel picks as a range on the map does");
  assert.match(a, /<div className="pl-market-split__deck" id="deck" data-market-deck="">/);
  assert.ok(!/aria-label="The deck"[^>]*aria-modal|pl-deck-sheet/.test(a), "no deck sheet");
  assert.match(css, /\.pl-market-split \{[^}]*grid-template-columns: minmax\(0, 1fr\) minmax\(0, 1fr\)/, "two equal halves");
  assert.match(css, /@media \(max-width: 900px\) \{\n  \.pl-market-split \{ grid-template-columns: minmax\(0, 1fr\); \}/, "one column on a phone");
  assert.match(css, /\.pl-wheel__list \{[^}]*scroll-snap-type: y mandatory/, "the wheel snaps");
});
