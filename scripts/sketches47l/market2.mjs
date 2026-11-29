// 47p · THE MARKET, REDRAWN — the owner (11-29): "the map at the top is still useless, and one use i can think of is using it as a
// role finder, like sectorwise and role wise, so it sorta retains how it functions but tweaked to change and enhance utility" ·
// "the starred imported jobs at the top of the page doesnt make sense when they should be part of the index and so is the search
// that is see twice" · "the cartouche is made part of the map above and changes depending on the region in the map, the
// filtering sentence follows and the index and deck labels all removed, just the postings and i kinda liked how they were with
// the bubbles shifting and buttons from the older version" · "the summit map can be made part of the map above … and the deck
// becomes a button to show on demand".
//   THE MAP = A ROLE FINDER: sectors as territories (area = openings); tap one and it opens into its ROLES (here Software
//   engineering → six roles, each a region with its count). The old summit map lives inside it: contours = how well you fit
//   (more rings = higher), the summit ▲ = your best-fit role. The cartouche sits on the map and speaks for the region you're in.
//   Then the filtering sentence (its original big italic, the region's words in it), ONE search, the postings as bubbles (the
//   older tiles: logo, title, company · place, pay · type · mode, the match; the hovered one grows and shows Pass · Save · Draft),
//   Starred / Imported as filters among the postings, the deck behind a button.
// Run: node scripts/sketches47l/market2.mjs docs/sketches/final/project/MarketFinder.dc.html
import fs from "node:fs";
import { head, foot, mono, MONO, SERIF, btn } from "./common.mjs";
import { areaPage } from "./common2.mjs";
const OUT = process.argv[2];
const H = 1460;
const CLAY = "#C2593A", LIT = "#3E6B5A";
const IV = ["#EDF1F7", "#DCE5F0", "#C6D4E6", "#A9BED9", "#7F96B6", "#5D79A3", "#1F3A63"];

