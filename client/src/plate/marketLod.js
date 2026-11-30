// ⭐ D204 (owner 11-29: "see how cluttered it is … the map is the first problem") · THE MARKET MAP'S LEVELS OF DETAIL — pure
// layout, no DOM (MarketFinderMap.jsx draws it). The sketch: `MapLOD` on THE CANVAS. The board drew 4 sectors and ≈ 11
// mountains; production has ≈ 20 sectors and > 100 roles, drawn all at once in grid rows — every name on top of another.
// THE RULES (every level): (1) names appear by zoom — never more than one level's names on screen; (2) nothing overlaps —
// ranges and mountains are packed as circles (radius ∝ √openings) with padding, and a label is drawn only if its width fits
// inside its shape, then a collision pass drops any label whose box touches another; (3) ≤ 8 named mountains per view;
// (4) counts only where names are; (5) contours carry fit (rings 1–6); (6) the fact box is the only block of words;
// (7) the flag, YOU and the summit tag are drawn last; (8) positions are deterministic (seeded by id), so the map doesn't
// move week to week.
export const WORLD = Object.freeze([0, 0, 1280, 560]);
export const MAX_NAMED = 8;            // rule (3): the biggest 8 roles of a range are mountains, the rest fold into one hill
export const NEAR_NAMED = 6;           // L1: only your sector's mountains are named, at most 6
export const NEIGHBOURS = 3;           // L1: your sector + its 3 nearest
const PAD = 0.12;                      // the gap between packed circles, as a share of the smaller radius

export function seedOf(id) {
  return Array.from(String(id)).reduce((hash, char) => (Math.imul(hash, 31) + char.codePointAt(0)) >>> 0, 7);
}

/**
 * Pack circles (each { r }) without overlap, biggest first, each at the free spot nearest the middle along a squashed spiral
 * (`squash` < 1 makes a wide arrangement for a wide box). Deterministic. Returns [{ ...c, x, y }] in packing units.
 */
export function packCircles(circles, { squash = 0.5, pad = PAD } = {}) {
  const placed = [];
  const order = circles.map((c, i) => ({ c, i })).sort((a, b) => b.c.r - a.c.r || seedOf(a.c.id) - seedOf(b.c.id));
  const out = new Array(circles.length);
  for (const { c, i } of order) {
    let at = null;
    if (!placed.length) at = { x: 0, y: 0 };
    for (let step = 0; !at && step < 20000; step++) {
      const a = step * 0.35;
      const d = step * 0.06 * Math.max(1, c.r * 0.25);
      const x = Math.cos(a) * d, y = Math.sin(a) * d * squash;
      if (placed.every((p) => Math.hypot(p.x - x, p.y - y) >= p.r + c.r + pad * Math.min(p.r, c.r) + 0.5)) at = { x, y };
    }
    const done = { ...c, ...(at || { x: placed.length * c.r * 3, y: 0 }) };
    placed.push(done);
    out[i] = done;
  }
  return out;
}

/** Scale and move packed circles so they fit the box [x0, y0, w, h] (uniform scale — no overlap is created). */
export function fitInto(circles, [x0, y0, w, h], margin = 0) {
  if (!circles.length) return circles;
  const minX = Math.min(...circles.map((c) => c.x - c.r)), maxX = Math.max(...circles.map((c) => c.x + c.r));
  const minY = Math.min(...circles.map((c) => c.y - c.r)), maxY = Math.max(...circles.map((c) => c.y + c.r));
  const k = Math.min((w - 2 * margin) / Math.max(1e-6, maxX - minX), (h - 2 * margin) / Math.max(1e-6, maxY - minY));
  const cx = x0 + w / 2, cy = y0 + h / 2, mx = (minX + maxX) / 2, my = (minY + maxY) / 2;
  return circles.map((c) => ({ ...c, x: cx + (c.x - mx) * k, y: cy + (c.y - my) * k, r: c.r * k }));
}

/** Fit a circle of radius `R` at the origin: scale packed circles to sit inside it (`fill` of its radius). */
function fitInCircle(circles, cx, cy, R, fill = 0.8) {
  if (!circles.length) return circles;
  const reach = Math.max(...circles.map((c) => Math.hypot(c.x, c.y) + c.r));
  const k = (R * fill) / Math.max(1e-6, reach);
  return circles.map((c) => ({ ...c, x: cx + c.x * k, y: cy + c.y * k, r: c.r * k }));
}

const ringsOf = (fit) => (Number.isFinite(fit) ? Math.max(0, Math.min(6, Math.ceil(fit * 6 / 100))) : 0);

/**
 * The whole terrain from the facets (the role options, each { value, label, count, groupId, group, market }) and the fits
 * by role id. Sectors are circle-packed across the world; inside each, its MAX_NAMED biggest roles are packed as mountains
 * and the rest fold into one "+N more" hill. `keep` = a role id that must be a mountain (the picked one) even when small.
 */
