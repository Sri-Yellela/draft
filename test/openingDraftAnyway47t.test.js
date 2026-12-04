// ⭐ 47t · THE POSTING'S OWN "DRAFT ANYWAY" (found while recording the 47t demo, 12-04). Draft on a posting at a company
// already on Home (D54's second-role notice) printed "You already have 1 role at Clera … press Draft anyway on the board" as
// BARE TEXT over the posting — the sheet's status line sits on the overlay, outside the sheet's `.plate` root, so --pl-ink /
// --pl-border were undefined — and the board's toast holding the only "Draft anyway" was drawn UNDER the sheet's sticky bar
// (measured: elementFromPoint at the toast's centre = .pl-op__barin), so nobody could press it.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = (p) => fs.readFileSync(p, "utf8").replace(/\r\n/g, "\n");
const SHEET = read("client/src/plate/OpeningSheet.jsx");
const JP = read("client/src/panels/JobsPanel.jsx");
const CSS = read("client/src/plate/plate.css");

test("openingDraftAnyway47t · the board's bridge carries the notice and the sheet's companyOk", () => {
  assert.match(JP, /boardDecide: async \(job, decision, opts\) => \{\n\s*const r = await decideJobRef\.current\?\.\(job, decision, opts\);/);
  assert.match(JP, /if \(r\?\.notice\) throw Object\.assign\(new Error\([^\n]*\), \{ notice: r\.notice \}\);/);
  assert.doesNotMatch(JP, /press Draft anyway on the board/, "never send the person to a board they can't reach");
  assert.match(JP, /const decideJob = useCallback\(async \(job, decision, \{ companyOk = false \} = \{\}\) => \{/);
});

test("openingDraftAnyway47t · the sheet says the notice with its own Draft anyway, which drafts with companyOk", () => {
  assert.match(SHEET, /if \(e\?\.notice\) \{ setSaid\([^\n]*\); setNotice\(\{ decision, fn \}\); return; \}/);
  assert.match(SHEET, /await fn\(job, decision, \{ companyOk: true \}\); setSaid\(""\); back\(\);/);
  assert.match(SHEET, /\{notice \? <button type="button" className="pl-op__saidact" data-opening-draft-anyway="" onClick=\{confirmNotice\}>Draft anyway<\/button> : null\}/);
  assert.match(SHEET, /setNotice\(null\);\n\s*try \{ await fn\(job, decision\); back\(\); \}/, "a new press clears an old notice");
});

test("openingDraftAnyway47t · the line wears .plate so its ink ground and border resolve, and beats .plate's paper", () => {
  assert.match(SHEET, /<p className="plate pl-op__said" role="status" data-opening-said="">/);
  assert.match(CSS, /\.plate\.pl-op__said, \.pl-op__said \{ position: fixed;[^}]*background: var\(--pl-ink\); color: var\(--pl-on-ink\);/);
  assert.match(CSS, /\.pl-op__saidact \{ all: unset; cursor: pointer;[^}]*color: var\(--pl-on-ink\); text-decoration: underline;/);
  assert.doesNotMatch(CSS.match(/\.pl-op__saidact \{[^}]*\}/)[0], /border-radius/, "a link on the ink, never a pill (D60)");
});
