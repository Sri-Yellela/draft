// 47p · YOUR PROFILE AS A RÉSUMÉ YOU EDIT IN PLACE — the owner (11-29): "i dont like the layout to start with, and the older
// resume like experince style is to be retained, an idea is to have sections that can be edited inline. like how we do with our
// resumes, each section can be edited without having to seperate them and label each, and for that they should be self
// explanatory and be pieces that fit together(figuratively)". One sheet, read top to bottom like the person's résumé: the head,
// the summary, the experience (the retained style — a logo tile, the role bold, the company, dates · length · place, bullets
// with the skills in bold), the skills, the projects, the schooling. No section labels, no numbers: each piece says what it is by
// its shape. Any piece opens in place to edit (one is drawn open); between pieces, a quiet "add" seam. Who can see it: one
// control at the top. Only-you things sit under the sheet, folded.
// 47p (later, owner 11-29: "now try to integrate the idea of passport into the profile design sort of best of both and show me"):
// the sheet stays (one document, pieces edited in place, the retained experience style, no labels) and takes the passport where it
// carries meaning — the head IS the identity page (photo square, printed fields, the machine-readable line), who sees it IS the
// visa stamp on it, the road so far leads into the roles, each role carries its entry stamp (dates · place), an added skill is
// stamped with its day, the sheet's edge is the passport's guilloche.
// Run: node scripts/sketches47l/profile.mjs docs/sketches/final/project/YourProfile.dc.html
import fs from "node:fs";
import { head, foot, mono, MONO, SERIF, btn } from "./common.mjs";
import { areaPage, RAMP } from "./common2.mjs";
const OUT = process.argv[2];
const H = 1900;
const V = RAMP.V, CLAY = "#C2593A";
const b = (t) => `<b style="font-weight: 800">${t}</b>`;

// ── the bar above the sheet: who can see it (one control), the public view, the source ──
const seg = (opts, on) => `<span role="group" aria-label="Who can see your profile" style="display: inline-flex; border: 1.5px solid #1B1B1B; border-radius: 10px; overflow: hidden; background: #FFFFFF">${opts.map((o, i) => `<button type="button" aria-pressed="${i === on}" style="all: unset; cursor: pointer; padding: 0 12px; min-height: 38px; display: inline-flex; align-items: center; font-weight: 800; font-size: 13px; ${i ? "border-left: 1.5px solid #1B1B1B;" : ""} background: ${i === on ? V[7] : "#FFFFFF"}; color: ${i === on ? "#FFFFFF" : "#1B1B1B"}">${o}</button>`).join("")}</span>`;
const bar = `<div style="display: flex; flex-wrap: wrap; gap: 10px 16px; align-items: center; justify-content: space-between">
<span style="font-size: 13.5px; color: #3F3A36">Your profile is your passport: one page, read like your résumé. Click anything on it to change it.</span>
<div style="display: flex; gap: 8px">${btn("View as the public")}${btn("Share link")}</div></div>`;

const source = `<div style="display: flex; flex-wrap: wrap; gap: 8px 14px; align-items: center; font-size: 13px; color: #3F3A36"><span style="${MONO}; font-size: 9.5px; font-weight: 700; color: #55504C">BUILT FROM MAYA_CHEN.PDF · READ 11-08</span><a href="#top" style="color: #1B1B1B; font-weight: 700">Replace résumé</a><span style="color: #6F6964">·</span><a href="#top" style="color: #1B1B1B; font-weight: 700">Open in the editor</a></div>`;

