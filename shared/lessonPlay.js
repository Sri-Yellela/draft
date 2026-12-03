// ⭐ D210 P6 (47t, owner 12-03: "build steps 1 through 6") · THE LESSON PLAYER'S PURE PARTS — shared by the player
// (client/src/pages/atlas/AtlasCourses.jsx), the validator (scripts/atlas/checkCourses.mjs) and the tests. No model (D190).
//   mathBlank(line)       idea 2 · "guess first": a worked line's last result ("… = 1012") becomes a blank to fill
//   blankLineOf(lines)    which line of a math step is the blank (the first worked line with a numeric result)
//   sameAnswer(a, b)      a typed answer matches ("3,845" = "3845" = "3845.0"; a unicode minus is a minus)
//   evalExpr(src, vars)   idea 6 · "live numbers": + − × ÷ ^, ( ), log2 log10 ln sqrt floor ceil round abs min max — no eval()
//   fillTemplate(t, vars) "levels = {floor(log2(n)) + 1}" → "levels = 20"; a bad expression stays visible as "?"
//   liveProblems(live)    what is wrong with a step's `live` (the validator's words)
//   fmtNum(x)             1000000 → "1,000,000", 2.5849 → "2.58"

const NUM = /^[−-]?\d[\d,]*(?:\.\d+)?$/;
/** "i = 3: 1000 + 3 × 4 = 1012" (or "… = 9 → 10 levels") → { before: "i = 3: 1000 + 3 × 4 = ", answer: "1012", after: "" } — null when the line's
 *  last "=" is not followed by a plain number (a definition, a formula, a word). The number may be followed by a unit word. */
export function mathBlank(line) {
  const s = String(line ?? "");
  const at = Math.max(s.lastIndexOf("="), s.lastIndexOf("→"));     // "… = 9 → 10 levels": the arrow's result counts too
  if (at < 0) return null;
  const left = s.slice(0, at), sign = s[at];
  if (!/\d/.test(left)) return null;                                 // "address(i) = base + i × size" — nothing worked yet
  const m = s.slice(at + 1).match(/^(\s*)([−-]?\d[\d,]*(?:\.\d+)?)(\s*[A-Za-z%µ][^=]*)?$/);
  if (!m || !NUM.test(m[2])) return null;
  return { before: `${left}${sign}${m[1]}`, answer: m[2], after: m[3] || "" };
}

/** The line of a math step to leave blank: the first worked line with a numeric result (−1 = none). */
export function blankLineOf(lines = []) {
  return (lines || []).findIndex((l) => mathBlank(l));
}

const norm = (x) => String(x ?? "").trim().replace(/[−–]/g, "-").replace(/[,\s_]/g, "");
/** A typed answer matches the line's number (commas, spaces and a trailing ".0" do not matter). */
export function sameAnswer(typed, answer) {
  const a = norm(typed), b = norm(answer);
  if (!a) return false;
  if (a === b) return true;
  const x = Number(a), y = Number(b);
  return Number.isFinite(x) && Number.isFinite(y) && Math.abs(x - y) <= Math.max(1e-9, Math.abs(y) * 1e-9);
}

// ── a tiny expression reader (recursive descent): expr := term (("+"|"-") term)* · term := unary (("*"|"/") unary)* ·
// unary := "-" unary | power · power := atom ("^" unary)? · atom := number | name | name "(" args ")" | "(" expr ")" ──
const FNS = Object.freeze({ log2: Math.log2, log10: Math.log10, ln: Math.log, sqrt: Math.sqrt, floor: Math.floor, ceil: Math.ceil,
  round: Math.round, abs: Math.abs, min: Math.min, max: Math.max });
export const LIVE_FUNCTIONS = Object.freeze(Object.keys(FNS));
function tokens(src) {
  const s = String(src ?? "").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
  const out = [];
  for (let i = 0; i < s.length;) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    const num = s.slice(i).match(/^\d+(?:\.\d+)?(?:e[+-]?\d+)?/i);
    if (num) { out.push({ t: "n", v: Number(num[0]) }); i += num[0].length; continue; }
    const name = s.slice(i).match(/^[A-Za-z_][A-Za-z0-9_]*/);
    if (name) { out.push({ t: "id", v: name[0] }); i += name[0].length; continue; }
    if ("+-*/^(),".includes(c)) { out.push({ t: c }); i++; continue; }
    throw new Error(`unexpected "${c}"`);
  }
  return out;
}
/** The value of an expression over `vars` ({ n: 1000 }); throws on anything it does not know. */
export function evalExpr(src, vars = {}) {
  const tk = tokens(src);
  let p = 0;
  const peek = () => tk[p]?.t, eat = (t) => { if (tk[p]?.t !== t) throw new Error(`expected "${t}"`); return tk[p++]; };
  const expr = () => { let v = term(); while (peek() === "+" || peek() === "-") v = tk[p++].t === "+" ? v + term() : v - term(); return v; };
  const term = () => { let v = unary(); while (peek() === "*" || peek() === "/") v = tk[p++].t === "*" ? v * unary() : v / unary(); return v; };
  const unary = () => (peek() === "-" ? (p++, -unary()) : power());
  const power = () => { const b = atom(); return peek() === "^" ? (p++, b ** unary()) : b; };
  const atom = () => {
    const x = tk[p];
    if (!x) throw new Error("ends too soon");
    if (x.t === "n") { p++; return x.v; }
    if (x.t === "(") { p++; const v = expr(); eat(")"); return v; }
    if (x.t === "id") {
      p++;
      if (peek() === "(") {
        const fn = FNS[x.v];
        if (!fn) throw new Error(`no function "${x.v}"`);
        p++; const args = [expr()];
        while (peek() === ",") { p++; args.push(expr()); }
        eat(")");
        return fn(...args);
      }
      if (!Object.prototype.hasOwnProperty.call(vars, x.v)) throw new Error(`no value "${x.v}"`);
      return Number(vars[x.v]);
    }
    throw new Error(`unexpected "${x.t}"`);
  };
  const v = expr();
  if (p !== tk.length) throw new Error("extra text");
  return v;
}

