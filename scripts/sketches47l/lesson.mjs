// 47p · AN ATLAS COURSE LESSON — the owner's reference (11-28: a reel of a course where every lesson is a run of steps over one
// visual, with notes and the code beside it, the course as numbered sections with lessons done / total). Drawn on the plate:
// the Atlas shell, the course outline on the left (numbered sections, lessons done / total, the current lesson marked), then the
// lesson — its scene (isometric blocks in the plate's ink and Region III's hatch), the step card (STEP n / N · its tag, a title,
// two plain sentences, a callout, Back / Next: the next step's name), the steps as a strip, the pseudocode with this step's
// lines lit, the state so far, and onward: practise it in the Playground, the entries it teaches.
// Run: node scripts/sketches47l/lesson.mjs docs/sketches/final/project/AtlasLesson.dc.html
import fs from "node:fs";
import { head, foot, mono, MONO, SERIF, card, btn, squares, plChip, dotted, REG } from "./common.mjs";
import { areaPage } from "./common2.mjs";
const OUT = process.argv[2];
const H = 1700;
const CLAY = REG.III[1], TINT = REG.III[2];

// ── the scene: an isometric table of 8 slots; "cat" sits in slot 3; "dog" hovers over slot 3 — a collision ──
const S = 46, C30 = Math.cos(Math.PI / 6), S30 = 0.5, OX = 130, OY = 120;
const P = (x, y, z) => [OX + (x - y) * C30 * S, OY + (x + y) * S30 * S - z * S];
const pt = (a) => a.map((v) => v.toFixed(1)).join(" ");
function box(x, y, z, w, d, h, { top = "#FFFFFF", left = "#FFFFFF", right = `url(#hatch)`, stroke = "#1B1B1B", sw = 1.6, label = "", dash = false } = {}) {
  const A = P(x, y, z + h), B = P(x + w, y, z + h), Cc = P(x + w, y + d, z + h), D = P(x, y + d, z + h);
  const E = P(x + w, y + d, z), F = P(x, y + d, z), G = P(x + w, y, z);
  const da = dash ? ' stroke-dasharray="5 4"' : "";
  const lab = label ? `<text x="${((A[0] + Cc[0]) / 2).toFixed(1)}" y="${((A[1] + Cc[1]) / 2 + 5).toFixed(1)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="13" font-weight="700" fill="#1B1B1B">${label}</text>` : "";
  return `<g><polygon points="${pt(D)} ${pt(Cc)} ${pt(E)} ${pt(F)}" fill="${left}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"${da}></polygon>
<polygon points="${pt(B)} ${pt(Cc)} ${pt(E)} ${pt(G)}" fill="${right}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"${da}></polygon>
<polygon points="${pt(A)} ${pt(B)} ${pt(Cc)} ${pt(D)}" fill="${top}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"${da}></polygon>${lab}</g>`;
}
const grid = Array.from({ length: 13 }, (_, i) => { const a = P(i - 2, -3, 0), b = P(i - 2, 5, 0), c = P(-2, i - 3, 0), d = P(10, i - 3, 0); return `<path d="M${pt(a)} L${pt(b)} M${pt(c)} L${pt(d)}" stroke="#E6DED8" stroke-width="1"></path>`; }).join("");
// slots: trays along x, each 1 wide, with its index in front
const slots = Array.from({ length: 8 }, (_, i) => box(i * 1.12, 0, 0, 1, 1, 0.22, { top: i === 3 ? TINT : "#FFFFFF", left: "#FBF8F4", right: "#F4EFE9" })
  + (() => { const q = P(i * 1.12 + 0.5, 1.45, 0); return `<text x="${q[0].toFixed(1)}" y="${(q[1] + 4).toFixed(1)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#55504C">${i}</text>`; })()).join("");