// ── a piece: a block of the sheet with a hover outline and its own edit affordance; `open` draws it in place, editing ──
const piece = (inner, { hover = false, open = false } = {}) => `<div style="position: relative; padding: 18px 26px; margin: 0 -12px; border-radius: 12px; ${open ? `background: #FFFFFF; outline: 2px solid ${V[7]}; box-shadow: 4px 4px 0 ${V[7]};` : hover ? "outline: 1.5px dashed #1B1B1B; background: #FDFBF8;" : ""}">${hover ? `<span style="position: absolute; top: 10px; right: 12px; display: inline-flex; gap: 6px"><span style="${MONO}; font-size: 10px; font-weight: 700; padding: 4px 8px; border: 1.5px solid #1B1B1B; border-radius: 7px; background: #FFFFFF">✎ EDIT</span></span>` : ""}${inner}</div>`;
const seam = (t) => `<div aria-hidden="false" style="display: flex; align-items: center; gap: 10px; margin: 2px 0"><span style="flex: 1 1 auto; border-top: 1.5px dashed #D9CEC4"></span><a href="#top" style="${MONO}; font-size: 10px; font-weight: 700; letter-spacing: .08em; color: #6F6964; text-decoration: none; padding: 3px 8px; border: 1px dashed #D9CEC4; border-radius: 7px">+ ${t}</a><span style="flex: 1 1 auto; border-top: 1.5px dashed #D9CEC4"></span></div>`;

// the head: photo, name, headline, place · open to · links
// the guilloche: the passport's security lines, drawn in Region V's tints
const guilloche = (w, h, id) => `<svg aria-hidden="true" viewBox="0 0 ${w} ${h}" width="100%" height="${h}" preserveAspectRatio="none" style="position: absolute; inset: 0; width: 100%; height: 100%"><defs><pattern id="${id}" width="60" height="18" patternUnits="userSpaceOnUse"><path d="M0 9 C 15 0, 15 18, 30 9 S 45 0, 60 9" fill="none" stroke="${V[2]}" stroke-width="1"></path><path d="M0 13 C 15 4, 15 22, 30 13 S 45 4, 60 13" fill="none" stroke="${V[1]}" stroke-width="1"></path></pattern></defs><rect width="100%" height="100%" fill="url(#${id})"></rect></svg>`;
const printed = (k, v, w = "1 1 150px") => `<span style="flex: ${w}; min-width: 0; display: flex; flex-direction: column; gap: 3px; border-bottom: 1px solid ${V[3]}; padding-bottom: 6px">${mono(k, V[7], 9)}<span style="${MONO}; font-size: 13.5px; font-weight: 700; letter-spacing: .04em">${v}</span></span>`;
// the visa stamp: who sees this page — the round eye stamp, its three choices under it
const visa = `<div style="flex: 0 0 auto; display: flex; flex-direction: column; align-items: center; gap: 10px">
<span aria-hidden="true" style="width: 128px; height: 128px; box-sizing: border-box; border-radius: 50%; border: 3px double ${V[7]}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; transform: rotate(-7deg); color: ${V[7]}; background: rgba(255,255,255,.7)">
<span style="${MONO}; font-size: 8.5px; font-weight: 700; letter-spacing: .14em">VISA · SEEN BY</span><span style="width: 34px; height: 34px; border-radius: 50%; border: 2px solid ${V[7]}; display: inline-flex; align-items: center; justify-content: center"><span style="width: 12px; height: 12px; border-radius: 50%; background: ${V[7]}"></span></span><span style="${SERIF}; font-size: 19px; color: ${V[8]}">connections</span></span>
${seg(["Only you", "Connections", "Public"], 1)}<span style="${MONO}; font-size: 9px; font-weight: 700; color: #55504C">CONTACT DETAILS NEVER SHOW</span></div>`;
const headPiece = piece(`<div style="position: relative; margin: -18px -26px; padding: 22px 26px 16px; border-radius: 12px; overflow: hidden; background: ${V[0]}">${guilloche(900, 300, "gl1")}
<div style="position: relative; display: flex; flex-wrap: wrap; gap: 18px 26px; align-items: flex-start">
<div style="flex: 1 1 520px; min-width: 0; display: flex; flex-direction: column; gap: 14px">
<div style="display: flex; justify-content: space-between; gap: 8px">${mono("PASSPORT · IDENTITY PAGE", V[7])}${mono("DRAFT · REGION V", "#55504C")}</div>
<div style="display: flex; gap: 18px; align-items: flex-start">
<span aria-hidden="true" style="flex: 0 0 auto; width: 110px; height: 136px; box-sizing: border-box; border: 1.5px solid #1B1B1B; border-radius: 10px; background: ${V[2]}; display: flex; align-items: flex-end; justify-content: center; overflow: hidden; box-shadow: 3px 3px 0 ${V[7]}"><svg viewBox="0 0 110 136" width="110" height="136"><circle cx="55" cy="54" r="24" fill="${V[4]}" stroke="#1B1B1B" stroke-width="1.5"></circle><path d="M14 136 C 18 98, 92 98, 96 136 Z" fill="${V[4]}" stroke="#1B1B1B" stroke-width="1.5"></path></svg></span>
<div style="flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 6px">
<h1 style="margin: 0; ${SERIF}; font-weight: 400; font-size: 52px; line-height: .98">Maya Chen</h1>
<span style="font-size: 17px; font-weight: 600">Backend engineer · Python, SQL and the systems between them</span>
<span style="font-size: 13.5px; color: #3F3A36"><a href="#top" style="color: #1B1B1B">github.com/mayachen</a> · <a href="#top" style="color: #1B1B1B">draft.work/in/maya-chen</a></span></div></div>
<div style="display: flex; flex-wrap: wrap; gap: 12px 18px">${printed("FITS", "BACKEND · DATA")}${printed("BASED IN", "BOSTON & REMOTE")}${printed("YEARS", "4", "0 1 70px")}${printed("OPEN TO", "FULL-TIME · REFERRALS")}</div>
<div aria-label="The passport's machine-readable line" style="${MONO}; font-size: 13px; font-weight: 700; letter-spacing: .18em; color: #3F3A36; line-height: 1.6; padding-top: 4px; border-top: 1px dashed ${V[3]}">P&lt;DRAFT&lt;CHEN&lt;&lt;MAYA&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;<br>BACKEND&lt;&lt;4Y&lt;&lt;BOSTON&lt;&lt;OPEN&lt;&lt;&lt;&lt;&lt;&lt;&lt;</div>
</div>${visa}</div></div>`, { hover: true });