// ── the map: Software engineering opened into its roles; neighbours at the edges; contours = your fit ──
// a role region: an organic blob around (cx, cy), rx × ry, with `rings` contour rings inside (each a step higher = better fit)
const blob = (cx, cy, rx, ry, k = 0) => {
  const pts = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; const w = 1 + 0.09 * Math.sin(3 * a + k) + 0.06 * Math.cos(5 * a + k * 2); return [cx + Math.cos(a) * rx * w, cy + Math.sin(a) * ry * w]; });
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; d += ` Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`; }
  return d + " Z";
};
const ROLES = [
  // name, cx, cy, rx, ry, openings, rings (fit), seed
  ["Frontend", 270, 205, 135, 92, "1,204", 4, 0.3],
  ["Backend", 510, 165, 120, 82, "1,388", 3, 1.1],
  ["Platform & DevOps", 700, 260, 100, 74, "806", 2, 2.2],
  ["Mobile", 240, 372, 108, 58, "512", 1, 0.8],
  ["QA & test", 470, 372, 105, 56, "433", 1, 1.7],
  ["Security", 690, 400, 88, 46, "469", 0, 2.9],
];
const region = ([n, cx, cy, rx, ry, count, rings, k], i) => {
  const rs = Array.from({ length: rings }, (_, r) => `<path d="${blob(cx + r * 6, cy - r * 4, rx * (0.78 - r * 0.17), ry * (0.74 - r * 0.17), k + r)}" fill="${IV[Math.min(2 + r, 5)]}" stroke="#1B1B1B" stroke-width="0.9" stroke-opacity=".55"></path>`).join("");
  const sel = i === 0;
  return `<g><path d="${blob(cx, cy, rx, ry, k)}" fill="${IV[1]}" stroke="#1B1B1B" stroke-width="${sel ? 2.4 : 1.4}" stroke-dasharray="${sel ? "" : "6 4"}"></path>${rs}
<text x="${cx - rx * 0.62}" y="${cy + ry * 0.62}" font-family="Instrument Serif, Georgia, serif" font-size="${sel ? 22 : 19}" fill="#1B1B1B">${n}</text>
<text x="${cx - rx * 0.62}" y="${cy + ry * 0.62 + 15}" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#55504C">${count} OPENINGS</text></g>`;
};
const summit = `<g><path d="M300 150 L314 126 L328 150 Z" fill="${CLAY}" stroke="#1B1B1B" stroke-width="1.6"></path><rect x="120" y="96" width="178" height="24" rx="6" fill="#1B1B1B"></rect><path d="M298 108 L312 128" stroke="#1B1B1B" stroke-width="1.5"></path><text x="209" y="112" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" letter-spacing="1" fill="#F4EFE9">YOUR SUMMIT · FRONTEND 91%</text></g>`;
const you = `<g><circle cx="240" cy="232" r="9" fill="${CLAY}" stroke="#1B1B1B" stroke-width="2"></circle><circle cx="240" cy="232" r="16" fill="none" stroke="${CLAY}" stroke-width="1.4" class="at-ping"></circle><text x="254" y="252" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#8A3A22">YOU</text></g>`;
const neighbours = `<path d="M880 400 C 940 372, 1060 380, 1150 392 L1150 470 L870 470 C 860 440, 860 420, 880 400 Z" fill="#EEF3EC" stroke="#1B1B1B" stroke-width="1.2" stroke-dasharray="4 4"></path>
<text x="930" y="436" font-family="Instrument Serif, Georgia, serif" font-size="18" font-style="italic" fill="#55504C">Data &amp; AI →</text><text x="930" y="452" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#6F6964">2,236 OPENINGS</text>
<path d="M40 400 C 90 390, 140 420, 150 470 L40 470 Z" fill="#F5EFE5" stroke="#1B1B1B" stroke-width="1.2" stroke-dasharray="4 4"></path><text x="52" y="452" font-family="Instrument Serif, Georgia, serif" font-size="16" font-style="italic" fill="#55504C">← Design</text>
<path d="M150 0 C 260 22, 400 18, 520 0 Z" fill="#F4EDF5" stroke="#1B1B1B" stroke-width="1.2" stroke-dasharray="4 4"></path><text x="300" y="14" font-family="Instrument Serif, Georgia, serif" font-size="15" font-style="italic" fill="#55504C">↑ Product &amp; project</text>`;
const coast = `<path d="${blob(470, 275, 390, 205, 0.6)}" fill="${IV[0]}" stroke="#1B1B1B" stroke-width="2"></path>`;
const mapSvg = `<svg role="img" aria-label="The market as a map, opened into Software engineering: six roles as regions — Frontend 1,204 openings, Backend 1,388, Platform and DevOps 806, Mobile 512, QA and test 433, Security 469. Contour rings show how well you fit; your summit is Frontend at 91 percent." viewBox="0 0 1150 470" width="100%" style="display: block">
<rect width="1150" height="470" fill="#FBF8F4"></rect>${Array.from({ length: 12 }, (_, i) => `<path d="M0 ${30 + i * 40} C 300 ${20 + i * 40}, 700 ${44 + i * 40}, 1150 ${28 + i * 40}" fill="none" stroke="#EFE7DF" stroke-width="1"></path>`).join("")}
${neighbours}${coast}${ROLES.map(region).join("")}${summit}${you}
<text x="80" y="70" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" letter-spacing="2" fill="${IV[6]}">SOFTWARE ENGINEERING · 4,812 OPENINGS</text>
</svg>`;

