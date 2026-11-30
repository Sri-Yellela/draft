// services/payloadResume.js — ⭐ D65 · WORK HISTORY AND SKILLS COME FROM THE RÉSUMÉ IN THE PAYLOAD.
//
// Owner, 10-07: "work history and skills would come from the parsed résumé currently being used to
// apply, the one in the payload. If that needs a migration that's what we'll do. The user might claim
// some skills and these should be filled in."
//
// Before this, a packet's work history came from the BASE résumé whatever résumé the packet carried —
// so a tailored résumé that dropped a role still had that role filled into the employer's form, and the
// form and the attached résumé disagreed. Now:
//   · the résumé the packet CARRIES (a tailored one in `resumes`, or the base one under D66) is parsed
//     by the same buildStructuredResume the renderer uses — in-house, no model (D17);
//   · the parse is STORED WITH THAT RÉSUMÉ (migration 138: parsed_json + parsed_basis), written once and
//     re-parsed only when the résumé's text changes (the basis is a hash of the text). The packet
//     references the résumé; it does not copy the parse;
//   · user-claimed skills (user_profile.confirmed_skills — the ones the user added in the app) are ADDED
//     to the résumé's skills, deduplicated, never removed by a parse, and marked as the user's claim;
//   · ⛔ a parse that reads nothing fills NOTHING for work history and the résumé's skills, and says so —
//     it never falls back to another résumé's roles (that would resurrect what the tailored one dropped).
import crypto from "node:crypto";
import { buildStructuredResume } from "./resumeFormatter.js";
import { knownTechName } from "../shared/techVocabulary.js";   // A255: the skills splitter's "known technology"

export const RESUME_PARSE_VERSION = 1;
// ⭐ A255 (owner 11-29): the PARSER's revision, stored inside parsed_json — bump it when buildStructuredResume or the
// skills split reads a résumé differently, and every stored parse is re-taken the next time its résumé is read.
// 2 = projects headings with a qualifier, project entries, wrapped bullets, "X and Y" skills.
export const PARSER_REVISION = 2;
export const PARSE_FAILED_MESSAGE =
  "draft could not read the work history and skills from this résumé, so those sections are left for you to fill.";

export function parseBasis(text) {
  return `v${RESUME_PARSE_VERSION}:` + crypto.createHash("sha1").update(String(text ?? "")).digest("hex").slice(0, 16);
}

/** True when a structured résumé has anything the fill can use. */
export function parseReadSomething(structured) {
  return !!structured && Array.isArray(structured.sections) && structured.sections.some(s =>
    (s?.type === "entries" && (s.entries || []).length) || (s?.type === "skills" && (s.rows || []).length));
}

// ⭐ A229 (46s, found on production): a skills line written as a bold heading with NO colon ("Languages Java, Kotlin")
// parses with an empty label, so the heading was glued to the first skill ("Languages Java") — on Profile, in packets,
// and against Atlas. Only these known section headings are split off (a skill that merely starts with a word like
// "Data" is never cut); an optional parenthetical after the heading goes with it ("Cloud & DevOps (AWS) AWS Lambda").
// Unambiguous headings split with or without a parenthetical; words that also START real skill names ("Cloud Computing",
// "Infrastructure as Code", "Testing Library") split only when a parenthetical follows them ("Cloud (GCP) GCP Pub/Sub").
const SKILL_HEADINGS = ["programming languages", "languages", "frameworks & libraries", "frameworks and libraries", "frameworks", "libraries",
  "testing & tooling", "testing and tooling", "tools & platforms", "databases", "cloud & devops", "cloud and devops", "frontend", "front-end",
  "backend & apis", "backend and apis", "backend", "back-end", "observability", "distributed systems", "data processing", "platforms",
  "technologies", "technical skills", "methodologies"];