const summary = piece(`<p style="margin: 0; font-size: 17px; line-height: 1.6; max-width: 720px">Four years building checkout and ordering systems for restaurant software. I like work where a page has to be fast and right the first time — and the data behind it has to be honest.</p>`);

// experience — the retained style: a logo tile, the role bold, the company, dates · length · place, bullets with skills bold
const tile = (l, bg) => `<span aria-hidden="true" style="flex: 0 0 auto; width: 44px; height: 44px; box-sizing: border-box; border: 1.5px solid #1B1B1B; border-radius: 10px; background: ${bg}; color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 18px">${l}</span>`;
// a role's entry stamp: in · out · where — the passport's way of writing the dates
const stamp = (inn, out, where, tone, tilt) => `<span aria-label="${inn} to ${out}, ${where}" style="flex: 0 0 auto; align-self: flex-start; display: inline-flex; flex-direction: column; align-items: center; gap: 2px; padding: 7px 12px; border: 2px solid ${tone}; border-radius: 9px; color: ${tone}; transform: rotate(${tilt}deg); background: rgba(255,255,255,.6)"><span style="${MONO}; font-size: 8.5px; font-weight: 700; letter-spacing: .14em">ENTRY · ${where.toUpperCase()}</span><span style="${SERIF}; font-size: 20px; line-height: 1">${inn} – ${out}</span></span>`;

