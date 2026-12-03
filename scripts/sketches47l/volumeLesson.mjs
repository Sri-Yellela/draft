// 47t · D210 P1 · A VOLUME I LESSON — the owner's words (12-02): "when i click on a lesson its taking me to a gazeteer page with
// a bland definition and not an actual lesson … each lesson should be part of a course and path that completes the picture and
// in place is also part of a bigger picture fitting together". The SAME frame as the approved course lesson (AtlasLesson): the
// course outline on the left — here Volume I's eight regions, the current region open with its lessons — and the lesson head
// (Volume › region › lesson k of n, the plate chip, what it teaches, ← / → the region's lessons either side). The body is what
// a Volume lesson holds today, in order: what you'll learn (its goal + "by the end you can explain"), where it sits (Needs ·
// Opens, each a LESSON), the lesson as ordered steps (its curated Read / Watch material, numbered, each ticked when opened), the
// worked example (its build), and onward (practise it · the Gazetteer · the next lesson), then Go deeper (the optional links).
// Real data: lesson o3 of "From silicon to software" (content/learn/silicon-to-software.json, d117-data.json).
// ⭐ 47t (owner 12-02: "use the drop down menu for the lesson navigation since there are so many" · "courses should be part of
// the top bar"): the outline column is gone — the same outline is the lesson DROP-DOWN in the head (drawn open, beside ← / →),
// and the bar reads Your map · Courses · Library · Gazetteer with Courses lit (the lesson lives in its course).
// Run: node scripts/sketches47l/volumeLesson.mjs docs/sketches/final/project/AtlasVolumeLesson.dc.html
import fs from "node:fs";
import { head, foot, mono, MONO, SERIF, btn, plChip, dotted, REG } from "./common.mjs";
import { areaPage } from "./common2.mjs";
const OUT = process.argv[2];
const H = 2050;
const INK = REG.IV[1], TINT = REG.IV[2];
const GREEN = "#3E6B5A", PLAY = "#2F6B7A";

// ── the outline: Volume I's eight regions (lessons done / total), Region IV open, lesson 3 current ──
const REGIONS = [["I", "Foundations", 11, 11], ["II", "The physical machine", 6, 14], ["III", "Algorithms and theory", 3, 11],
  ["IV", "Systems, networks and radio", 2, 18, ["Processes, scheduling and virtual memory", "Files and file systems", "Concurrency: threads, locks and async",
    "Linux in depth", "Virtual machines, containers and the cloud", "How the internet works", "DNS, HTTP and TLS", "The web: browsers, HTML, CSS and JavaScript",
    "Signals, sampling and the Fourier transform", "How radio waves carry data", "Wi-Fi, Bluetooth and cellular networks", "Satellite navigation and specialty radios",
    "Software-defined radio and the RF chain", "Optical networks: how light carries the internet", "SQL and the relational model", "Inside a database",
    "Distributed systems", "System design: how big apps are built"]],
  ["V", "Security and money", 0, 11], ["VI", "Languages and media", 0, 5], ["VII", "Computing in the physical world", 0, 23], ["VIII", "Intelligence", 0, 15]];
const CUR = 2;
const outline = `<div aria-label="The course" data-lesson-jump-panel="" style="position: absolute; top: calc(100% + 10px); right: 0; z-index: 2; width: 310px; display: flex; flex-direction: column; gap: 12px; padding: 12px; background: #FFFFFF; border: 1.5px solid #1B1B1B; border-radius: 18px; box-shadow: 6px 6px 0 #1B1B1B">
<div style="background: #FFFFFF; border: 1.5px solid #1B1B1B; border-radius: 16px; overflow: hidden">
<div style="padding: 10px 14px; border-bottom: 1.5px solid #1B1B1B; background: #FBF8F4; display: flex; justify-content: space-between; align-items: baseline; gap: 8px"><span style="${SERIF}; font-size: 21px">From silicon to software</span>${mono("108 LESSONS", "#55504C", 9.5)}</div>
<ol style="list-style: none; margin: 0; padding: 4px 0">${REGIONS.map(([n, t, d, all, lessons]) => {
    const open = !!lessons;
    const row = `<a href="#top" style="display: flex; align-items: center; gap: 10px; min-height: 38px; padding: 0 14px; text-decoration: none; color: #1B1B1B; ${open ? `background: ${TINT}; box-shadow: inset 3px 0 0 ${INK};` : ""}"><span aria-hidden="true" style="flex: 0 0 34px; ${SERIF}; font-size: 20px; line-height: 1; color: transparent; -webkit-text-stroke: 1px ${open ? INK : "#1B1B1B"}">${n}</span><span style="flex: 1 1 auto; font-size: 14px; font-weight: ${open ? 800 : 600}">${t}</span><span style="display: inline-flex; flex-wrap: wrap; justify-content: flex-end; max-width: 64px; gap: 2px">${Array.from({ length: all }, (_, k) => `<span style="width: 6px; height: 6px; border-radius: 2px; border: 1px ${k < d ? "solid" : "dashed"} #1B1B1B; background: ${k < d ? GREEN : open && k === CUR ? INK : "#FFFFFF"}"></span>`).join("")}</span></a>`;
    const sub = open ? `<ol style="list-style: none; margin: 0; padding: 2px 0 6px">${lessons.map((l, i) => `<li><a href="#top" style="display: flex; align-items: center; gap: 9px; min-height: 32px; padding: 0 14px 0 38px; text-decoration: none; color: #1B1B1B; font-size: 13.5px; ${i === CUR ? "font-weight: 800" : ""}"><span aria-hidden="true" style="flex: 0 0 auto; width: 10px; height: 10px; border-radius: 3px; border: 1.5px ${i < CUR ? "solid" : i === CUR ? "solid" : "dashed"} #1B1B1B; background: ${i < CUR ? GREEN : i === CUR ? INK : "#FFFFFF"}"></span>${l}</a></li>`).join("")}</ol>` : "";
    return `<li>${row}${sub}</li>`;
  }).join("")}</ol></div>
