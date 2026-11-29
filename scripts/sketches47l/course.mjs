// 47p · A COURSE'S CONTENTS — the owner (11-29): "the list view matches the model i presented rather adopt it and apply our design
// to it, looks basic". The model kept (numbered sections, lessons inside, done / total) and drawn as the plate draws an atlas's
// contents: each section a plate row with its own isometric drawing, an outlined numeral, one square per lesson; the open
// section's lessons drawn as a route; a progress map of every lesson in the header; the rail: your place, the Playground.
// Run: node scripts/sketches47l/course.mjs docs/sketches/final/project/AtlasCourse.dc.html
import fs from "node:fs";
import { head, foot, mono, MONO, SERIF, btn, REG } from "./common.mjs";
import { areaPage } from "./common2.mjs";
import { iso, hatch } from "./iso.mjs";
const OUT = process.argv[2];
const H = 2280;
const CLAY = REG.III[1], TINT = REG.III[2], LIT = "#3E6B5A";

// ── one small drawing per section (96 × 72), the region's hatch on the right faces ──
function glyph(n) {
  const id = `h${n}`, R = `url(#${id})`;
  const { box, line } = iso(15, 46, 26);
  const b = (x, y, z, h = 1, o = {}) => box(x, y, z, 0.9, 0.9, h, { right: R, sw: 1.3, ...o });
  const parts = {
    1: b(0, 0, 0, 0.4) + b(1, 0, 0, 0.9) + b(2, 0, 0, 1.6),                                       // Foundations: growth, a staircase
    2: [0, 1, 2, 3].map((i) => b(i * 0.95 - 0.6, 0.4, 0, 0.6)).join(""),                         // Arrays: a row
    3: line([0.45, 0.85, 0.5], [1.5, 0.85, 0.5]) + line([1.95, 0.85, 0.5], [2.9, 0.85, 0.5]) + b(-0.5, 0.4, 0, 0.7) + b(1.0, 0.4, 0, 0.7) + b(2.5, 0.4, 0, 0.7), // Linked lists
    4: b(0.8, 0.4, 0, 0.55) + b(0.8, 0.4, 0.6, 0.55) + b(0.8, 0.4, 1.2, 0.55, { top: TINT }),      // Stacks
    5: [0, 1, 2, 3].map((i) => box(i * 0.95 - 0.6, 0.4, 0, 0.9, 0.9, 0.18, { right: "#F4EFE9", left: "#FBF8F4", sw: 1.2 })).join("") + b(0.35 + 0.05, 0.45, 0.18, 0.7) + box(0.4, 0.45, 1.5, 0.8, 0.8, 0.6, { right: R, stroke: CLAY, sw: 1.6 }), // Hashing
    6: line([1.2, 0.4, 1.6], [0.2, 1.4, 0.6]) + line([1.2, 0.4, 1.6], [2.2, -0.6, 0.6]) + b(0.8, 0, 1.2, 0.6) + b(-0.2, 1, 0, 0.6) + b(1.8, -1, 0, 0.6), // Trees
    7: b(0, 0.4, 0, 0.6) + b(1.0, 0.4, 0, 0.6) + b(2.0, 0.4, 0, 0.6) + b(0.5, 0.4, 0.65, 0.6) + b(1.5, 0.4, 0.65, 0.6) + b(1.0, 0.4, 1.3, 0.6, { top: TINT }), // Heaps
    8: line([0.4, 0.4, 0.3], [2.4, -0.6, 0.3]) + line([0.4, 0.4, 0.3], [1.4, 1.6, 0.3]) + line([2.4, -0.6, 0.3], [1.4, 1.6, 0.3]) + line([1.4, 1.6, 0.3], [3.0, 1.0, 0.3]) + b(0, 0, 0, 0.6) + b(2, -1, 0, 0.6) + b(1, 1.2, 0, 0.6) + b(2.6, 0.6, 0, 0.6), // Graphs
    9: [0.3, 0.6, 0.9, 1.2].map((h, i) => b(i * 0.95 - 0.6, 0.4, 0, h)).join(""),                   // Sorting
    10: b(-0.6, 0.4, 0, 0.5, { dash: true, right: "#FFFFFF" }) + b(0.35, 0.4, 0, 1.4, { top: TINT }) + b(1.3, 0.4, 0, 0.8, { dash: true, right: "#FFFFFF" }) + b(2.25, 0.4, 0, 0.6, { dash: true, right: "#FFFFFF" }), // Greedy
    11: line([0, 0.85, 0.2], [1.2, 0.85, 1.0]) + line([1.2, 0.85, 1.0], [2.4, 0.85, 0.2], { dash: "3 3", stroke: CLAY }) + line([1.2, 0.85, 1.0], [2.4, -0.4, 1.0]) + b(-0.4, 0.4, 0, 0.4) + b(0.8, 0.4, 0, 1.0) + b(2.0, 0.4, 0, 0.4, { dash: true, right: "#FFFFFF" }) + b(2.0, -0.85, 0, 1.0), // Backtracking
    12: [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => box(c * 0.95 - 0.6, r * 0.95 - 0.6, 0, 0.9, 0.9, r + c < 3 ? 0.45 : 0.15, { right: r + c < 3 ? R : "#F4EFE9", left: r + c < 3 ? "#FFFFFF" : "#FBF8F4", top: r + c === 2 ? TINT : "#FFFFFF", sw: 1.2 }))).join(""), // DP
  };
  return `<svg aria-hidden="true" viewBox="0 0 96 72" width="96" height="72" style="display: block"><defs>${hatch(id, CLAY, 1.8)}</defs>${parts[n] || ""}</svg>`;
}