export function buildTerrain(options = [], fits = {}, { keep = null } = {}) {
  const groups = new Map();
  for (const role of options) {
    if (!role?.groupId || !role.value || !(role.count > 0)) continue;
    if (!groups.has(role.groupId)) groups.set(role.groupId, { id: role.groupId, name: role.group || role.groupId, roles: [] });
    groups.get(role.groupId).roles.push(role);
  }
  const raw = [...groups.values()].map((g) => {
    const count = g.roles.reduce((n, r) => n + r.count, 0);
    return { ...g, count, r: Math.sqrt(count) };
  });
  const sectors = fitInto(packCircles(raw, { squash: 0.42 }), WORLD, 26).map((s) => {
    const sorted = [...s.roles].sort((a, b) => b.count - a.count || seedOf(a.value) - seedOf(b.value));
    let top = sorted.slice(0, MAX_NAMED);
    if (keep && !top.some((r) => r.value === keep)) {
      const kept = sorted.find((r) => r.value === keep);
      if (kept) top = [...sorted.slice(0, MAX_NAMED - 1), kept];
    }
    const folded = sorted.filter((r) => !top.includes(r));
    const items = top.map((role) => {
      const fit = fits[role.value];
      return { kind: "mountain", id: role.value, sector: s.id, sectorName: s.name, role: role.label, count: role.count, fit,
        rings: ringsOf(fit), ...(role.market || null), r: Math.sqrt(role.count), seed: seedOf(role.value) % 628 / 100 };
    });
    if (folded.length) {
      const count = folded.reduce((n, r) => n + r.count, 0);
      items.push({ kind: "hill", id: `more:${s.id}`, sector: s.id, sectorName: s.name, role: `+${folded.length} more`, count,
        r: Math.sqrt(count) * 0.8, rings: 0, seed: seedOf(s.id) % 628 / 100,
        folded: folded.map((role) => ({ id: role.value, role: role.label, count: role.count, fit: fits[role.value] })) });
    }
    const mountains = fitInCircle(packCircles(items, { squash: 0.8 }), s.x, s.y, s.r, 0.84);
    const fitsHere = s.roles.map((r) => fits[r.value]).filter(Number.isFinite);
    const best = fitsHere.length ? Math.max(...fitsHere) : undefined;
    const sum = (k) => s.roles.reduce((n, r) => (Number.isFinite(r.market?.[k]) ? n + r.market[k] : n), 0);
    const biggest = sorted[0];
    return { id: s.id, name: s.name, x: s.x, y: s.y, r: s.r, count: s.count, roleCount: s.roles.length, fit: best,
      rings: ringsOf(best), seed: seedOf(s.id) % 628 / 100, newToday: sum("newToday"), strong: sum("strong"),
      medianPay: biggest?.market?.medianPay, mountains };
  });
  return { sectors };
}

/**
 * Your neighbourhood (L1): your sector (the current role's, else the best-fit sector's) + its NEIGHBOURS nearest. "Nearest by
 * skill overlap" — the fit IS the overlap of your résumé with a role's skills, so the nearest are the other sectors you fit
 * best; with no fits yet, the nearest on the map.
 */
export function neighbourhood(sectors, yourSectorId) {
  const you = sectors.find((s) => s.id === yourSectorId)
    || [...sectors].sort((a, b) => (b.fit ?? -1) - (a.fit ?? -1) || b.count - a.count)[0];
  if (!you) return { you: null, near: [] };
  const others = sectors.filter((s) => s !== you);
  const anyFit = others.some((s) => Number.isFinite(s.fit));
  others.sort(anyFit
    ? (a, b) => (b.fit ?? -1) - (a.fit ?? -1) || Math.hypot(a.x - you.x, a.y - you.y) - Math.hypot(b.x - you.x, b.y - you.y)
    : (a, b) => Math.hypot(a.x - you.x, a.y - you.y) - Math.hypot(b.x - you.x, b.y - you.y));
  return { you, near: others.slice(0, NEIGHBOURS) };
}

/** The viewBox that frames these circles (with room around them), at the world's aspect. */
export function frame(circles, pad = 1.18) {
  if (!circles.length) return [...WORLD];
  const minX = Math.min(...circles.map((c) => c.x - c.r)), maxX = Math.max(...circles.map((c) => c.x + c.r));
  const minY = Math.min(...circles.map((c) => c.y - c.r)), maxY = Math.max(...circles.map((c) => c.y + c.r));
  const aspect = WORLD[2] / WORLD[3];
  let w = (maxX - minX) * pad, h = (maxY - minY) * pad;
  if (w / h > aspect) h = w / aspect; else w = h * aspect;
  w = Math.min(w, WORLD[2]); h = Math.min(h, WORLD[3]);
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  const x = Math.max(0, Math.min(WORLD[2] - w, cx - w / 2)), y = Math.max(0, Math.min(WORLD[3] - h, cy - h / 2));
  return [x, y, w, h];
}

/** A label's estimated width (world units) at `size`: serif italic caps with tracking ≈ 0.78 em a letter; plain ≈ 0.56. */
export function labelWidth(text, size, caps = false) {
  return String(text).length * size * (caps ? 0.78 : 0.56);
}

/**
 * A range's name as it fits (rule (2)): the whole name, else its first word, else nothing (it waits for hover / focus).
 */
export function fittedName(name, size, room) {
  const whole = String(name).toUpperCase();
  if (labelWidth(whole, size, true) <= room) return whole;
  const first = whole.split(/[\s&,/]+/).filter(Boolean)[0] || "";
  if (first && labelWidth(first, size, true) <= room) return first;
  return null;
}

/** Drop any label whose box touches an earlier one (labels come biggest first). Each { x, y, w, h } (centre x, baseline y). */
export function dropCollisions(labels, gap = 2) {
  const kept = [];
  for (const l of labels) {
    const box = { x0: l.x - l.w / 2 - gap, x1: l.x + l.w / 2 + gap, y0: l.y - l.h - gap, y1: l.y + gap };
    if (kept.some((k) => box.x0 < k.box.x1 && box.x1 > k.box.x0 && box.y0 < k.box.y1 && box.y1 > k.box.y0)) continue;
    kept.push({ ...l, box });
  }
  return kept;
}
