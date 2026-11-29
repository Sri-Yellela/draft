// 47p · THE MARKET, REDRAWN (v2) — the owner (11-29, on v1): "dont need any text labels above the map, the map should be clickable
// and self explanatory use the fact box saying listings number and other stats, make the map borderless to give an immersive look
// and hovering zoom in and zoom out moment when moving from one point to other. dont like the map either and the summit map
// integration cannot be seen. no need for the filters or tags below the sentence and also the search bar, the legacy search in
// the menu should serve dual purpose."
//   THE MAP IS THE TERRAIN: one land, edge to edge, no frame. Sectors are RANGES (their names written across the land, like a
//   map's). Roles are MOUNTAINS: the footprint = how many openings, the HEIGHT = how well you fit (contour rings, the
//   hypsometric tints) — the summit map is the map now; your summit is the highest peak (clay flag). Hover a mountain and the
//   land eases toward it (CSS zoom, .6 s), the fact box answers for it: listings, new today, strong fit, pay, your fit, Show.
//   Below: the sentence (it carries the count and which postings as its words), the postings as the older bubbles, the pager.
//   One search: the menu's, which also filters ("remote", "visa", "Kafka").
// Run: node scripts/sketches47l/market2.mjs docs/sketches/final/project/MarketFinder.dc.html
import fs from "node:fs";
import { head, foot, mono, MONO, SERIF, btn } from "./common.mjs";
import { areaPage } from "./common2.mjs";
const OUT = process.argv[2];
const H = 1260;
const CLAY = "#C2593A", LIT = "#3E6B5A";
// the plate's hypsometric tints, lowland → summit (paper → greens → ochres)
const HYP = ["#F1EDE3", "#E3E7D6", "#D3DFC6", "#C3D3B3", "#D9CC9F", "#CDB283", "#B98E62"];

// an irregular closed curve around (cx, cy)
const blob = (cx, cy, rx, ry, k = 0, amp = 1) => {
  const n = 14, pts = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; const w = 1 + amp * (0.08 * Math.sin(3 * a + k) + 0.05 * Math.cos(5 * a + 2 * k) + 0.03 * Math.sin(7 * a + k * 3)); return [cx + Math.cos(a) * rx * w, cy + Math.sin(a) * ry * w]; });
  let d = `M${((pts[0][0] + pts[n - 1][0]) / 2).toFixed(1)} ${((pts[0][1] + pts[n - 1][1]) / 2).toFixed(1)}`;
  for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; d += ` Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`; }
  return d + " Z";
};