// the cartouche — on the map, speaking for the region you're in
const roleLine = (n, c, pct, on) => `<a href="#top" style="display: grid; grid-template-columns: 1fr auto; gap: 2px 10px; align-items: center; padding: 6px 0; border-top: 1px solid #E6DED8; text-decoration: none; color: #1B1B1B"><span style="font-size: 13.5px; font-weight: ${on ? 800 : 600}">${n}</span><span style="${MONO}; font-size: 10px; font-weight: 700; color: #55504C">${c}</span><span aria-hidden="true" style="grid-column: 1 / -1; height: 6px; border: 1px solid #1B1B1B; border-radius: 3px; background: #FFFFFF; position: relative; overflow: hidden"><span style="position: absolute; inset: 0 auto 0 0; width: ${pct}%; background: ${on ? CLAY : IV[4]}"></span></span></a>`;
const cartouche = `<div style="position: absolute; top: 16px; right: 16px; width: 300px; background: #FFFFFF; border: 1.5px solid #1B1B1B; border-radius: 14px; box-shadow: 4px 4px 0 #1B1B1B; overflow: hidden">
<div style="padding: 8px 14px; border-bottom: 1.5px solid #1B1B1B; background: #FBF8F4; display: flex; justify-content: space-between; gap: 8px">${mono("SECTOR · TAP A ROLE", "#1B1B1B", 9.5)}<a href="#top" style="${MONO}; font-size: 9.5px; font-weight: 700; color: #1B1B1B">↖ ALL SECTORS</a></div>
<div style="padding: 10px 14px 12px; display: flex; flex-direction: column; gap: 8px"><span style="${SERIF}; font-size: 26px; line-height: 1.05">Software engineering</span>
<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px 10px">${[["4,812", "OPENINGS"], ["1,204", "NEW THIS WEEK"], ["2,103", "STRONG FIT"], ["91%", "YOUR SUMMIT"]].map(([v, k]) => `<span style="display: flex; flex-direction: column"><span style="${SERIF}; font-size: 22px; line-height: 1">${v}</span><span style="${MONO}; font-size: 8.5px; font-weight: 700; color: #55504C">${k}</span></span>`).join("")}</div>
<div>${roleLine("Frontend · your summit", "1,204", 92, true)}${roleLine("Backend", "1,388", 78, false)}${roleLine("Platform & DevOps", "806", 60, false)}</div>
<button type="button" style="all: unset; cursor: pointer; display: flex; justify-content: center; min-height: 38px; align-items: center; border-radius: 10px; border: 1.5px solid #1B1B1B; background: #1B1B1B; color: #F4EFE9; font-weight: 800; font-size: 13.5px; box-shadow: 3px 3px 0 ${CLAY}">Show Frontend’s 1,204 →</button></div></div>`;
const zoom = `<div style="position: absolute; top: 16px; left: 16px; display: flex; flex-direction: column; gap: 6px">${["+", "−", "⌖"].map((t) => `<button type="button" style="all: unset; cursor: pointer; width: 38px; height: 38px; display: inline-flex; align-items: center; justify-content: center; border: 1.5px solid #1B1B1B; border-radius: 10px; background: #FFFFFF; font-weight: 800; box-shadow: 2px 2px 0 #1B1B1B">${t}</button>`).join("")}</div>`;
const crumbs = `<div style="position: absolute; left: 70px; top: 18px; display: inline-flex; gap: 0; border: 1.5px solid #1B1B1B; border-radius: 10px; overflow: hidden; background: #FFFFFF">${[["Sectors", false], ["Roles", true]].map(([t, on], i) => `<button type="button" aria-pressed="${on}" style="all: unset; cursor: pointer; padding: 0 12px; min-height: 36px; display: inline-flex; align-items: center; font-weight: 800; font-size: 13px; ${i ? "border-left: 1.5px solid #1B1B1B;" : ""} background: ${on ? "#1B1B1B" : "#FFFFFF"}; color: ${on ? "#F4EFE9" : "#1B1B1B"}">${t}</button>`).join("")}</div>`;
const legend = `<div style="display: flex; flex-wrap: wrap; gap: 8px 18px; align-items: center; ${MONO}; font-size: 9.5px; font-weight: 700; color: #55504C">
<span>AREA = OPENINGS</span><span style="display: inline-flex; align-items: center; gap: 6px"><span style="display: inline-flex">${[1, 2, 3, 4].map((r) => `<span style="width: 12px; height: 12px; border: 1px solid #1B1B1B; background: ${IV[r + 1]}; margin-left: -3px; border-radius: 50%"></span>`).join("")}</span>RINGS = HOW WELL YOU FIT</span><span style="color: ${CLAY}">▲ YOUR SUMMIT = YOUR BEST-FIT ROLE</span><span style="color: #8A3A22">● YOU</span><span>DASHED = A ROLE YOU HAVEN’T OPENED</span></div>`;
const map = `<section aria-label="The market as a map" style="display: flex; flex-direction: column; gap: 10px">
<div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 10px">
<div style="display: flex; flex-direction: column; gap: 6px">${mono("THE MARKET · WEEK 48 · FIND YOUR ROLE", CLAY)}<h1 style="margin: 0; ${SERIF}; font-weight: 400; font-size: 52px; line-height: .98">Where the openings are</h1></div>
<span style="font-size: 14px; color: #3F3A36; max-width: 420px">Tap a sector to open its roles; tap a role and the postings below are only that role. Higher ground is where you fit.</span></div>
<div style="position: relative; border: 1.5px solid #1B1B1B; border-radius: 20px; overflow: hidden; box-shadow: 6px 6px 0 ${IV[6]}">${mapSvg}${zoom}${crumbs}${cartouche}</div>
${legend}</section>`;

