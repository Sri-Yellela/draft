// ⭐ D206 (owner 11-30, board `ShortPosting`) · THE JOB POSTING, SHORTER — the tests D206 names:
//   d206NoDioramaOnPosting · d206PostingTopCardHasMatchAndDraft · d206H1bChipOpensFilings · d206PostingInFull ·
//   d206OneFitCardBeside / d206FitCardStacks · d206CompanyFolded · d206StickyBar · d206NumeralsOnlyWhereOrdered ·
//   d206NothingLostFromLegs
// Fast tier: the real OpeningSheetView rendered to static markup (esbuild + react-dom/server) with the board's example data.
// The pixels are scripts/d196Regress.mjs's op-* pairs against ShortPosting (F5, the browser tier).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { at } from "../test-support/sourceAnchors.js";

const ROOT = process.cwd(), CLIENT = path.join(ROOT, "client");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8").replace(/\r\n/g, "\n");
let bundle = null;
async function load() {
  if (bundle) return bundle;
  const esbuild = createRequire(path.join(CLIENT, "package.json"))("esbuild");
  const src = path.join(CLIENT, "src"), j = (f) => JSON.stringify(path.join(src, f));
  const out = path.join(ROOT, "tmp", "d206-render", `sheet-${process.pid}.mjs`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await esbuild.build({
    stdin: { resolveDir: CLIENT, loader: "jsx", contents: `
      import * as React from "react";
      import { renderToStaticMarkup } from "react-dom/server";
      import { MemoryRouter } from "react-router-dom";
      import { OpeningSheetView, H1bChip, postedWords, liveWords, trendWords } from ${j("plate/OpeningSheet.jsx")};
      import { BOARD_FIT, BOARD_OPENING, BOARD_COMPANY } from ${j("plate/fitCardFixtures.jsx")};
      export { BOARD_FIT, BOARD_OPENING, BOARD_COMPANY, postedWords, liveWords, trendWords };
      const wrap = (el) => renderToStaticMarkup(React.createElement(MemoryRouter, null, el));
      export const sheet = (props) => wrap(React.createElement(OpeningSheetView, props));
      export const chip = (props) => wrap(React.createElement(H1bChip, props));
    ` },
    bundle: true, platform: "node", format: "esm", outfile: out, jsx: "automatic", logLevel: "silent",
    loader: { ".css": "empty", ".woff2": "empty", ".woff": "empty" }, define: { "process.env.NODE_ENV": '"production"' },
    nodePaths: [path.join(CLIENT, "node_modules")],
    banner: { js: 'import { createRequire as __cr } from "node:module"; const require = __cr(import.meta.url);' },
  });
  bundle = await import(pathToFileURL(out).href);
  return bundle;
}
const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " ");
const SRC = read("client/src/plate/OpeningSheet.jsx");
const CSS = read("client/src/plate/plate.css");
const full = async () => { const B = await load(); return { B, html: B.sheet({ data: B.BOARD_OPENING, company: B.BOARD_COMPANY, fit: B.BOARD_FIT, still: true, application: "APPLICATION" }) }; };

test("D206 · d206NoDioramaOnPosting — no teams diorama, no match dial, no hero plate on a posting (the company page keeps its diorama)", async () => {
  const { html } = await full();
  assert.ok(!/TeamDiorama|MatchDial/.test(SRC.replace(/\/\/.*$/gm, "")), "the sheet neither imports nor draws them");
  assert.ok(!/THIS ROLE SITS ON THE|THE COMPANY’S TEAMS BY OPEN ROLES|Match dial/.test(text(html)));
  assert.ok(!/pl-op__(fig|plate|dial|hero)\b/.test(html + CSS));
  assert.match(read("client/src/plate/SurveySheet.jsx"), /import TeamDiorama from "\.\/TeamDiorama\.jsx"/, "the diorama stays on the company page");
});