// mountains: id, role, sector, cx, cy, footprint rx, ry, height (your fit, 1–6 rings), openings, seed
const MTS = [
  ["fe", "Frontend", "Software engineering", 400, 250, 120, 84, 6, "1,204", 0.4],
  ["be", "Backend", "Software engineering", 600, 205, 126, 80, 5, "1,388", 1.2],
  ["pl", "Platform & DevOps", "Software engineering", 560, 360, 96, 62, 3, "806", 2.1],
  ["mo", "Mobile", "Software engineering", 300, 390, 84, 54, 2, "512", 0.9],
  ["qa", "QA & test", "Software engineering", 420, 440, 70, 40, 2, "433", 1.6],
  ["de", "Data engineering", "Data & AI", 830, 410, 100, 64, 4, "1,104", 2.6],
  ["ml", "ML engineering", "Data & AI", 1010, 460, 90, 56, 2, "732", 3.1],
  ["an", "Analytics", "Data & AI", 1080, 370, 66, 44, 3, "400", 0.2],
  ["ux", "Product design", "Design", 180, 250, 70, 50, 1, "388", 1.4],
  ["pm", "Product management", "Product & project", 640, 480, 84, 46, 1, "910", 2.4],
];
const ring = (m, r) => { const [, , , cx, cy, rx, ry, h, , k] = m; const t = 1 - r / (h + 0.6); return `<path d="${blob(cx + r * 3, cy - r * 5, rx * t, ry * t, k + r * 0.7)}" fill="${HYP[Math.min(r + 1, 6)]}" stroke="#1B1B1B" stroke-opacity="${0.18 + r * 0.06}" stroke-width="1"></path>`; };
const mountain = (m) => {
  const [id, role, , cx, cy, rx, ry, h, count, k] = m, top = h === 6;
  const peak = [cx + h * 3, cy - h * 5 - 4];
  const n = Number(count.replace(/,/g, "")), fit = Math.round(40 + h * 8.5), sec = m[2];
  return `<g class="mt mt-${id}" tabindex="0" role="button" aria-label="${role}: ${count} openings, your fit ${fit}%" data-id="${id}" data-role="${role}" data-sector="${sec}" data-count="${count}" data-cx="${cx}" data-cy="${cy}" data-new="${Math.max(3, Math.round(n * 0.03))}" data-strong="${Math.round(n * h / 6 * 0.4)}" data-pay="${120 + h * 6 + (id.charCodeAt(0) % 9)}k" data-fit="${fit}%">
<path d="${blob(cx, cy, rx, ry, k)}" fill="${HYP[1]}" stroke="#1B1B1B" stroke-opacity=".22" stroke-width="1"></path>${Array.from({ length: h }, (_, r) => ring(m, r + 1)).join("")}
<path d="M${peak[0] - 7} ${peak[1] + 6} L${peak[0]} ${peak[1] - 6} L${peak[0] + 7} ${peak[1] + 6} Z" fill="${top ? CLAY : "#1B1B1B"}" stroke="#1B1B1B" stroke-width="1"></path>
<text x="${peak[0]}" y="${peak[1] + 22}" text-anchor="middle" font-family="Instrument Serif, Georgia, serif" font-size="${top ? 21 : 17}" fill="#1B1B1B">${role}</text>
<text x="${peak[0]}" y="${peak[1] + 36}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#55504C">${count}</text>
${top ? `<g><path d="M${peak[0]} ${peak[1] - 6} L${peak[0]} ${peak[1] - 46}" stroke="#1B1B1B" stroke-width="1.6"></path><path d="M${peak[0]} ${peak[1] - 46} L${peak[0] + 34} ${peak[1] - 38} L${peak[0]} ${peak[1] - 30} Z" fill="${CLAY}" stroke="#1B1B1B" stroke-width="1.2"></path><rect x="${peak[0] - 156}" y="${peak[1] - 58}" width="146" height="20" rx="5" fill="#1B1B1B"></rect><text x="${peak[0] - 83}" y="${peak[1] - 44}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" letter-spacing="1" fill="#F4EFE9">YOUR SUMMIT · 91%</text></g>` : ""}
</g>`;
};
const W = 1280, HM = 560;
const SCRIPT = "<script id=\"mf-script\">\n(function () {\n  // delegated at the document: the canvas runtime renders the page after this runs, so nothing is bound to a node\n  var W = 1280, H = 560, BASE = [0, 0, W, H], S = 1.45, vb = BASE.slice(), anim = null, intent = null, intentFor = null, away = null, committed = null;\n  function $(id) { return document.getElementById(id); }\n  function svg() { return $(\"mf-svg\"); }\n  function setVB(v) { vb = v; var s = svg(); if (s) s.setAttribute(\"viewBox\", v.map(function (x) { return x.toFixed(2); }).join(\" \")); }\n  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }\n  function glide(to, ms) {\n    if (window.matchMedia && matchMedia(\"(prefers-reduced-motion: reduce)\").matches) { setVB(to); return; }\n    var from = vb.slice(), t0 = performance.now(); if (anim) cancelAnimationFrame(anim);\n    function step(now) { var t = Math.min(1, (now - t0) / (ms || 650)), k = ease(t); setVB(from.map(function (a, i) { return a + (to[i] - a) * k; })); if (t < 1) anim = requestAnimationFrame(step); else anim = null; }\n    anim = requestAnimationFrame(step);\n  }\n  // zoom about the mountain's centre from the whole view: the mountain keeps its place on screen, under the cursor\n  function about(g) { var cx = +g.dataset.cx, cy = +g.dataset.cy; return [cx - cx / S, cy - cy / S, W / S, H / S]; }\n  function show(g) {\n    var set = function (id, v) { var e = $(id); if (e) e.textContent = v; };\n    set(\"fb-sector\", g.dataset.sector.toUpperCase() + \" · WEEK 48\"); set(\"fb-role\", g.dataset.role); set(\"fb-count\", g.dataset.count);\n    set(\"fb-new\", g.dataset.new); set(\"fb-strong\", g.dataset.strong); set(\"fb-pay\", g.dataset.pay); set(\"fb-fit\", g.dataset.fit); set(\"fb-show-n\", g.dataset.count);\n  }\n  function commit(g) {\n    committed = g.dataset.id;\n    document.querySelectorAll(\".mt\").forEach(function (m) { m.classList.toggle(\"is-on\", m === g); });\n    var w = function (k, v) { var e = document.querySelector('[data-word=\"' + k + '\"]'); if (e) e.textContent = v; };\n    w(\"role\", g.dataset.role.toLowerCase()); w(\"sector\", g.dataset.sector.toLowerCase()); w(\"count\", g.dataset.count);\n    show(g); glide(about(g), 700);\n  }\n  function mt(id) { return document.querySelector(\".mt-\" + id); }\n  document.addEventListener(\"pointerover\", function (e) {\n    var g = e.target.closest && e.target.closest(\".mt\"); var inMap = e.target.closest && e.target.closest(\".mf-map\");\n    if (inMap) clearTimeout(away);\n    if (!g || g.dataset.id === intentFor) return;\n    clearTimeout(intent); intentFor = g.dataset.id;\n    intent = setTimeout(function () { show(g); glide(about(g), 650); }, 180);\n  });\n  document.addEventListener(\"pointerout\", function (e) {\n    var map = e.target.closest && e.target.closest(\".mf-map\"); if (!map) return;\n    if (e.relatedTarget && map.contains(e.relatedTarget)) return;   // still on the map\n    clearTimeout(intent); intentFor = null;\n    away = setTimeout(function () { var c = committed && mt(committed); if (c) { show(c); glide(about(c), 650); } else glide(BASE, 650); }, 500);\n  });\n  document.addEventListener(\"click\", function (e) {\n    var t = e.target;\n    var g = t.closest(\".mt\"); if (g) { commit(g); return; }\n    if (t.closest(\"#fb-show\")) { var role = ($(\"fb-role\") || {}).textContent; var m = Array.prototype.filter.call(document.querySelectorAll(\".mt\"), function (x) { return x.dataset.role === role; })[0]; if (m) commit(m); return; }\n    if (t.closest(\"#mf-back\")) { committed = null; document.querySelectorAll(\".mt\").forEach(function (m) { m.classList.remove(\"is-on\"); }); glide(BASE, 650); return; }\n    var pop = $(\"mf-pop\");\n    var rw = t.closest('[data-word=\"role\"]');\n    if (rw && pop) { e.preventDefault(); var r = rw.getBoundingClientRect(), p = pop.parentElement.getBoundingClientRect(); pop.style.left = (r.left - p.left) + \"px\"; pop.style.top = (r.bottom - p.top + 8) + \"px\"; pop.style.display = pop.style.display === \"block\" ? \"none\" : \"block\"; return; }\n    var pick = t.closest(\"[data-pick]\"); if (pick && pop) { pop.style.display = \"none\"; var g2 = mt(pick.dataset.pick); if (g2) { commit(g2); var map = document.querySelector(\".mf-map\"); if (map) map.scrollIntoView({ behavior: \"smooth\", block: \"center\" }); } return; }\n    if (t.closest(\"#mf-dock-find\")) { document.body.classList.add(\"mf-searching\"); return; }\n    var d = $(\"mf-dock-search\"); if (document.body.classList.contains(\"mf-searching\") && d && !d.contains(t)) document.body.classList.remove(\"mf-searching\");\n    if (pop && !t.closest(\"#mf-pop\")) pop.style.display = \"none\";\n  });\n  document.addEventListener(\"keydown\", function (e) {\n    if (e.key === \"Escape\") { document.body.classList.remove(\"mf-searching\"); var pop = $(\"mf-pop\"); if (pop) pop.style.display = \"none\"; }\n    else if (e.key === \"/\" && !document.body.classList.contains(\"mf-searching\") && !/input|textarea/i.test((e.target || {}).tagName || \"\")) { e.preventDefault(); document.body.classList.add(\"mf-searching\"); }\n    else if ((e.key === \"Enter\" || e.key === \" \") && e.target.closest && e.target.closest(\".mt\")) { e.preventDefault(); commit(e.target.closest(\".mt\")); }\n  });\n})();\n</script>";
const land = `<path d="${blob(620, 300, 590, 250, 0.5, 1.6)}" fill="${HYP[0]}" stroke="#1B1B1B" stroke-width="1.6" stroke-opacity=".55"></path>`;
const seaLines = Array.from({ length: 16 }, (_, i) => `<path d="M0 ${18 + i * 36} C 320 ${8 + i * 36}, 900 ${30 + i * 36}, ${W} ${14 + i * 36}" fill="none" stroke="#E6DED4" stroke-width="1"></path>`).join("");
const range = (t, x, y, rot = 0, size = 26) => `<text x="${x}" y="${y}" transform="rotate(${rot} ${x} ${y})" font-family="Instrument Serif, Georgia, serif" font-style="italic" font-size="${size}" letter-spacing="9" fill="#1B1B1B" fill-opacity=".38">${t}</text>`;
const you = `<g><circle cx="330" cy="300" r="8" fill="${CLAY}" stroke="#1B1B1B" stroke-width="2"></circle><circle cx="330" cy="300" r="15" fill="none" stroke="${CLAY}" stroke-width="1.4" class="at-ping"></circle><path d="M338 296 C 360 280, 376 262, 404 232" fill="none" stroke="${CLAY}" stroke-width="2" stroke-dasharray="5 5" class="at-march"></path><text x="312" y="324" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#8A3A22">YOU</text></g>`;
const mapSvg = `<svg role="img" aria-label="The market as terrain: sectors are ranges, roles are mountains; a mountain's footprint is how many openings it has, its height how well you fit. Your summit is Frontend in Software engineering at 91 percent." viewBox="0 0 ${W} ${HM}" width="100%" id="mf-svg" style="display: block">
<rect width="${W}" height="${HM}" fill="#F4EFE9"></rect>${seaLines}
<g class="mf-world">${land}
${range("SOFTWARE  ENGINEERING", 250, 130, -4, 28)}${range("DATA & AI", 735, 350, 2, 22)}${range("DESIGN", 110, 340, -12, 22)}${range("PRODUCT", 560, 545, 0, 20)}
${MTS.map(mountain).join("")}${you}</g>
</svg>`;
// hover: the land eases toward the mountain (each mountain its own origin), the mountain lifts
const zoomCss = `<style>
.mf-map .mt { cursor: pointer; transition: filter .25s ease; }
.mf-map .mt:hover, .mf-map .mt:focus-visible, .mf-map .mt.is-on { filter: drop-shadow(3px 4px 0 rgba(27,27,27,.32)); outline: none; }
.mf-word { cursor: pointer; }
/* the postings' buttons: the plate's depth box — an ink edge and a hard shadow at rest, lifted on hover, sunk when pressed */
.mf-dbx { all: unset; cursor: pointer; box-sizing: border-box; min-height: 38px; padding: 0 13px; display: inline-flex; align-items: center; border-radius: 11px; border: 1.5px solid #1B1B1B; background: #FFFFFF; color: #1B1B1B; font: 800 13.5px "Inter Tight", sans-serif; box-shadow: 3px 3px 0 #1B1B1B; transition: transform .14s ease, box-shadow .14s ease; }
.mf-dbx:hover, .mf-dbx:focus-visible { transform: translate(-1px, -2px); box-shadow: 4px 5px 0 #1B1B1B; outline: none; }
.mf-dbx:active { transform: translate(2px, 2px); box-shadow: 1px 1px 0 #1B1B1B; }
.mf-dbx--p { background: #C2593A; color: #FFFFFF; }
.mf-pop { position: absolute; z-index: 30; background: #FFFFFF; border: 1.5px solid #1B1B1B; border-radius: 14px; box-shadow: 4px 4px 0 #1B1B1B; padding: 6px; display: none; min-width: 240px; }
.mf-pop button { all: unset; cursor: pointer; display: flex; justify-content: space-between; gap: 12px; width: 100%; box-sizing: border-box; padding: 8px 10px; border-radius: 9px; font: 700 14px "Inter Tight", sans-serif; }
.mf-pop button:hover { background: #F4EFE9; }
#mf-dock-search { display: none; }
body.mf-searching #mf-dock-search { display: flex; }
</style>`;