const role = (l, bg, title, co, when, bullets, st = "") => `<div style="display: flex; gap: 14px; align-items: flex-start">${tile(l, bg)}
<div style="flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 3px"><span style="font-weight: 800; font-size: 17px">${title}</span><span style="font-size: 15px">${co}</span><span style="font-size: 13px; color: #55504C">${when}</span>
<ul style="margin: 8px 0 0; padding-left: 18px; display: flex; flex-direction: column; gap: 5px; font-size: 15px; line-height: 1.5">${bullets.map((x) => `<li>${x}</li>`).join("")}</ul></div>${st}</div>`;
// the road so far: employers as stops on one route, the current one filled — it leads into the roles below
const road = `<div style="padding: 6px 0 2px"><svg role="img" aria-label="The road so far: Larkspur Analytics, then Fennel Health, then Halcyon Data, where you are now" viewBox="0 0 880 96" width="100%" style="display: block"><rect width="880" height="96" rx="12" fill="${V[0]}"></rect>
<path d="M90 50 L790 50" stroke="#1B1B1B" stroke-width="14" stroke-linecap="round"></path><path d="M90 50 L790 50" stroke="${V[5]}" stroke-width="8" stroke-linecap="round"></path>
${[[90, "Larkspur Analytics", "2021–22", 0], [440, "Fennel Health", "2022–24", 0], [790, "Halcyon Data", "2024 → now", 1]].map(([x, n, y, now]) => `<g><circle cx="${x}" cy="50" r="${now ? 16 : 11}" fill="${now ? V[7] : "#FFFFFF"}" stroke="#1B1B1B" stroke-width="2"></circle><text x="${x}" y="${now ? 14 : 82}" text-anchor="${x < 200 ? "start" : x > 700 ? "end" : "middle"}" dx="${x < 200 ? -10 : x > 700 ? 14 : 0}" font-family="Instrument Serif, Georgia, serif" font-size="18" fill="#1B1B1B">${n}</text><text x="${x}" y="${now ? 27 : 94}" text-anchor="${x < 200 ? "start" : x > 700 ? "end" : "middle"}" dx="${x < 200 ? -10 : x > 700 ? 14 : 0}" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#55504C">${y}</text></g>`).join("")}</svg></div>`;

const halcyon = piece(role("H", "#2F6B7A", "Backend Engineer", "Halcyon Data", "1 yr 10 mos", [`Own the order-events service: ${b("Python")} workers on ${b("Kafka")}, 40k events a minute at peak.`, `Cut the nightly ${b("PostgreSQL")} rollup from 2 hours to 11 minutes with partitioned tables.`], stamp("2024", "now", "Boston", V[7], -4)), { hover: false });
// the one drawn OPEN: the same piece, its text editable where it stands
const fieldIn = (t, sz = 13) => `<span style="display: inline-block; padding: 6px 8px; border-radius: 7px; background: #FBF8F4; box-shadow: inset 0 -1.5px 0 #1B1B1B; font-size: ${sz}px">${t}</span>`;
const field = (t, sz = 15, w = 800) => `<span style="display: block; padding: 6px 8px; margin: -6px -8px; border-radius: 7px; background: #FBF8F4; box-shadow: inset 0 -1.5px 0 #1B1B1B; font-size: ${sz}px; font-weight: ${w}">${t}</span>`;
const fennelOpen = piece(`<div style="display: flex; gap: 14px; align-items: flex-start">${tile("F", "#B4532A")}
<div style="flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 9px">${field("Software Engineer", 17)}${field("Fennel Health", 15, 400)}
<div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center">${fieldIn("2022")}<span>–</span>${fieldIn("2024")}${fieldIn("Boston")}<span style="${MONO}; font-size: 9.5px; font-weight: 700; color: #55504C">← THE ENTRY STAMP</span></div>
<ul style="margin: 6px 0 0; padding-left: 18px; display: flex; flex-direction: column; gap: 8px; font-size: 15px; line-height: 1.5"><li>${field(`Rebuilt the ordering API in ${b("Python")} and ${b("PostgreSQL")} for 1,200 restaurants.`, 15, 400)}</li><li>${field(`Moved order events from nightly batches to ${b("Kafka")} streams, so kitchen screens updated in under a second.<span class="at-tick" style="display: inline-block; width: 2px; height: 17px; background: #1B1B1B; vertical-align: -3px; margin-left: 1px"></span>`, 15, 400)}</li></ul>
<div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-top: 4px">${btn("Done", { ink: true })}${btn("+ A line")}<a href="#top" style="font-size: 13px; color: #8A3A22; font-weight: 700; margin-left: 4px">Remove this role</a><span style="flex: 1 1 auto"></span><span style="${MONO}; font-size: 9.5px; font-weight: 700; color: #55504C">BOLD = A SKILL · TYPE IT, IT’S YOURS</span></div></div></div>`, { open: true });
const larkspur = piece(role("L", "#4B3FA8", "Software Engineer", "Larkspur Analytics", "1 yr", [`Built the first ${b("dbt")} models for the analytics team; on call for 14 ${b("Airflow")} DAGs.`], stamp("2021", "2022", "Somerville", "#4B3FA8", 3)));

