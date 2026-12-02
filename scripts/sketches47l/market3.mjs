// 47s · THE MARKET, ONE BAND (v3) — the owner (12-01): "tighten the gap above the postings. looks odd with each section on the market
// page in different sizes and disoriented, remove the deck entirely may be use the stats on the cards on the field card or something,
// lets do a sketch first".
//   No map, no deck. Every section is the SAME width (the page's 1180 measure) and starts on the same left edge; the postings sit
//   right under the finder (one 16 px gap, as between the posting rows). Two ways to place the stats, side by side on this board:
//   A · ONE FINDER BAND — the sentence and its tool row (one search · sort · Import a job · Starred) on the left, the stats card on
//       the right, both the band's height; the postings under it.
//   B · THE STATS ON THE CARDS — no separate card: the selection's stats are a strip of figures under the sentence, and each posting
//       carries its own field-card line (fit · pay · posted · visa), the way the field card reads on the opening sheet.
//   A filter word is drawn with its wheel open (a click opens it; scrolling moves it; a click or leaving the box picks).
// Run: node scripts/sketches47l/market3.mjs docs/sketches/final/project/MarketOneBand.dc.html
import fs from "node:fs";
import { head, foot, mono, MONO, SERIF } from "./common.mjs";
import { areaPage } from "./common2.mjs";
const OUT = process.argv[2];
const H = 1900;
const CLAY = "#C2593A", LIT = "#3E6B5A", INK = "#1B1B1B", MUTED = "#55504C", PAPER = "#F4EFE9";

const word = (t) => `<span style="color: #1F3A63; text-decoration: underline; text-decoration-style: dashed; text-decoration-thickness: 2px; text-underline-offset: 6px; cursor: pointer">${t}</span>`;
// one word with its wheel open over it: three rows, the centre one in force, the clay lines; it overlaps the lines above / below
const wheel = (rows, at) => `<span style="position: relative; display: inline-block; vertical-align: middle; width: 13ch"><span style="visibility: hidden">${rows[at]}</span>
<span style="position: absolute; left: -8px; right: -8px; top: 50%; transform: translateY(-50%); z-index: 3; height: 108px; border: 1.5px solid ${INK}; border-radius: 10px; background: #FFFFFF; box-shadow: 3px 3px 0 ${INK}; overflow: hidden; outline: 2px solid ${CLAY}; outline-offset: 2px">
${[at - 1, at, at + 1].map((i, k) => `<span style="position: absolute; left: 0; right: 0; top: ${k * 36}px; height: 36px; display: flex; align-items: center; justify-content: space-between; padding: 0 12px; ${SERIF}; font-style: italic; font-size: 21px; color: ${k === 1 ? INK : "#8A847F"}; transform: scale(${k === 1 ? 1 : .86})"><span>${rows[i] || ""}</span><span style="${MONO}; font-style: normal; font-size: 9.5px; font-weight: 700">${["1,388", "1,204", "806"][k]}</span></span>`).join("")}
<span style="position: absolute; left: 4px; right: 4px; top: 36px; height: 36px; border-top: 1.5px solid ${CLAY}; border-bottom: 1.5px solid ${CLAY}"></span></span></span>`;
const sentence = (open = false) => `<p style="margin: 0; ${SERIF}; font-style: italic; font-size: 40px; line-height: 1.32; color: ${INK}">
<span style="font-style: normal; ${SERIF}">1,204</span> ${open ? wheel(["backend", "frontend", "platform & devops"], 1) : word("frontend")} roles in ${word("software engineering")} at ${word("all")} career levels and ${word("all")} workstyles in ${word("the United States")}, from ${word("every posting")}.</p>`;
const icon = {
  search: `<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"><path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"></path></svg>`,
  sort: `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4"></path></svg>`,
  down: `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 2v10M4.5 7.5 9 12l4.5-4.5M3 15h12"></path></svg>`,
  star: `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z"></path></svg>`,
};
const tbtn = (inner, w = "") => `<button type="button" style="all: unset; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; min-height: 44px; box-sizing: border-box; padding: 0 ${w ? "14px" : "12px"}; border-radius: 11px; border: 1.5px solid ${INK}; background: #FFFFFF; box-shadow: 3px 3px 0 ${INK}; font-weight: 800; font-size: 14px">${inner}${w}</button>`;
const tools = `<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px">
<label style="flex: 1 1 300px; max-width: 460px; display: flex; align-items: center; gap: 8px; min-height: 44px; box-sizing: border-box; padding: 0 12px; border-radius: 11px; border: 1.5px solid ${INK}; background: #FFFFFF; box-shadow: 3px 3px 0 ${INK}">${icon.search}<input type="search" placeholder="Frontend — search the postings or find a role" style="flex: 1 1 auto; min-width: 0; border: 0; outline: 0; background: transparent; font: inherit; font-size: 14px"></label>
${tbtn(icon.sort)}${tbtn(icon.down, "Import a job")}${tbtn(icon.star, "Starred")}</div>`;
const fig = (v, k) => `<span style="display: flex; flex-direction: column; gap: 2px"><span style="${SERIF}; font-size: 28px; line-height: 1">${v}</span><span style="${MONO}; font-size: 8.5px; font-weight: 700; letter-spacing: .08em; color: ${MUTED}">${k}</span></span>`;
const FIGS = [["38", "NEW TODAY"], ["412", "STRONG FIT"], ["$158k", "MEDIAN PAY"], ["91%", "YOUR FIT"]];
const statCard = `<aside aria-label="About frontend" style="box-sizing: border-box; background: #FFFFFF; border: 1.5px solid ${INK}; border-radius: 16px; box-shadow: 5px 5px 0 ${INK}; padding: 14px 16px; display: flex; flex-direction: column; gap: 10px; height: 100%">
${mono("SOFTWARE ENGINEERING · WEEK 49", MUTED, 9.5)}
<span style="${SERIF}; font-size: 30px; line-height: 1">Frontend</span>
<span style="display: flex; align-items: baseline; gap: 8px"><span style="${SERIF}; font-size: 54px; line-height: .9">1,204</span><span style="font-size: 14px; color: #3F3A36">listings</span></span>
<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px 12px; padding-top: 8px; border-top: 1px solid #E6DED8">${FIGS.map(([v, k]) => fig(v, k)).join("")}</div>
<span style="font-size: 12px; color: ${MUTED}">Follows the wheel: a row resting 0.5 s on the centre line shows its numbers here.</span></aside>`;
const strip = `<div aria-label="The selection in numbers" style="display: flex; flex-wrap: wrap; gap: 28px; padding: 12px 0 0; border-top: 1.5px solid ${INK}">${fig("1,204", "LISTINGS")}${FIGS.map(([v, k]) => fig(v, k)).join("")}<span style="align-self: flex-end; font-size: 12px; color: ${MUTED}">the selection in numbers — the same figures as the card in A</span></div>`;