test("D206 · d206PostingTopCardHasMatchAndDraft — the top card: company → its page, place, title, ONE facts line, the match + Draft this job · Save", async () => {
  const { html } = await full();
  const top = html.slice(at(html, 'data-opening-top=""'), at(html, 'data-opening-posting=""'));
  const t = text(top);
  assert.match(top, /href="\/app\/companies\/kestrel-payments"[^>]*>Kestrel Payments</);
  for (const w of ["Boston, MA · Hybrid", "Frontend Engineer II, Checkout", "$150k–$180k · Full-time · Mid level · Posted 2 hours ago · Still open (checked today)", "91%", "match", "things this posting asks for"]) assert.ok(t.includes(w), w);
  assert.equal((top.match(/class="pl-op__facts"/g) || []).length, 1, "one line of facts");
  assert.match(top, /data-deck-action="draft"[^>]*>Draft this job</);
  assert.match(top, /data-deck-action="save"/);
  assert.doesNotMatch(top, /data-deck-action="(pass|send)"/, "Pass and Send stay gone (owner 11-30)");
  assert.match(top, /class="pl-op__mbar"/);
});

test("D206 · d206H1bChipOpensFilings — the chip says it, opens the filings (FY, the parts, the DOL line, not a promise); no chip without filings", async () => {
  const { B, html } = await full();
  assert.match(html, /<button[^>]*class="pl-op__h1b"[^>]*aria-expanded="false"[^>]*>Has sponsored H-1B ▾<\/button>/);
  const open = text(B.chip({ company: "Kestrel Payments", sponsorship: B.BOARD_COMPANY.sponsorship, open: true }));
  for (const w of ["Kestrel Payments’ filings, FY2025", "214 H-1B applications in FY2025", "168 for software roles", "97 % certified", "31 PERM", "From the U.S. Department of Labor. Past filings, not a promise."]) assert.ok(open.includes(w), w);
  assert.ok(!text(B.chip({ company: "K", sponsorship: null, open: false })).includes("filings"), "closed, the chip alone");
  const none = text(B.sheet({ data: { ...B.BOARD_OPENING, sponsors: false }, company: B.BOARD_COMPANY, still: true }));
  assert.ok(!none.includes("Has sponsored H-1B"));
});

test("D206 · d206PostingInFull — the posting under its own headings, every word in order, the boilerplate folded, the original linked", async () => {
  const { B, html } = await full();
  const posting = html.slice(at(html, 'data-opening-posting=""'), at(html, 'data-opening-side=""'));
  for (const h of ["About the team", "What you’ll do", "What you bring", "Nice to have"]) assert.match(posting, new RegExp(`<h3 class="pl-op__h3">${h}</h3>`));
  const words = B.BOARD_OPENING.description.split(/\s+/).filter(Boolean), t = text(posting);
  let pos = 0; for (const w of words) { const i = t.indexOf(w, pos); assert.ok(i >= 0, `lost “${w}”`); pos = i; }
  assert.match(posting, /<details class="pl-op__tail"><summary>Benefits and the equal-opportunity statement<\/summary>/);
  assert.ok(t.includes("Open the original posting ↗"));
});

