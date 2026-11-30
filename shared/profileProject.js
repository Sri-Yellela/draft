// shared/profileProject.js — ⭐ A255 (owner 11-29) · A PROJECT FROM THE RÉSUMÉ, ON THE PROFILE.
//
// The profile's projects table holds a name and a description (D109, migration 184). A project read from the résumé
// carries more — its context (the course), its term, its stack and its bullets — so the description is written in ONE
// plain, editable shape and read back the same way (the server for the page, the client for the card):
//
//   Distributed Systems · Spring 2024
//   Stack: Java, Paxos, gRPC, Docker, JUnit
//   • Designed …
//   • Built …
//
// A description the person typed by hand reads as-is (no "Stack:" line, no bullets → just its text). Pure; no model.

export const PROJECT_DESCRIPTION_MAX = 1000;   // services/structuredProfile.js saveSection's cap — a composed one fits it

const SEASON_MONTHS = { spring: ["01", "05"], summer: ["06", "08"], fall: ["09", "12"], autumn: ["09", "12"] };

/**
 * A term or a date range → { start, end } as YYYY-MM (either may be null), `current` only when the text says so.
 * "Spring 2024" → 2024-01..2024-05 · "Summer" → Jun–Aug · "Fall" → Sep–Dec · "Winter 2024" → 2023-12..2024-02 ·
 * "2024–2025" → 2024-01..2025-12 · "Jan 2023 – Present" → 2023-01, current. ⛔ A missing end is NEVER "now".
 */
export function projectDates(text) {
  const t = String(text || "").trim();
  const none = { start: null, end: null, current: false };
  if (!t) return none;
  const season = /^(spring|summer|fall|autumn|winter)\s+((?:19|20)\d{2})$/i.exec(t);
  if (season) {
    const y = Number(season[2]), s = season[1].toLowerCase();
    if (s === "winter") return { start: `${y - 1}-12`, end: `${y}-02`, current: false };
    const [a, b] = SEASON_MONTHS[s];
    return { start: `${y}-${a}`, end: `${y}-${b}`, current: false };
  }
  const parts = t.split(/\s*(?:–|—|\s-\s|(?<=\d)-(?=\s*(?:\d|present|current|now))|\bto\b)\s*/i).filter(Boolean);
  const current = /\b(present|current|now)\b/i.test(t);
  const one = (p, end) => {
    const sp = /^(spring|summer|fall|autumn|winter)\s+((?:19|20)\d{2})$/i.exec(String(p || "").trim());
    if (sp) { const r = projectDates(sp[0]); return end ? r.end : r.start; }
    const y = /\b((?:19|20)\d{2})\b/.exec(String(p || ""))?.[1];
    if (!y) return null;
    const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
    const m = MONTHS.findIndex(x => new RegExp(`\\b${x}`, "i").test(String(p)));
    return `${y}-${m >= 0 ? String(m + 1).padStart(2, "0") : end ? "12" : "01"}`;
  };
  const start = one(parts[0], false);
  if (!start) return none;
  if (current) return { start, end: null, current: true };
  const end = parts.length > 1 ? one(parts[parts.length - 1], true) : one(parts[0], true);
  return { start, end, current: false };
}

/** A stack line → its technologies, each once ("Java · Paxos · gRPC" → ["Java", "Paxos", "gRPC"]). */
export function stackOf(line) {
  const out = [];
  for (const p of String(line || "").replace(/^stack\s*:\s*/i, "").split(/\s*(?:,|;|·|•|\|)\s*/)) {
    const t = p.trim();
    if (t && !out.some(x => x.toLowerCase() === t.toLowerCase())) out.push(t);
  }
  return out;
}

/** { context, term, tech[], bullets[] } → the one description shape above, within PROJECT_DESCRIPTION_MAX (whole bullets). */
export function projectDescription({ context = "", term = "", tech = [], bullets = [] } = {}) {
  const lines = [];
  const head = [context, term].map(s => String(s || "").trim()).filter(Boolean).join(" · ");
  if (head) lines.push(head);
  if (tech.length) lines.push(`Stack: ${tech.join(", ")}`);
  for (const b of bullets) {
    const line = `• ${String(b).trim()}`;
    if ([...lines, line].join("\n").length > PROJECT_DESCRIPTION_MAX) break;
    lines.push(line);
  }
  return lines.join("\n").slice(0, PROJECT_DESCRIPTION_MAX) || null;
}

/** The description read back: { line, tech[], bullets[], text } — `line` the context · term, `text` anything else. */
export function projectParts(description) {
  const out = { line: "", tech: [], bullets: [], text: "" };
  const lines = String(description || "").split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const composed = lines.some(l => /^stack\s*:/i.test(l) || /^[•\-*]\s+/.test(l));
  const rest = [];
  lines.forEach((l, i) => {
    if (/^stack\s*:/i.test(l)) out.tech = stackOf(l);
    else if (/^[•\-*]\s+/.test(l)) out.bullets.push(l.replace(/^[•\-*]\s+/, ""));
    else if (i === 0 && composed) out.line = l;   // the composed shape's first line is the context · term
    else rest.push(l);
  });
  out.text = rest.join(" ");
  return out;
}
