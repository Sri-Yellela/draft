// ⭐ 47q-PROFILE — the passport's printed lines, one copy for the app's sheet (client/src/pages/profile/ProfileSheet.jsx) and the
// public page /in/<handle> (routes/publicProfile.js), so both draw the same words from the same fields. Pure; no model.

const yr = (ym) => (ym ? String(ym).slice(0, 4) : "");

/** The passport's machine-readable line from the person's own fields (letters, digits and < only, 32 wide). */
export function machineLine({ name = "", fits = "", years = null, place = "", open = false } = {}) {
  const up = (s) => String(s || "").toUpperCase().normalize("NFD").replace(/[^A-Z0-9 ]+/g, " ").trim();
  const parts = up(name).split(/\s+/).filter(Boolean);
  const surname = parts.length > 1 ? parts[parts.length - 1] : parts[0] || "";
  const given = parts.length > 1 ? parts.slice(0, -1).join("<") : "";
  const pad = (s) => (s + "<".repeat(32)).slice(0, 32);
  const L = "<";
  const one = pad(["P", "DRAFT", surname, "", given].join(L));
  const two = pad([up(fits).split(/\s+/)[0], years != null ? `${years}Y` : "", up(place).split(/\s+/)[0], open ? "OPEN" : ""].filter(Boolean).join(L + L));
  return [one, two];
}

/** A role's entry stamp: { inn: "2022", out: "2024" | "now", where }. */
export const entryStamp = (x) => ({ inn: yr(x.start) || "—", out: x.current || !x.end ? "now" : yr(x.end), where: x.location || "" });

/** The road so far: up to three stops (the first employer, the one before now, now), oldest first, with their years. */
export function roadStops(roles = []) {
  const chrono = [...roles].reverse();
  const picks = chrono.length > 3 ? [chrono[0], chrono[chrono.length - 2], chrono[chrono.length - 1]] : chrono;
  return picks.map((x, i) => {
    const now = i === picks.length - 1 && (x.current || !x.end);
    return { name: x.company || x.title || "—", now, when: now ? `${yr(x.start)} → now` : [yr(x.start), yr(x.end).slice(2)].filter(Boolean).join("–") };
  });
}