/** 1000000 → "1,000,000"; 2.5849 → "2.58"; a huge or tiny value keeps 3 significant figures. */
export function fmtNum(x) {
  if (!Number.isFinite(x)) return "?";
  if (Math.abs(x) >= 1e15) return x.toExponential(2);
  const r = Math.round(x * 100) / 100;
  return r.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

/** "{floor(log2(n)) + 1} levels" → "20 levels" over vars; a bad expression shows "?". */
export function fillTemplate(t, vars = {}) {
  return String(t ?? "").replace(/\{([^{}]+)\}/g, (_, e) => { try { return fmtNum(evalExpr(e, vars)); } catch { return "?"; } });
}

/** A step's `live` = { vars: [{ name, label, min, max, value, log? }], lines: [template], bars?: [{ label, expr }] } — its problems. */
export function liveProblems(live) {
  const out = [];
  if (!live || typeof live !== "object") return ["live must be an object"];
  const vars = Array.isArray(live.vars) ? live.vars : [];
  if (!vars.length || vars.length > 3) out.push("live needs 1–3 vars");
  const at = {};
  for (const v of vars) {
    if (!/^[a-z][a-z0-9_]*$/i.test(v?.name || "") || FNS[v.name]) out.push(`live var "${v?.name}" needs a plain name`);
    if (!(Number.isFinite(v?.min) && Number.isFinite(v?.max) && v.min < v.max)) out.push(`live var "${v?.name}" needs min < max`);
    else if (!(Number.isFinite(v.value) && v.value >= v.min && v.value <= v.max)) out.push(`live var "${v.name}" value is outside min–max`);
    else if (v.log && v.min < 1) out.push(`live var "${v.name}" is on a log slider, which moves in whole numbers, so min must be at least 1`);
    if (!String(v?.label || "").trim()) out.push(`live var "${v?.name}" needs a label`);
    at[v?.name] = v?.value;
  }
  const lines = Array.isArray(live.lines) ? live.lines : [];
  if (!lines.length) out.push("live needs lines");
  const exprs = [...lines.flatMap((l) => [...String(l).matchAll(/\{([^{}]+)\}/g)].map((m) => m[1])), ...(live.bars || []).map((b) => b?.expr)];
  if (lines.length && !exprs.length) out.push("live lines need at least one {expression}");
  for (const e of exprs) { try { if (!Number.isFinite(evalExpr(e, at))) out.push(`live "${e}" is not a number at the starting values`); } catch (err) { out.push(`live "${e}": ${err.message}`); } }
  for (const b of live.bars || []) if (!String(b?.label || "").trim()) out.push("a live bar needs a label");
  return out;
}

/** A slider position (0–1000) ↔ a value: linear, or logarithmic for a var marked log (1 → 1,000,000 in even steps). */
export function sliderToValue(v, pos) {
  const f = Math.min(1, Math.max(0, pos / 1000));
  const x = v.log ? Math.exp(Math.log(v.min) + f * (Math.log(v.max) - Math.log(v.min))) : v.min + f * (v.max - v.min);
  return v.int || v.log || Math.abs(v.max - v.min) > 20 ? Math.round(x) : Math.round(x * 100) / 100;   // int: whole numbers only
}
export function valueToSlider(v, x) {
  const f = v.log ? (Math.log(x) - Math.log(v.min)) / (Math.log(v.max) - Math.log(v.min)) : (x - v.min) / (v.max - v.min);
  return Math.round(Math.min(1, Math.max(0, f)) * 1000);
}

/** A step's `ask` = { q, choices: [2–4 strings], answer: index, why } — its problems (idea 2's authored question). */
export function askProblems(ask) {
  const out = [];
  if (!ask || typeof ask !== "object") return ["ask must be an object"];
  if (!String(ask.q || "").trim()) out.push("ask needs a question");
  if (!Array.isArray(ask.choices) || ask.choices.length < 2 || ask.choices.length > 4) out.push("ask needs 2–4 choices");
  else if (!Number.isInteger(ask.answer) || ask.answer < 0 || ask.answer >= ask.choices.length) out.push("ask.answer must index a choice");
  if (!String(ask.why || "").trim()) out.push("ask needs a why (said after the guess)");
  return out;
}

/** The plain ↔ science pairing for idea 5's side-by-side review: each plain step with the science / math steps that name it.
 *  A step may say which plain step it explains (`pairs_with`: the plain step's index); otherwise the k-th science step pairs
 *  with the k-th plain step and the math steps follow the plain step their science step paired with. */
export function reviewRows(steps = []) {
  const plain = [], rest = [];
  steps.forEach((st, i) => (st.layer === "plain" ? plain : st.layer === "science" || st.layer === "math" ? rest : []).push(i));
  const rows = plain.map((i) => ({ plain: i, deeper: [] }));
  if (!rows.length) return [];
  let k = 0, last = 0;
  for (const i of rest) {
    const st = steps[i];
    let r = Number.isInteger(st.pairs_with) ? plain.indexOf(st.pairs_with) : -1;
    if (r < 0) r = st.layer === "science" ? Math.min(k++, rows.length - 1) : last;
    last = r;
    rows[r].deeper.push(i);
  }
  return rows;
}
