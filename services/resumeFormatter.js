const SECTION_ORDER = [
  "SUMMARY",
  "TECHNICAL SKILLS",
  "EXPERIENCE",
  "ACADEMIC PROJECTS",
  "PROJECTS",
  "EDUCATION",
  // ⭐ A255 (owner 11-29): these used to have no heading of their own in a pasted résumé, so their lines ran on into the
  // section above — a Leadership or Volunteer block under EXPERIENCE read as jobs.
  "CERTIFICATIONS",
  "PUBLICATIONS",
  "VOLUNTEER",
  "LEADERSHIP",
];

const SECTION_ALIASES = new Map([
  ["WORK EXPERIENCE", "EXPERIENCE"],
  ["PROFESSIONAL EXPERIENCE", "EXPERIENCE"],
  ["EXPERIENCE", "EXPERIENCE"],
  ["WORK HISTORY", "EXPERIENCE"],
  ["EMPLOYMENT", "EXPERIENCE"],
  ["EMPLOYMENT HISTORY", "EXPERIENCE"],
  ["RELEVANT EXPERIENCE", "EXPERIENCE"],
  ["INDUSTRY EXPERIENCE", "EXPERIENCE"],
  ["TECHNICAL EXPERIENCE", "EXPERIENCE"],
  ["CAREER HISTORY", "EXPERIENCE"],
  ["TECHNICAL SKILLS", "TECHNICAL SKILLS"],
  ["SKILLS", "TECHNICAL SKILLS"],
  ["CORE COMPETENCIES", "TECHNICAL SKILLS"],
  ["EXPERTISE", "TECHNICAL SKILLS"],
  ["CORE SKILLS", "TECHNICAL SKILLS"],
  ["KEY SKILLS", "TECHNICAL SKILLS"],
  ["SKILLS & TOOLS", "TECHNICAL SKILLS"],
  ["SKILLS AND TOOLS", "TECHNICAL SKILLS"],
  ["SKILLS & TECHNOLOGIES", "TECHNICAL SKILLS"],
  ["SKILLS AND TECHNOLOGIES", "TECHNICAL SKILLS"],
  ["TECHNICAL PROFICIENCIES", "TECHNICAL SKILLS"],
  ["SKILLS SUMMARY", "TECHNICAL SKILLS"],
  ["SUMMARY", "SUMMARY"],
  ["PROFESSIONAL SUMMARY", "SUMMARY"],
  ["PROFILE", "SUMMARY"],
  ["ABOUT", "SUMMARY"],
  ["EDUCATION", "EDUCATION"],
  ["ACADEMIC BACKGROUND", "EDUCATION"],
  ["QUALIFICATIONS", "EDUCATION"],
  ["EDUCATION & TRAINING", "EDUCATION"],
  ["EDUCATION AND TRAINING", "EDUCATION"],
  ["PROJECTS", "PROJECTS"],
  ["PERSONAL PROJECTS", "PROJECTS"],
  ["SIDE PROJECTS", "PROJECTS"],
  ["SELECTED PROJECTS", "PROJECTS"],
  ["KEY PROJECTS", "PROJECTS"],
  ["PROJECT EXPERIENCE", "PROJECTS"],
  ["ACADEMIC PROJECTS", "ACADEMIC PROJECTS"],
  ["GRADUATE PROJECTS", "ACADEMIC PROJECTS"],
  ["RESEARCH PROJECTS", "ACADEMIC PROJECTS"],
  ["COURSE PROJECTS", "ACADEMIC PROJECTS"],
  ["CLASS PROJECTS", "ACADEMIC PROJECTS"],
  ["UNIVERSITY PROJECTS", "ACADEMIC PROJECTS"],
  ["CAPSTONE", "ACADEMIC PROJECTS"],
  ["CAPSTONE PROJECT", "ACADEMIC PROJECTS"],
  ["CAPSTONE PROJECTS", "ACADEMIC PROJECTS"],
  ["CERTIFICATIONS", "CERTIFICATIONS"],
  ["CERTIFICATION", "CERTIFICATIONS"],
  ["CERTIFICATES", "CERTIFICATIONS"],
  ["LICENSES & CERTIFICATIONS", "CERTIFICATIONS"],
  ["LICENSES AND CERTIFICATIONS", "CERTIFICATIONS"],
  ["CERTIFICATIONS & LICENSES", "CERTIFICATIONS"],
  ["CERTIFICATIONS AND LICENSES", "CERTIFICATIONS"],
  ["PUBLICATIONS", "PUBLICATIONS"],
  ["RESEARCH PUBLICATIONS", "PUBLICATIONS"],
  ["VOLUNTEER", "VOLUNTEER"],
  ["VOLUNTEERING", "VOLUNTEER"],
  ["VOLUNTEER EXPERIENCE", "VOLUNTEER"],
  ["VOLUNTEER WORK", "VOLUNTEER"],
  ["COMMUNITY SERVICE", "VOLUNTEER"],
  ["LEADERSHIP", "LEADERSHIP"],
  ["LEADERSHIP EXPERIENCE", "LEADERSHIP"],
  ["LEADERSHIP & ACTIVITIES", "LEADERSHIP"],
  ["LEADERSHIP AND ACTIVITIES", "LEADERSHIP"],
  // ⭐ (12-15, the pasted-résumé fix) more of the headings real résumés use. A heading missing here was read as a line
  // of the section above — "Technical Projects" under EXPERIENCE made its projects into jobs.
  ["PROFESSIONAL BACKGROUND", "EXPERIENCE"],
  ["PROFESSIONAL HISTORY", "EXPERIENCE"],
  ["CAREER EXPERIENCE", "EXPERIENCE"],
  ["EMPLOYMENT EXPERIENCE", "EXPERIENCE"],
  ["WORK EXPERIENCES", "EXPERIENCE"],
  ["PROFESSIONAL EXPERIENCES", "EXPERIENCE"],
  ["EXPERIENCES", "EXPERIENCE"],
  ["INTERNSHIP", "EXPERIENCE"],
  ["INTERNSHIPS", "EXPERIENCE"],
  ["INTERNSHIP EXPERIENCE", "EXPERIENCE"],
  ["EXPERIENCE & INTERNSHIPS", "EXPERIENCE"],
  ["WORK EXPERIENCE & INTERNSHIPS", "EXPERIENCE"],
  ["RESEARCH EXPERIENCE", "EXPERIENCE"],
  ["TEACHING EXPERIENCE", "EXPERIENCE"],
  ["MILITARY EXPERIENCE", "EXPERIENCE"],
  ["TECHNICAL SKILLS & TOOLS", "TECHNICAL SKILLS"],
  ["TECHNICAL COMPETENCIES", "TECHNICAL SKILLS"],
  ["COMPETENCIES", "TECHNICAL SKILLS"],
  ["AREAS OF EXPERTISE", "TECHNICAL SKILLS"],
  ["TECHNICAL EXPERTISE", "TECHNICAL SKILLS"],
  ["TECHNOLOGIES", "TECHNICAL SKILLS"],
  ["TOOLS & TECHNOLOGIES", "TECHNICAL SKILLS"],
  ["TECH STACK", "TECHNICAL SKILLS"],
  ["PROGRAMMING LANGUAGES", "TECHNICAL SKILLS"],
  ["SKILLS & ABILITIES", "TECHNICAL SKILLS"],
  ["SKILL SET", "TECHNICAL SKILLS"],
  ["SKILLSET", "TECHNICAL SKILLS"],
  ["PROFESSIONAL SKILLS", "TECHNICAL SKILLS"],
  ["RELEVANT SKILLS", "TECHNICAL SKILLS"],
  ["COMPUTER SKILLS", "TECHNICAL SKILLS"],
  ["ADDITIONAL SKILLS", "TECHNICAL SKILLS"],
  ["EXECUTIVE SUMMARY", "SUMMARY"],
  ["CAREER SUMMARY", "SUMMARY"],
  ["SUMMARY OF QUALIFICATIONS", "SUMMARY"],
  ["PROFESSIONAL PROFILE", "SUMMARY"],
  ["CAREER PROFILE", "SUMMARY"],
  ["OBJECTIVE", "SUMMARY"],
  ["CAREER OBJECTIVE", "SUMMARY"],
  ["PROFESSIONAL OBJECTIVE", "SUMMARY"],
  ["ABOUT ME", "SUMMARY"],
  ["PERSONAL STATEMENT", "SUMMARY"],
  ["EDUCATIONAL BACKGROUND", "EDUCATION"],
  ["ACADEMIC HISTORY", "EDUCATION"],
  ["ACADEMICS", "EDUCATION"],
  ["ACADEMIC QUALIFICATIONS", "EDUCATION"],
  ["EDUCATIONAL QUALIFICATIONS", "EDUCATION"],
  ["EDUCATION & CERTIFICATIONS", "EDUCATION"],
  ["PROJECT", "PROJECTS"],
  ["TECHNICAL PROJECTS", "PROJECTS"],
  ["NOTABLE PROJECTS", "PROJECTS"],
  ["RELEVANT PROJECTS", "PROJECTS"],
  ["SOFTWARE PROJECTS", "PROJECTS"],
  ["PROJECTS & RESEARCH", "PROJECTS"],
  ["OPEN SOURCE", "PROJECTS"],
  ["OPEN SOURCE PROJECTS", "PROJECTS"],
  ["OPEN-SOURCE PROJECTS", "PROJECTS"],
  ["PORTFOLIO", "PROJECTS"],
  ["ACADEMIC PROJECT", "ACADEMIC PROJECTS"],
  ["SCHOOL PROJECTS", "ACADEMIC PROJECTS"],
  ["STUDENT PROJECTS", "ACADEMIC PROJECTS"],
  ["RESEARCH & PROJECTS", "ACADEMIC PROJECTS"],
  ["CERTIFICATIONS & AWARDS", "CERTIFICATIONS"],
  ["CERTIFICATES & AWARDS", "CERTIFICATIONS"],
  ["CERTIFICATIONS & TRAINING", "CERTIFICATIONS"],
  ["CERTIFICATIONS & COURSES", "CERTIFICATIONS"],
  ["PROFESSIONAL CERTIFICATIONS", "CERTIFICATIONS"],
  ["LICENSES", "CERTIFICATIONS"],
  ["LICENSURE", "CERTIFICATIONS"],
  ["CREDENTIALS", "CERTIFICATIONS"],
  ["SELECTED PUBLICATIONS", "PUBLICATIONS"],
  ["PUBLICATIONS & PRESENTATIONS", "PUBLICATIONS"],
  ["PUBLICATIONS & PATENTS", "PUBLICATIONS"],
  ["PAPERS", "PUBLICATIONS"],
  ["VOLUNTEERING EXPERIENCE", "VOLUNTEER"],
  ["VOLUNTEER ACTIVITIES", "VOLUNTEER"],
  ["COMMUNITY INVOLVEMENT", "VOLUNTEER"],
  ["COMMUNITY ENGAGEMENT", "VOLUNTEER"],
  ["LEADERSHIP & INVOLVEMENT", "LEADERSHIP"],
  ["LEADERSHIP ACTIVITIES", "LEADERSHIP"],
  ["LEADERSHIP ROLES", "LEADERSHIP"],
]);

/**
 * Headings that have no canonical section of their own: each becomes a section under its own title, as written
 * (upper-cased), and renders after the known sections in the order it appeared. Matched exactly, any case.
 */