const SECTIONS = [
  [1, "Foundations", "How work grows with the input; memory and pointers; recursion.", 4, 4, 30],
  [2, "Arrays and strings", "Two pointers, sliding windows, prefix sums, in-place moves.", 6, 10, 70],
  [3, "Linked lists", "Nodes and next pointers; reversing, merging, finding the middle.", 0, 6, 40],
  [4, "Stacks and queues", "Last in first out, first in first out, and the monotonic stack.", 2, 7, 45],
  [5, "Hashing", "Turning a key into a slot: lookups, counting, sets, collisions.", 1, 5, 35],
  [6, "Trees", "Roots and children; walks in every order; binary search trees.", 0, 8, 60],
  [7, "Heaps", "The smallest on top, always; the top k; merging sorted streams.", 0, 6, 40],
  [8, "Graphs", "Things joined by edges; breadth and depth first; shortest paths.", 0, 13, 95],
  [9, "Sorting and searching", "Merge, quick and counting sorts; binary search on anything.", 0, 8, 55],
  [10, "Greedy choices", "Take the best step now — when that's right and when it isn't.", 0, 3, 25],
  [11, "Backtracking", "Choose, explore, un-choose: permutations, subsets, N-queens.", 0, 4, 35],
  [12, "Dynamic programming", "Remember the answers to smaller questions; tables and choices.", 0, 8, 70],
];
const LESSONS5 = [["How a table finds anything", 6, "walked"], ["Putting a key away", 7, "here"], ["Two sums in one pass", 6, "ahead"], ["Counting with a table", 5, "ahead"], ["Sets: keys with no values", 5, "ahead"]];
const total = SECTIONS.reduce((a, s) => a + s[4], 0), done = SECTIONS.reduce((a, s) => a + s[3], 0);
const sq = (state, size = 12) => `<span style="width: ${size}px; height: ${size}px; box-sizing: border-box; border-radius: 3px; border: 1.5px ${state === "ahead" ? "dashed" : "solid"} #1B1B1B; background: ${state === "done" ? LIT : state === "here" ? CLAY : "#FFFFFF"}"></span>`;
const states = (n, d, isHere) => Array.from({ length: n }, (_, i) => (i < d ? "done" : isHere && i === d ? "here" : "ahead"));