const cat = box(3 * 1.12 + 0.1, 0.1, 0.22, 0.8, 0.8, 0.8, { label: "cat" });
const dog = box(3 * 1.12 + 0.1, 0.1, 2.15, 0.8, 0.8, 0.8, { label: "dog", stroke: CLAY, sw: 2 });
const drop = (() => { const a = P(3 * 1.12 + 0.5, 0.5, 2.1), b = P(3 * 1.12 + 0.5, 0.5, 1.12); return `<path class="at-march" d="M${pt(a)} L${pt(b)}" stroke="${CLAY}" stroke-width="2.2" stroke-dasharray="6 5"></path>`; })();
const tag = (() => { const a = P(3 * 1.12 + 1.6, -0.6, 3.2); return `<g><rect x="${(a[0]).toFixed(1)}" y="${(a[1] - 16).toFixed(1)}" width="150" height="26" rx="6" fill="#1B1B1B"></rect><text x="${(a[0] + 75).toFixed(1)}" y="${(a[1] + 1).toFixed(1)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" letter-spacing="1" fill="#F4EFE9">"dog" → 59 → SLOT 3</text></g>`; })();
const scene = `<svg role="img" aria-label="A table of eight slots drawn in three dimensions. The key cat already sits in slot 3; the key dog is about to drop into slot 3 too: a collision." viewBox="0 0 640 400" width="100%" style="display: block">
<defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#FFFFFF"></rect><path d="M0 0 L0 6" stroke="${CLAY}" stroke-width="2.4"></path></pattern></defs>
<rect width="640" height="400" fill="#FBF8F4"></rect>${grid}${slots}${cat}${drop}${dog}${tag}
<text x="20" y="30" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" letter-spacing="1.4" fill="${CLAY}">PL. III · A TABLE OF 8 SLOTS</text>
</svg>`;

// ── the course outline: numbered sections, done / total, the current lesson open ──
const SECTIONS = [["01", "Foundations", 4, 4], ["02", "Arrays and strings", 6, 10], ["03", "Linked lists", 0, 6], ["04", "Stacks and queues", 2, 7], ["05", "Hashing", 1, 5, ["How a table finds anything", "Putting a key away", "Two sums in one pass", "Counting with a table", "Sets: keys with no values"]], ["06", "Trees", 0, 8], ["07", "Heaps", 0, 6], ["08", "Graphs", 0, 13], ["09", "Sorting and searching", 0, 8], ["10", "Greedy choices", 0, 3], ["11", "Backtracking", 0, 4], ["12", "Dynamic programming", 0, 8]];
const outline = `<aside aria-label="The course" style="flex: 0 0 270px; min-width: 0; display: flex; flex-direction: column; gap: 12px">
<div style="background: #FFFFFF; border: 1.5px solid #1B1B1B; border-radius: 16px; overflow: hidden">
<div style="padding: 10px 14px; border-bottom: 1.5px solid #1B1B1B; background: #FBF8F4; display: flex; justify-content: space-between; align-items: baseline; gap: 8px"><span style="${SERIF}; font-size: 21px">Data structures and algorithms</span>${mono("82 LESSONS", "#55504C", 9.5)}</div>
<ol style="list-style: none; margin: 0; padding: 4px 0">${SECTIONS.map(([n, t, d, all, lessons]) => {
    const open = !!lessons;
    const row = `<a href="#top" style="display: flex; align-items: center; gap: 10px; min-height: 38px; padding: 0 14px; text-decoration: none; color: #1B1B1B; ${open ? `background: ${TINT}; box-shadow: inset 3px 0 0 ${CLAY};` : ""}"><span aria-hidden="true" style="flex: 0 0 26px; ${SERIF}; font-size: 22px; line-height: 1; color: transparent; -webkit-text-stroke: 1px ${open ? CLAY : "#1B1B1B"}">${n}</span><span style="flex: 1 1 auto; font-size: 14px; font-weight: ${open ? 800 : 600}">${t}</span><span style="display: inline-flex; gap: 2px">${Array.from({ length: all }, (_, k) => `<span style="width: 6px; height: 6px; border-radius: 2px; border: 1px ${k < d ? "solid" : "dashed"} #1B1B1B; background: ${k < d ? "#3E6B5A" : open && k === d ? CLAY : "#FFFFFF"}"></span>`).join("")}</span></a>`;
    const sub = open ? `<ol style="list-style: none; margin: 0; padding: 2px 0 6px">${lessons.map((l, i) => `<li><a href="#top" style="display: flex; align-items: center; gap: 9px; min-height: 32px; padding: 0 14px 0 38px; text-decoration: none; color: #1B1B1B; font-size: 13.5px; ${i === 1 ? "font-weight: 800" : ""}"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 3px; border: 1.5px ${i === 0 ? "solid" : i === 1 ? "solid" : "dashed"} #1B1B1B; background: ${i === 0 ? "#3E6B5A" : i === 1 ? CLAY : "#FFFFFF"}"></span>${l}</a></li>`).join("")}</ol>` : "";
    return `<li>${row}${sub}</li>`;
  }).join("")}</ol></div>