// the fact box — the only words on the map: the hovered (or chosen) mountain's listings and stats
const stat = (v, k, id) => `<span style="display: flex; flex-direction: column; gap: 1px"><span id="${id}" style="${SERIF}; font-size: 26px; line-height: 1">${v}</span><span style="${MONO}; font-size: 8.5px; font-weight: 700; color: #55504C">${k}</span></span>`;
const factBox = `<aside aria-label="About Frontend" style="position: absolute; right: 22px; top: 22px; width: 280px; background: #FFFFFF; border: 1.5px solid #1B1B1B; border-radius: 16px; box-shadow: 5px 5px 0 #1B1B1B; padding: 14px 16px; display: flex; flex-direction: column; gap: 10px">
<span id="fb-sector" style="${MONO}; font-size: 9.5px; font-weight: 700; letter-spacing: .12em; color: #55504C">SOFTWARE ENGINEERING · WEEK 48</span>
<span id="fb-role" style="${SERIF}; font-size: 30px; line-height: 1">Frontend</span>
<span style="display: flex; align-items: baseline; gap: 8px"><span id="fb-count" style="${SERIF}; font-size: 54px; line-height: .9">1,204</span><span style="font-size: 14px; color: #3F3A36">listings</span></span>
<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px 12px; padding-top: 8px; border-top: 1px solid #E6DED8">${stat("38", "NEW TODAY", "fb-new")}${stat("412", "STRONG FIT", "fb-strong")}${stat("$158k", "MEDIAN PAY", "fb-pay")}${stat("91%", "YOUR FIT", "fb-fit")}</div>
<button type="button" style="all: unset; cursor: pointer; display: flex; justify-content: space-between; align-items: center; min-height: 42px; padding: 0 14px; border-radius: 10px; border: 1.5px solid #1B1B1B; background: #1B1B1B; color: #F4EFE9; font-weight: 800; font-size: 14px; box-shadow: 3px 3px 0 ${CLAY}" id="fb-show"><span>Show the <span id="fb-show-n">1,204</span></span><span aria-hidden="true">↓</span></button></aside>`;
const back = `<button type="button" id="mf-back" style="all: unset; cursor: pointer; position: absolute; left: 22px; bottom: 22px; display: inline-flex; align-items: center; gap: 8px; min-height: 38px; padding: 0 12px; border-radius: 10px; border: 1.5px solid #1B1B1B; background: rgba(255,255,255,.85); font-weight: 800; font-size: 13px">⤢ The whole market</button>`;
// borderless: the map runs to the content's edges and fades into the page
const map = `<section class="mf-map" aria-label="The market" style="position: relative; margin: 0 -24px; overflow: hidden; -webkit-mask-image: linear-gradient(180deg, transparent 0, #000 6%, #000 90%, transparent 100%); mask-image: linear-gradient(180deg, transparent 0, #000 6%, #000 90%, transparent 100%)">${mapSvg}${factBox}${back}</section>`;

