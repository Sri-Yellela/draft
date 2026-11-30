// ⭐ D205 (owner 11-29) — the clean-up pass's named pins (47r item 4g). Source pins: the live behaviour is walked in the
// browser tier; these keep the rules from sliding back. (4) the focus outline only after a key, and a setting to turn it
// off; (5) the opened side dock shows the whole /draft wordmark and each item's icon above its centred name;
// (b) a row with no end is never drawn as "now"; (c) Plain puts the profile head on paper; (d) the sort's ✓ never widens.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("d205NoOutlineOnClick — a pointer press draws no ring; rings return after a key", () => {
  const cues = read("client/src/styles/cues.css");
  assert.match(cues, /html\[data-input="pointer"\] :focus-visible/);
  assert.match(cues, /html\[data-input="pointer"\][^{]*\{\s*outline: none !important;/);
  const themes = read("client/src/themes/index.js");
  assert.match(themes, /addEventListener\("pointerdown", \(\) => set\("pointer"\), true\)/);
  assert.match(themes, /addEventListener\("keydown"[^\n]*set\("keyboard"\)/);
  // the keyboard ring itself is still drawn (WCAG 2.4.7)
  assert.match(cues, /:focus-visible \{ outline: 2px solid/);
});

test("d205FocusOutlineSetting — Customise → Accessibility → Show focus outlines turns rings off entirely", () => {
  const themes = read("client/src/themes/index.js");
  assert.match(themes, /export const FOCUS_OUTLINES_KEY = "draft\.focus\.outlines"/);
  assert.match(themes, /export function setFocusOutlines/);
  assert.match(themes, /setAttribute\("data-focus-outlines", next\)/);
  const cues = read("client/src/styles/cues.css");
  assert.match(cues, /html\[data-focus-outlines="off"\] :focus-visible/);
  const settings = read("client/src/components/AppearanceSettings.jsx");
  assert.match(settings, /data-focus-outline-setting=""/);
  assert.match(settings, /Show focus outlines/);
  assert.match(settings, /setFocusOutlines\(v\)/);
});

test("d205SideDockFullLogoOnExpand — opened, the /d tile gives way to the whole /draft wordmark", () => {
  const shell = read("client/src/plate/Shell.jsx");
  assert.match(shell, /className="pl-dock__word" aria-hidden="true"><Wordmark\/>/);
  const css = read("client/src/components/AppNav.css");
  assert.match(css, /\[data-place="side"\]:is\(:hover, :focus-within, \[data-open="true"\]\) \.pl-dock__logo \.pl-logo \{ display: none; \}/);
  assert.match(css, /\[data-place="side"\]:is\(:hover, :focus-within, \[data-open="true"\]\) \.pl-dock__word \{ display: block; \}/);
});

test("d205SideDockNamesCentred — every side-dock item is its icon above its name, both centred", () => {
  const css = read("client/src/components/AppNav.css");
  assert.match(css, /flex-direction: column; justify-content: center; align-items: center; text-align: center;/);
  assert.match(css, /\[data-place="side"\]:is\(:hover, :focus-within, \[data-open="true"\]\) \.pl-dock__label \{ display: block; \}/);
});

test("d205RoadNeverInventsNow — only a row marked current reads 'now' on the road (A255 F2)", async () => {
  const sheet = read("client/src/pages/profile/ProfileSheet.jsx");
  assert.match(sheet, /const now = i === picks\.length - 1 && !!x\.current/);
  assert.doesNotMatch(sheet, /x\.current \|\| !x\.end/);
  const yours = read("client/src/pages/profile/YourProfile.jsx");
  assert.match(yours, /stop\(x, x === cur && !!x\.current\)/);
});

test("d205PlainProfileHeadOnPaper — Plain (no tints) draws the profile head on paper", () => {
  const css = read("client/src/plate/profileSheet.css");
  assert.match(css, /\.plate\[data-plain\] \.pf-head[^{]*\{ background: var\(--pl-paper\); \}/);
});

test("d205SortMarkNeverWidens — every option reserves the ✓'s room", () => {
  const css = read("client/src/plate/plate.css");
  assert.match(css, /\.pl-finder-section \.pl-mk-op\[aria-checked\]::before \{ content: "✓";[^}]*visibility: hidden; \}/);
  assert.match(css, /\.pl-finder-section \.pl-mk-op\[aria-checked="true"\]::before \{ visibility: visible; \}/);
});

test("d205NoPassportWordsOnLiveSurfaces — the area and its kickers say 'profile' (D205 (2) sweep, 4a)", () => {
  const app = read("client/src/App.jsx");
  assert.match(app, /area="Your profile"/);
  assert.doesNotMatch(app, /area="Your passport"|placeholder="Search your passport/);
  for (const f of ["client/src/pages/profile/ProfilePage.jsx", "client/src/pages/profile/PassportSettings.jsx",
    "client/src/pages/settingout/SettingOutPage.jsx", "client/src/panels/JobProfilesPanel.jsx"]) {
    assert.doesNotMatch(read(f).replace(/^\s*\/\/.*$/gm, ""), /YOUR PASSPORT/, f);   // the code, not its history notes
  }
});