test("D206 · d206OneFitCardBeside / d206FitCardStacks — ONE fit card beside the posting on wide screens, wrapping under it on a phone", async () => {
  const { html } = await full();
  assert.equal((html.match(/class="pl-card pl-fieldcard pl-fitcard"/g) || []).length, 1, "one How you fit card");
  const body = html.slice(at(html, 'class="pl-op__body"'));
  assert.ok(at(body, 'data-opening-posting=""') < at(body, 'data-opening-side=""'), "the posting first, the card beside it");
  // beside: one flex row that wraps — the posting grows (999), the side holds 320–420 px; under 900 px of room they stack
  assert.match(CSS, /\.pl-op__body \{ display: flex; flex-wrap: wrap;/);
  assert.match(CSS, /\.pl-op__posting \{ flex: 999 1 560px;/);
  assert.match(CSS, /\.pl-op__side \{ flex: 1 1 320px; min-width: 0; max-width: 420px;/);
});

test("D206 · d206CompanyFolded — More about <company> is folded: what they do, open jobs + trend, the stack with yours marked, the sponsorship, the company page", async () => {
  const { B } = await full();
  const html = B.sheet({ data: B.BOARD_OPENING, company: { ...B.BOARD_COMPANY, about: { line: "Payment software for online marketplaces" }, hiringTrend: [{ month: "2026-06", postings: 4 }, { month: "2026-07", postings: 6 }, { month: "2026-11", postings: 9 }] }, fit: B.BOARD_FIT, still: true });
  const more = html.slice(at(html, 'data-opening-company=""'));
  assert.match(more, /^data-opening-company="">/);
  assert.match(html, /<details class="pl-op__more" id="company" data-opening-company=""><summary><b>More about Kestrel Payments<\/b>(<span aria-hidden="true" class="pl-op__plus">\+<\/span>)?<\/summary>/, "closed by default (a details with no open)");   // ⭐ 47t: the board's "+" mark (f7eaff37) may follow the name
  const t = text(more);
  for (const w of ["Payment software for online marketplaces · 38 open jobs, up since June.", "What they build with: TypeScript, React, Next.js, Playwright, Datadog RUM", "Visa sponsorship:", "214", "Kestrel Payments’ company page →"]) assert.ok(t.includes(w), w);
  assert.equal(B.trendWords([{ month: "2026-06", postings: 9 }, { month: "2026-07", postings: 3 }, { month: "2026-08", postings: 2 }]), "down since June");
  assert.equal(B.trendWords([{ month: "2026-06", postings: 2 }]), null, "too little to say");
});

test("D206 · d206StickyBar — a slim bar that stays: the title · company · match + Save · Draft this job", async () => {
  const { html } = await full();
  const bar = html.slice(at(html, 'data-opening-actions=""'));
  assert.ok(text(bar).includes("Frontend Engineer II, Checkout · Kestrel Payments · 91% match"));
  assert.match(bar, /data-deck-action="save"/);
  assert.match(bar, /data-deck-action="draft"/);
  assert.match(CSS, /\.pl-op__bar \{ position: sticky; bottom: 0;/);
});

test("D206 · d206NumeralsOnlyWhereOrdered — the posting has no numbered legs; LegHeader draws no numeral anywhere (owner 12-01: scrapped site-wide)", async () => {
  const { html } = await full();
  assert.ok(!/LegHeader/.test(SRC), "the sheet uses no LegHeader");
  assert.ok(!/class="pl-leg__n"|>0[1-6]</.test(html));
  assert.ok(!/MKT|OPENING SHEET/.test(text(html)), "no breadcrumb, no kicker row");
  assert.ok(text(html).includes("← Back to openings"));
});

test("D206 · d206NothingLostFromLegs — every fact the six legs carried still has a home (D200 Rule 1)", async () => {
  const { html } = await full();
  const t = text(html);
  // 02 How you fit → the fit card; 03 Their stack → More about; 04 The full posting → the posting; 05 Sponsorship → the chip +
  // More about; 06 Your application → folded under the posting; the header's posted / live → the facts line + the card's History
  for (const [leg, w] of [["fit", "↻ Turn over · the full ATS card"], ["stack", "What they build with:"], ["posting", "About the team"], ["sponsorship", "Visa sponsorship:"],
    ["application", "Your résumé for this job"], ["dates", "Posted 2 hours ago"], ["live", "Still open (checked today)"], ["original", "Open the original posting ↗"]]) assert.ok(t.includes(w), `${leg}: ${w}`);
  assert.match(html, /<details class="pl-op__apply" data-opening-apply="">/);
  assert.ok(t.includes("APPLICATION"), "the application's body is rendered inside its fold");
  assert.match(SRC, /<WarmPathsBlock jobId=/, "who you know there, kept (inside More about)");
  assert.match(SRC, /<ApplicationQuestions jobId=/);
});