// skills — chips, the person's own (an added one marked as such)
const chipS = (t, added = false) => `<span style="display: inline-flex; align-items: center; gap: 6px; min-height: 34px; padding: 0 11px; border: 1.5px solid #1B1B1B; border-radius: 9px; background: #FFFFFF; font-size: 14px; font-weight: 700">${t}${added ? `<span style="${MONO}; font-size: 8.5px; font-weight: 700; letter-spacing: .1em; color: ${V[7]}; border: 1.5px solid ${V[7]}; border-radius: 5px; padding: 1px 5px; transform: rotate(-4deg)">ADDED 11-29</span>` : ""}</span>`;

const skills = piece(`<div style="display: flex; flex-wrap: wrap; gap: 7px; align-items: center">${["Python", "PostgreSQL", "Kafka", "TypeScript", "Docker", "dbt", "Airflow", "AWS"].map((t, i) => chipS(t, i === 2)).join("")}<a href="SkillQuestionnaire.dc.html" style="display: inline-flex; align-items: center; min-height: 34px; padding: 0 11px; border: 1.5px dashed #1B1B1B; border-radius: 9px; font-size: 13px; font-weight: 800; color: #1B1B1B; text-decoration: none">+ Add a skill</a></div>`);

// projects — a card each, with its link
const proj = (t, l, line) => `<div style="flex: 1 1 260px; min-width: 0; border: 1.5px solid #1B1B1B; border-radius: 12px; padding: 12px 14px; background: #FFFFFF; display: flex; flex-direction: column; gap: 4px"><span style="display: flex; justify-content: space-between; gap: 8px"><b style="font-size: 15px">${t}</b><a href="#top" style="${MONO}; font-size: 10px; font-weight: 700; color: #1B1B1B">${l} ↗</a></span><span style="font-size: 14px; color: #3F3A36; line-height: 1.45">${line}</span></div>`;
const projects = piece(`<div style="display: flex; flex-wrap: wrap; gap: 12px">${proj("Tip calculator kit", "GITHUB", "A tiny React library for splitting bills; 2k weekly downloads.")}${proj("A11y form audit", "WRITE-UP", "Checked 40 restaurant order forms against WCAG; fixes merged upstream.")}</div>`);

// schooling — a crest tile, the school, the degree, the year
const school = piece(`<div style="display: flex; gap: 14px; align-items: center"><span aria-hidden="true" style="flex: 0 0 auto; width: 44px; height: 44px; box-sizing: border-box; border: 1.5px solid #1B1B1B; border-radius: 22px 22px 10px 10px; background: ${V[1]}; display: flex; align-items: center; justify-content: center; ${SERIF}; font-size: 20px">N</span><div style="display: flex; flex-direction: column; gap: 2px"><b style="font-size: 16px">Northeastern University</b><span style="font-size: 14px">BS, Computer Science · 2021</span></div><span style="flex: 1 1 auto"></span><span style="font-size: 14px; color: #3F3A36">AWS Cloud Practitioner · 2024</span></div>`);