// ── the sentence (it carries the count and which postings), then the postings ──
const u = (t, w = "") => `<a href="#top" class="mf-word"${w ? ` data-word="${w}"` : ""} style="color: #1F3A63; text-decoration: underline; text-decoration-style: dashed; text-decoration-thickness: 2px; text-underline-offset: 6px">${t}</a>`;
const deck = `<button type="button" aria-label="Deal me the deck" title="Deal me the deck" style="all: unset; cursor: pointer; flex: 0 0 auto; display: inline-flex; align-items: center; gap: 10px; min-height: 48px; padding: 0 14px; border-radius: 12px; border: 1.5px solid #1B1B1B; background: #FFFFFF; font-weight: 800; font-size: 14px; box-shadow: 3px 3px 0 ${CLAY}"><svg aria-hidden="true" width="30" height="24" viewBox="0 0 30 24"><rect x="8" y="2" width="16" height="20" rx="3" fill="#FFFFFF" stroke="#1B1B1B" stroke-width="1.5" transform="rotate(10 16 12)"></rect><rect x="5" y="2" width="16" height="20" rx="3" fill="#FFFFFF" stroke="#1B1B1B" stroke-width="1.5" transform="rotate(-4 13 12)"></rect><rect x="3" y="3" width="16" height="20" rx="3" fill="${CLAY}" stroke="#1B1B1B" stroke-width="1.5"></rect></svg>The deck</button>`;
const sentence = `<div style="position: relative; display: flex; flex-wrap: wrap; gap: 14px 24px; align-items: flex-end"><div class="mf-pop" id="mf-pop" role="listbox" aria-label="Pick a role">${MTS.map((m) => `<button type="button" data-pick="${m[0]}"><span>${m[1]}</span><span style="${MONO}; font-size: 10px; color: #55504C">${m[8]}</span></button>`).join("")}</div><p style="flex: 1 1 760px; margin: 0; ${SERIF}; font-style: italic; font-size: 40px; line-height: 1.25">discovering ${u("1,204", "count")} ${u("frontend", "role")} roles in ${u("software engineering", "sector")} at ${u("all")} career levels and ${u("all")} workstyles in ${u("the United States")}, from ${u("every posting")}.</p>${deck}</div>`;