const OWN_TITLE_HEADINGS = new Set([
  "AWARDS", "AWARD", "HONORS", "HONOURS", "AWARDS & HONORS", "HONORS & AWARDS", "AWARDS & HONOURS", "HONOURS & AWARDS",
  "ACHIEVEMENTS", "KEY ACHIEVEMENTS", "AWARDS & ACHIEVEMENTS", "ACCOMPLISHMENTS", "RECOGNITION", "AWARDS & RECOGNITION",
  "SCHOLARSHIPS", "CAREER HIGHLIGHTS",
  "ACTIVITIES", "EXTRACURRICULAR ACTIVITIES", "EXTRACURRICULARS", "ACTIVITIES & INTERESTS", "INVOLVEMENT",
  "CAMPUS INVOLVEMENT", "AFFILIATIONS", "PROFESSIONAL AFFILIATIONS", "MEMBERSHIPS", "PROFESSIONAL MEMBERSHIPS",
  "LANGUAGES", "INTERESTS", "HOBBIES", "HOBBIES & INTERESTS", "INTERESTS & HOBBIES", "PERSONAL INTERESTS",
  "RELEVANT COURSEWORK", "COURSEWORK", "SELECTED COURSEWORK", "COURSES", "TRAINING", "PROFESSIONAL DEVELOPMENT",
  "CONFERENCES", "PRESENTATIONS", "PATENTS", "RESEARCH INTERESTS", "REFERENCES", "ADDITIONAL INFORMATION",
]);

/** An alias lookup that reads "&", "and" and "/" as the same joiner ("Awards/Honors" = "AWARDS & HONORS"). */
function headingAliasOf(text) {
  const u = String(text || "").toUpperCase().replace(/\s+/g, " ").trim();
  const variants = [u, u.replace(/\s+AND\s+/g, " & "), u.replace(/\s*&\s*/g, " AND "), u.replace(/\s*\/\s*/g, " & ")];
  for (const v of variants) { const t = SECTION_ALIASES.get(v); if (t) return t; }
  for (const v of variants) if (OWN_TITLE_HEADINGS.has(v.replace(/\s+AND\s+/g, " & "))) return u;
  return null;
}

/**
 * ⭐ (12-15) An ALL-CAPS short line that names a section by its KEYWORD ("KEY PROJECTS", "PROJECTS & RESEARCH",
 * "CERTIFICATIONS & AWARDS", "EMPLOYMENT", "LEADERSHIP & ACTIVITIES") is a heading even when the alias table does not
 * know it. First rule that matches wins, so "PROJECT EXPERIENCE" is PROJECTS and "VOLUNTEER EXPERIENCE" is VOLUNTEER.
 * A rule with no title keeps the line's own words as the title. A WEAK keyword (TOOLS, RESEARCH, LANGUAGES …) counts
 * only when every other word is a heading word too — "ACME TECHNOLOGIES" is a company, "TOOLS & TECHNOLOGIES" a
 * heading. Role and company words (MANAGER, ENGINEER, INC, UNIVERSITY …) rule a line out: "PROJECT MANAGER" is a role.
 * Title-case lines never come here — only an exact alias makes them a heading ("Research Assistant" stays a line).
 */
const ACADEMIC_QUALIFIER = /\b(?:ACADEMIC|GRADUATE|COURSE|CLASS|UNIVERSITY|CAPSTONE|RESEARCH|SCHOOL|STUDENT|THESIS)\b/;
const KEYWORD_HEADINGS = [
  { re: /\bPROJECTS?\b/, title: (t) => (ACADEMIC_QUALIFIER.test(t) ? "ACADEMIC PROJECTS" : "PROJECTS") },
  { re: /\bVOLUNTEER(?:ING|S)?\b|\bCOMMUNITY SERVICE\b/, title: "VOLUNTEER" },
  { re: /\bLEADERSHIP\b/, title: "LEADERSHIP" },
  { re: /\bPUBLICATIONS?\b/, title: "PUBLICATIONS" },
  { re: /\bEDUCATION(?:AL)?\b|\bACADEMIC (?:BACKGROUND|HISTORY|QUALIFICATIONS)\b/, title: "EDUCATION" },
  { re: /\bSKILLS?\b|\bSKILLSET\b|\bCOMPETENC(?:Y|IES)\b|\bPROFICIENC(?:Y|IES)\b|\bEXPERTISE\b/, title: "TECHNICAL SKILLS" },
  { re: /\bTECHNOLOG(?:Y|IES)\b|\bTOOLS\b|\bTECH STACK\b|\bPROGRAMMING LANGUAGES\b/, title: "TECHNICAL SKILLS", weak: true },
  { re: /\bCERTIFI(?:CATIONS?|CATES?|ED)\b|\bLICEN[SC](?:ES?|URES?|ING)\b|\bCREDENTIALS\b/, title: "CERTIFICATIONS" },
  { re: /\bEXPERIENCES?\b|\bEMPLOYMENT\b|\bWORK HISTORY\b|\bCAREER HISTORY\b|\bINTERNSHIPS?\b/, title: "EXPERIENCE" },
  { re: /\bSUMMARY\b|\bOBJECTIVE\b/, title: "SUMMARY" },
  { re: /\bPROFILE\b|\bABOUT ME\b|\bOVERVIEW\b/, title: "SUMMARY", weak: true },
  { re: /\bCAREER\b/, title: "EXPERIENCE", weak: true },
  { re: /\bAWARDS?\b|\bHONOU?RS\b|\bACHIEVEMENTS?\b|\bACCOMPLISHMENTS?\b|\bSCHOLARSHIPS?\b|\bRECOGNITIONS?\b/ },
  { re: /\bINVOLVEMENT\b|\bEXTRA-?CURRICULARS?\b|\bCOURSEWORK\b|\bADDITIONAL INFORMATION\b/ },
  { re: /\bACTIVIT(?:Y|IES)\b|\bAFFILIATIONS?\b|\bMEMBERSHIPS?\b|\bCOURSES\b|\bLANGUAGES\b|\bINTERESTS\b|\bHOBBIES\b/, weak: true },
  { re: /\bTRAINING\b|\bPROFESSIONAL DEVELOPMENT\b|\bRESEARCH\b|\bPATENTS?\b|\bPRESENTATIONS\b|\bCONFERENCES\b|\bREFERENCES\b/, weak: true },
];
const HEADING_FILLER = new Set(("TECHNICAL KEY CORE PROFESSIONAL RELEVANT SELECTED ADDITIONAL OTHER PERSONAL ACADEMIC AND OF " +
  "WORK AREAS MY NOTABLE RECENT TECH STACK PROGRAMMING SOFTWARE COMPUTER DIGITAL DEVELOPMENT CAMPUS STUDENT COMMUNITY " +
  "ABOUT ME HISTORY HIGHLIGHTS QUALIFICATIONS SPOKEN FOREIGN CERTIFIED PUBLIC SPEAKING RELATED FRAMEWORKS PLATFORMS " +
  "METHODOLOGIES INFORMATION").split(" "));
const HEADING_EXCLUDE = new Set(("MANAGER ENGINEER DIRECTOR LEAD ANALYST COORDINATOR SPECIALIST ASSISTANT ASSOCIATE INTERN " +
  "CONSULTANT DEVELOPER OFFICER ADMINISTRATOR ARCHITECT SCIENTIST TECHNICIAN SUPERVISOR REPRESENTATIVE PRESIDENT VP HEAD " +
  "CHAIR MEMBER FELLOW TUTOR INSTRUCTOR PROGRAM INC LLC CORP CORPORATION LTD CO COMPANY GROUP FOUNDATION UNIVERSITY " +
  "COLLEGE INSTITUTE LABS SYSTEMS SOLUTIONS SERVICES PARTNERS AGENCY").split(" "));