const JOBS = [
  ["K", ["#3A5A8C", "#1F3A63"], "Frontend Engineer II, Checkout", "Kestrel Payments · Boston, MA", "$150k–$180k", "Hybrid", "2 d", true, 91],
  ["N", ["#3F8A99", "#2F6B7A"], "Senior Frontend Engineer", "Northwind · Remote (US)", "$165k–$190k", "Remote", "5 h", true, 86],
  ["Q", ["#C2456B", "#A3284F"], "UI Engineer, Design Systems", "Quanta · New York, NY", "$140k–$170k", "On-site", "1 d", false, 81],
  ["L", ["#D9713F", "#B4532A"], "Frontend Engineer, Growth", "Ledgerline · Austin, TX", "$130k–$160k", "Hybrid", "3 d", true, 77],
  ["F", ["#6B5FC7", "#4B3FA8"], "Web Engineer", "Fieldwork · Seattle, WA", "$135k–$165k", "Remote", "6 d", false, 74],
  ["H", ["#5A8C77", "#3E6B5A"], "Frontend Engineer, Data viz", "Halcyon · Remote (US)", "$150k–$175k", "Remote", "1 w", true, 72],
];
const logo = (l, g) => `<span aria-hidden="true" style="flex: 0 0 auto; width: 46px; height: 46px; border-radius: 12px; background: linear-gradient(145deg, ${g[0]}, ${g[1]}); color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 19px">${l}</span>`;
const match = (m) => `<span style="flex: 0 0 auto; display: flex; flex-direction: column; align-items: flex-end; line-height: 1"><span style="font-weight: 800; font-size: 28px; color: ${CLAY}">${m}%</span><span style="font-size: 11.5px; color: ${MUTED}; margin-top: 3px">match</span></span>`;
// A's posting: the current bubble
const bubbleA = ([l, g, t, co, pay, ws, , , m]) => `<article style="flex: 1 1 0; min-width: 0; height: 92px; box-sizing: border-box; display: flex; align-items: center; gap: 14px; padding: 0 18px; border-radius: 22px; background: #FBF8F4; border: 1px solid #E6DED8">${logo(l, g)}
<span style="flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px"><span style="font-weight: 800; font-size: 16px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${t}</span><span style="font-size: 13.5px; color: ${MUTED}">${co}</span><span style="font-size: 13.5px">${pay} · ${ws}</span></span>${match(m)}</article>`;
// B's posting: the bubble with its field-card line (the opening sheet's fit card, in one row)
const cell = (k, v, tone = INK) => `<span style="display: flex; flex-direction: column; gap: 1px"><span style="${MONO}; font-size: 8px; font-weight: 700; letter-spacing: .08em; color: ${MUTED}">${k}</span><span style="font-size: 13px; font-weight: 800; color: ${tone}">${v}</span></span>`;
const bubbleB = ([l, g, t, co, pay, ws, posted, visa, m]) => `<article style="flex: 1 1 0; min-width: 0; box-sizing: border-box; display: flex; flex-direction: column; gap: 10px; padding: 14px 18px; border-radius: 22px; background: #FBF8F4; border: 1px solid #E6DED8">
<div style="display: flex; align-items: center; gap: 14px">${logo(l, g)}<span style="flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px"><span style="font-weight: 800; font-size: 16px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${t}</span><span style="font-size: 13.5px; color: ${MUTED}">${co}</span></span>${match(m)}</div>
<div aria-label="The field card, in one line" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; padding-top: 9px; border-top: 1px dashed #CFC6BE">${cell("PAY", pay)}${cell("WORKSTYLE", ws)}${cell("POSTED", posted)}${cell("VISA", visa ? "Sponsors" : "Not said", visa ? LIT : MUTED)}</div></article>`;
const rows = (b) => [0, 2, 4].map((r) => `<div style="display: flex; gap: 16px">${b(JOBS[r])}${b(JOBS[r + 1])}</div>`).join("");
const pager = `<div style="display: flex; justify-content: flex-end; gap: 6px">${["‹ Prev", "1", "2", "3", "…", "51", "Next ›"].map((t, i) => `<span style="display: inline-flex; align-items: center; justify-content: center; min-width: 40px; min-height: 40px; padding: 0 10px; box-sizing: border-box; border: 1.5px solid ${INK}; border-radius: 10px; background: ${i === 1 ? INK : "#FFFFFF"}; color: ${i === 1 ? PAPER : INK}; font-weight: 800; font-size: 13px">${t}</span>`).join("")}</div>`;
// the one measure: every section starts on the same edge and ends on the same edge
const measure = (inner) => `<div style="max-width: 1180px; margin: 0 auto; padding: 0 24px; box-sizing: border-box; display: flex; flex-direction: column; gap: 16px">${inner}</div>`;
const label = (k, lead) => `<div style="max-width: 1180px; margin: 0 auto; padding: 30px 24px 12px; box-sizing: border-box"><p style="margin: 0; font-size: 13.5px; color: ${MUTED}; line-height: 1.5">${mono(k, CLAY, 10.5)}&nbsp; ${lead}</p></div>`;
const rule = (t) => `<div aria-hidden="true" style="display: flex; align-items: center; gap: 10px; ${MONO}; font-size: 9px; font-weight: 700; color: ${CLAY}"><span style="flex: 1 1 auto; border-top: 1.5px dashed ${CLAY}"></span>${t}<span style="flex: 1 1 auto; border-top: 1.5px dashed ${CLAY}"></span></div>`;