// ── the header: the course, the map of every lesson, where you are ──
const progressMap = `<div role="img" aria-label="${done} of ${total} lessons done; you are on section 05, lesson 2" style="display: flex; flex-wrap: wrap; gap: 10px 14px">${SECTIONS.map(([n, , , d, all]) => `<span style="display: inline-flex; flex-direction: column; gap: 4px"><span style="${MONO}; font-size: 9px; font-weight: 700; color: ${n === 5 ? CLAY : "#55504C"}">${String(n).padStart(2, "0")}</span><span style="display: inline-flex; gap: 3px">${states(all, d, n === 5).map((s) => sq(s, 10)).join("")}</span></span>`).join("")}</div>`;
const header = `<header style="display: flex; flex-wrap: wrap; gap: 18px 28px; align-items: flex-end; padding-bottom: 20px; border-bottom: 1.5px solid #1B1B1B">
<div style="flex: 1 1 600px; min-width: 0; display: flex; flex-direction: column; gap: 12px">
${mono(`COURSE · 12 SECTIONS · ${total} LESSONS · PL. III ALGORITHMS`, CLAY)}
<h1 style="margin: 0; ${SERIF}; font-weight: 400; font-size: 60px; line-height: .95">Data structures and algorithms</h1>
<p style="margin: 0; max-width: 640px; font-size: 18px; line-height: 1.5">Every idea the coding rounds lean on, one short lesson at a time: a drawing that changes one thing per step, the words for it, and the code that does it.</p>
${progressMap}
<span style="${MONO}; font-size: 10px; font-weight: 700; letter-spacing: .12em; color: #55504C">${done} OF ${total} LESSONS DONE · A LESSON IS DONE WHEN YOU’VE WALKED ITS STEPS</span></div>
<div style="display: flex; flex-direction: column; gap: 8px; align-items: stretch">${btn("Continue · Putting a key away →", { ink: true, shadow: CLAY })}${btn("Every course")}</div>
</header>`;