// ── the sentence, ONE search, the postings as bubbles ──
const u = (t) => `<a href="#top" style="color: ${IV[6]}; text-decoration: underline; text-decoration-style: dashed; text-decoration-thickness: 2px; text-underline-offset: 6px">${t}</a>`;
const sentence = `<p style="margin: 0; ${SERIF}; font-style: italic; font-size: 40px; line-height: 1.25; max-width: 1060px">discovering ${u("frontend")} roles in ${u("software engineering")} at ${u("all")} career levels and ${u("all")} workstyles in ${u("the United States")}.</p>`;
const showChip = (t, n, on) => `<button type="button" aria-pressed="${on}" style="all: unset; cursor: pointer; display: inline-flex; align-items: center; gap: 7px; min-height: 36px; padding: 0 12px; border-radius: 9px; border: 1.5px solid #1B1B1B; background: ${on ? "#1B1B1B" : "#FFFFFF"}; color: ${on ? "#F4EFE9" : "#1B1B1B"}; font-weight: 800; font-size: 13px; ${on ? `box-shadow: 3px 3px 0 ${CLAY};` : ""}">${t} <span style="${MONO}; font-size: 10px; opacity: .8">${n}</span></button>`;
const search = `<div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center">
<label style="flex: 1 1 420px; display: flex; align-items: center; gap: 10px; height: 52px; box-sizing: border-box; padding: 0 14px; border: 1.5px solid #1B1B1B; border-radius: 14px; background: #FFFFFF; box-shadow: 4px 4px 0 #1B1B1B"><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#1B1B1B" stroke-width="2" stroke-linecap="round"><path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M20 20l-4-4"></path></svg><span style="flex: 1 1 auto; font-size: 16px; color: #6F6964">Search a company, technology or title</span><span title="Sort: best match" style="display: inline-flex; align-items: center; gap: 6px; ${MONO}; font-size: 10px; font-weight: 700; padding: 5px 9px; border: 1.5px solid #1B1B1B; border-radius: 8px">⇅ BEST MATCH</span></label>
<button type="button" style="all: unset; cursor: pointer; display: inline-flex; align-items: center; gap: 10px; min-height: 52px; box-sizing: border-box; padding: 0 16px; border: 1.5px solid #1B1B1B; border-radius: 14px; background: #FFFFFF; font-weight: 800; font-size: 14px; box-shadow: 4px 4px 0 ${CLAY}"><svg aria-hidden="true" width="30" height="24" viewBox="0 0 30 24"><rect x="8" y="2" width="16" height="20" rx="3" fill="#FFFFFF" stroke="#1B1B1B" stroke-width="1.5" transform="rotate(10 16 12)"></rect><rect x="5" y="2" width="16" height="20" rx="3" fill="#FFFFFF" stroke="#1B1B1B" stroke-width="1.5" transform="rotate(-4 13 12)"></rect><rect x="3" y="3" width="16" height="20" rx="3" fill="${CLAY}" stroke="#1B1B1B" stroke-width="1.5"></rect></svg>Deal me the deck</button></div>
<div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center">${showChip("All", "1,204", true)}${showChip("Starred", "12", false)}${showChip("Imported", "3", false)}<span style="width: 1px; height: 24px; background: #D9CEC4; margin: 0 4px"></span>${["Level", "Workstyle", "Location", "Posted", "Sponsorship", "Salary & more"].map((t) => `<button type="button" style="all: unset; cursor: pointer; display: inline-flex; align-items: center; min-height: 36px; padding: 0 11px; border-radius: 9px; border: 1.5px solid #1B1B1B; background: #FFFFFF; font-weight: 700; font-size: 13px">${t}</button>`).join("")}<a href="#top" style="margin-left: auto; font-size: 13px; font-weight: 800; color: #1B1B1B">+ Import a job</a></div>`;