<p style="margin: 0; font-size: 12.5px; color: #55504C; line-height: 1.45">A lesson is done when you’ve opened its steps and saved its build; one square per lesson.</p>
</div>`;

// ── the head: Volume › region › lesson k of n ──
const lessonHead = `<header style="display: flex; flex-wrap: wrap; gap: 12px 20px; align-items: flex-end; padding-bottom: 14px; border-bottom: 1.5px solid #1B1B1B">
<div style="flex: 1 1 420px; min-width: 0; display: flex; flex-direction: column; gap: 8px">${mono("VOLUME I · IV SYSTEMS, NETWORKS AND RADIO · LESSON 3 OF 18", INK)}
<h1 style="margin: 0; ${SERIF}; font-weight: 400; font-size: 52px; line-height: .98">Concurrency: threads, locks and async</h1>
<div style="display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; font-size: 13.5px; color: #3F3A36">${plChip("IV")}<span>teaches ${dotted("race condition")}, ${dotted("mutex and lock")}, ${dotted("deadlock")}, ${dotted("async and await")}</span><span style="color: #6F6964">·</span><span>2 steps · a build</span></div></div>
<div style="position: relative; display: flex; flex-wrap: wrap; gap: 8px; align-items: center">${btn("IV · lesson 3 of 18 ▴", { ink: true })}${btn("← Lesson 2")}${btn("Lesson 4 →")}${outline}</div></header>`;

// ── what you'll learn + where it sits ──
const learn = `<section aria-label="What you'll learn" style="background: #FFFFFF; border: 1.5px solid #1B1B1B; border-radius: 18px; box-shadow: 5px 5px 0 ${INK}; padding: 18px 20px; display: flex; flex-direction: column; gap: 12px">
${mono("WHAT YOU’LL LEARN", INK, 10.5)}
<p style="margin: 0; ${SERIF}; font-size: 28px; line-height: 1.15">Doing many things at once without corrupting data: the source of the hardest bugs in computing.</p>
<div style="display: flex; flex-direction: column; gap: 6px">${mono("BY THE END YOU CAN EXPLAIN", "#55504C", 9.5)}
<ul style="margin: 0; padding: 0 0 0 18px; font-size: 15.5px; line-height: 1.6">${["What a race condition and a deadlock are", "How a mutex stops two threads from clashing", "The difference between concurrency, parallelism and async code"].map((t) => `<li>${t}</li>`).join("")}</ul></div>
</section>`;

const lessonLink = (title, roman, where) => `<a href="#top" style="display: flex; flex-direction: column; gap: 3px; padding: 10px 12px; border: 1.5px solid #1B1B1B; border-radius: 12px; background: #FFFFFF; text-decoration: none; color: #1B1B1B; min-width: 0"><span style="display: flex; align-items: center; gap: 8px">${plChip(roman, "#top")}<span style="font-size: 14.5px; font-weight: 800">${title}</span></span><span style="font-size: 12.5px; color: #55504C">${where}</span></a>`;
const sits = `<section aria-label="Where it sits" style="display: flex; flex-wrap: wrap; gap: 14px">
<div style="flex: 1 1 260px; min-width: 0; display: flex; flex-direction: column; gap: 8px">${mono("NEEDS · BEFORE THIS", "#55504C", 9.5)}${lessonLink("Processes, scheduling and virtual memory", "IV", "Region IV · lesson 1")}</div>
<div style="flex: 2 1 360px; min-width: 0; display: flex; flex-direction: column; gap: 8px">${mono("OPENS · IT LEADS TO", "#55504C", 9.5)}<div style="display: flex; flex-wrap: wrap; gap: 10px">${lessonLink("Distributed systems", "IV", "Region IV · lesson 17")}${lessonLink("Real-time operating systems", "VII", "Region VII · lesson 3")}</div></div>
</section>`;

// ── the lesson: its material as ordered steps ──
const STEPS = [
  ["READ", "Operating Systems: Three Easy Pieces, part 2 (concurrency)", "Remzi and Andrea Arpaci-Dusseau · free online", "Book · free", true],
  ["WATCH", "Concurrency Is Not Parallelism", "Rob Pike", "Video", false],
];
const step = ([type, title, by, src, opened], i) => `<li style="display: flex; align-items: stretch; gap: 0; border: 1.5px solid #1B1B1B; border-radius: 14px; background: #FFFFFF; overflow: hidden">
<span aria-hidden="true" style="flex: 0 0 64px; display: flex; align-items: center; justify-content: center; border-right: 1.5px solid #1B1B1B; background: ${opened ? TINT : "#FBF8F4"}; ${SERIF}; font-size: 34px; color: transparent; -webkit-text-stroke: 1.2px ${INK}">0${i + 1}</span>
<span style="flex: 1 1 auto; min-width: 0; padding: 12px 14px; display: flex; flex-direction: column; gap: 4px">${mono(type, INK, 9.5)}<span style="font-size: 17px; font-weight: 800; line-height: 1.3">${title}</span><span style="font-size: 13px; color: #55504C">${by} · ${src}</span></span>
<span style="flex: 0 0 auto; display: flex; flex-direction: column; justify-content: center; align-items: flex-end; gap: 6px; padding: 12px 14px">${btn("Open ↗")}<span style="display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; color: #3F3A36"><span aria-hidden="true" style="width: 10px; height: 10px; border-radius: 3px; border: 1.5px ${opened ? "solid" : "dashed"} #1B1B1B; background: ${opened ? GREEN : "#FFFFFF"}"></span>${opened ? "Opened" : "Not opened yet"}</span></span></li>`;
const material = `<section aria-label="The lesson" style="display: flex; flex-direction: column; gap: 10px">
<div style="display: flex; justify-content: space-between; align-items: baseline; gap: 10px; flex-wrap: wrap">${mono("THE LESSON · IN ORDER", "#1B1B1B", 10.5)}<span style="font-size: 13px; color: #55504C">1 of 2 opened</span></div>
<ol style="list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px">${STEPS.map(step).join("")}</ol>
<p style="margin: 0; padding: 10px 14px; border: 1.5px dashed #1B1B1B; border-radius: 12px; background: #FBF8F4; font-size: 13.5px; color: #3F3A36">${mono("WALK-THROUGH COMING", "#55504C", 9.5)} This lesson’s drawn, step-by-step walk-through is being written; until then its steps are the material above, in order.</p>
</section>`;

