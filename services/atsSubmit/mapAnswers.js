// ⭐ A257 · DETERMINISTIC answer mapping for the keyed ATS channels — exact or normalised matches only.
// Anything that is not a single, exact hit goes to `unresolved`, and the run holds at review: no fuzzy match, no model,
// no "closest option". The person's own answers are the only source; a question nobody answered is never invented.

/** The one normalisation: Unicode-folded, lower case, one space, a trailing "*", "?", ":" or "." dropped. */
export function normLabel(s) {
  return String(s ?? "").normalize("NFKC").toLowerCase().replace(/[\s ]+/g, " ").replace(/[\s*?:.]+$/g, "").trim();
}

/** byLabel {label: value} → Map(normalised label → value); two labels that normalise alike with different values are AMBIGUOUS. */
export function labelIndex(byLabel = {}) {
  const idx = new Map();
  for (const [label, value] of Object.entries(byLabel || {})) {
    const k = normLabel(label);
    if (!k) continue;
    if (idx.has(k) && JSON.stringify(idx.get(k)) !== JSON.stringify(value)) idx.set(k, AMBIGUOUS);
    else idx.set(k, value);
  }
  return idx;
}
export const AMBIGUOUS = Symbol("ambiguous");

const empty = (v) => v == null || (typeof v === "string" && !v.trim()) || (Array.isArray(v) && !v.length);

/** A select's answer → the option's value, by an exact normalised label (or value) match; null when none or several. */
export function optionFor(options, answer) {
  const a = normLabel(answer);
  if (!a) return null;
  const hits = (options || []).filter(o => normLabel(o.label) === a || normLabel(o.value) === a);
  return hits.length === 1 ? hits[0].value : null;
}

/** A yes / no answer, read strictly. */
export function strictBoolean(v) {
  if (v === true || v === false) return v;
  const s = normLabel(v);
  if (s === "yes" || s === "true") return true;
  if (s === "no" || s === "false") return false;
  return null;
}

/**
 * Map one field. `direct` is the value from a fixed (system / standard) field, if the field has one.
 * @returns {{ value } | { unresolved: reason } | { skip: true }}
 */
export function resolveField(field, { direct, idx }) {
  let raw = direct;
  let from = "field";
  if (empty(raw)) {
    raw = idx.get(normLabel(field.label));
    from = "label";
  }
  if (raw === AMBIGUOUS) return { unresolved: "ambiguous_answer" };
  if (empty(raw)) return field.is_required ? { unresolved: "no_answer" } : { skip: true };
  if (field.type === "select") {
    const v = optionFor(field.options, raw);
    return v == null ? { unresolved: "no_option_match" } : { value: v, from };
  }
  if (field.type === "multiselect") {
    const list = Array.isArray(raw) ? raw : [raw];
    const vals = list.map(x => optionFor(field.options, x));
    return vals.some(v => v == null) ? { unresolved: "no_option_match" } : { value: vals, from };
  }
  if (field.type === "boolean") {
    const b = strictBoolean(raw);
    return b == null ? { unresolved: "not_yes_or_no" } : { value: b, from };
  }
  if (typeof raw === "object") return { unresolved: "not_text" };
  return { value: String(raw).trim(), from };
}
