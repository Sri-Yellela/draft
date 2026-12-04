// ⭐ A257 · The employer API keys the keyed channels use — and ONLY keys an employer gave draft.
// A key is the employer's own consent to receive applications from draft's server through their ATS's documented API
// (Greenhouse Job Board API; Ashby applicationForm.submit). Without one, a channel requires the person's own browser:
// requiresHumanToken stays true and the run goes to the extension hand-off (A187-1).
//
// WHERE THE KEYS LIVE: the ATS_EMPLOYER_KEYS environment variable (a Railway secret), JSON:
//   { "greenhouse": { "<board token>": "<Job Board API key>" }, "ashby": { "<jobs.ashbyhq.com org>": "<API key>" } }
// Never in the database, never in the repo, never logged, never returned by describe() or a dry run.

const ATS = new Set(["greenhouse", "ashby"]);

/** Parse once per env object; a malformed value means no keys (and says so once), never a crash. */
const cache = new WeakMap();
function table(env) {
  if (cache.has(env)) return cache.get(env);
  let t = {};
  const raw = env?.ATS_EMPLOYER_KEYS;
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") t = parsed;
    } catch {
      console.warn("[ats-submit] ATS_EMPLOYER_KEYS is not valid JSON — no employer keys loaded");
    }
  }
  cache.set(env, t);
  return t;
}

/** The employer's key for this board / org, or null. Board names compare case-insensitively. */
export function employerKeyFor(atsType, board, env = process.env) {
  if (!ATS.has(atsType) || !board) return null;
  const byBoard = table(env)[atsType];
  if (!byBoard || typeof byBoard !== "object") return null;
  const want = String(board).toLowerCase();
  for (const [b, key] of Object.entries(byBoard)) {
    if (b.toLowerCase() === want && typeof key === "string" && key.trim()) return key.trim();
  }
  return null;
}

/** HTTP Basic with the key as the username and an empty password — both vendors' documented scheme (read 12-03). */
export function basicAuth(key) {
  return `Basic ${Buffer.from(`${key}:`).toString("base64")}`;
}
export const REDACTED_AUTH = "Basic <employer API key — redacted>";