const PAREN_ONLY_HEADINGS = ["cloud", "devops", "tools", "tooling", "testing", "infrastructure", "monitoring", "mobile", "apis", "data"];
const esc = (h) => h.replace(/[.*+?^${}()|[\]\\&]/g, "\\$&");
const HEADING_RE = new RegExp(`^(?:(${SKILL_HEADINGS.map(esc).join("|")})(\\s*\\([^)]*\\))?|(${PAREN_ONLY_HEADINGS.map(esc).join("|")})(\\s*\\([^)]*\\)))\\s+(\\S.*)$`, "i");
/** "Languages Java" → "Java" when the row has no label of its own. Pure. */
export function stripGluedHeading(first) {
  const m = HEADING_RE.exec(String(first || "").trim());
  // A255: "Observability and Prometheus" is two skills joined, not a heading glued to "and Prometheus".
  return m && !/^(?:and|&)\s/i.test(m[5]) ? m[5].trim() : String(first || "").trim();
}

// ⭐ A255 (owner 11-29) · "Observability and Prometheus" WAS ONE SKILL. The row was split on , ; | • · only. Now " and " /
// " & " — and "/" between two TECHNOLOGIES — split too, but ONLY when both sides are known (a technology from
// shared/techVocabulary.js, or one of the skills below); a phrase the vocabulary knows as one stays whole (CI/CD,
// Pub/Sub, TCP/IP, R&D, Search and Rescue — neither half is known, or it is listed here as a compound).
const KNOWN_SKILLS = new Set(["observability", "monitoring", "logging", "alerting", "tracing", "distributed tracing", "testing",
  "unit testing", "integration testing", "load testing", "microservices", "distributed systems", "system design", "api design",
  "rest apis", "rest", "machine learning", "deep learning", "data engineering", "data analysis", "data modeling", "etl",
  "ci/cd", "devops", "sre", "agile", "scrum", "kanban", "cloud computing", "security", "networking", "debugging",
  "performance tuning", "event streaming", "event-driven architecture", "caching", "concurrency", "containers",
  "infrastructure as code", "code review", "code reviews", "mentoring", "technical writing", "accessibility"]);
const COMPOUNDS = new Set(["ci/cd", "pub/sub", "tcp/ip", "r&d", "a/b testing", "ui/ux", "pl/sql", "i/o", "search and rescue",
  "research and development", "sales and marketing", "mergers and acquisitions", "health and safety", "learning and development",
  "diversity and inclusion", "profit and loss", "html/css"]);
const knownSkill = (s) => !!knownTechName(s) || KNOWN_SKILLS.has(String(s).trim().toLowerCase());
/** One skill as written → one or more skills ("Observability and Prometheus" → both; "CI/CD" stays). Pure. */
export function splitSkillPhrase(phrase) {
  const t = String(phrase || "").trim();
  if (!t || COMPOUNDS.has(t.toLowerCase())) return t ? [t] : [];
  const byAnd = t.split(/\s+(?:and|&)\s+/i);
  if (byAnd.length > 1 && byAnd.every(knownSkill)) return byAnd.map(s => s.trim());
  const bySlash = t.split(/\s*\/\s*/);
  if (bySlash.length > 1 && bySlash.every(s => !!knownTechName(s))) return bySlash.map(s => s.trim());
  return [t];
}

/** The résumé's skills, from its SKILLS section(s): "Languages: Java, Python" → ["Java", "Python"]. */
export function skillsOfStructured(structured) {
  const out = [];
  for (const s of structured?.sections || []) {
    if (s?.type !== "skills") continue;
    for (const r of s.rows || []) {
      const split = String(r?.values || "").split(/\s*(?:,|;|\||•|·)\s*/);
      if (!String(r?.label || "").trim() && split.length) split[0] = stripGluedHeading(split[0]);   // A229
      const parts = split.flatMap(v => splitSkillPhrase(v.replace(/^[-–—\s]+|[.\s]+$/g, "")));   // A255
      for (const v of parts) {
        const t = v.replace(/^[-–—\s]+|[.\s]+$/g, "").trim();
        if (t && t.length <= 60 && !out.some(x => x.toLowerCase() === t.toLowerCase())) out.push(t);
      }
    }
  }
  return out;
}