const sheet = `<article aria-label="Your profile" style="background: #FFFFFF; border: 1.5px solid #1B1B1B; border-radius: 20px; box-shadow: 6px 6px 0 ${V[7]}; padding: 18px 26px 22px; position: relative; overflow: hidden">
<div aria-hidden="true" style="position: absolute; left: 0; top: 0; bottom: 0; width: 10px; background: repeating-linear-gradient(180deg, ${V[2]} 0 6px, ${V[1]} 6px 12px); border-right: 1.5px solid #1B1B1B"></div>
${headPiece}
${summary}
${seam("A role")}
${road}
${halcyon}
${fennelOpen}
${larkspur}
${seam("A skill")}
${skills}
${seam("A project")}
${projects}
${seam("Schooling or a certificate")}
${school}
<div aria-hidden="true" style="display: flex; justify-content: space-between; margin-top: 14px; ${MONO}; font-size: 9px; font-weight: 700; letter-spacing: .14em; color: #8F867D"><span>DRAFT · YOUR PASSPORT</span><span>— 1 —</span></div>
</article>`;

// under the sheet: what only you see, folded (used to apply; never on the page)
const fold = (t, line) => `<a href="#top" style="display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; padding: 11px 0; border-top: 1px solid #E6DED8; text-decoration: none; color: #1B1B1B"><b style="flex: 1 1 220px; font-size: 14.5px">${t}</b><span style="flex: 2 1 260px; font-size: 13px; color: #3F3A36">${line}</span><span style="font-weight: 800">›</span></a>`;
const behind = `<section aria-label="Only you" style="border: 1.5px dashed #1B1B1B; border-radius: 16px; background: #FBF8F4; padding: 12px 18px 6px">
<div style="display: flex; justify-content: space-between; gap: 8px; padding-bottom: 6px">${mono("ONLY YOU · USED TO APPLY · NEVER ON THE PAGE", "#55504C")}<span aria-hidden="true" style="${MONO}; font-size: 10px; font-weight: 700; color: ${V[7]}">🔒</span></div>
${fold("Contact details for forms", "Name, email, phone, address, work authorisation")}${fold("Answers forms ask every time", "Notice period, salary, relocation — each set or not")}${fold("Your résumés per kind of job", "Titles, years and search terms · Your bearings")}${fold("How your résumés are tailored", "The rules a tailored résumé follows for you")}</section>`;

const views = [["Your profile", "YourProfile.dc.html"], ["Saved answers", "#top"], ["Auto-apply", "#top"], ["Connections", "#top"]];
const body = `<div style="max-width: 1180px; margin: 0 auto; padding: 22px 24px 0; box-sizing: border-box"><p style="margin: 0; font-size: 13px; color: #55504C">${mono("47P · YOUR PROFILE · THE PASSPORT AS A RÉSUMÉ · PROPOSAL · EXAMPLE DATA", "#55504C")} The sheet you edit in place, with the passport where it means something: the identity page, the visa stamp for who sees it, the road so far, an entry stamp per role.</p></div>
<div style="max-width: 940px; margin: 0 auto; padding: 18px 24px 64px; box-sizing: border-box; display: flex; flex-direction: column; gap: 16px">
${bar}
${source}
${sheet}
${behind}
</div>`;

fs.writeFileSync(OUT, `${head("Your profile · draft")}\n${areaPage({ dockCurrent: "Profile", label: "Profile", views, current: 0, search: "Search your profile…" })}${body}\n${foot(H)}`);
console.log("wrote", OUT, fs.statSync(OUT).size);