<p style="margin: 0; font-size: 12.5px; color: #55504C; line-height: 1.45">A lesson is done when you’ve walked its steps; one square per lesson.</p>
</aside>`;

// ── the lesson ──
const STEPS = [["The table", "SETUP"], ["Turn the key into a number", "HASH"], ["Fold it into a slot", "FOLD"], ["Put it away", "PLACE"], ["Two keys, one slot", "COLLISION"], ["Chain them", "FIX"], ["Find it again", "RESULT"]];
const CUR = 4;
const lessonHead = `<header style="display: flex; flex-wrap: wrap; gap: 12px 20px; align-items: flex-end; padding-bottom: 14px; border-bottom: 1.5px solid #1B1B1B">
<div style="flex: 1 1 420px; min-width: 0; display: flex; flex-direction: column; gap: 8px">${mono("COURSE · 05 HASHING · LESSON 2 OF 5", CLAY)}
<h1 style="margin: 0; ${SERIF}; font-weight: 400; font-size: 52px; line-height: .98">Putting a key away</h1>
<div style="display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; font-size: 13.5px; color: #3F3A36">${plChip("III")}<span>teaches ${dotted("hash map")}, ${dotted("hash function")}, ${dotted("collision")}</span><span style="color: #6F6964">·</span><span>7 steps · about 6 min</span></div></div>
<div style="display: flex; gap: 8px">${btn("← Lesson 1")}${btn("Lesson 3 →")}</div></header>`;

const sceneCard = `<section aria-label="The scene" style="background: #FFFFFF; border: 1.5px solid #1B1B1B; border-radius: 18px; box-shadow: 5px 5px 0 ${CLAY}; overflow: hidden">${scene}</section>`;

const stepCard = `<section aria-label="Step ${CUR + 1} of ${STEPS.length}" style="background: #FFFFFF; border: 1.5px solid #1B1B1B; border-radius: 18px; box-shadow: 5px 5px 0 #1B1B1B; padding: 18px 20px; display: flex; flex-direction: column; gap: 12px">
<div style="display: flex; justify-content: space-between; align-items: center; gap: 10px">${mono(`STEP ${CUR + 1} / ${STEPS.length}`, "#1B1B1B", 10.5)}<span style="${MONO}; font-size: 10px; font-weight: 700; letter-spacing: .12em; color: ${CLAY}; background: ${TINT}; border: 1.5px solid ${CLAY}; border-radius: 6px; padding: 3px 8px">${STEPS[CUR][1]}</span></div>
<h2 style="margin: 0; ${SERIF}; font-weight: 400; font-size: 34px; line-height: 1.05">${STEPS[CUR][0]}</h2>
<p style="margin: 0; font-size: 16px; line-height: 1.55">“dog” turns into 59, and 59 folds into slot 3 — the slot “cat” already holds. Two different keys, one slot: that’s a ${dotted("collision")}.</p>
<p style="margin: 0; font-size: 16px; line-height: 1.55">It isn’t a mistake. With more keys than slots it’s certain; the table only has to decide what to do when it happens.</p>
<div style="display: flex; gap: 12px; align-items: flex-start; padding: 12px 14px; border: 1.5px dashed #1B1B1B; border-radius: 12px; background: #FBF8F4"><span aria-hidden="true" style="flex: 0 0 auto; width: 26px; height: 26px; border-radius: 7px; border: 1.5px solid #1B1B1B; background: ${TINT}; display: inline-flex; align-items: center; justify-content: center; ${MONO}; font-size: 12px; font-weight: 700">!</span><span style="display: flex; flex-direction: column; gap: 3px">${mono("HOW OFTEN", "#55504C", 9.5)}<span style="font-size: 14.5px; line-height: 1.45">With 8 slots, the 4th key already has better-than-even odds of landing on a taken slot.</span></span></div>
<div style="display: flex; flex-wrap: wrap; gap: 10px; margin-top: 2px">${btn("← Back")}<button type="button" style="all: unset; cursor: pointer; flex: 1 1 260px; display: inline-flex; align-items: center; justify-content: space-between; gap: 8px; box-sizing: border-box; min-height: 44px; padding: 0 16px; border-radius: 10px; border: 1.5px solid #1B1B1B; background: #1B1B1B; color: #F4EFE9; font-weight: 800; font-size: 14.5px; box-shadow: 3px 3px 0 ${CLAY}">Next: ${STEPS[CUR + 1][0]} <span aria-hidden="true">→</span></button></div>
</section>`;

const strip = `<nav aria-label="This lesson's steps" style="display: flex; flex-wrap: wrap; gap: 6px; align-items: center">${mono("IN THIS LESSON", "#55504C", 9.5, "margin-right: 6px")}${STEPS.map(([t], i) => `<a href="#top" title="${t}" style="display: inline-flex; align-items: center; gap: 7px; min-height: 32px; padding: 0 10px; border-radius: 9px; border: 1.5px ${i > CUR ? "dashed" : "solid"} #1B1B1B; background: ${i < CUR ? "#3E6B5A" : i === CUR ? "#1B1B1B" : "#FFFFFF"}; color: ${i <= CUR ? "#F4EFE9" : "#1B1B1B"}; text-decoration: none; ${MONO}; font-size: 10.5px; font-weight: 700">${String(i + 1).padStart(2, "0")}${i === CUR ? ` <span style="font-family: 'Inter Tight', sans-serif; font-size: 12.5px">${t}</span>` : ""}</a>`).join("")}</nav>`;

const CODE = [["put(key, value):", 0], ["  n = hash(key)", 0], ["  slot = n mod size", 0], ["  if table[slot] is empty:", 1], ["    table[slot] = (key, value)", 0], ["  else:                     // a collision", 1], ["    chain (key, value) onto table[slot]", 2]];
const code = `<section aria-label="Pseudocode" style="flex: 1.3 1 360px; min-width: 0; border: 1.5px solid #1B1B1B; border-radius: 18px; overflow: hidden; box-shadow: 5px 5px 0 #1B1B1B">
<div style="padding: 9px 16px; border-bottom: 1.5px solid #1B1B1B; background: #FBF8F4; display: flex; justify-content: space-between; gap: 8px">${mono("PSEUDOCODE")}${mono("THIS STEP’S LINES LIT", "#55504C")}</div>
<pre style="margin: 0; padding: 12px 0; background: #161412; color: #EFE8E0; ${MONO}; font-size: 13.5px; line-height: 1.8">${CODE.map(([l, s], i) => `<span style="display: block; padding: 0 16px; ${s === 1 ? `background: #3A2219; box-shadow: inset 3px 0 0 #E27A57;` : s === 2 ? "color: #8F867D;" : ""}"><span style="display: inline-block; width: 22px; color: #8F867D">${i + 1}</span>${l.replace(/(\/\/.*)$/, '<span style="color: #A39A90">$1</span>')}</span>`).join("")}</pre></section>`;

const state = `<section aria-label="The table so far" style="flex: 1 1 280px; min-width: 0; background: #FFFFFF; border: 1.5px solid #1B1B1B; border-radius: 18px; overflow: hidden; box-shadow: 5px 5px 0 #1B1B1B">
<div style="padding: 9px 16px; border-bottom: 1.5px solid #1B1B1B; background: #FBF8F4">${mono("THE TABLE SO FAR")}</div>
<div style="padding: 12px 16px 14px; display: grid; grid-template-columns: repeat(8, 1fr); gap: 4px">${Array.from({ length: 8 }, (_, i) => `<div style="display: flex; flex-direction: column; align-items: center; gap: 4px"><span style="width: 100%; min-height: 44px; box-sizing: border-box; border: 1.5px ${i === 3 ? "solid" : "dashed"} #1B1B1B; border-radius: 6px; background: ${i === 3 ? TINT : "#FFFFFF"}; display: flex; flex-direction: column; align-items: center; justify-content: center; ${MONO}; font-size: 10px; font-weight: 700">${i === 3 ? `cat<span style="color: ${CLAY}">dog?</span>` : ""}</span><span style="${MONO}; font-size: 9.5px; font-weight: 700; color: #55504C">${i}</span></div>`).join("")}</div>
<p style="margin: 0; padding: 0 16px 14px; font-size: 13px; color: #3F3A36">1 key stored · 1 waiting · 7 slots empty</p></section>`;

const onward = `<section aria-label="Onward" style="display: flex; flex-direction: column; gap: 10px">${mono("ONWARD")}
<div style="display: flex; flex-wrap: wrap; gap: 12px">
<a href="Playground.dc.html" style="flex: 1 1 260px; display: flex; align-items: stretch; border: 1.5px solid #1B1B1B; border-radius: 14px; background: #FFFFFF; box-shadow: 4px 4px 0 #2F6B7A; text-decoration: none; color: #1B1B1B; overflow: hidden"><span style="flex: 1 1 auto; padding: 12px 14px; display: flex; flex-direction: column; gap: 4px">${mono("PRACTISE IT · THE PLAYGROUND", "#2F6B7A", 9.5)}<span style="${SERIF}; font-size: 24px">Pair to target</span><span style="font-size: 13px; color: #3F3A36">Easy · uses exactly this lookup</span></span><span aria-hidden="true" style="border-left: 2px dashed #1B1B1B; margin: 10px 0"></span><span style="display: flex; align-items: center; padding: 0 14px; font-weight: 800">GO →</span></a>
<a href="Gazetteer.dc.html" style="flex: 1 1 260px; display: flex; flex-direction: column; gap: 4px; padding: 12px 14px; border: 1.5px solid #1B1B1B; border-radius: 14px; background: #FFFFFF; box-shadow: 4px 4px 0 #1B1B1B; text-decoration: none; color: #1B1B1B">${mono("LOOK IT UP · THE GAZETTEER", "#1B1B1B", 9.5)}<span style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px">${["hash map", "hash function", "collision"].map((w) => `<span style="display: inline-flex; align-items: center; min-height: 32px; padding: 0 10px; border-radius: 9px; border: 1.5px solid #1B1B1B; ${SERIF}; font-size: 16px">${w}</span>`).join("")}</span></a>
<a href="#top" style="flex: 1 1 200px; display: flex; flex-direction: column; gap: 4px; padding: 12px 14px; border: 1.5px solid #1B1B1B; border-radius: 14px; background: #FFFFFF; box-shadow: 4px 4px 0 #3E6B5A; text-decoration: none; color: #1B1B1B">${mono("NEXT LESSON", "#3E6B5A", 9.5)}<span style="${SERIF}; font-size: 24px">Two sums in one pass</span><span style="font-size: 13px; color: #3F3A36">Lesson 3 of 5 · 6 steps</span></a>
</div></section>`;

const views = [["Courses", "AtlasLesson.dc.html"], ["Gazetteer", "GazetteerIndex.dc.html"], ["Library", "Library.dc.html"]];
const body = `<div style="max-width: 1180px; margin: 0 auto; padding: 22px 24px 0; box-sizing: border-box"><p style="margin: 0; font-size: 13px; color: #55504C">${mono("47P · AN ATLAS COURSE LESSON · PROPOSAL · EXAMPLE DATA", "#55504C")} A course is numbered sections of short lessons; a lesson is a run of steps over one drawing, with its notes and its code. The lesson text is draft’s own.</p></div>
<div style="max-width: 1180px; margin: 0 auto; padding: 18px 24px 64px; box-sizing: border-box; display: flex; flex-wrap: wrap; gap: 26px; align-items: flex-start">
${outline}
<div style="flex: 1 1 640px; min-width: 0; display: flex; flex-direction: column; gap: 20px">
${lessonHead}
${sceneCard}
${strip}
${stepCard}
<div style="display: flex; flex-wrap: wrap; gap: 18px; align-items: stretch">${code}${state}</div>
${onward}
</div></div>`;

fs.writeFileSync(OUT, `${head("A lesson · Atlas")}\n${areaPage({ dockCurrent: "Atlas", label: "Atlas", views, current: 0, search: "A lesson, a word…" })}${body}\n${foot(H)}`);
console.log("wrote", OUT, fs.statSync(OUT).size);