function hasColumn(db, table, col) {
  try { return db.prepare(`PRAGMA table_info(${table})`).all().some(c => c.name === col); } catch { return false; }
}

/**
 * The parse of the résumé a packet carries — read from its stored parse when that parse was taken from
 * the text the résumé holds NOW, otherwise parsed and stored. `resumeId` names a row in `resumes` (the
 * packet's resume_artifact_id); without one, the user's base résumé is used.
 * @returns {{ source: "tailored"|"base"|null, resumeId: number|null, structured: object|null, ok: boolean, cached: boolean }}
 *   source null — there is no résumé at all (an answers-only packet, D66 lane B 3).
 */
export function payloadResumeParse(db, { userId, resumeId = null }) {
  let row = null, table = null, source = null, text = null;
  if (resumeId != null) {
    try { row = db.prepare("SELECT * FROM resumes WHERE id = ? AND user_id = ?").get(resumeId, userId); } catch { row = null; }
    if (row) { table = "resumes"; source = "tailored"; text = row.html; }
  }
  // The base résumé an application carries: the ACTIVE profile's first (what D66 sends), else the account's.
  if (!row) {
    try {
      row = db.prepare(`SELECT pbr.* FROM profile_base_resumes pbr JOIN domain_profiles dp ON dp.id = pbr.profile_id
        WHERE pbr.user_id = ? AND dp.is_active = 1 AND TRIM(COALESCE(pbr.content, '')) != '' LIMIT 1`).get(userId) || null;
    } catch { row = null; }
    if (row) { table = "profile_base_resumes"; source = "base"; text = row.content; }
  }
  if (!row) {
    try { row = db.prepare("SELECT * FROM base_resume WHERE user_id = ?").get(userId); } catch { row = null; }
    if (row) { table = "base_resume"; source = "base"; text = row.content; }
  }
  if (!row || !String(text || "").trim()) return { source: null, resumeId: null, structured: null, ok: false, cached: false };

  const basis = parseBasis(text);
  if (row.parsed_basis === basis && row.parsed_json) {
    try {
      // ⭐ A255: a parse stored by an older PARSER (no or a lower `parserRev`) is re-taken on this read — one row, when it
      // is next read; never a boot pass over the table. The basis itself is unchanged (it names the TEXT; the profile's
      // imported_basis and the trial-sample check compare it).
      const { parserRev, ...structured } = JSON.parse(row.parsed_json);
      if (parserRev === PARSER_REVISION) {
        return { source, resumeId: source === "tailored" ? row.id : null, structured, ok: parseReadSomething(structured), cached: true };
      }
    } catch { /* a damaged stored parse is re-taken below */ }
  }
  let structured = null;
  try { structured = buildStructuredResume(text); } catch { structured = null; }
  if (structured && hasColumn(db, table, "parsed_json")) {
    try {
      const key = table === "profile_base_resumes" ? "profile_id" : "id";
      db.prepare(`UPDATE ${table} SET parsed_json = ?, parsed_basis = ? WHERE ${key} = ?`).run(JSON.stringify({ ...structured, parserRev: PARSER_REVISION }), basis, row[key]);
    } catch { /* storing is an optimisation; the parse itself is the answer */ }
  }
  return { source, resumeId: source === "tailored" ? row.id : null, structured, ok: parseReadSomething(structured), cached: false };
}

/** The user's own claimed skills — user_profile.confirmed_skills, which the user adds in the app. */
export function claimedSkillsOf(profile) {
  try {
    const raw = Array.isArray(profile?.confirmed_skills) ? profile.confirmed_skills : JSON.parse(profile?.confirmed_skills || "[]");
    const out = [];
    for (const s of Array.isArray(raw) ? raw : []) {
      const t = String(typeof s === "string" ? s : s?.name ?? s?.skill ?? "").trim();
      if (t && !out.some(x => x.toLowerCase() === t.toLowerCase())) out.push(t);
    }
    return out;
  } catch { return []; }
}