const A = measure(`<section aria-label="Find — A" style="display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 24px; align-items: stretch">
<div style="display: flex; flex-direction: column; justify-content: space-between; gap: 18px">${sentence(true)}${tools}</div>${statCard}</section>
${rule("16 PX — THE SAME GAP AS BETWEEN TWO POSTING ROWS")}
<section aria-label="The postings — A" style="display: flex; flex-direction: column; gap: 16px">${rows(bubbleA)}${pager}</section>`);
void strip; void bubbleB;   // B's pieces, kept for the record of the first pass
// ── ⭐ A + B (owner 12-01, on the first pass: "use both a and b and use the stat box used in the previous version the one with divided
// sections, under each posting, since the stat card at the top and the stats on the postings have different functions but these are
// to be integrated into the current postings such that the stats box also appears in the bottom like the draft button does"):
// the stats card stays at the top (the SELECTION's numbers); each posting keeps today's bubble and, like its Save · Draft, reveals
// at its foot the divided stats box (the previous version's cells, one row) — the POSTING's own numbers. At rest: the bubble alone;
// hovered / focused / touched: the box and the buttons appear, the bubble widens in its row.
const boxCell = (k, v, tone = INK, first = false) => `<span style="display: flex; flex-direction: column; gap: 2px; padding: 8px 12px; ${first ? "" : "border-left: 1.5px solid " + INK + ";"}"><span style="${MONO}; font-size: 8.5px; font-weight: 700; letter-spacing: .08em; color: ${MUTED}">${k}</span><span style="${SERIF}; font-size: 22px; line-height: 1; color: ${tone}">${v}</span></span>`;
const dbx = (t, primary = false) => `<button type="button" class="mf-dbx${primary ? " mf-dbx--p" : ""}">${t}</button>`;
const bubbleC = ([l, g, t, co, pay, ws, posted, visa, m], open) => `<article class="mf-post${open ? " is-open" : ""}" tabindex="0" style="min-width: 0; box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; padding: 0 18px; border-radius: 22px">
<div style="display: flex; align-items: center; gap: 14px; min-height: 92px">${logo(l, g)}
<span style="flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px"><span style="font-weight: 800; font-size: 16px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${t}</span><span style="font-size: 13.5px; color: ${MUTED}">${co}</span><span style="font-size: 13.5px">${pay} · ${ws}</span></span>${match(m)}</div>
<div class="mf-more" style="flex-direction: column; gap: 10px; padding-bottom: 16px">
<div aria-label="This posting in numbers" style="display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); border: 1.5px solid ${INK}; border-radius: 12px; background: #FFFFFF; overflow: hidden">${boxCell("PAY", pay.replace(/–.*$/, "+"), INK, true)}${boxCell("WORKSTYLE", ws)}${boxCell("POSTED", posted + " ago")}${boxCell("VISA", visa ? "Sponsors" : "Not said", visa ? LIT : MUTED)}${boxCell("YOUR FIT", m + "%", CLAY)}</div>
<div style="display: flex; justify-content: flex-end; gap: 8px">${dbx("Save")}${dbx("Draft this job", true)}</div></div></article>`;
const css = `<style>
.mf-post { background: #FBF8F4; border: 1px solid #E6DED8; transition: flex-grow .25s ease, background .2s ease, box-shadow .2s ease; flex: 1 1 0; }
.mf-post .mf-more { display: none; }
.mf-post:hover, .mf-post:focus-within, .mf-post:focus, .mf-post.is-open { flex-grow: 1.55; background: #FFFFFF; border-color: ${INK}; box-shadow: 0 10px 24px rgba(27,27,27,.10); outline: none; }
.mf-post:hover .mf-more, .mf-post:focus-within .mf-more, .mf-post:focus .mf-more, .mf-post.is-open .mf-more { display: flex; }
.mf-row:hover .mf-post.is-open:not(:hover) { flex-grow: 1; background: #FBF8F4; border-color: #E6DED8; box-shadow: none; }
.mf-row:hover .mf-post.is-open:not(:hover) .mf-more { display: none; }
.mf-dbx { all: unset; cursor: pointer; box-sizing: border-box; min-height: 38px; padding: 0 13px; display: inline-flex; align-items: center; border-radius: 11px; border: 1.5px solid ${INK}; background: #FFFFFF; color: ${INK}; font: 800 13.5px "Inter Tight", sans-serif; box-shadow: 3px 3px 0 ${INK}; }
.mf-dbx--p { background: ${CLAY}; color: #FFFFFF; }
</style>`;
const rowsC = [0, 2, 4].map((r) => `<div class="mf-row" style="display: flex; gap: 16px; align-items: flex-start">${bubbleC(JOBS[r], r === 0)}${bubbleC(JOBS[r + 1], false)}</div>`).join("");
const AB = measure(`<section aria-label="Find" style="display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 24px; align-items: stretch">
<div style="display: flex; flex-direction: column; justify-content: space-between; gap: 18px">${sentence(true)}${tools}</div>${statCard}</section>
${rule("16 PX — THE SAME GAP AS BETWEEN TWO POSTING ROWS")}
<section aria-label="The postings" style="display: flex; flex-direction: column; gap: 16px">${rowsC}
<p style="margin: 0; font-size: 12.5px; color: ${MUTED}">At rest a posting is today’s bubble. Hover, focus or touch it: it widens in its row and, with Save · Draft this job, its stats box appears at its foot — this posting’s numbers, in the divided cells of the earlier stats box. The card at the top keeps the selection’s numbers.</p>
${pager}</section>`);

const body = `${css}${label("47S · THE MARKET, ONE BAND · A + B · EXAMPLE DATA", "No map and no deck. Every section shares the page’s one measure and the postings start 16 px under the finder. The role word is drawn with its wheel open (a click opens it; scrolling moves it; a click or leaving the box picks).")}
${label("THE TOP · THE SELECTION’S NUMBERS (A)", "The sentence and its row (one search · sort · Import a job · Starred) on the left; the stats card on the right, the band’s height — it follows the filters and the wheel.")}
${label("THE POSTINGS · EACH POSTING’S NUMBERS (B, IN THE DIVIDED BOX)", "The first posting is drawn open; hover any other to open it.")}
${AB}
<div style="height: 64px"></div>`;
let page = areaPage({ dockCurrent: "", label: "The market", views: [["The market", "MarketOneBand.dc.html"]], current: 0, search: "" });
page = page.replace(/<label style="display: inline-flex; align-items: center; gap: 8px; height: 44px;[\s\S]*?<\/label>/, "");   // the page's one search is in the finder
fs.writeFileSync(OUT, `${head("The market · one band · draft")}\n${page}${body}\n${foot(H)}`);
console.log("wrote", OUT, fs.statSync(OUT).size);
