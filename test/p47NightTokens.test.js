// 47p · THE PLATE AT NIGHT keeps the approved DarkPlate board's token table (docs/sketches/final/project/DarkPlate.dc.html,
// "THE TOKENS · PAPER → NIGHT"): each role's paper value is the plate's own token and its night value is the night block's
// (client/src/styles/plate.css, [data-plate-face="night"]). The board is the spec (D196); change the board, then this.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { at } from "../test-support/sourceAnchors.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const board = fs.readFileSync(path.join(ROOT, "docs/sketches/final/project/DarkPlate.dc.html"), "utf8");
const css = fs.readFileSync(path.join(ROOT, "client/src/styles/plate.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

// the table's rows as the board writes them: role, paper, night (the first two hex values after the role's words)
const ROLES = [
  ["Ground", "--pl-paper"], ["Card", "--pl-card"], ["Ink (text, every line)", "--pl-ink"], ["Hard shadow", "--pl-rule"],
  ["Clay (the one point)", "--pl-clay"], ["Lit green", "--pl-lit"], ["Region colour (IV)", "--pl-r4"], ["Region tint (IV)", "--pl-r4-tint"],
];
const text = board.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
function row(role) {
  const i = text.indexOf(`${role} #`);
  assert.ok(i >= 0, `the board's token table has no row "${role}"`);
  const [paper, night] = text.slice(i + role.length).match(/#[0-9A-Fa-f]{6}/g);
  return { paper: paper.toUpperCase(), night: night.toUpperCase() };
}
const block = (start) => { const i = at(css, start); return css.slice(i, at(css, "}", i)); };
const value = (src, name) => { const m = src.match(new RegExp(`${name}:\\s*([^;]+);`)); return m ? m[1].trim().toUpperCase() : null; };
const night = block(':root[data-plate-face="night"] .plate');
const paper = css;   // a day token's value is its first declaration in the file (the :root block comes first)

test("47p · the night plate's tokens are the DarkPlate board's table, role for role", () => {
  for (const [role, token] of ROLES) {
    const r = row(role);
    assert.equal(value(night, token), r.night, `${role}: night ${token} should be the board's ${r.night}`);
  }
});

test("47p · the table's paper column is the plate's own day tokens", () => {
  // the hard shadow's paper value is the ink (the shadow is ink by day); every other role reads its own token
  for (const [role, token] of ROLES) {
    const r = row(role);
    const day = value(paper, role === "Hard shadow" ? "--pl-ink" : token);
    assert.equal(day, r.paper, `${role}: paper ${token} should be the board's ${r.paper}`);
  }
});