const JOBS = [
  ["K", ["#3A5A8C", "#1F3A63"], "Frontend Engineer II, Checkout", "Kestrel Payments · Boston, MA", "$150k–$180k · Hybrid", 91],
  ["N", ["#3F8A99", "#2F6B7A"], "Senior Frontend Engineer", "Northwind · Remote (US)", "$165k–$190k · Remote", 86],
  ["Q", ["#C2456B", "#A3284F"], "UI Engineer, Design Systems", "Quanta · New York, NY", "$140k–$170k · On-site", 81],
  ["L", ["#D9713F", "#B4532A"], "Frontend Engineer, Growth", "Ledgerline · Austin, TX", "$130k–$160k · Hybrid", 77],
  ["F", ["#6B5FC7", "#4B3FA8"], "Web Engineer", "Fieldwork · Seattle, WA", "$135k–$165k · Remote", 74],
  ["H", ["#5A8C77", "#3E6B5A"], "Frontend Engineer, Data viz", "Halcyon · Remote (US)", "$150k–$175k · Remote", 72],
  ["V", ["#C2456B", "#8E2A4C"], "Frontend Platform Engineer", "Vireo · Seattle, WA", "$145k–$170k · Hybrid", 70],
  ["M", ["#7E6BC9", "#5A47A8"], "Senior UI Engineer", "Mural Group · Remote (US)", "$160k–$185k · Remote", 69],
];
// one bubble: soft tile, no hard edge; `grow` = the hovered one (flex 1.55, its neighbour 1); row height stays the same
const bubble = ([l, g, t, co, pay, m], hot) => `<article style="flex: ${hot ? "1.55" : "1"} 1 0; min-width: 0; height: 92px; box-sizing: border-box; display: flex; align-items: center; gap: 14px; padding: 0 18px; border-radius: 22px; background: ${hot ? "#FFFFFF" : "#FBF8F4"}; border: 1px solid ${hot ? "#1B1B1B" : "#E6DED8"}; ${hot ? `box-shadow: 0 10px 24px rgba(27,27,27,.10);` : ""} transition: flex-grow .35s cubic-bezier(.2,.7,.2,1)">
<span aria-hidden="true" style="flex: 0 0 auto; width: 46px; height: 46px; border-radius: 12px; background: linear-gradient(145deg, ${g[0]}, ${g[1]}); color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 19px">${l}</span>
<span style="flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px"><span style="font-weight: 800; font-size: 16px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${t}</span><span style="font-size: 13.5px; color: #55504C; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${co}</span><span style="font-size: 13.5px; color: #1B1B1B; white-space: nowrap">${pay}</span></span>
${hot ? `<span style="flex: 0 0 auto; display: flex; gap: 6px">${["Pass", "Save"].map((b) => `<button type="button" class="mf-dbx">${b}</button>`).join("")}<button type="button" class="mf-dbx mf-dbx--p">Draft</button></span>` : ""}
<span style="flex: 0 0 auto; display: flex; flex-direction: column; align-items: flex-end; line-height: 1"><span style="font-weight: 800; font-size: 28px; color: ${CLAY}; letter-spacing: -.02em">${m}%</span><span style="font-size: 11.5px; color: #55504C; margin-top: 3px">match</span></span>
</article>`;
const rows = [0, 2, 4, 6].map((r) => `<div style="display: flex; gap: 16px">${bubble(JOBS[r], r === 0)}${bubble(JOBS[r + 1], false)}</div>`).join("");
const postings = `<section aria-label="The postings" style="display: flex; flex-direction: column; gap: 14px">
${rows}
<p style="margin: 2px 0 0; font-size: 12.5px; color: #55504C">Hover a posting: it widens in its row (the row stays the same height) and Pass · Save · Draft appear. Press it to open the posting.</p>
<div style="display: flex; justify-content: flex-end; gap: 6px; padding-top: 4px">${["‹ Prev", "1", "2", "3", "…", "51", "Next ›"].map((t, i) => `<span style="display: inline-flex; align-items: center; justify-content: center; min-width: 40px; min-height: 40px; padding: 0 10px; box-sizing: border-box; border: 1.5px solid #1B1B1B; border-radius: 10px; background: ${i === 1 ? "#1B1B1B" : "#FFFFFF"}; color: ${i === 1 ? "#F4EFE9" : "#1B1B1B"}; font-weight: 800; font-size: 13px">${t}</span>`).join("")}</div></section>`;