// ── the open section's lessons as a route, then their rows ──
const route = (() => {
  const xs = LESSONS5.map((_, i) => 40 + i * 205);
  return `<svg role="img" aria-label="Section 05's lessons as a route: the first walked, Putting a key away where you are, three ahead" viewBox="0 0 900 96" width="100%" style="display: block; min-width: 620px">
<path d="M40 40 L860 40" stroke="#1B1B1B" stroke-width="14" stroke-linecap="round"></path><path d="M40 40 L296 40" stroke="${LIT}" stroke-width="8" stroke-linecap="round"></path><path d="M296 40 L860 40" stroke="#F4EFE9" stroke-width="8" stroke-linecap="round"></path>
${LESSONS5.map(([t, , s], i) => `<g><circle cx="${xs[i]}" cy="40" r="${s === "here" ? 15 : 11}" fill="${s === "walked" ? LIT : s === "here" ? CLAY : "#FFFFFF"}" stroke="#1B1B1B" stroke-width="2"></circle>${s === "walked" ? `<path d="M${xs[i] - 5} 40 l3.5 3.5 7-8" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"></path>` : ""}<text x="${xs[i]}" y="80" text-anchor="${i === 0 ? "start" : i === LESSONS5.length - 1 ? "end" : "middle"}" dx="${i === 0 ? -12 : i === LESSONS5.length - 1 ? 12 : 0}" font-family="Instrument Serif, Georgia, serif" font-size="16" fill="#1B1B1B">${t}</text></g>`).join("")}
</svg>`;
})();
const lessonRows = LESSONS5.map(([t, steps, s], i) => `<li style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; padding: 10px 0; border-top: 1px solid #E6DED8">
<span style="${MONO}; font-size: 10px; font-weight: 700; color: ${s === "here" ? CLAY : "#55504C"}; flex: 0 0 48px">05.${i + 1}</span>
<a href="AtlasLesson.dc.html" style="flex: 1 1 240px; ${SERIF}; font-size: 21px; color: #1B1B1B; text-decoration: none">${t}</a>
<span style="display: inline-flex; gap: 3px">${Array.from({ length: steps }, (_, k) => sq(s === "walked" ? "done" : s === "here" ? (k < 4 ? "done" : k === 4 ? "here" : "ahead") : "ahead", 9)).join("")}</span>
<span style="flex: 0 0 120px; ${MONO}; font-size: 9.5px; font-weight: 700; color: ${s === "walked" ? LIT : s === "here" ? CLAY : "#55504C"}">${s === "walked" ? "DONE" : s === "here" ? "STEP 5 OF 7" : `${steps} STEPS · ${steps + 1} MIN`}</span>
${s === "here" ? btn("Continue →", { ink: true }) : ""}</li>`).join("");

const row = ([n, t, line, d, all, min]) => {
  const open = n === 5;
  const numeral = `<span aria-hidden="true" style="flex: 0 0 44px; ${SERIF}; font-size: 40px; line-height: 1; color: transparent; -webkit-text-stroke: 1.2px ${open ? CLAY : "#1B1B1B"}">${String(n).padStart(2, "0")}</span>`;
  const tile = `<span style="flex: 0 0 auto; width: 104px; height: 80px; box-sizing: border-box; border: 1.5px solid #1B1B1B; border-radius: 12px; background: ${open ? TINT : "#FBF8F4"}; display: flex; align-items: center; justify-content: center; ${open ? `box-shadow: 3px 3px 0 ${CLAY};` : ""}">${glyph(n)}</span>`;
  const head = `<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px 18px; padding: 14px 18px; ${open ? `background: ${TINT}; box-shadow: inset 4px 0 0 ${CLAY};` : ""}">
${tile}${numeral}
<span style="flex: 1 1 260px; min-width: 0; display: flex; flex-direction: column; gap: 4px"><a href="#top" style="${SERIF}; font-size: 28px; line-height: 1.05; color: #1B1B1B; text-decoration: none">${t}</a><span style="font-size: 14px; color: #3F3A36; line-height: 1.45">${line}</span><span style="${MONO}; font-size: 9.5px; font-weight: 700; color: #55504C">${all} LESSONS · ABOUT ${min} MIN</span></span>
<span style="flex: 0 0 auto; display: flex; flex-direction: column; align-items: flex-end; gap: 6px"><span style="display: inline-flex; gap: 3px; flex-wrap: wrap; max-width: 180px; justify-content: flex-end">${states(all, d, open).map((s) => sq(s)).join("")}</span><span style="${MONO}; font-size: 11px; font-weight: 700; color: ${d === all ? LIT : open ? CLAY : "#55504C"}">${d === all ? "DONE · " : ""}${d} / ${all}</span></span>
<span aria-hidden="true" style="flex: 0 0 auto; width: 34px; height: 34px; box-sizing: border-box; border: 1.5px solid #1B1B1B; border-radius: 9px; background: #FFFFFF; display: inline-flex; align-items: center; justify-content: center; font-weight: 800; ${open ? "transform: rotate(90deg);" : ""}">›</span></div>`;
  const body = open ? `<div style="padding: 4px 18px 16px 18px; border-top: 1px solid #E0D6CF; background: #FFFFFF"><div style="overflow-x: auto; margin: 6px -6px 2px">${route}</div><ol style="list-style: none; margin: 0; padding: 0">${lessonRows}</ol></div>` : "";
  return `<li style="border-top: ${n === 1 ? "0" : "1.5px solid #1B1B1B"}">${head}${body}</li>`;
};
const contents = `<section aria-label="The contents" style="background: #FFFFFF; border: 1.5px solid #1B1B1B; border-radius: 18px; box-shadow: 5px 5px 0 #1B1B1B; overflow: hidden">
<div style="padding: 9px 16px; border-bottom: 1.5px solid #1B1B1B; background: #FBF8F4; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px">${mono("THE CONTENTS · 12 SECTIONS IN ORDER")}${mono("START ANYWHERE · NOTHING IS LOCKED", "#55504C")}</div>
<ol style="list-style: none; margin: 0; padding: 0">${SECTIONS.map(row).join("")}</ol></section>`;

// ── the rail ──
const railCard = (title, body, shadow = "#1B1B1B") => `<section style="background: #FFFFFF; border: 1.5px solid #1B1B1B; border-radius: 18px; box-shadow: 5px 5px 0 ${shadow}; overflow: hidden"><div style="padding: 9px 16px; border-bottom: 1.5px solid #1B1B1B; background: #FBF8F4; display: flex; justify-content: space-between; gap: 8px">${mono(title)}</div><div style="padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 10px">${body}</div></section>`;
const rail = `<aside aria-label="About this course" style="flex: 1 1 290px; min-width: 0; max-width: 340px; display: flex; flex-direction: column; gap: 18px">
${railCard("YOUR PLACE", `<span style="${MONO}; font-size: 9.5px; font-weight: 700; color: ${CLAY}">05 HASHING · LESSON 2 · STEP 5 OF 7</span><span style="${SERIF}; font-size: 26px; line-height: 1.05">Putting a key away</span><span style="font-size: 13.5px; color: #3F3A36">Next up: two keys, one slot — a collision.</span><span style="display: inline-flex; gap: 3px">${[0, 1, 2, 3, 4, 5, 6].map((k) => sq(k < 4 ? "done" : k === 4 ? "here" : "ahead", 11)).join("")}</span>${btn("Continue →", { ink: true, shadow: CLAY })}`, CLAY)}
${railCard("PRACTISE AS YOU GO · THE PLAYGROUND", `<span style="font-size: 14px; line-height: 1.45">Each section has two problems in the Playground. Hashing’s:</span><a href="Playground.dc.html" style="display: flex; justify-content: space-between; gap: 8px; padding: 8px 0; border-top: 1px solid #E6DED8; text-decoration: none; color: #1B1B1B"><b style="font-size: 14px">Pair to target</b><span style="${MONO}; font-size: 10px; font-weight: 700; color: ${LIT}">EASY · ATTEMPTED</span></a><a href="Playground.dc.html" style="display: flex; justify-content: space-between; gap: 8px; padding: 8px 0; border-top: 1px solid #E6DED8; text-decoration: none; color: #1B1B1B"><b style="font-size: 14px">Group the anagrams</b><span style="${MONO}; font-size: 10px; font-weight: 700; color: #A16C1A">MEDIUM · NEW</span></a>`, "#2F6B7A")}
${railCard("THE WORDS IT TEACHES", `<span style="font-size: 14px; line-height: 1.45">Every lesson links the Gazetteer entries it explains — 64 in this course.</span><span style="display: flex; flex-wrap: wrap; gap: 6px">${["hash map", "two pointers", "stack", "binary search", "heap", "graph"].map((w) => `<a href="Gazetteer.dc.html" style="display: inline-flex; align-items: center; min-height: 32px; padding: 0 10px; border-radius: 9px; border: 1.5px solid #1B1B1B; ${SERIF}; font-size: 16px; color: #1B1B1B; text-decoration: none">${w}</a>`).join("")}</span>`)}
${railCard("OTHER COURSES", `<a href="#top" style="display: flex; flex-direction: column; gap: 3px; text-decoration: none; color: #1B1B1B"><span style="${SERIF}; font-size: 22px">From silicon to software</span><span style="${MONO}; font-size: 9.5px; font-weight: 700; color: #55504C">8 SECTIONS · 108 LESSONS · PL. I → VIII</span></a>`)}
</aside>`;

const views = [["Courses", "AtlasCourse.dc.html"], ["Gazetteer", "GazetteerIndex.dc.html"], ["Library", "Library.dc.html"]];
const body = `<div style="max-width: 1180px; margin: 0 auto; padding: 22px 24px 0; box-sizing: border-box"><p style="margin: 0; font-size: 13px; color: #55504C">${mono("47P · A COURSE'S CONTENTS · PROPOSAL · EXAMPLE DATA", "#55504C")} The owner’s model — numbered sections, lessons inside, done / total — drawn as the plate draws an atlas’s contents.</p></div>
<div style="max-width: 1180px; margin: 0 auto; padding: 18px 24px 64px; box-sizing: border-box; display: flex; flex-direction: column; gap: 26px">
${header}
<div style="display: flex; flex-wrap: wrap; gap: 26px; align-items: flex-start"><div style="flex: 2 1 620px; min-width: 0">${contents}</div>${rail}</div>
</div>`;

fs.writeFileSync(OUT, `${head("A course · Atlas")}\n${areaPage({ dockCurrent: "Atlas", label: "Atlas", views, current: 0, search: "A lesson, a word…" })}${body}\n${foot(H)}`);
console.log("wrote", OUT, fs.statSync(OUT).size, "lessons", total, "done", done);