// ── the worked example: the build ──
const build = `<section aria-label="Worked example" style="background: #FFFFFF; border: 1.5px solid #1B1B1B; border-radius: 18px; box-shadow: 5px 5px 0 #1B1B1B; overflow: hidden">
<div style="padding: 9px 16px; border-bottom: 1.5px solid #1B1B1B; background: #FBF8F4; display: flex; justify-content: space-between; gap: 8px">${mono("WORKED EXAMPLE · BUILD IT")}${mono("03 · TRY", INK)}</div>
<div style="padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 10px">
<h2 style="margin: 0; ${SERIF}; font-weight: 400; font-size: 30px; line-height: 1.05">Create a race condition, then fix it</h2>
<p style="margin: 0; font-size: 15.5px; line-height: 1.55">Two threads incrementing one counter, then add a lock.</p>
<div style="display: flex; flex-wrap: wrap; gap: 10px">${btn("Save your build", { ink: true })}<span style="align-self: center; font-size: 13px; color: #55504C">A link to your code — a repo, a gist or a notebook.</span></div>
</div></section>`;

// ── onward + go deeper ──
const onward = `<section aria-label="Onward" style="display: flex; flex-direction: column; gap: 10px">${mono("ONWARD")}
<div style="display: flex; flex-wrap: wrap; gap: 12px">
<a href="Playground.dc.html" style="flex: 1 1 260px; display: flex; align-items: stretch; border: 1.5px solid #1B1B1B; border-radius: 14px; background: #FFFFFF; box-shadow: 4px 4px 0 ${PLAY}; text-decoration: none; color: #1B1B1B; overflow: hidden"><span style="flex: 1 1 auto; padding: 12px 14px; display: flex; flex-direction: column; gap: 4px">${mono("PRACTISE IT IN THE PLAYGROUND", PLAY, 9.5)}<span style="${SERIF}; font-size: 24px">Problems on this lesson</span><span style="font-size: 13px; color: #3F3A36">In the Playground</span></span><span aria-hidden="true" style="flex: 0 0 auto; display: flex; align-items: center; padding: 0 14px; border-left: 1.5px solid #1B1B1B; background: ${PLAY}; color: #FFFFFF; ${MONO}; font-size: 11px; font-weight: 700">GO →</span></a>
<a href="Gazetteer.dc.html" style="flex: 1 1 260px; display: flex; flex-direction: column; gap: 4px; padding: 12px 14px; border: 1.5px solid #1B1B1B; border-radius: 14px; background: #FFFFFF; box-shadow: 4px 4px 0 #1B1B1B; text-decoration: none; color: #1B1B1B">${mono("LOOK IT UP IN THE GAZETTEER", "#1B1B1B", 9.5)}<span style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px">${["race condition", "mutex and lock", "deadlock", "async and await"].map((w) => `<span style="font-size: 13px; font-weight: 700; padding: 3px 8px; border: 1.5px solid #1B1B1B; border-radius: 7px">${w}</span>`).join("")}</span></a>
<a href="#top" style="flex: 1 1 200px; display: flex; flex-direction: column; gap: 4px; padding: 12px 14px; border: 1.5px solid #1B1B1B; border-radius: 14px; background: #FFFFFF; box-shadow: 4px 4px 0 ${GREEN}; text-decoration: none; color: #1B1B1B">${mono("NEXT LESSON", GREEN, 9.5)}<span style="${SERIF}; font-size: 24px">Linux in depth</span><span style="font-size: 13px; color: #3F3A36">Lesson 4 of 18</span></a>
</div></section>`;
const deeper = `<section aria-label="Go deeper" style="display: flex; flex-direction: column; gap: 8px">${mono("GO DEEPER · OPTIONAL", "#55504C")}
<ul style="list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px">
<li><a href="#top" style="display: flex; flex-wrap: wrap; gap: 4px 10px; align-items: baseline; padding: 8px 0; border-bottom: 1px solid #E0D6CF; text-decoration: none; color: #1B1B1B">${mono("READ", INK, 9.5)}<span style="font-size: 15px; font-weight: 700">The Little Book of Semaphores</span><span style="font-size: 13px; color: #55504C">Allen Downey · free</span><span aria-hidden="true" style="margin-left: auto">↗</span></a></li>
</ul></section>`;