const body = `${zoomCss}<div style="max-width: 1180px; margin: 0 auto; padding: 22px 24px 0; box-sizing: border-box"><p style="margin: 0; font-size: 13px; color: #55504C">${mono("47P · THE MARKET AS TERRAIN · PROPOSAL v4 · EXAMPLE DATA", "#55504C")} Hover a mountain: the land eases toward it and the fact box previews it; Show commits it to the sentence (and the sentence's role word moves the map). Search is the dock's first item: it takes the whole dock while you type, Esc retracts.</p></div>
<div style="max-width: 1180px; margin: 0 auto; padding: 6px 24px 64px; box-sizing: border-box; display: flex; flex-direction: column; gap: 26px">
${map}
${sentence}
${postings}
</div>`;

const tok = (t, kind) => `<span style="display: inline-flex; align-items: center; gap: 6px; min-height: 28px; padding: 0 8px; border-radius: 7px; border: 1.5px solid #1B1B1B; background: ${kind === "tag" ? "#1B1B1B" : "#FFFFFF"}; color: ${kind === "tag" ? "#F4EFE9" : "#1B1B1B"}; ${MONO}; font-size: 11px; font-weight: 700">${t} <span aria-hidden="true" style="opacity: .6">×</span></span>`;
const scope = (t, n, on) => `<button type="button" aria-pressed="${on}" style="all: unset; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; min-height: 34px; padding: 0 10px; border-radius: 9px; border: 1.5px solid #1B1B1B; background: ${on ? "#1B1B1B" : "#FFFFFF"}; color: ${on ? "#F4EFE9" : "#1B1B1B"}; font-weight: 800; font-size: 12.5px">${t}${n ? ` <span style="${MONO}; font-size: 10px; opacity: .8">${n}</span>` : ""}</button>`;
const hit = (k, t, sub, href = "#top") => `<a href="${href}" style="display: flex; flex-direction: column; gap: 2px; padding: 9px 2px; border-top: 1px solid #E6DED8; text-decoration: none; color: #1B1B1B"><span style="display: flex; gap: 8px; align-items: baseline"><span style="${MONO}; font-size: 9px; font-weight: 700; letter-spacing: .1em; color: ${k === "COMPANY" ? "#1F3A63" : k === "ATLAS" ? "#B4532A" : "#3E6B5A"}">${k}</span><b style="font-size: 14px">${t}</b></span><span style="font-size: 12.5px; color: #55504C">${sub}</span></a>`;
const searchDock = `<nav id="mf-dock-search" aria-label="Main · searching" style="position: absolute; z-index: 40; left: 14px; top: 14px; width: 404px; box-sizing: border-box; background: #F4EFE9; border: 1.5px solid #1B1B1B; border-radius: 20px; box-shadow: 4px 4px 0 #1B1B1B; padding: 12px; flex-direction: column; gap: 12px">
<div style="display: flex; align-items: center; gap: 10px"><span aria-hidden="true" style="flex: 0 0 auto; width: 44px; height: 44px; box-sizing: border-box; border-radius: 12px; border: 1.5px solid #1B1B1B; background: #FFFFFF; display: flex; align-items: center; justify-content: center; font-weight: 800; color: ${CLAY}; font-size: 18px">/d</span>
<label style="flex: 1 1 auto; min-width: 0; display: flex; flex-wrap: wrap; align-items: center; gap: 6px; min-height: 48px; box-sizing: border-box; padding: 8px 10px; border: 1.5px solid #1B1B1B; border-radius: 12px; background: #FFFFFF; box-shadow: 3px 3px 0 ${CLAY}"><svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#1B1B1B" stroke-width="2" stroke-linecap="round"><path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M20 20l-4-4"></path></svg>${tok("role:frontend", "tag")}${tok("remote", "word")}<span style="font-size: 15px">visa<span class="at-tick" style="display: inline-block; width: 2px; height: 16px; background: #1B1B1B; vertical-align: -3px; margin-left: 1px"></span></span></label></div>
<div style="display: flex; flex-wrap: wrap; gap: 6px">${scope("This page", "212", true)}${scope("Companies", "9", false)}${scope("Atlas", "4", false)}${scope("Everywhere", "", false)}</div>
<div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: center"><span style="${MONO}; font-size: 9px; font-weight: 700; color: #55504C">TAGS</span>${["role:", "company:", "skill:", "in:", "remote", "visa", "new"].map((t) => `<span style="${MONO}; font-size: 10px; font-weight: 700; padding: 3px 7px; border: 1px dashed #1B1B1B; border-radius: 6px">${t}</span>`).join("")}</div>
<div style="background: #FFFFFF; border: 1.5px solid #1B1B1B; border-radius: 14px; padding: 4px 12px 8px">
<div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 0"><span style="${MONO}; font-size: 9.5px; font-weight: 700; letter-spacing: .1em">THIS PAGE · 212 OPENINGS MATCH</span><button type="button" style="all: unset; cursor: pointer; min-height: 32px; padding: 0 10px; display: inline-flex; align-items: center; border-radius: 9px; background: #1B1B1B; color: #F4EFE9; font-weight: 800; font-size: 12.5px">Filter the postings ↵</button></div>
${hit("OPENING", "Frontend Engineer II, Checkout", "Kestrel Payments · Hybrid · sponsors visas · 91% match")}${hit("OPENING", "Senior Frontend Engineer", "Northwind · Remote (US) · sponsors visas · 86% match")}
${hit("COMPANY", "Kestrel Payments", "Company page · 214 H-1B filed FY25 · 38 open roles")}${hit("ATLAS", "Visa sponsorship", "Gazetteer entry · what an H-1B filing does and doesn’t promise")}</div>
<span style="${MONO}; font-size: 9.5px; font-weight: 700; color: #55504C; line-height: 1.6">↵ FILTER THIS PAGE · ⇧↵ SEARCH EVERYWHERE · ESC RETRACTS THE DOCK</span>
</nav>`;
let page = areaPage({ dockCurrent: "", label: "The market", views: [["The market", "MarketFinder.dc.html"]], current: 0, search: "" });
page = page.replace(/(<nav aria-label="Main"[^>]*>[\s\S]*?<\/a>)/, `$1<button type="button" id="mf-dock-find" aria-label="Search" title="Search (/)" style="all: unset; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 5px; min-height: 58px; box-sizing: border-box; padding: 8px 4px 7px; border-radius: 14px; border: 1.5px solid #1B1B1B; background: #FFFFFF; font-weight: 700; font-size: 11.5px"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1B1B1B" stroke-width="2" stroke-linecap="round"><path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M20 20l-4-4"></path></svg>Search</button>`);
page = page.replace(/<\/nav>/, `</nav>${searchDock}`);   // the open search sits over the dock while typing
page = page.replace(/<label style="display: inline-flex; align-items: center; gap: 8px; height: 44px;[\s\S]*?<\/label>/, "");   // no header search: it lives in the dock
fs.writeFileSync(OUT, `${head("The market · draft")}\n${page}${body}\n${foot(H)}`.replace("</body>", `${SCRIPT}\n</body>`));
console.log("wrote", OUT, fs.statSync(OUT).size);
