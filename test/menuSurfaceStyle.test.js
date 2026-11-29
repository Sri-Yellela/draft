import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { SORTS } from "../shared/jobFilterOptions.js";
import { SORT_PANEL } from "../shared/filterSentence.js";
import { normalizeResumeHtml } from "../services/resumeFormatter.js";
import { at } from "../test-support/sourceAnchors.js";

// The four theme.jsx token assertions that stood here named light AND dark rgba values for
// --bg-menu plus light/dark --popover pairs. Both are gone: there is one theme now
// (themes/cinematic.js) and its tokens are single dark hsl() values, so the light halves could
// never match and the tokens are no longer in theme.jsx at all. Token opacity is asserted
// properly by "floating surface tokens are near-opaque enough to read over content" below; this
// test keeps what it uniquely covers — that the COMPONENTS reach for the floating-surface tokens
// rather than the translucent card surface.
test("floating menus consume the dedicated surface tokens", () => {
  const dockPortal = fs.readFileSync("client/src/components/DockPortal.jsx", "utf8");
  const scrollDock = fs.readFileSync("client/src/components/ScrollDock.jsx", "utf8");
  const jobsPanel = fs.readFileSync("client/src/panels/JobsPanel.jsx", "utf8");

  assert.match(dockPortal, /theme\?\.menuSurface/);
  assert.match(scrollDock, /theme\.menuSurface \|\| theme\.surface/);
  assert.match(jobsPanel, /theme\.modalSurface \|\| theme\.surface/);

  // Regression guard for the bug fixed in 7029011: theme.surface is the STRING "var(--bg-card)",
  // so appending a hex alpha yields invalid CSS and the browser drops the background entirely.
  // Comments are stripped first — the fix's own explanatory comment quotes the broken pattern.
  const scrollDockCode = scrollDock
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
  assert.doesNotMatch(scrollDockCode, /\$\{theme\.surface\}[0-9a-fA-F]{2}/,
    "a hex alpha cannot be appended to a var() token — use menuSurface instead");
});