function headingByKeyword(text) {
  if (text.length > 48 || text !== text.toUpperCase() || !/[A-Z]{3}/.test(text)) return null;
  if (!/^[A-Z&/'’ -]+$/.test(text)) return null;   // no digits, no "|", no comma, no colon inside — never a date or a row
  const words = text.split(/[\s/&-]+/).filter(Boolean);
  if (!words.length || words.length > 5 || words.some(w => HEADING_EXCLUDE.has(w))) return null;
  for (const rule of KEYWORD_HEADINGS) {
    if (!rule.re.test(text)) continue;
    if (rule.weak && !words.every(w => HEADING_FILLER.has(w) || KEYWORD_HEADINGS.some(r => r.re.test(w)))) continue;
    const title = typeof rule.title === "function" ? rule.title(text) : (rule.title || text.replace(/\s+/g, " "));
    return { title, qualifier: "" };
  }
  return null;
}

/** The two projects sections (PROJECTS, ACADEMIC PROJECTS) — their entries are projects, never jobs (A255). */
export const PROJECT_SECTION_TITLES = Object.freeze(["PROJECTS", "ACADEMIC PROJECTS"]);
const isProjectsTitle = (title) => PROJECT_SECTION_TITLES.includes(title);

/**
 * ⭐ A255 (owner 11-29) · A SECTION HEADING, WITH OR WITHOUT A QUALIFIER AFTER IT.
 * "Academic Projects · M.S. Computer Science, <a university>" was not a heading (only the bare words were), so
 * its line fell into EXPERIENCE and became a job, and the projects under it became jobs too. Now the heading words are
 * matched first and the rest is the section's QUALIFIER — it belongs to the section and is never an entry.
 * Which separators may follow, per kind (a looser rule would eat real lines — "Skills: Java, Go" is a skills row,
 * "Leadership — mentored 3 engineers" is a bullet's words):
 *   projects                  · • | — – - : , (
 *   experience · education    · • | — – - (
 *   every other heading       (  only
 * @returns {{ title: string, qualifier: string } | null}
 */
export function sectionHeadingOf(raw) {
  // "Education:" / "Skills ：" / "**EXPERIENCE**" / "— PROJECTS —" / "== SKILLS ==" are the same heading.
  let text = collapseWhitespace(stripTagsToText(raw)).replace(/^[#*\s]+/, "").replace(/[\s:：*]+$/, "");
  const deco = /^[=_~\-–—•·]+\s*([^=_~\-–—•·\s].*?)\s*[=_~\-–—•·]+$/.exec(text);
  if (deco) text = deco[1].replace(/[\s:：*]+$/, "");
  if (!text || text.length > 140 || text.includes("\n")) return null;
  const whole = headingAliasOf(text);
  if (whole) return { title: whole, qualifier: "" };
  const m = /^([A-Za-z][A-Za-z &]*?)\s*(\(|[·•|—–:,]|\s-\s)\s*(.+)$/.exec(text);
  const title = m && SECTION_ALIASES.get(m[1].trim().toUpperCase());
  if (title) {
    const sep = m[2].trim() || "-";
    const allowed = isProjectsTitle(title) ? "·•|—–-:,("
      : title === "EXPERIENCE" || title === "EDUCATION" ? "·•|—–-("
      : "(";
    const qualifier = (sep === "(" ? m[3].replace(/\)\s*$/, "") : m[3]).trim();
    // A qualifier names a degree, a school, a term or a date range — never a sentence.
    if (allowed.includes(sep) && qualifier && qualifier.length <= 110
      && !(/[.!?]$/.test(qualifier) && !/\b[A-Z]\.$/.test(qualifier))) return { title, qualifier };
  }
  return headingByKeyword(text);
}

/**
 * How a section's lines are read, by its title (12-15): summary prose, skills rows, projects, a LIST (one item per line —
 * certifications, awards, languages, coursework …) or ENTRIES (header + date + bullets — jobs, schools, activities).
 */
const LIST_SECTION_TITLE = /CERTIF|LICEN[SC]|CREDENTIAL|AWARD|HONOU?R|ACHIEVEMENT|ACCOMPLISHMENT|RECOGNITION|SCHOLARSHIP|LANGUAGE|INTEREST|HOBB|COURSE|TRAINING|PATENT|PRESENTATION|CONFERENCE|REFERENCE|MEMBERSHIP|AFFILIATION|ADDITIONAL INFORMATION/;
export function sectionKindOf(title) {
  if (title === "SUMMARY") return "summary";
  if (title === "TECHNICAL SKILLS") return "skills";
  if (isProjectsTitle(title)) return "projects";
  if (LIST_SECTION_TITLE.test(String(title || ""))) return "list";
  return "entries";
}

// CHANGE 1: .header .name — removed text-transform:uppercase and letter-spacing
// CHANGE 2: .entry-meta — changed to font-style:normal and color:var(--color-text)
export const RESUME_STYLE_BLOCK = `<style>
:root {
  --color-bg: #ffffff;
  --color-text: #1a1a1a;
  --color-muted: #3d3d3d;
  --color-rule: #6b6b6b;
  --fs-body: 8.5pt;
  --fs-name: 9pt;
  --fs-section: 8pt;
  --page-w: 8.5in;
  --margin-x: 0.55in;
  --margin-top: 0.45in;
  --margin-bot: 0.45in;
  --gap-section: 9pt;
  --gap-entry: 6pt;
  --gap-inline: 2pt;
  --lh-body: 1.42;
  --lh-bullets: 1.38;
}
body { background: var(--color-bg); color: var(--color-text); font-family: 'Garamond','EB Garamond',Georgia,serif; font-size: var(--fs-body); line-height: var(--lh-body); margin: var(--margin-top) var(--margin-x) var(--margin-bot); max-width: var(--page-w); }
.header { text-align: center; margin-bottom: 6pt; }
.header .name { font-size: var(--fs-name); font-weight: bold; text-transform: none; letter-spacing: normal; line-height: 1.1; }
.header .tagline { color: var(--color-muted); letter-spacing: 0.01em; font-size: var(--fs-body); }
.header .contact { font-size: var(--fs-body); letter-spacing: normal; }
.header .contact a { color: inherit; text-decoration: none; }
.section-title { font-size: var(--fs-section); font-weight: bold; text-transform: uppercase; letter-spacing: 0.08em; color: var(--color-text); border-bottom: 0.5pt solid var(--color-rule); padding-bottom: 1pt; margin-top: var(--gap-section); margin-bottom: 4pt; }
.entry { margin-bottom: var(--gap-entry); page-break-inside: avoid; }
.entry-header { display: flex; justify-content: space-between; align-items: baseline; gap: 8pt; }
.entry-org { font-weight: bold; }
.entry-meta { font-style: normal; color: var(--color-text); font-weight: normal; }
.sep { font-style: normal; font-weight: normal; color: var(--color-muted); }
.entry-date { color: var(--color-muted); white-space: nowrap; margin-left: 8pt; flex-shrink: 0; font-size: var(--fs-body); }
.entry-role { font-style: italic; color: var(--color-muted); margin-bottom: var(--gap-inline); }
.tech-line { font-size: calc(var(--fs-body) - 0.4pt); color: var(--color-muted); margin-bottom: var(--gap-inline); }
ul.bullets { list-style: disc outside; padding-left: 1.1em; margin: var(--gap-inline) 0 0 0; }
ul.bullets li { font-size: var(--fs-body); line-height: var(--lh-bullets); margin: 0 0 1.6pt 0; padding-left: 0.1em; text-align: left; }
.skills-table { width: 100%; border-collapse: collapse; font-size: var(--fs-body); }
.skill-label { font-weight: bold; white-space: nowrap; padding-right: 12pt; width: 1%; vertical-align: top; padding: 1.2pt 12pt 1.2pt 0; }
.skill-values { color: var(--color-text); padding: 1.2pt 0; }
@media print {
  body { margin: var(--margin-top) var(--margin-x) var(--margin-bot); }
  .entry { page-break-inside: avoid; }
  .section-title { page-break-after: avoid; }
}
</style>`;

function stripInvalidUnicode(value) {
  return String(value || "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\uFFFE\uFFFF]/g, "")
    .replace(/\r\n?/g, "\n");
}

function collapseWhitespace(value) {
  return stripInvalidUnicode(value)
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * The Latin-1 supplement's named entities, in codepoint order from 160 to 255.
 *
 * Written as two ordered lists rather than a hand-keyed map because that is what they ARE — the
 * names for U+00A0 to U+00FF, contiguous and in order. A map would be 96 lines to review for
 * transcription errors; this is two lines whose correctness a reader can check by counting.
 * `middot` sits at 183, which is the separator the resume prompt actually asks the model for.
 */
const LATIN1_PUNCTUATION_ENTITIES =
  "nbsp iexcl cent pound curren yen brvbar sect uml copy ordf laquo not shy reg macr " +
  "deg plusmn sup2 sup3 acute micro para middot cedil sup1 ordm raquo frac14 frac12 frac34 iquest";
const LATIN1_LETTER_ENTITIES =
  "Agrave Aacute Acirc Atilde Auml Aring AElig Ccedil Egrave Eacute Ecirc Euml Igrave Iacute Icirc Iuml " +
  "ETH Ntilde Ograve Oacute Ocirc Otilde Ouml times Oslash Ugrave Uacute Ucirc Uuml Yacute THORN szlig " +
  "agrave aacute acirc atilde auml aring aelig ccedil egrave eacute ecirc euml igrave iacute icirc iuml " +
  "eth ntilde ograve oacute ocirc otilde ouml divide oslash ugrave uacute ucirc uuml yacute thorn yuml";

const NAMED_ENTITIES = new Map();
LATIN1_PUNCTUATION_ENTITIES.split(" ").forEach((n, i) => NAMED_ENTITIES.set(n, String.fromCharCode(160 + i)));
LATIN1_LETTER_ENTITIES.split(" ").forEach((n, i) => NAMED_ENTITIES.set(n, String.fromCharCode(192 + i)));
for (const [name, char] of Object.entries({
  ast: "*", bull: "•", bullet: "•", hellip: "…", ndash: "–", mdash: "—",
  lsquo: "‘", rsquo: "’", sbquo: "‚", ldquo: "“", rdquo: "”", bdquo: "„",
  dagger: "†", Dagger: "‡", permil: "‰", prime: "′", Prime: "″",
  lsaquo: "‹", rsaquo: "›", oline: "‾", frasl: "⁄", euro: "€",
  trade: "™", larr: "←", uarr: "↑", rarr: "→", darr: "↓", harr: "↔",
  minus: "−", asymp: "≈", ne: "≠", le: "≤", ge: "≥",
  ensp: " ", emsp: " ", thinsp: " ", zwnj: "‌", zwj: "‍",
  circ: "ˆ", tilde: "˜",
  // HTML5 also names most ASCII punctuation. A model usually just types the character, but when it
  // does not, "Cut latency by 30&percnt;" is the same visible defect as the middot one — the names
  // are cheap to know and expensive to meet in a PDF. `apos` belongs here rather than in the
  // chain-owned set because escapeHtml re-escapes the decoded "'" to &#39; anyway.
  apos: "'", percnt: "%", num: "#", commat: "@", dollar: "$", excl: "!", quest: "?",
  sol: "/", bsol: "\\", colon: ":", semi: ";", equals: "=", plus: "+", lowbar: "_",
  verbar: "|", vert: "|", lpar: "(", rpar: ")", lbrack: "[", rbrack: "]",
  lbrace: "{", rbrace: "}", period: ".", comma: ",", grave: "`", Hat: "^",
})) NAMED_ENTITIES.set(name, char);

/**
 * Characters this renderer deliberately REWRITES rather than reproduces.
 *
 * These are not decodings — U+2014 is an em dash and "-" is not. They are the house style: the
 * prompt forbids em and en dashes outright, and the resume typography uses straight quotes. The
 * named forms were already normalised this way; applying the same map to whatever the generic
 * decoder produces is what stops `&#8212;` and `&mdash;` from disagreeing about the same character.
 */
// Escaped rather than written literally: four of these keys are different invisible spaces, and
// no reviewer can tell U+00A0 from U+2009 by looking at them.
const CHARACTER_NORMALISATIONS = new Map(Object.entries({
  "\u00a0": " ", "\u2002": " ", "\u2003": " ", "\u2009": " ",  // nbsp, ensp, emsp, thinsp
  "\u2013": "-", "\u2014": "-", "\u2212": "-",                  // en dash, em dash, minus
  "\u201c": '"', "\u201d": '"', "\u201e": '"',                  // curly and low double quotes
  "\u2018": "'", "\u2019": "'", "\u201a": "'",                  // curly and low single quotes
  "\u200c": "", "\u200d": "",                                  // zero-width non-joiner / joiner
}));

/**
 * The five entity spellings the explicit chain below still owns, skipped by the generic pass.
 *
 * Left alone on purpose: that chain's ordering has defined semantics for double-encoded input
 * (`&amp;lt;`), and re-homing it would change what an already-shipped path produces for a case
 * unrelated to this fix.
 */
const CHAIN_OWNED = new Set(["amp", "lt", "gt", "quot", "#39"]);

// CHANGE 3: added common HTML entities the LLM outputs; &amp; kept last so
// it does not double-encode entities decoded earlier in the chain
//
// GENERIC DECODING ADDED AFTER A REAL DEFECT (AI1 follow-up).
// This used to be a fixed list of nine names, and an entity outside it survived as literal text —
// at which point escapeHtml() on the render side turned its "&" into "&amp;" and the reader saw
// "&middot;" printed on the page. `&middot;` is not an obscure case: the prompt tells the model to
// separate skills with a middle dot, so EVERY generated resume carried a row of them into the PDF
// an employer opens. Reproduced from clean input, so it is a renderer defect and not bad data.
//
// Fixing the one name would have left `&#183;`, `&eacute;` in a candidate's name, `&hellip;` and
// the rest queued behind it, so the whole class is handled: every named entity in the Latin-1
// supplement plus common punctuation, and any numeric reference, decimal or hex.
function decodeHtmlEntities(value) {
  return String(value || "")
    .replace(/&(#\d{1,7}|#[xX][0-9a-fA-F]{1,6}|[a-zA-Z][a-zA-Z0-9]{1,31});/g, (match, body) => {
      if (CHAIN_OWNED.has(body) || CHAIN_OWNED.has(body.toLowerCase())) return match;
      let char;
      if (body[0] === "#") {
        const code = body[1] === "x" || body[1] === "X"
          ? parseInt(body.slice(2), 16)
          : parseInt(body.slice(1), 10);
        // Surrogates and out-of-range values would produce lone surrogates or throw; an
        // unrecognisable reference is left exactly as written rather than turned into a replacement
        // character, because the literal text is at least honest about what the model emitted.
        if (!Number.isFinite(code) || code <= 0 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)) return match;
        char = String.fromCodePoint(code);
      } else {
        char = NAMED_ENTITIES.get(body) ?? NAMED_ENTITIES.get(body.toLowerCase());
        if (char === undefined) return match;
      }
      return CHARACTER_NORMALISATIONS.get(char) ?? char;
    })
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

function classAttrPattern(className) {
  const escapedClass = String(className || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return `class=(?:"[^"<>]*\\b${escapedClass}\\b[^"<>]*"|'[^'<>]*\\b${escapedClass}\\b[^'<>]*')`;
}

function findTagStartsByClass(html, tagName, className) {
  const starts = [];
  const regex = new RegExp(`<${tagName}([^>]*)>`, "gi");
  let match;
  while ((match = regex.exec(String(html || "")))) {
    const classMatch = match[1].match(/class=(["'])(.*?)\1/i);
    const classes = String(classMatch?.[2] || "").split(/\s+/).filter(Boolean);
    if (classes.includes(className)) starts.push(match.index || 0);
  }
  return starts;
}

export function renderInlineRichText(value) {
  const escaped = escapeHtml(collapseWhitespace(value));
  return escaped.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}

// CHANGE 4: convert <strong> and <b> to **...** BEFORE stripping tags so
// bold survives the parse-render round-trip when the LLM uses HTML bold tags
function stripTagsToText(value) {
  return collapseWhitespace(
    decodeHtmlEntities(
      String(value || "")
        .replace(/<strong[^>]*>([\s\S]*?)<\/strong>/gi, "**$1**")
        .replace(/<b(?:\s[^>]*)?>([\s\S]*?)<\/b>/gi, "**$1**")
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<\/p>|<\/div>|<\/li>|<\/tr>|<\/h\d>/gi, "\n")
        .replace(/<li[^>]*>/gi, "• ")
        .replace(/<[^>]+>/g, " ")
    )
  );
}

function extractBodyHtml(html) {
  const match = String(html || "").match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  return match ? match[1] : String(html || "");
}

function extractClassBlock(html, className) {
  const source = String(html || "");
  const regex = /<([a-z0-9]+)([^>]*)>/gi;
  let match;
  while ((match = regex.exec(source))) {
    const tagName = String(match[1] || "").toLowerCase();
    const classes = String(match[2].match(/class=(["'])(.*?)\1/i)?.[2] || "")
      .split(/\s+/)
      .filter(Boolean);
    if (!classes.includes(className)) continue;
    const innerStart = regex.lastIndex;
    const tagPattern = new RegExp(`</?${tagName}\\b[^>]*>`, "gi");
    tagPattern.lastIndex = innerStart;
    let depth = 1;
    let token;
    while ((token = tagPattern.exec(source))) {
      const tokenText = token[0];
      const isClosing = tokenText.startsWith("</");
      const isSelfClosing = /\/>$/.test(tokenText);
      if (!isClosing && !isSelfClosing) depth += 1;
      if (isClosing) depth -= 1;
      if (depth === 0) {
        return source.slice(innerStart, token.index);
      }
    }
    return "";
  }
  return "";
}

/**
 * Remove whole ELEMENTS, nesting and all (AG4).
 *
 * WHY THIS REPLACED A LIST OF REGEXES
 * parseEntryBlockFromHtml built an entry's free text by deleting the blocks it had already read —
 * the header, the role, the bullet list — and keeping whatever was left. It deleted them with
 * `<div class="entry-header">[\s\S]*?</div>`, which is non-greedy and therefore stops at the FIRST
 * `</div>`. An entry header contains a nested div, so the delete ended inside it and the date div
 * survived into the "leftover" text. renderEntry then rendered the date twice: once styled by
 * entry-date, once as body text. The bullet list had the same failure for a different reason — the
 * pattern required class="bullets", so a plain <ul> from the model was read into entry.bullets AND
 * left in the text, and every bullet rendered twice.
 *
 * Both are the same mistake: matching an element with a regex that cannot count. This walks the
 * tag depth like extractClassBlock and extractElementsByClass already do, so an element is removed
 * with everything inside it, however deeply that nests.
 *
 * @param {string} html
 * @param {(tagName: string, classes: string[], innerHtml: string) => boolean} shouldRemove
 */
function removeElements(html, shouldRemove) {
  let source = String(html || "");
  // Bounded: each pass removes one element, and a resume entry has nowhere near this many.
  for (let guard = 0; guard < 500; guard += 1) {
    const openPattern = /<([a-z0-9]+)([^>]*)>/gi;
    let match;
    let removedOne = false;
    while ((match = openPattern.exec(source))) {
      const tagName = String(match[1] || "").toLowerCase();
      const attrs = String(match[2] || "");
      if (/\/$/.test(attrs)) continue; // self-closing carries nothing to remove
      const classes = String(attrs.match(/class=(["'])(.*?)\1/i)?.[2] || "")
        .split(/\s+/)
        .filter(Boolean);
      const start = match.index;
      const tagPattern = new RegExp(`</?${tagName}\\b[^>]*>`, "gi");
      tagPattern.lastIndex = openPattern.lastIndex;
      let depth = 1;
      let end = -1;
      let innerEnd = source.length;
      let token;
      while ((token = tagPattern.exec(source))) {
        const text = token[0];
        if (/\/>$/.test(text)) continue;
        depth += text.startsWith("</") ? -1 : 1;
        if (depth === 0) { end = tagPattern.lastIndex; innerEnd = token.index; break; }
      }
      if (!shouldRemove(tagName, classes, source.slice(openPattern.lastIndex, innerEnd))) continue;
      // An unclosed tag owns the rest of the block, which is what a browser would render too.
      source = `${source.slice(0, start)} ${source.slice(end === -1 ? source.length : end)}`;
      removedOne = true;
      break;
    }
    if (!removedOne) break;
  }
  return source;
}

/** True for any element whose content parseEntryBlockFromHtml has already read into a field. */
function isAlreadyReadBlock(tagName, classes) {
  if (tagName === "ul" || tagName === "ol" || tagName === "li") return true;
  return classes.includes("entry-header") || classes.includes("entry-role") || classes.includes("tech-line");
}

/**
 * The classes that each name ONE field of an entry (G3).
 *
 * WHY THE FIELDS ARE READ WITH THEIR NESTED SIBLINGS REMOVED
 * The model does not write the shape renderEntry writes. Captured from a real generation on 09-30,
 * against the owner's own résumé, through the live prompt:
 *
 *   <span class="entry-org">Stripe <span class="sep">|</span> <span class="entry-role">Software
 *     Development Engineer</span></span>
 *   <span class="entry-date">Aug 2022 - Dec 2023</span>
 *   …
 *   <div class="entry-meta">Payments Infrastructure, Bangalore</div>
 *
 * The role is INSIDE the org. Reading entry-org as text gave "Stripe | Software Development
 * Engineer", entry-role was read as well, and the role rendered twice — in the header, then again in
 * italics beneath it. The date is a SPAN, and the date reader only looked for a div, so every date
 * in the document was dropped. A field is the text of its element minus any other field nested
 * inside it, and an element is found by its class whatever its tag.
 */
const ENTRY_FIELD_CLASSES = new Set(["entry-org", "entry-meta", "entry-date", "entry-role"]);

/**
 * True when an element IS a field already read — the same class and the same text (G3).
 *
 * A field written outside the header (the model's `<div class="entry-meta">` after it) must leave the
 * leftover text, or it renders a second time as body copy. But only the element that WAS read: a
 * second, different entry-meta was never read into anything, and removing it would trade a
 * duplication for a loss. It stays in the leftover, where classifyLeftover keeps it as prose.
 */
function isReadField(classes, innerHtml, fields) {
  return classes.some(c => ENTRY_FIELD_CLASSES.has(c) && fields[c]
    && readEntryField(`<div class="${c}">${innerHtml}</div>`, c) === fields[c]);
}

function readEntryField(entryHtml, className) {
  const inner = removeElements(
    extractClassBlock(entryHtml, className),
    (_tag, classes) => classes.includes("sep") || classes.some(c => c !== className && ENTRY_FIELD_CLASSES.has(c)),
  );
  // A separator typed as text rather than as a sep span is styling just the same, and once a nested
  // field is taken out it is left dangling at the end ("Stripe |").
  return stripTagsToText(inner).replace(/^[\s|]+|[\s|]+$/g, "") || "";
}

function extractElementsByClass(html, tagName, className) {
  const source = String(html || "");
  const matches = [];
  const regex = new RegExp(`<${tagName}([^>]*)>`, "gi");
  let match;
  while ((match = regex.exec(source))) {
    const classes = String(match[1].match(/class=(["'])(.*?)\1/i)?.[2] || "")
      .split(/\s+/)
      .filter(Boolean);
    if (!classes.includes(className)) continue;
    const start = match.index;
    const innerStart = regex.lastIndex;
    const tagPattern = new RegExp(`</?${tagName}\\b[^>]*>`, "gi");
    tagPattern.lastIndex = innerStart;
    let depth = 1;
    let token;
    while ((token = tagPattern.exec(source))) {
      const tokenText = token[0];
      const isClosing = tokenText.startsWith("</");
      const isSelfClosing = /\/>$/.test(tokenText);
      if (!isClosing && !isSelfClosing) depth += 1;
      if (isClosing) depth -= 1;
      if (depth === 0) {
        matches.push(source.slice(start, tagPattern.lastIndex));
        break;
      }
    }
  }
  return matches;
}

function normalizeSectionName(raw) {
  const heading = sectionHeadingOf(raw);
  if (heading) return heading.title;
  // A heading written "Education:" or "Work Experience :" (or with the full-width colon) is the same heading — with
  // the colon kept, no line of such a résumé matched an alias and the parser returned zero sections (the 11-05 run).
  const key = collapseWhitespace(stripTagsToText(raw)).replace(/\s*[:：]\s*$/, "").toUpperCase();
  return SECTION_ALIASES.get(key) || key;
}

function splitSectionsFromHtml(bodyHtml) {
  const sectionRegex = new RegExp(`<(?:div|h1|h2|h3|h4|section)[^>]*${classAttrPattern("section-title")}[^>]*>([\\s\\S]*?)<\\/(?:div|h1|h2|h3|h4|section)>`, "gi");
  const sections = [];
  let match;
  let lastIndex = 0;
  while ((match = sectionRegex.exec(bodyHtml))) {
    const start = match.index;
    if (sections.length) {
      sections[sections.length - 1].contentHtml = bodyHtml.slice(lastIndex, start);
    }
    sections.push({
      title: normalizeSectionName(match[1]),
      qualifier: sectionHeadingOf(match[1])?.qualifier || "",   // A255
      contentHtml: "",
    });
    lastIndex = sectionRegex.lastIndex;
  }
  if (sections.length) {
    sections[sections.length - 1].contentHtml = bodyHtml.slice(lastIndex);
  }
  return sections;
}

function parseHeaderFromHtml(bodyHtml) {
  const headerStart = findTagStartsByClass(bodyHtml, "div", "header")[0] ?? -1;
  if (headerStart === -1) return null;
  const sectionStart = String(bodyHtml || "").search(new RegExp(`<(?:div|h1|h2|h3|h4|section)[^>]*${classAttrPattern("section-title")}`, "i"));
  const headerHtml = bodyHtml.slice(headerStart, sectionStart > headerStart ? sectionStart : undefined);
  if (!headerHtml) return null;
  const name = stripTagsToText(extractClassBlock(headerHtml, "name")) || "";
  const tagline = stripTagsToText(extractClassBlock(headerHtml, "tagline")) || "";
  const contact = stripTagsToText(extractClassBlock(headerHtml, "contact")) || "";
  return { name, tagline, contact };
}

function parseSkillsRows(contentHtml) {
  const rows = [];
  const rowRegex = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
  let rowMatch;
  while ((rowMatch = rowRegex.exec(contentHtml))) {
    const labelMatch = rowMatch[1].match(/class="[^"]*\bskill-label\b[^"]*"[^>]*>([\s\S]*?)<\/t[dh]>/i);
    const valueMatch = rowMatch[1].match(/class="[^"]*\bskill-values\b[^"]*"[^>]*>([\s\S]*?)<\/t[dh]>/i);
    if (!labelMatch && !valueMatch) continue;
    rows.push({
      label: stripTagsToText(labelMatch?.[1] || ""),
      values: stripTagsToText(valueMatch?.[1] || ""),
    });
  }
  if (rows.length) return rows;

  // The shape renderSection ITSELF emits: <li><strong>Label</strong> values</li> (AG4).
  //
  // Parsing our own output has to round-trip, because a stored artifact is re-formatted on the
  // enhance and adopt paths. It did not: stripTagsToText turns "<li>" into "• ", the line then had
  // no colon to split on, so the whole row became the VALUES with an empty label — rendering as
  // `<li><strong></strong> • Languages Java ...`, a bullet glyph inside a bullet and an empty bold
  // run. The style round-trip was altering the content, which is the same fault as the duplicated
  // entry text, one section over.
  const items = [...String(contentHtml || "").matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map(m => m[1]);
  if (items.length) {
    return items
      .map(item => {
        // A leading <strong> is the label. Later ones are emphasis inside the values.
        const lead = item.match(/^\s*<strong[^>]*>([\s\S]*?)<\/strong>\s*([\s\S]*)$/i);
        if (lead) return { label: stripTagsToText(lead[1]), values: stripTagsToText(lead[2]) };
        const text = stripTagsToText(item).replace(/^[-•*·‣▪]\s+/, "");
        const idx = text.indexOf(":");
        if (idx === -1) return { label: "", values: text };
        return { label: text.slice(0, idx).trim(), values: text.slice(idx + 1).trim() };
      })
      .filter(row => row.label || row.values);
  }

  return collapseWhitespace(stripTagsToText(contentHtml))
    .split("\n")
    .map(line => stripBullet(line.trim()))
    .filter(Boolean)
    .map(line => {
      const idx = line.indexOf(":");
      if (idx === -1) return { label: "", values: line };
      return {
        label: line.slice(0, idx).trim(),
        values: line.slice(idx + 1).trim(),
      };
    });
}

function parseEntryBlockFromHtml(entryHtml) {
  // The separator span is STYLING, not content. renderEntry writes the "|" itself, so reading it
  // back as part of the meta made every re-format add another one — "| | Technical Assistant".
  // Each field is read without the fields nested inside it — see readEntryField (G3).
  const org = readEntryField(entryHtml, "entry-org");
  const meta = readEntryField(entryHtml, "entry-meta");
  const date = readEntryField(entryHtml, "entry-date");
  const role = readEntryField(entryHtml, "entry-role");
  const tech = stripTagsToText(extractClassBlock(entryHtml, "tech-line")) || "";
  const fields = { "entry-org": org, "entry-meta": meta, "entry-date": date, "entry-role": role };
  const bullets = joinContinuationBullets([...String(entryHtml || "").matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)]
    .map(match => stripTagsToText(match[1]))
    .filter(Boolean));
  // Whatever is left once every field above has been read. Removing those elements PROPERLY is the
  // whole of the AG4 fix — see removeElements. Note the list removal is not limited to
  // class="bullets": the <li> scan above reads bullets out of ANY list, so any list left behind
  // here would be a second copy of them.
  const leftover = collapseWhitespace(
    stripTagsToText(removeElements(entryHtml, (tag, classes, inner) => (
      isAlreadyReadBlock(tag, classes) || isReadField(classes, inner, fields)
    ))),
  );
  const draft = { company: org, meta, date, role, tech, bullets, text: "" };
  const { paragraphs, extraBullets } = classifyLeftover(leftover, draft);
  return { ...draft, bullets: [...bullets, ...extraBullets], text: paragraphs };
}

/** Compare two lines as a reader would — ignoring case, bullet glyphs and punctuation spacing. */
function comparableLine(value) {
  return normalizeHeaderComparable(value).replace(/\s+/g, "");
}

/**
 * Sort an entry's leftover text into prose and bullets, dropping what is already on screen (AG4).
 *
 * WHY THE LEFTOVER CANNOT SIMPLY BE TREATED AS PROSE
 * Models routinely emit a plain <div> that restates the entry's header line and then lists the
 * bullets again as "• ..." text, alongside the <ul> they also emitted. The old code read that div
 * wholesale into entry.text, so renderEntry printed the role, the dates and every bullet a second
 * time as body copy — which is precisely the "renders TWICE, then the bullet text runs on from it"
 * report. cleanEntryHeaderDupes only caught it when the div held the header line and NOTHING else.
 *
 * So each line is classified once: an echo of the header is dropped because the header already
 * renders it, a bullet already in the list is dropped for the same reason, and a bullet that is
 * NOT in the list is PROMOTED rather than discarded. Nothing is deduplicated after rendering and
 * nothing is thrown away — a line the entry does not already show still gets shown.
 */
function classifyLeftover(text, entry) {
  const seen = new Set((entry.bullets || []).map(comparableLine).filter(Boolean));
  const paragraphs = [];
  const extraBullets = [];

  for (const rawLine of String(text || "").split(/\n+/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const isBullet = /^[-•*·‣▪]\s+/.test(line);
    const body = isBullet ? line.replace(/^[-•*·‣▪]\s+/, "").trim() : line;
    const key = comparableLine(body);
    if (!key) continue;
    if (seen.has(key)) continue;                          // the bullet list already shows this
    if (isDuplicateEntryHeaderLine(body, entry)) continue; // the header already shows this
    seen.add(key);
    if (isBullet) extraBullets.push(body);
    else paragraphs.push(body);
  }

  return { paragraphs: paragraphs.join("\n\n"), extraBullets };
}

function parseEntriesFromHtml(contentHtml) {
  const html = String(contentHtml || "");
  const chunks = extractElementsByClass(html, "div", "entry");
  if (chunks.length) {
    return chunks.map(chunk => parseEntryBlockFromHtml(chunk)).filter(entry => (
      entry.company || entry.role || entry.date || entry.bullets.length || entry.text
    ));
  }
  return parseEntriesFromText(stripTagsToText(contentHtml));
}

// A date range — "Jan 2021 – Present", "2018 – 2021", "Mar. 2019 - Dec 2020", and since 12-15 also "01/2020 – 03/2022",
// "Jan 2020 to Present", "Summer 2021 – Fall 2022", "2020 – Current". A month is a whole month word ("Marketing 2020" is
// not March). A single date counts on a line of its own ("May 2022", "Summer 2021", "Expected May 2026", "2022") or at
// the END of a header line ("State University, May 2022", "Acme Corp (2019)").
const DATE_MONTH = "(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept|Sep|Oct|Nov|Dec)(?![a-z])\\.?";
const DATE_YEAR = "(?:19|20)\\d{2}";
const DATE_SEASON = "(?:Spring|Summer|Fall|Autumn|Winter)";
const DATE_POINT = `(?:(?:${DATE_MONTH}|${DATE_SEASON})\\s*,?\\s*${DATE_YEAR}|\\d{1,2}\\s*/\\s*${DATE_YEAR}|${DATE_YEAR})`;
const DATE_RANGE_SOURCE = `${DATE_POINT}\\s*(?:[-–—~]+|to|until|through|thru)\\s*(?:Present|Current|Now|Today|Ongoing|Date|${DATE_POINT})(?![\\w])`;
const DATE_SINGLE = `(?:(?:Expected|Anticipated|Exp\\.)\\s+)?(?:(?:${DATE_MONTH}|${DATE_SEASON})\\s*,?\\s*${DATE_YEAR}|\\d{1,2}\\s*/\\s*${DATE_YEAR})`;
const DATE_ONLY_LINE = new RegExp(`^\\(?(?:${DATE_RANGE_SOURCE}|${DATE_SINGLE}|${DATE_YEAR})\\)?$`, "i");
// No lookbehind: resume-master serves this file to the browser editor as-is, and an engine without lookbehind would
// refuse the whole module. The prefix is consumed instead and dateIn() reports where the date itself starts.
const DATE_IN_HEADER = new RegExp(`(?:^|[^\\w/])(${DATE_RANGE_SOURCE})|(?:^|[^\\w/])(${DATE_SINGLE})(?=\\s*\\)?\\s*$)|(?:[,|–—(]\\s?|\\s-\\s)(${DATE_YEAR})(?=\\s*\\)?\\s*$)`, "i");
/** The date a header line holds, shaped like a match ({ index, 0: text }), or null. */
function dateIn(line) {
  const m = DATE_IN_HEADER.exec(String(line || ""));
  if (!m) return null;
  const text = m[1] || m[2] || m[3];
  return { index: m.index + m[0].length - text.length, 0: text };
}
const hasDate = (line) => DATE_ONLY_LINE.test(line) || DATE_IN_HEADER.test(line);
// The markers pasted text uses for a bullet (12-15): Word / PDF / LinkedIn glyphs (● ▪ ◦ ‣ · ➢ ✓ …) with or without a
// space after them; "-", "*", "–", "—", ">", a hollow "o" and "1." / "2)" only with one ("**Acme**" is bold, not a bullet).
const BULLET_GLYPH = /^(?:[•●○◦▪▫■□‣⁃∙·➢➤►▸▹❖✓✔→»]\s*|[-*–—>]\s+|(?:o|\d{1,2}[.)])\s+)(?=\S)/;
const isBulletLine = (line) => BULLET_GLYPH.test(line);
const stripBullet = (line) => line.replace(BULLET_GLYPH, "");

// ⭐ A255 (owner 11-29) · A WRAPPED BULLET IS ONE BULLET. A bullet the résumé wrapped onto a second line ("…reusable UI\n
// components, accelerating onboarding…") came back as a plain line after a bullet — which F3's rule reads as the start
// of the NEXT entry, so the second half became an item of its own. A line with no bullet glyph CONTINUES the bullet
// above it when it starts in lower case, or when it ends a sentence the bullet above left open (no terminal punctuation
// there) and reads as no header (no date range, no " — " / " | "). Blank lines between the two do not end the bullet.
const OPENS_LOWER = /^[a-z]{2}/;
const ENDS_SENTENCE = /[.;!?]$/;
function continuesBullet(prevBullet, line) {
  if (OPENS_LOWER.test(line)) return true;
  // The second rule wants a sentence's tail (six words or more) — "Northwind Traders Inc." is the next employer.
  return !ENDS_SENTENCE.test(prevBullet) && ENDS_SENTENCE.test(line) && line.split(/\s+/).length >= 6
    && !DATE_IN_HEADER.test(line) && !/\s[—–|]\s/.test(line);
}
const joinLine = (a, b) => (/[A-Za-z]-$/.test(a) ? a + b : `${a} ${b}`);
export function joinWrappedBullets(text) {
  const out = [];
  let open = -1;   // index in `out` of the bullet a plain line may still continue
  for (const raw of String(text || "").split("\n")) {
    const line = raw.trim();
    if (!line) { out.push(""); continue; }
    if (isBulletLine(line)) { out.push(line); open = out.length - 1; continue; }
    if (open >= 0 && continuesBullet(out[open], line)) { out[open] = joinLine(out[open], line); continue; }
    out.push(line);
    open = -1;
  }
  return out.join("\n");
}
/** The same rule over a list already split into bullets (an HTML <li> per wrapped line): a lower-case start continues. */
function joinContinuationBullets(bullets) {
  const out = [];
  for (const b of bullets) {
    if (out.length && OPENS_LOWER.test(b)) out[out.length - 1] = joinLine(out[out.length - 1], b);
    else out.push(b);
  }
  return out;
}

// ⭐ (12-15, owner: "three companies became one entry") · WHICH LINE IS A BULLET'S WORDS AND WHICH IS AN ENTRY'S HEADER.
// F3 (10-03) split entries where a plain line follows bullets — but pasted text often has bullets with a marker
// isBulletLine never knew, or no marker at all, and no blank line between jobs, so every job after the first was read
// as more of the first. Each line is now one of:
//   bullet  — it has a marker (BULLET_GLYPH)
//   body    — unmarked prose: long (> 90 chars), a sentence (> 50 chars, 8+ words, ends in . ! ? ;), or an action line
//             ("Reduced build times by 40% using …": a verb in -ed, 5+ words, 2+ of them lower-case). A line with a
//             date is a header unless it is a long sentence.
//   header  — everything else: short lines that hold the company, the role, the dates, the place.
const COMPANY_SUFFIX = /\b(?:Inc|Ltd|LLC|Corp|Co|GmbH|PLC|Pvt)\.?$/;
const ACTION_START = /^(?:[A-Z][a-z]{2,}ed|Built|Led|Ran|Wrote|Drove|Made|Grew|Won|Taught|Cut|Set|Kept|Brought|Sold|Took|Gave|Rebuilt|Oversaw|Shipped|Spearheaded|Own|Rewrote|Hired|Mentored|Developed|Designed)\b/;
function textLineKind(line) {
  if (isBulletLine(line)) return "bullet";
  const words = line.split(/\s+/);
  const sentence = /[.!?;]$/.test(line) && !COMPANY_SUFFIX.test(line) && !/\b[A-Z]\.$/.test(line);
  if (hasDate(line)) return (sentence && line.length > 90) || line.length > 160 ? "body" : "header";
  if (line.length > 90) return "body";
  if (sentence && line.length > 50 && words.length >= 8) return "body";
  if (ACTION_START.test(line) && words.length >= 5 && words.filter(w => /^[a-z]/.test(w)).length >= 2
    && !/\s[|—–]\s/.test(line)) return "body";
  return "header";
}
/** A short line after a bullet / body line that is really its wrapped tail (the A255 rule, plus a tail of 3+ words after a long line). */
function continuesBody(prev, line) {
  if (continuesBullet(prev, line)) return true;
  if (hasDate(line) || /\s[—–|]\s/.test(line) || COMPANY_SUFFIX.test(line.replace(/[.,]$/, ""))) return false;
  return !ENDS_SENTENCE.test(prev) && ENDS_SENTENCE.test(line) && prev.length >= 70 && line.split(/\s+/).length >= 3;
}
// Where an entry starts: a header line after body lines (F3); a header line after a blank line once the entry has its
// header and a date or a second header line; a header line once the entry has a date and this line (or one of the
// next two header lines) carries a date of its own — "School / degree / dates / School / degree / dates" is two schools.
function splitTextEntries(lines) {
  const items = [];
  for (const line of lines) {
    if (!line) { if (items.length && items[items.length - 1].kind !== "blank") items.push({ kind: "blank" }); continue; }
    const kind = textLineKind(line);
    const prev = items[items.length - 1];
    if (kind !== "bullet" && prev && (prev.kind === "bullet" || prev.kind === "body") && continuesBody(prev.text, line)) {
      prev.text = joinLine(prev.text, line);
      continue;
    }
    items.push({ kind, text: kind === "bullet" ? stripBullet(line) : line });
  }
  const entries = [];
  let cur = null;
  let afterBlank = false;
  items.forEach((it, i) => {
    if (it.kind === "blank") { afterBlank = true; return; }
    if (it.kind === "header") {
      const dated = hasDate(it.text);
      let datedSoon = dated && !DATE_ONLY_LINE.test(it.text);
      for (let j = i + 1, seen = 0; !datedSoon && j < items.length && seen < 2; j += 1) {
        if (items[j].kind !== "header") break;
        seen += 1;
        if (hasDate(items[j].text)) datedSoon = true;
      }
      const startNew = !cur
        || cur.body.length > 0
        || (afterBlank && cur.headers.length > 0 && (cur.dated || cur.headers.length >= 2))
        || (cur.dated && datedSoon);
      if (startNew) { cur = { headers: [], body: [], dated: false }; entries.push(cur); }
      cur.headers.push(it.text);
      if (dated) cur.dated = true;
    } else {
      if (!cur) { cur = { headers: [], body: [], dated: false }; entries.push(cur); }
      cur.body.push(it.text);   // an unmarked body line is a bullet too
    }
    afterBlank = false;
  });
  return entries;
}
/** The line with its date taken out, and the separators the date leaves dangling ("Acme | " → "Acme"). */
function withoutDate(line, match) {
  return (line.slice(0, match.index) + " " + line.slice(match.index + match[0].length))
    .replace(/\(\s*\)/g, " ")
    .replace(/\s*\|\s*\|\s*/g, " | ")
    .replace(/\s{2,}/g, " ")
    .replace(/^[\s|,–—·•:-]+|[\s|,–—·•:(-]+$/g, "")
    .trim();
}

const ROLE_TITLE = /\b(?:engineer|developer|intern|internship|analyst|scientist|manager|designer|architect|consultant|specialist|associate|assistant|administrator|coordinator|director|lead|programmer|researcher|technician|officer|fellow|founder|co-founder|head of|vp|president|strategist|advisor|contractor|freelancer|tutor|teaching assistant|ta)\b/i;
function parseEntriesFromText(contentText) {
  const lines = joinWrappedBullets(collapseWhitespace(contentText)).split("\n").map(line => line.trim());
  return splitTextEntries(lines).map(({ headers, body }) => {
    // The first line that is only a date, or holds one, gives the entry its date; the line keeps its other words.
    let date = "";
    const rest = [];
    for (const h of headers) {
      if (!date && DATE_ONLY_LINE.test(h)) { date = h.replace(/^\(|\)$/g, ""); continue; }
      const m = !date && dateIn(h);
      if (m) {
        date = m[0].trim();
        const left = withoutDate(h, m);
        if (left) rest.push(left);
        continue;
      }
      rest.push(h);
    }
    // (12-15) A stack line under the role ("Tech: Java, Kafka" / "Java · Spring · Kafka") is the entry's tech line —
    // the editor's text box writes it back that way, so Apply keeps it in its own muted line, not as loose text.
    // a line with " | " is a header ("Northwind Labs | Boston, MA"), never a stack, unless it says "Tech:"
    const techAt = rest.findIndex((h, i) => i > 0 && techLineOf(h) != null && (!/s|s/.test(h) || TECH_PREFIX.test(h)));
    const tech = techAt > 0 ? techLineOf(rest.splice(techAt, 1)[0]) : "";
    // (12-15) "Software Engineer / Northwind Labs | Boston" — the role written above the company: when the first line
    // reads as a job title and the second doesn't, the second is the organisation.
    if (rest.length >= 2 && ROLE_TITLE.test(rest[0]) && !/[|—–·,@]|\s-\s|\sat\s/.test(rest[0]) &&!ROLE_TITLE.test(rest[1])) {
      [rest[0], rest[1]] = [rest[1], rest[0]];
    }
    const header = rest[0] || "";
    const pieces = header.split(/\s+\|\s+|,\s+(?=[A-Z][a-z])/);
    return {
      company: pieces[0] || header,
      meta: pieces.slice(1).join(" | "),
      date,
      role: rest[1] || "",
      tech,
      bullets: body,
      text: rest.slice(2).join(" "),
    };
  }).filter(entry => entry.company || entry.role || entry.bullets.length || entry.text);
}

/**
 * (12-15) A LIST section — certifications, awards, languages, coursework: each line is an item of its own (company =
 * the item, date = its date), never one entry with the rest as its "role" and "text". A bullet under a plain line is
 * that item's detail when the section mixes the two.
 */
function parseListEntriesFromText(contentText) {
  const lines = joinWrappedBullets(collapseWhitespace(contentText)).split("\n").map(l => l.trim()).filter(Boolean);
  const hasPlain = lines.some(l => !isBulletLine(l));
  const out = [];
  let cur = null;
  for (const line of lines) {
    if (isBulletLine(line) && hasPlain && cur) { cur.bullets.push(stripBullet(line)); continue; }
    const text = stripBullet(line);
    if (cur && !cur.date && DATE_ONLY_LINE.test(text)) { cur.date = text.replace(/^\(|\)$/g, ""); continue; }
    const m = dateIn(text);
    const name = m ? withoutDate(text, m) : text;
    const pieces = name.split(/\s+\|\s+/);
    cur = { company: pieces[0] || name, meta: pieces.slice(1).join(" | "), date: m ? m[0].trim() : "", role: "", tech: "", bullets: [], text: "" };
    out.push(cur);
  }
  return out.filter(e => e.company || e.bullets.length);
}

// ── ⭐ A255 (owner 11-29) · PROJECTS ARE PROJECTS ────────────────────────────────────────────────────────────────
// A project reads "Name · Course · Term" (or "Name — Term"), then its stack ("Java · Paxos · gRPC"), then its
// bullets. As an entry: company = the project's NAME, meta = its context (the course), date = its term or dates,
// tech = its stack line. The job rules (header / role / text) put the stack in the role and the next project's header in
// the text; these don't.
const MONTH_WORD = "(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.?";
const TERM_RE = /^(?:spring|summer|fall|autumn|winter)\s+(?:19|20)\d{2}$/i;
const ONE_DATE_RE = new RegExp(`^(?:${MONTH_WORD}\\s+)?(?:19|20)\\d{2}$`, "i");
const LOOSE_RANGE_RE = new RegExp(`^(?:(?:spring|summer|fall|autumn|winter|${MONTH_WORD})\\s+)?(?:19|20)\\d{2}\\s*(?:[-–—]|to)\\s*(?:present|current|now|(?:(?:spring|summer|fall|autumn|winter|${MONTH_WORD})\\s+)?(?:19|20)\\d{2})$`, "i");
/** True when a piece of a project's header is its term or dates ("Spring 2024", "2024–2025", "Jan 2023 – Present"). */
export function isTermOrDate(piece) {
  const p = String(piece || "").trim().replace(/^\(|\)$/g, "").trim();
  return !!p && (TERM_RE.test(p) || ONE_DATE_RE.test(p) || LOOSE_RANGE_RE.test(p) || DATE_ONLY_LINE.test(p));
}
const HEADER_SEP = /\s+[·•|—–]\s+|\s+-\s+/;
const TECH_PREFIX = /^(?:tech(?:nologies|nology)?(?:\s+stack)?|stack|tools|built with|technologies used|tech used|environment)\s*[:—–-]\s*/i;
const TECH_SPLIT = /\s*(?:,|;|·|•|\|)\s*/;
const KNOWNISH_TECH = /\b(java|python|go|golang|rust|c\+\+|c#|javascript|typescript|react|node(?:\.js)?|sql|postgres(?:ql)?|mysql|mongodb|redis|docker|kubernetes|k8s|aws|gcp|azure|terraform|grpc|graphql|kafka|spark|beam|dataflow|bigquery|pub\/sub|junit|pytest|spring|django|flask|tensorflow|pytorch|linux|git|html|css|swift|kotlin|scala|ruby|php|\.net|raft)\b/i;
/** A project's stack line → the line as written (prefix dropped), or null when the line is not a stack. Pure. */
export function techLineOf(line) {
  const raw = String(line || "").trim();
  const t = raw.replace(TECH_PREFIX, "").trim();
  const prefixed = t !== raw;
  const parts = t.split(TECH_SPLIT).map(s => s.trim()).filter(Boolean);
  if (parts.length < 2 && !(prefixed && parts.length === 1)) return null;
  if (parts.some(p => p.length > 40 || p.split(/\s+/).length > 4 || /[.!?]$/.test(p) && !/\.(js|net|io)$/i.test(p))) return null;
  if (isTermOrDate(parts[parts.length - 1])) return null;   // "Distributed Systems · Spring 2024" is a header, not a stack
  // Two short words could be a role ("Team Lead, Course Project"); a stack names a technology or lists three or more.
  if (!prefixed && parts.length < 3 && !parts.some(p => KNOWNISH_TECH.test(p))) return null;
  return t;
}
/** "Name · Course · Spring 2024" → { company: name, meta: course, date: term }. Pure. */
export function splitProjectHeader(line) {
  let t = String(line || "").trim().replace(/\.$/, "");
  let date = "", tech = "";
  const paren = /\s*\(([^()]+)\)\s*$/.exec(t);
  if (paren && isTermOrDate(paren[1])) { date = paren[1].trim(); t = t.slice(0, paren.index).trim(); }
  // the stack in brackets after the name ("CampusRide - carpool matching app (React, TypeScript, Node.js)", "(Go)")
  else if (paren && (techLineOf(paren[1]) != null || KNOWNISH_TECH.test(paren[1]) && !/\s/.test(paren[1].trim()))) {
    tech = paren[1].trim(); t = t.slice(0, paren.index).trim();
  }
  const pieces = t.split(HEADER_SEP).map(s => s.trim()).filter(Boolean);
  if (!date && pieces.length > 1 && isTermOrDate(pieces[pieces.length - 1])) date = pieces.pop();
  if (!date && pieces.length) {
    // the term written after the name with no separator ("Cloud ETL Pipeline Fall 2024")
    const tail = /\s+((?:spring|summer|fall|autumn|winter)\s+(?:19|20)\d{2}|(?:19|20)\d{2}\s*[-–—]\s*(?:(?:19|20)\d{2}|present|current|now))$/i.exec(pieces[pieces.length - 1]);
    if (tail) { date = tail[1]; pieces[pieces.length - 1] = pieces[pieces.length - 1].slice(0, tail.index).trim(); }
  }
  return { company: pieces[0] || "", meta: pieces.slice(1).join(" · "), date, tech };
}
export function parseProjectEntriesFromText(contentText) {
  const lines = joinWrappedBullets(collapseWhitespace(contentText)).split("\n").map(l => l.trim()).filter(Boolean);
  const out = [];
  const stackLine = new WeakSet();
  let cur = null;
  const open = (line) => {
    cur = { role: "", bullets: [], text: "", ...splitProjectHeader(line) };
    // 12-15: "LedgerLite | React, Node.js | 2023" — the stack after the name is the tech line, not a plain meta
    if (!cur.tech && cur.meta && techLineOf(cur.meta) != null) { cur.tech = techLineOf(cur.meta); cur.meta = ""; }
    out.push(cur);
  };
  for (const line of lines) {
    if (isBulletLine(line)) { if (!cur) open(""); cur.bullets.push(stripBullet(line)); continue; }
    // 12-15: an unmarked line of prose (long, or a full sentence) is the project's bullet, never its role or the next project
    if (cur && textLineKind(line) === "body") { cur.bullets.push(line); continue; }
    if (!cur || cur.bullets.length) { open(line); continue; }
    const tech = techLineOf(line);
    if (tech != null) { cur.tech = cur.tech ? `${cur.tech}, ${tech}` : tech; stackLine.add(cur); continue; }
    if (!cur.date && isTermOrDate(line)) { cur.date = line.replace(/^\(|\)$/g, "").trim(); continue; }
    if (stackLine.has(cur)) { open(line); continue; }   // a plain line after the stack's own line opens the next project
    const h = splitProjectHeader(line);
    if (!cur.meta && !cur.date && h.date) { cur.meta = [h.company, h.meta].filter(Boolean).join(" · "); cur.date = h.date; if (!cur.tech) cur.tech = h.tech; continue; }
    if (!cur.role) { cur.role = line; continue; }
    cur.text = [cur.text, line].filter(Boolean).join(" ");
  }
  return out.filter(e => e.company || e.bullets.length || e.text);
}

function parseSummary(contentHtml) {
  return collapseWhitespace(stripTagsToText(contentHtml));
}

function parseResumeFromHtml(html) {
  const bodyHtml = extractBodyHtml(html);
  const header = parseHeaderFromHtml(bodyHtml);
  const sections = splitSectionsFromHtml(bodyHtml).map(section => {
    if (section.title === "SUMMARY") {
      return { type: "summary", title: section.title, text: parseSummary(section.contentHtml) };
    }
    if (section.title === "TECHNICAL SKILLS") {
      return { type: "skills", title: section.title, rows: parseSkillsRows(section.contentHtml) };
    }
    return { type: "entries", title: section.title, ...(section.qualifier ? { qualifier: section.qualifier } : {}),
      entries: parseEntriesFromHtml(section.contentHtml) };
  });
  return { header, sections };
}

function splitSectionsFromText(text) {
  const lines = collapseWhitespace(text).split("\n");
  const sections = [];
  let current = null;
  for (const line of lines) {
    const heading = sectionHeadingOf(line);   // A255: "Academic Projects · M.S. …" is a heading; the rest its qualifier
    // 12-15: ANY heading opens a section — one outside SECTION_ORDER ("HONORS & AWARDS") keeps its own title instead of
    // running on as lines of the section above. A second heading of the same section ("Work Experience" … "Relevant
    // Experience") adds to the first, so no reader that looks for one EXPERIENCE misses half the jobs.
    if (heading) {
      const same = sections.find(s => s.title === heading.title);
      if (same) {
        current = same;
        if (!current.qualifier && heading.qualifier) current.qualifier = heading.qualifier;
        current.lines.push("");
      } else {
        current = { title: heading.title, qualifier: heading.qualifier, lines: [] };
        sections.push(current);
      }
      continue;
    }
    if (!current) continue;
    current.lines.push(line);
  }
  return sections;
}

function parseHeaderFromText(text) {
  const lines = collapseWhitespace(text).split("\n").map(line => line.trim()).filter(Boolean);
  const stopIndex = lines.findIndex(line => !!sectionHeadingOf(line));
  const headerLines = (stopIndex === -1 ? lines.slice(0, 3) : lines.slice(0, stopIndex)).slice(0, 3);
  // (12-15) The contact line is the one with an address, a phone or a link — wherever it sits — so "Name / contact"
  // with no tagline puts the contact in the contact slot, not the tagline's.
  const looksContact = (l) => /@|https?:|www\.|linkedin|github|\+?\d[\d ().-]{6,}\d/i.test(l);
  const [name = "", ...rest] = headerLines;
  const contact = rest.filter(looksContact), tagline = rest.filter(l => !looksContact(l));
  return {
    name,
    tagline: tagline.join(" | "),
    contact: contact.join(" | "),
  };
}

function parseResumeFromText(text) {
  const header = parseHeaderFromText(text);
  const sections = splitSectionsFromText(text).map(readTextSection);
  return { header, sections };
}

/** One section's lines, read by the reader its title calls for. */
function readTextSection(section) {
  {
    const content = section.lines.join("\n");
    const kind = sectionKindOf(section.title);
    if (kind === "summary") {
      return { type: "summary", title: section.title, text: collapseWhitespace(content) };
    }
    if (kind === "skills") {
      return { type: "skills", title: section.title, rows: parseSkillsRows(content) };
    }
    const read = kind === "projects" ? parseProjectEntriesFromText : kind === "list" ? parseListEntriesFromText : parseEntriesFromText;
    return { type: "entries", title: section.title, ...(section.qualifier ? { qualifier: section.qualifier } : {}),
      entries: read(content) };
  }
}

/**
 * (12-15) ONE section's text -> that section's body html (no section-title), read as the section `title` names. No
 * line of it is ever taken for a heading: the résumé editor's per-section text box uses this, so "Project: Inventory
 * platform" under EXPERIENCE stays a line of EXPERIENCE instead of opening a PROJECTS section (owner 12-15: the box
 * "leaked" into other sections). Returns "" when nothing renders.
 */
export function renderSectionBodyFromText(title, text) {
  const content = collapseWhitespace(markTrailingDateGaps(String(text || "")));
  const section = readTextSection({ title: normalizeSectionName(title), lines: content.split("\n") });
  const norm = normalizeStructure({ header: {}, sections: [section] }).sections[0];
  if (!norm || isEmptySection(norm)) return "";
  return renderSection(norm).replace(/^<div class="section-title">[\s\S]*?<\/div>\n?/, "");
}

function normalizeHeaderComparable(value) {
  return collapseWhitespace(stripTagsToText(value || ""))
    .toLowerCase()
    .replace(/[–—]/g, "-")
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[|,;:()[\]{}]/g, " ")
    .replace(/\s*-\s*/g, " - ")
    .replace(/\s+/g, " ")
    .trim();
}

// CHANGE 5: added date+meta check to catch the LLM's duplicate plain <div>
// that contains the date and location after entry-role (e.g. "Jul 2025 – Present\n\nBentonville, AR")
function isDuplicateEntryHeaderLine(line, entry) {
  const text = normalizeHeaderComparable(line);
  if (!text) return false;
  const company = normalizeHeaderComparable(entry.company);
  const meta = normalizeHeaderComparable(entry.meta);
  const role = normalizeHeaderComparable(entry.role);
  const date = normalizeHeaderComparable(entry.date);
  const headerParts = [company, meta, role, date].filter(Boolean);
  if (!headerParts.length) return false;
  const headerText = normalizeHeaderComparable(headerParts.join(" "));
  const compactText = text.replace(/\s+/g, "");
  const compactHeader = headerText.replace(/\s+/g, "");
  if (compactHeader && compactText === compactHeader) return true;

  // A line that IS one of the header's own fields, exactly (AG4). The date-based rules below all
  // require entry.date, and the model frequently leaves entry-date empty and folds the dates into
  // the meta instead — "Technical Assistant | Jul 2016 - Present". That line then matched nothing
  // and rendered a second time, in italics, directly beneath the header that already showed it.
  // An exact match against a field the header renders is an echo by definition, not prose.
  for (const part of headerParts) {
    if (compactText === part.replace(/\s+/g, "")) return true;
  }
  // The same fields written back as one line, in the two orders a model actually writes them.
  if (role && meta && (
    compactText === normalizeHeaderComparable(`${role} ${meta}`).replace(/\s+/g, "") ||
    compactText === normalizeHeaderComparable(`${meta} ${role}`).replace(/\s+/g, "")
  )) return true;
  if (company && meta && compactText === normalizeHeaderComparable(`${company} ${meta}`).replace(/\s+/g, "")) return true;
  if (date && text.includes(date) && (role && text.includes(role))) return true;
  if (date && text.includes(date) && (company && text.includes(company))) return true;
  if (date && meta && text.includes(date) && text.includes(meta)) return true;
  if (role && date && text === normalizeHeaderComparable(`${role} ${date}`)) return true;
  return false;
}

function cleanEntryHeaderDupes(entry) {
  const cleaned = {
    ...entry,
    bullets: [...(entry.bullets || [])],
  };
  while (cleaned.bullets.length && isDuplicateEntryHeaderLine(cleaned.bullets[0], cleaned)) {
    cleaned.bullets.shift();
  }
  if (cleaned.text && isDuplicateEntryHeaderLine(cleaned.text, cleaned)) {
    cleaned.text = "";
  }
  return cleaned;
}

function normalizeStructure(structure = {}) {
  const header = {
    name: collapseWhitespace(structure.header?.name || ""),
    tagline: collapseWhitespace(structure.header?.tagline || ""),
    contact: collapseWhitespace(structure.header?.contact || ""),
  };
  const sections = (structure.sections || [])
    .filter(section => section && section.title)
    .map(section => {
      if (section.type === "summary") {
        return { type: "summary", title: section.title, text: collapseWhitespace(section.text || "") };
      }
      if (section.type === "skills") {
        return {
          type: "skills",
          title: section.title,
          rows: (section.rows || []).map(row => ({
            label: collapseWhitespace(row.label || ""),
            values: collapseWhitespace(row.values || ""),
          })).filter(row => row.label || row.values),
        };
      }
      return {
        type: "entries",
        title: section.title,
        ...(section.qualifier ? { qualifier: collapseWhitespace(section.qualifier) } : {}),   // A255
        entries: mergeEntryFragments((section.entries || []).map(entry => cleanEntryHeaderDupes({
          company: collapseWhitespace(entry.company || ""),
          meta: collapseWhitespace(entry.meta || ""),
          date: collapseWhitespace(entry.date || ""),
          role: collapseWhitespace(entry.role || ""),
          tech: collapseWhitespace(entry.tech || ""),
          text: collapseWhitespace(entry.text || ""),
          bullets: (entry.bullets || []).map(bullet => collapseWhitespace(bullet)).filter(Boolean),
        })).filter(entry => entry.company || entry.role || entry.date || entry.text || entry.bullets.length),
        // a list item (a certificate, an award) is never the "role" of the item above it, any more than a project is
        { projects: isProjectsTitle(section.title) || sectionKindOf(section.title) === "list" })
          .map(cleanEntryHeaderDupes),
      };
    });
  return { header, sections };
}

function mergeEntryFragments(entries = [], { projects = false } = {}) {
  const merged = [];
  for (const entry of entries) {
    const current = {
      company: entry.company || "",
      meta: entry.meta || "",
      date: entry.date || "",
      role: entry.role || "",
      tech: entry.tech || "",
      text: entry.text || "",
      bullets: [...(entry.bullets || [])],
    };
    const last = merged[merged.length - 1];
    // A255: a project named with no term is a project of its own, never the role of the one above.
    const looksLikeRoleOnlyFragment = !projects && !!last
      && !current.date
      && !current.meta
      && !current.role
      && !!current.company
      && current.bullets.length > 0;
    // (12-15) A "role-only fragment" folds in only while the entry above still has no role; once it has one, folding
    // would drop the fragment's line ("Project: Inventory platform" + its bullets under a job) — it stays an entry.
    const startsNewEntry = !last || (
      (current.company || current.date || (current.meta && current.role))
      && !(looksLikeRoleOnlyFragment && !last.role)
    );
    if (startsNewEntry) {
      merged.push(current);
      continue;
    }
    if (!last.role && current.role) last.role = current.role;
    if (!last.role && looksLikeRoleOnlyFragment) last.role = current.company;
    if (!last.tech && current.tech) last.tech = current.tech;
    if (current.text) {
      last.text = [last.text, current.text].filter(Boolean).join(" ").trim();
    }
    if (current.bullets.length) {
      last.bullets.push(...current.bullets);
    }
  }
  return merged;
}

// CHANGE 6: broadened looksHtml to catch LLM output that uses <ul>, <li>,
// <span>, <strong>, or <table> without a <div>, <p>, <body>, or <html> wrapper
// (12-15) Text copied from a PDF or Word keeps the gap between a line's words and its right-aligned date as a run of
// spaces or a tab ("State University, B.S.    2019"). Once collapsed, a lone year there no longer reads as a date, so
// the gap becomes " | " first — only where a date ends the line.
let TRAILING_DATE_GAP = null;
function markTrailingDateGaps(text) {
  TRAILING_DATE_GAP ||= new RegExp(`(\\S)(?:\\t+[ \\t]*|[ \\t]{2,})(\\(?(?:${DATE_RANGE_SOURCE}|${DATE_SINGLE}|${DATE_YEAR})\\)?)[ \\t]*$`, "gim");
  return String(text).replace(TRAILING_DATE_GAP, (_m, before, date) => `${before} | ${date}`)
    // a lone year after ONE space ends a header that already has separators ("LedgerLite | React, Node.js 2023") —
    // never a bullet, never prose
    .split("\n").map(line => (line.length <= 110 && /[|,·]/.test(line) && !isBulletLine(line.trim())
      && !/[|]\s*(?:19|20)\d{2}\s*$/.test(line) && !new RegExp(`(?:${DATE_SINGLE}|${DATE_RANGE_SOURCE})\\s*\\)?\\s*$`, "i").test(line)
      ? line.replace(/([A-Za-z.+#)])\s((?:19|20)\d{2})\s*$/, "$1 | $2") : line)).join("\n");
}

export function buildStructuredResume(raw) {
  const rawText = String(raw || "");
  const normalized = collapseWhitespace(/<[a-z][\s\S]*>/i.test(rawText) ? rawText : markTrailingDateGaps(rawText));
  if (!normalized) return { header: { name: "", tagline: "", contact: "" }, sections: [] };
  const looksHtml = /<html[\s>]|<body[\s>]|<div[\s>]|<p[\s>]|<section[\s>]|<ul[\s>]|<li[\s>]|<span[\s>]|<strong[\s>]|<table[\s>]/i.test(normalized);
  const structure = looksHtml ? parseResumeFromHtml(normalized) : parseResumeFromText(normalized);
  const normalizedStructure = normalizeStructure(structure);
  if (looksHtml && !normalizedStructure.sections.length) {
    return normalizeStructure(parseResumeFromText(stripTagsToText(normalized)));
  }
  return normalizedStructure;
}

function renderHeader(header) {
  if (!header.name && !header.tagline && !header.contact) return "";
  return `<div class="header">
  ${header.name ? `<div class="name">${renderInlineRichText(header.name)}</div>` : ""}
  ${header.tagline ? `<div class="tagline">${renderInlineRichText(header.tagline)}</div>` : ""}
  ${header.contact ? `<div class="contact">${renderInlineRichText(header.contact)}</div>` : ""}
</div>`;
}

function renderEntry(entry) {
  const metaText = [entry.company, entry.meta].filter(Boolean).join(entry.meta ? ` <span class="sep">|</span> ` : "");
  const bulletsHtml = entry.bullets.length
    ? `<ul class="bullets">
${entry.bullets.map(bullet => `  <li>${renderInlineRichText(bullet)}</li>`).join("\n")}
</ul>`
    : "";
  return `<div class="entry">
  <div class="entry-header">
    <div>${metaText ? `<span class="entry-org">${renderInlineRichText(entry.company)}</span>${entry.meta ? ` <span class="entry-meta"><span class="sep">|</span> ${renderInlineRichText(entry.meta)}</span>` : ""}` : ""}</div>
    ${entry.date ? `<div class="entry-date">${renderInlineRichText(entry.date)}</div>` : ""}
  </div>
  ${entry.role ? `<div class="entry-role">${renderInlineRichText(entry.role)}</div>` : ""}
  ${entry.tech ? `<div class="tech-line">${renderInlineRichText(entry.tech)}</div>` : ""}
  ${entry.text ? `<div>${renderInlineRichText(entry.text)}</div>` : ""}
  ${bulletsHtml}
</div>`;
}

// CHANGE 7: skills section now renders as a bullet list instead of a table
// for better ATS compatibility and to match the Twilio format
function renderSection(section) {
  if (section.type === "summary") {
    return `<div class="section-title">${section.title}</div>
<div>${renderInlineRichText(section.text)}</div>`;
  }
  if (section.type === "skills") {
    return `<div class="section-title">${section.title}</div>
<ul class="bullets">
${section.rows.map(row => `  <li>${row.label ? `<strong>${renderInlineRichText(row.label)}</strong> ` : ""}${renderInlineRichText(row.values)}</li>`).join("\n")}
</ul>`;
  }
  // A255: a heading's qualifier ("· M.S. Computer Science, …") is written back after the heading, so it round-trips.
  // 12-15: escaped — a section can now carry the résumé's own heading words ("HONORS & AWARDS").
  return `<div class="section-title">${escapeHtml(section.title)}${section.qualifier ? ` · ${renderInlineRichText(section.qualifier)}` : ""}</div>
${section.entries.map(renderEntry).join("\n")}`;
}

/** True when a section would render as a heading over nothing. */
function isEmptySection(section) {
  if (section.type === "summary") return !String(section.text || "").trim();
  if (section.type === "skills")  return !(section.rows || []).length;
  return !(section.entries || []).length;
}

export function renderStructuredResume(structure) {
  const normalized = normalizeStructure(structure);
  // 12-15: a section whose title is not in SECTION_ORDER ("HONORS & AWARDS", "LANGUAGES", a heading from pasted HTML) is
  // KEPT — after the known ones, in the order it appeared. It used to vanish from the document without a trace.
  const orderedSections = [
    ...SECTION_ORDER.flatMap(title => normalized.sections.filter(section => section.title === title)),
    ...normalized.sections.filter(section => !SECTION_ORDER.includes(section.title)),
  ]
    // A section with nothing in it renders as a title and a rule line over blank space, which is
    // worse than not being there — it reads to a human as a section the candidate forgot to fill
    // in, and to an ATS as an empty field. Absent means ABSENT (AI1 requirement 2), and the
    // sections beneath reflow because the layout is document flow with no reserved slots.
    //
    // THIS IS NOT WHAT ENFORCES THE SUMMARY TOGGLE. That is the prompt: with the summary off the
    // rules to write one are not in the model's context, so there is no summary here to drop. A
    // stripping step is exactly what AI1 requirement 3 rules out, because it fails open. This
    // drops EMPTY sections, of any kind, which was always the right thing to do with one.
    .filter(section => !isEmptySection(section));
  const body = [
    renderHeader(normalized.header),
    ...orderedSections.map(renderSection),
  ].filter(Boolean).join("\n");
  return `<html><head>${RESUME_STYLE_BLOCK}</head><body>
${body}
<!-- Save and submit as PDF (print to PDF from browser). Do not submit as image PDF, Google Docs link, or scanned document. -->
</body></html>`;
}

export function normalizeResumeHtml(raw) {
  const cleaned = stripInvalidUnicode(String(raw || ""))
    .replace(/```html|```/gi, "")
    .replace(/<!-- A_PLUS SELECTION[\s\S]*?-->/gi, "")
    .replace(/<!-- CUSTOM_SAMPLER SELECTION[\s\S]*?-->/gi, "")
    .trim();
  return renderStructuredResume(buildStructuredResume(cleaned));
}

export function stripResumeHtml(html) {
  return collapseWhitespace(
    decodeHtmlEntities(
      String(html || "")
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
        .replace(/<!-- A_PLUS SELECTION[\s\S]*?-->/gi, "")
        .replace(/<!-- CUSTOM_SAMPLER SELECTION[\s\S]*?-->/gi, "")
        .replace(/<[^>]+>/g, " ")
    )
  ).replace(/\s+([,.;:!?])/g, "$1");
}