const views = [["Your map", "Home.dc.html"], ["Courses", "AtlasCourse.dc.html"], ["Library", "Library.dc.html"], ["Gazetteer", "GazetteerIndex.dc.html"]];
const body = `<div style="max-width: 1180px; margin: 0 auto; padding: 22px 24px 0; box-sizing: border-box"><p style="margin: 0; font-size: 13px; color: #55504C">${mono("47T · D210 P1 · A VOLUME I LESSON · PROPOSAL · REAL DATA (LESSON o3)", "#55504C")} A map lesson opens a lesson in its course (/atlas/courses/silicon-to-software/o3), not a Gazetteer entry. The lesson drop-down (drawn open) holds the volume’s eight regions, the current one open with its lessons; ← / → step through the region. Below: the lesson’s own material in order, its build, and where it leads.</p></div>
<div style="max-width: 1180px; margin: 0 auto; padding: 18px 24px 64px; box-sizing: border-box; display: flex; flex-wrap: wrap; gap: 26px; align-items: flex-start">
<div style="flex: 1 1 640px; min-width: 0; display: flex; flex-direction: column; gap: 20px">
${lessonHead}
${learn}
${sits}
${material}
${build}
${onward}
${deeper}
</div></div>`;

fs.writeFileSync(OUT, `${head("A Volume I lesson · Atlas")}\n${areaPage({ dockCurrent: "Atlas", label: "Atlas", views, current: 1, search: "A lesson, a word…" })}${body}\n${foot(H)}`);
console.log("wrote", OUT, fs.statSync(OUT).size);