test("plans entry lives in profile menu, not main app tabs", () => {
  const app = fs.readFileSync("client/src/App.jsx", "utf8");
  const topBar = fs.readFileSync("client/src/components/TopBar.jsx", "utf8");

  assert.doesNotMatch(app, /id:"plans"|id:\s*"plans"/);
  // ⛔ 47j w1-shell (changed on purpose): the profile menu (TopBar's ProfileMenuPanel) is gone — nothing opened it since
  // D197 #1 — so View plans lives on Profile → Account, under the same monetisation lever.
  assert.doesNotMatch(topBar, /onTabChange\?\.\("plans"\)/);
  // ⛔ 47m (D197 #17′, changed on purpose): Your plan is a page of the passport's settings (PassportSettings PassportPlan) and
  // an item of the passport's More — still only under the monetisation lever.
  const panels = fs.readFileSync("client/src/pages/profile/profilePanels.js", "utf8");
  assert.match(panels, /\.\.\.\(plans \? \[\{ id: "plans", label: "Your plan", href: "\/app\/plans" \}\] : \[\]\)/);
  assert.match(app, /passportMore\(\{ plans: monetisationEnabled \}\)/);
  assert.match(fs.readFileSync("client/src/pages/profile/PassportSettings.jsx", "utf8"), /export function PassportPlan\(/);
});

test("top-right account controls are consolidated into avatar menu", () => {
  const topBar = fs.readFileSync("client/src/components/TopBar.jsx", "utf8");
  const scrollDock = fs.readFileSync("client/src/components/ScrollDock.jsx", "utf8");
  const consoles = fs.readFileSync("client/src/consoles/PlanConsoles.jsx", "utf8");

  // D149 (11-03): the avatar menu is the Profile panel now (opened from the Dock / the Menu); the same contents.
  // ⛔ 47j w1-shell (changed on purpose): that panel (ProfileMenuPanel) is gone — the plate dock never opened it (D197 #1)
  // — and its ProfileSelectorDropdown, rendered nowhere else, is deleted. Its contents live in the dock's Profile peek
  // and Profile's own nav; the job-profile switch (activate, delete, add) is Profile → Your profile and /app/job-profiles.
  assert.doesNotMatch(topBar, /function ProfileMenuPanel|ProfileSelectorDropdown|onActivateProfile/);
  const jobProfiles = fs.readFileSync("client/src/panels/JobProfilesPanel.jsx", "utf8");
  assert.match(jobProfiles, /\/activate`, \{ method: "POST" \}/);
  assert.match(jobProfiles, /method: "DELETE"/);
  // The accent picker was here. Removed by docs/UI_REDESIGN.md step 2 (one accent, the logo
  // orange); its absence is pinned in test/colorTokens.test.js.
  assert.doesNotMatch(topBar, /Accent Color/);
  // `assert.match(topBar, /Background/)` WAS HERE, and it never verified anything. There is no
  // Background control in TopBar and there never was — `git log -S` finds no quoted "Background" in
  // this file's history, and styles/theme.jsx exports `THEMES = { dark: cinematicBase }`, one theme,
  // so there is nothing for such a control to switch. The assertion was satisfied by the word
  // appearing in a COMMENT about the bar's own translucency ("Background: 100% translucent"), and it
  // failed the moment that comment was deleted with the collapse it described. Removed rather than
  // repointed: a menu item that does not exist cannot be asserted, and inventing one is a product
  // decision, not a test fix.
  // ⛔ 47j w1-shell (changed on purpose): Integrations and Profile are reached from the peek (Open Profile → Connections)
  const peek = fs.readFileSync("client/src/components/AppNav.jsx", "utf8");
  assert.match(peek, /\{link\("connections", "Connections"/);
  assert.match(peek, /\{link\(null, "Open Profile", null, \{ className: "appnav-peek__open" \}\)\}/);
  assert.doesNotMatch(topBar, /function SettingsGear|<SettingsGear|function ProfileSwitcher|<ProfileSwitcher/);
  assert.doesNotMatch(scrollDock, /<ProfileSwitcher|<DockSettingsPanel/);
  // Was `assert.match(scrollDock, /Job Profile/)` — which contradicted this test's own premise.
  // ScrollDock is no longer app chrome at all: it is rendered only by the marketing pages and the
  // standalone tool pages (variant="marketing" / variant="tools"). Profile management lives in
  // TopBar's UserAvatarMenu, asserted above. The real consolidation invariant is the inverse —
  // ScrollDock must NOT carry profile management.
  assert.doesNotMatch(scrollDock, /Job Profile|ProfileSelectorDropdown|method: "DELETE"/,
    "ScrollDock is marketing/tools chrome — profile management belongs to TopBar");
  assert.doesNotMatch(consoles, /Shared console|title="Jobs"|eyebrow=/);
});

test("jobs surface has compact profile selector and profile menu supports deletion", () => {
  const jobsPanel = fs.readFileSync("client/src/panels/JobsPanel.jsx", "utf8");
  const topBar = fs.readFileSync("client/src/components/TopBar.jsx", "utf8");
  const scrollDock = fs.readFileSync("client/src/components/ScrollDock.jsx", "utf8");

  assert.doesNotMatch(jobsPanel, /Profile:/);
  assert.doesNotMatch(jobsPanel, /Profile switcher bar/);
  // The board's own copies of the profile selector and the "Filter loaded jobs" input are GONE —
  // W4 removed both from the control row as redundant, not as a regression:
  //   - the profile selector was the THIRD on screen (TopBar's avatar menu and the collapsed pill
  //     both carry one), and
  //   - "Filter loaded jobs" wrote `localSearch`, which is the same state the main search bar's
  //     keyword field now writes, so it was a second input for one filter.
  // What must remain true is that both are still REACHABLE, which is what the two assertions
  // below check on the surfaces that kept them.
  assert.doesNotMatch(jobsPanel, /<ProfileSelectorDropdown/,
    "the board re-grew its own profile selector; TopBar and the pill already have one");
  assert.doesNotMatch(jobsPanel, /placeholder="Filter loaded jobs/,
    "the redundant second search input is back — the main search bar already writes localSearch");
  // The AVATAR MENU must still switch profiles. This used to say "the pill must still switch
  // profiles" and there were two ProfileSelectorDropdowns in this file — the menu's and the pill's.
  // Y4 retired the pill, so the menu is the one place it lives, which is what makes this assertion
  // load-bearing rather than one of a pair.
  // ⛔ 47j w1-shell (changed on purpose): the avatar menu and its ProfileSelectorDropdown are gone (nothing opened the menu
  // since D197 #1). Switching and deleting a job profile is the manager's (/app/job-profiles) and Profile → Your profile's.
  assert.doesNotMatch(topBar, /<ProfileSelectorDropdown/);
  const jobProfiles = fs.readFileSync("client/src/panels/JobProfilesPanel.jsx", "utf8");
  assert.match(jobProfiles, /\/activate`, \{ method: "POST" \}/, "the manager must still switch profiles");
  // The pill's "Filter jobs…" input went with the pill. It wrote `localSearch`, which the main
  // search bar's keyword field also writes — so the state still has an input, and this file's own
  // assertion above (that JobsPanel must NOT re-grow a third one) is what keeps that from doubling.
  assert.doesNotMatch(topBar, /placeholder="Filter jobs/,
    "the retired pill's local search input is back in the top bar");
  assert.match(jobProfiles, /method: "DELETE"/);
  assert.doesNotMatch(topBar, /method: "DELETE"/, "47j: the top bar deletes nothing now");
  // Deletion is asserted on the manager above (47j w1-shell; it was topBar's). The old `scrollDock` copy of this assertion dated from
  // when the dock hosted a profile switcher; it is now marketing/tools chrome only.
});

test("profile menus use viewport scrolling and dropdown actions", () => {
  const dockPortal = fs.readFileSync("client/src/components/DockPortal.jsx", "utf8");
  const topBar = fs.readFileSync("client/src/components/TopBar.jsx", "utf8");
  const scrollDock = fs.readFileSync("client/src/components/ScrollDock.jsx", "utf8");

  assert.match(dockPortal, /vh - pos\.top - 12/);
  assert.match(dockPortal, /calc\(100vh - \$\{pos\.top \+ 12\}px\)/);
  assert.match(dockPortal, /overflowY:\s+"auto"/);
  assert.match(dockPortal, /overflowX:\s+"hidden"/);
  // Asserts the TIER, not the integer. The menu surface must sit at the top layer so nothing clips
  // or underlaps it; the number that implements that now lives in client/src/styles/zLayers.js
  // (Z.POPOVER === 10000), because twelve components each owning a literal is how the ordering
  // between any two surfaces became an accident. Pinning the literal here would mean this test fails
  // whenever the scale is renumbered, without anything having actually broken.
  // The MENU tier is still POPOVER — that is what this test is about, and Y2 keeps it there
  // explicitly: the profile menu is a dropdown FROM the top bar and belongs to the overlay tier when
  // open, not to the bar's own (now much lower) level. What changed is that the tier is the
  // PARAMETER DEFAULT rather than a hard-coded literal, so the search bar's dropdowns — which belong
  // to a surface a drawer covers — can sit at Z.SEARCH_DROPDOWN instead.
  assert.match(dockPortal, /tier = Z\.POPOVER/, "the default menu tier is no longer POPOVER");
  assert.match(dockPortal, /zIndex: tier,/);
  assert.match(dockPortal, /import \{ Z \} from "\.\.\/styles\/zLayers\.js";/);
  // The maxHeight/overflowY pair belongs to DockPortal, asserted above — it is the component that
  // actually renders the scrollable menu surface. These two assertions previously duplicated it
  // onto ScrollDock, which no longer hosts a menu at all.
  // ⛔ 47j w1-shell (changed on purpose): the avatar menu's switcher (`const activeProfile = profiles?.find`) left with it.
  // `title="Switch profile"` was the PILL's ProfileSelectorDropdown — a compact, icon-sized copy
  // that needed a tooltip because it had no visible label. It went with the pill (Y4). The avatar
  // menu's copy sits under a "Job Profile" heading and shows the active profile's name, so it names
  // itself; asserting a tooltip it never had would be asserting the pill's version.
  assert.doesNotMatch(topBar, /title="Switch profile"/,
    "the pill's compact profile switcher is back");
  assert.doesNotMatch(topBar, /display:\s+"none"/);
});

test("search toolbar removes redundant label and checking-jobs icon is a spinner", () => {
  const jobsPanel = fs.readFileSync("client/src/panels/JobsPanel.jsx", "utf8");

  assert.doesNotMatch(jobsPanel, />Search<\/span>\s*<input value=\{searchInput\}/);
  // ⛔ 47k sweep (changed on purpose): the ATS role-search input sat in JobsPanel's dead `{false && …}` row — deleted
  assert.doesNotMatch(jobsPanel, /placeholder="ATS search role/);
  // A74 (owner, 10-03): the "CHECK FOR NEW JOBS" strip and its "Checking…" twin are removed.
  assert.doesNotMatch(jobsPanel, /Check for new jobs|Checking…/);
});

// The GOAL of this test is still met — the legacy light/dark toggle really is gone. But its
// positive assertions named an intermediate architecture (isDarkBgMode, BG_MODES) that has since
// been replaced by the themes registry, and `/setTheme/` false-matched the current `setThemeId`.
// Re-pointed at the invariants that exist now.
test("legacy light/dark mode toggle is removed and theming is registry-driven", () => {
  const theme = fs.readFileSync("client/src/styles/theme.jsx", "utf8");
  const topBar = fs.readFileSync("client/src/components/TopBar.jsx", "utf8");

  // The legacy mode toggle and its storage key must stay gone.
  assert.doesNotMatch(theme, /rm_theme_mode/);
  assert.doesNotMatch(theme, /toggleMode|themeName/);
  assert.doesNotMatch(topBar, /Light Mode|Dark Mode|toggleMode/);

  // What replaced it: a theme registry selected by id, persisted under rm_theme_id. It USED to be
  // "plus accents" and asserted /ACCENT_OPTIONS/ — docs/UI_REDESIGN.md step 2 removed the accent
  // list, and after the removal that assertion still PASSED, on theme.jsx's own comment describing
  // what was removed. Read comment-stripped source, and assert the list is gone.
  const themeCode = theme.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  assert.doesNotMatch(themeCode, /ACCENT_OPTIONS|rm_session_accent/);
  // ⭐ D91 (10-11): the registry is client/src/themes/index.js — one file per theme, resolved once at load
  // from the stored preference. The provider's own one-theme registry (rm_theme_id, setThemeId,
  // AVAILABLE_THEMES) was vestigial and went with D91 P1; test/d91ThemeModule.test.js is the contract.
  assert.doesNotMatch(themeCode, /rm_theme_id|setThemeId|AVAILABLE_THEMES/);
  const registry = fs.readFileSync("client/src/themes/index.js", "utf8");
  assert.match(registry, /export const THEME_LIST = Object\.freeze\(\[/);
  assert.match(registry, /export const ACTIVE_THEME = resolve\(\);/);
});

// Was "light theme surfaces and text tokens are readable", asserting a light palette
// (text: "#111827", --bg-card: #ffffff, …) directly in theme.jsx. There is no light theme any
// more: the registry holds exactly one theme (themes/cinematic.js), isDark is hardcoded true, and
// the surface tokens moved into that theme file. So the old assertions pinned a deleted feature.
//
// The underlying INTENT — floating surfaces must be readable over page content — is kept, and
// stated as the property that actually matters. This is not academic: ScrollDock was rendering
// with no background at all because `${theme.surface}f2` is invalid CSS, and that is the class of
// bug this test should catch.
test("floating surface tokens are near-opaque enough to read over content", async () => {
  const cinematic = fs.readFileSync("client/src/themes/cinematic.js", "utf8");

  // The surface VALUES moved into styles/colorTokens.js at docs/UI_REDESIGN.md step 2; cinematic.js
  // now maps --bg-menu onto a token by name. So resolve the mapping, then read the token's real
  // alpha — the property under test is still the number, not where it is spelled.
  const { C } = await import("../client/src/styles/colorTokens.js");
  const alphaOf = (token) => {
    const ref = cinematic.match(new RegExp('"' + token + '":\\s*C\\.([A-Z_0-9]+)'));
    const m = ref && /,\s*([0-9.]+)\)$/.exec(C[ref[1]] || "");
    return m ? Number(m[1]) : null;
  };

  const menuAlpha = alphaOf("--bg-menu");
  assert.ok(menuAlpha !== null, "--bg-menu must define an explicit alpha");
  assert.ok(menuAlpha >= 0.9, `--bg-menu alpha ${menuAlpha} is too transparent for a floating menu`);

  // menuSurface/modalSurface must resolve to their own tokens, not fall back to the translucent
  // card surface, which is what made modals bleed through the board.
  assert.match(cinematic, /menuSurface:\s*"var\(--bg-menu\)"/);
  assert.match(cinematic, /modalSurface:\s*"var\(--bg-modal\)"|modalSurface:\s*"[^"]+"/);
});

test("tool access is plan-owned and local match UI is removed", () => {
  const server = fs.readFileSync("server.js", "utf8");
  const accountRoute = fs.readFileSync("routes/account.js", "utf8");
  const topBar = fs.readFileSync("client/src/components/TopBar.jsx", "utf8");
  const scrollDock = fs.readFileSync("client/src/components/ScrollDock.jsx", "utf8");
  const jobsPanel = fs.readFileSync("client/src/panels/JobsPanel.jsx", "utf8");

  assert.match(server, /createAccountRouter/);
  assert.match(accountRoute, /Plans control tool access/);
  assert.doesNotMatch(topBar, /APPLY_MODES|Apply Mode|\/api\/settings\/apply-mode/);
  assert.doesNotMatch(topBar, /Best match|bestMatch/);
  assert.doesNotMatch(scrollDock, /Best match|bestMatch/);
  assert.doesNotMatch(jobsPanel, /Best Match|bestMatch|\/api\/jobs\/best-match|atsLocal/);
  // ATS Sort must still be OFFERED — that is the invariant this line has always guarded. Only
  // WHERE it is declared has changed: first out of JobsPanel's control row into App.jsx's
  // SORT_OPTIONS and the collapsed pill, and now (X1) out of both of those literal lists into
  // shared/jobFilterOptions.js, which is the one definition both surfaces render from. Asserting
  // the contract rather than either copy is the point — it is what makes the two agree.
  assert.ok(SORTS.options.some(o => o.value === "atsScore" && o.label === "ATS match"),
    "ATS Sort is no longer offered as a board sort");
  // D24: the board's sort control is the sort PANEL, and fit is offered there as "Best fit".
  // ⛔ 47q-MARKET (changed on purpose, owner 11-29): the sort's rows are read in the dock's search (components/DockFind.jsx) — the same sortRows(atsSortAvailable); SortPanel takes atsAvailable
  assert.match(fs.readFileSync("client/src/components/DockFind.jsx", "utf8"), /sortRows\(board\?\.atsSortAvailable\)/);
  assert.ok(SORT_PANEL.some(o => o.value === "atsScore"), "the sort panel no longer offers ranking by fit");
  // The second assertion here pinned the COLLAPSED PILL's sort select. Y4 retired the pill, so there
  // is one sort control again — the icon beside IMPORT — and the bar renders none.
  assert.ok(!/SORTS/.test(topBar), "a second sort control is back in the top bar");
});

test("critical UI copy has no mojibake literals", () => {
  const files = [
    "client/src/panels/JobsPanel.jsx",
    "client/src/panels/AdminPanel.jsx",
    "client/src/lib/api.js",
    "client/src/components/TopBar.jsx",
    "client/src/components/DockPortal.jsx",
  ];
  const stripComments = text => text
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");

  for (const file of files) {
    const source = stripComments(fs.readFileSync(file, "utf8"));
    assert.doesNotMatch(source, /â|Ã|Â|�/u, file);
  }
});

// ── Encoding integrity across the shipping tree ─────────────────────────────────────────────────
//
// The test above strips comments and names five files, so it could not see the corruption that was
// actually there: 935 double-encoded sequences across server.js, JobsPanel.jsx and migrations.js,
// a UTF-8 BOM on ten files, and six source files that were not valid UTF-8 at all. One of those
// sequences was live — RESUME_STYLE_BLOCK set the resume bullet to "â€¢", so every generated PDF
// rendered a mangled glyph. Comments are scanned here precisely because that is where it hid, and
// because a divider comment is an anchor other tests slice on.
//
// test/ is excluded: the guards in this file hold mojibake literals on purpose. .cinematic/ holds
// historical repair scripts whose lookup tables are mojibake by design, and client/src/lib/api.js
// documents each corrupt sequence beside the regex that repairs it at runtime.
test("shipping source is UTF-8, BOM-free and free of double-encoded text", () => {
  const roots = ["client/src", "services", "routes", "shared", "contract", "scripts"];
  const DELIBERATE = new Set(["client/src/lib/api.js"]);

  // A cp1252 lead byte followed by a character cp1252 produces from a UTF-8 continuation byte.
  // Narrow on purpose: bare /â/ would flag legitimate accented prose.
  const MOJIBAKE = new RegExp(
    "[\\u00e2\\u00c3\\u00c2\\u00f0]" +
    "[\\u0080-\\u00bf\\u2013\\u2014\\u2018\\u2019\\u201a\\u201c\\u201d\\u201e" +
    "\\u2020\\u2021\\u2022\\u2026\\u2030\\u2039\\u203a\\u20ac\\u0152\\u0153" +
    "\\u0160\\u0161\\u0178\\u017d\\u017e\\u0192\\u02c6\\u02dc\\u2122\"']", "u");

  const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = `${dir}/${e.name}`;
    if (e.isDirectory()) return e.name === "node_modules" ? [] : walk(p);
    return /\.(js|mjs|cjs|jsx|json|css|html)$/.test(e.name) ? [p] : [];
  });

  const files = ["server.js", ...roots.flatMap(walk)].filter(f => !DELIBERATE.has(f));
  assert.ok(files.length > 100, `expected a real tree, walked ${files.length} files`);

  for (const file of files) {
    const source = fs.readFileSync(file, "utf8");
    assert.ok(!source.startsWith("﻿"), `${file} starts with a UTF-8 BOM`);
    // fs decodes as UTF-8 and substitutes U+FFFD, so an invalid byte never throws — it is only
    // visible as the replacement character.
    assert.ok(!source.includes("�"), `${file} is not valid UTF-8`);
    assert.doesNotMatch(source, MOJIBAKE, `${file} contains double-encoded text`);
  }
});

// The resume bullet is asserted on its own because it is the one corrupt sequence that reached a
// user: it is rendered into every generated resume, and no test covered it.
// ⛔ THIS TEST WAS GUARDING DEAD CODE until A4. It counted `content: "•"` rules in server.js — an
// UNUSED stylesheet copy and the FORMATTING_SYSTEM prompt — and never looked at the renderer that
// produces every résumé, which had already moved to `list-style: disc` with no hand-drawn bullet.
// Green, and protecting nothing a user sees. Both copies it counted are gone; this reads the LIVE
// renderer (services/resumeFormatter.js — the tools service holds the identical file).
test("the generated resume bullet is a real bullet — asserted on the renderer that actually runs", () => {
  const renderer = fs.readFileSync("services/resumeFormatter.js", "utf8");
  const start = at(renderer, "export const RESUME_STYLE_BLOCK");
  const block = renderer.slice(start, at(renderer, "</style>`", start));
  assert.ok(block.length > 200, "the renderer's stylesheet was not found");
  assert.match(block, /ul\.bullets \{[^}]*list-style: disc/, "bullets must be the browser's own disc");
  // A hand-drawn bullet is how one corrupt character reached every PDF; none may come back.
  assert.doesNotMatch(block, /::before\s*\{[^}]*content:/, "no pseudo-element may draw a bullet character");
  const html = normalizeResumeHtml("JANE DOE\nEXPERIENCE\nAcme — Engineer\n- Built services\n- Shipped features");
  assert.match(html, /<ul class="bullets">\s*<li>Built services<\/li>/, "bullet items reach the document as list items");
  assert.doesNotMatch(html, /[�â\u0080¢]/, "no mojibake in the rendered document");
});