const JOBS = [
  ["K", "#1F3A63", "Frontend Engineer II, Checkout", "Kestrel Payments · Boston", "$150k–$180k · Full-time · Hybrid", 91, true],
  ["N", "#2F6B7A", "Senior Frontend Engineer", "Northwind · Remote (US)", "$165k–$190k · Full-time · Remote", 86, false],
  ["Q", "#A3284F", "UI Engineer, Design Systems", "Quanta · New York", "$140k–$170k · Contract · On-site", 81, false],
  ["L", "#B4532A", "Frontend Engineer, Growth", "Ledgerline · Austin", "$130k–$160k · Full-time · Hybrid", 77, false],
  ["F", "#4B3FA8", "Web Engineer", "Fieldwork · Seattle", "$135k–$165k · Full-time · Remote", 74, false],
  ["H", "#3E6B5A", "Frontend Engineer, Data viz", "Halcyon · Remote (US)", "$150k–$175k · Full-time · Remote", 72, false],
];
const bubble = ([l, bg, t, co, facts, m, hot], i) => `<article style="position: relative; display: flex; flex-direction: column; gap: 10px; padding: 16px 18px; border: 1.5px solid #1B1B1B; border-radius: 18px; background: #FFFFFF; box-shadow: ${hot ? `6px 6px 0 ${CLAY}` : "4px 4px 0 #1B1B1B"}; ${hot ? "transform: scale(1.04); z-index: 2;" : ""}">
<div style="display: flex; gap: 14px; align-items: flex-start"><span aria-hidden="true" style="flex: 0 0 auto; width: 44px; height: 44px; box-sizing: border-box; border: 1.5px solid #1B1B1B; border-radius: 12px; background: ${bg}; color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 18px">${l}</span>
<div style="flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 3px"><span style="font-weight: 800; font-size: 17px; line-height: 1.25">${t}</span><span style="font-size: 14px; color: #3F3A36">${co}</span><span style="font-size: 13px; color: #55504C">${facts}</span></div>
<span style="flex: 0 0 auto; display: flex; flex-direction: column; align-items: flex-end"><span style="${SERIF}; font-size: 34px; line-height: 1">${m}%</span><span style="${MONO}; font-size: 9px; font-weight: 700; color: #55504C">MATCH</span></span></div>
${hot ? `<div style="position: absolute; left: -1.5px; right: -1.5px; top: calc(100% - 14px); display: flex; flex-direction: column; gap: 10px; padding: 12px 18px 14px; background: #FFFFFF; border: 1.5px solid #1B1B1B; border-top: 0; border-radius: 0 0 18px 18px; box-shadow: 6px 6px 0 ${CLAY}"><div style="display: flex; flex-wrap: wrap; gap: 6px">${["React", "TypeScript", "Next.js", "Playwright"].map((s) => `<span style="display: inline-flex; align-items: center; gap: 5px; min-height: 28px; padding: 0 9px; border: 1.5px solid #1B1B1B; border-radius: 8px; font-size: 12.5px; font-weight: 700"><span style="width: 9px; height: 9px; border-radius: 2px; background: ${LIT}; border: 1px solid #1B1B1B"></span>${s}</span>`).join("")}<span style="display: inline-flex; align-items: center; gap: 5px; min-height: 28px; padding: 0 9px; border: 1.5px dashed #1B1B1B; border-radius: 8px; font-size: 12.5px; font-weight: 700">Datadog RUM</span></div>
<div style="display: flex; gap: 8px; align-items: center; border-top: 2px dashed #1B1B1B; padding-top: 10px">${btn("Pass")}${btn("Save")}<span style="flex: 1 1 auto"></span><button type="button" style="all: unset; cursor: pointer; display: inline-flex; align-items: center; min-height: 40px; padding: 0 16px; border-radius: 10px; border: 1.5px solid #1B1B1B; background: ${CLAY}; color: #FFFFFF; font-weight: 800; font-size: 14px; box-shadow: 3px 3px 0 #1B1B1B">Draft this job</button></div></div>` : ""}
</article>`;
const postings = `<section aria-label="The postings" style="display: flex; flex-direction: column; gap: 14px">
<div style="display: flex; justify-content: space-between; align-items: baseline; gap: 10px">${mono("1,204 FRONTEND OPENINGS · BEST MATCH FIRST · 38 NEW TODAY", "#55504C")}<span style="${MONO}; font-size: 9.5px; font-weight: 700; color: #6F6964">HOVER A POSTING: IT GROWS AND SHOWS PASS · SAVE · DRAFT</span></div>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 18px; align-items: start">${JOBS.map(bubble).join("")}</div>
<div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; padding-top: 6px">${mono("PAGE 1 OF 51 · 24 PER PAGE", "#55504C")}<div style="display: flex; gap: 6px">${["‹ Prev", "1", "2", "3", "…", "51", "Next ›"].map((t, i) => `<span style="display: inline-flex; align-items: center; justify-content: center; min-width: 40px; min-height: 40px; padding: 0 10px; box-sizing: border-box; border: 1.5px solid #1B1B1B; border-radius: 10px; background: ${i === 1 ? "#1B1B1B" : "#FFFFFF"}; color: ${i === 1 ? "#F4EFE9" : "#1B1B1B"}; font-weight: 800; font-size: 13px">${t}</span>`).join("")}</div></div></section>`;

const views = [["The market", "MarketFinder.dc.html"]];
const body = `<div style="max-width: 1180px; margin: 0 auto; padding: 22px 24px 0; box-sizing: border-box"><p style="margin: 0; font-size: 13px; color: #55504C">${mono("47P · THE MARKET AS A ROLE FINDER · PROPOSAL · EXAMPLE DATA", "#55504C")} The map finds the role; the cartouche speaks for where you are; the sentence, one search, the postings. Starred and Imported sit among the postings; the deck comes when you ask.</p></div>
<div style="max-width: 1180px; margin: 0 auto; padding: 18px 24px 64px; box-sizing: border-box; display: flex; flex-direction: column; gap: 24px">
${map}
${sentence}
${search}
${postings}
</div>`;

let page = areaPage({ dockCurrent: "", label: "The market", views, current: 0, search: "" });
page = page.replace(/<label style="display: inline-flex; align-items: center; gap: 8px; height: 44px;[\s\S]*?<\/label>/, "");   // ONE search: the header's goes
fs.writeFileSync(OUT, `${head("The market · draft")}\n${page}${body}\n${foot(H)}`);
console.log("wrote", OUT, fs.statSync(OUT).size);
