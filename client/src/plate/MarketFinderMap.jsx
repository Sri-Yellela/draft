import { useCallback, useEffect, useRef, useState } from "react";
import { WORLD, MAX_NAMED, NEAR_NAMED, buildTerrain, neighbourhood, frame, labelWidth, fittedName, dropCollisions } from "./marketLod.js";

const BASE = [0, 0, 1280, 560];
const ZOOM = 1.45;
const fmt = new Intl.NumberFormat("en-US");

function outline(x, y, rx, ry, seed, amplitude = 1) {
  const points = Array.from({ length: 14 }, (_, i) => {
    const a = i / 14 * Math.PI * 2;
    const w = 1 + amplitude * (0.08 * Math.sin(3 * a + seed)
      + 0.05 * Math.cos(5 * a + seed * 2) + 0.03 * Math.sin(7 * a + seed * 3));
    return [x + Math.cos(a) * rx * w, y + Math.sin(a) * ry * w];
  });
  const first = points[0].map((n, i) => ((n + points.at(-1)[i]) / 2).toFixed(1));
  return "M" + first.join(" ") + points.map(([px, py], i) => {
    const [nx, ny] = points.at((i + 1) % points.length);
    return " Q" + [px, py, (px + nx) / 2, (py + ny) / 2].map((n) => n.toFixed(1)).join(" ");
  }).join("") + " Z";
}

/**
 * ⭐ D204 (owner 11-29): the live terrain — sectors circle-packed, each with its 8 biggest roles as mountains and a "+N more"
 * hill (plate/marketLod.js). `keep` = the picked role, drawn as a mountain even when small. `mountains` stays the flat list
 * of every role (with its sector) for the caller's lookups; `labels` is empty — the levels of detail name what fits.
 */
export function terrainFromFacets(options, fits, keep = null) {
  const { sectors } = buildTerrain(options || [], fits || {}, { keep });
  const mountains = (options || []).filter((r) => r?.groupId && r.value && r.count > 0)
    .map((r) => ({ id: r.value, sector: r.groupId, sectorName: r.group, role: r.label, count: r.count, fit: (fits || {})[r.value], ...(r.market || null) }));
  return { sectors, mountains, labels: [] };
}

function targetFor(mountain) {
  if (!mountain) return BASE;
  const { x, y } = mountain;
  return [x - x / ZOOM, y - y / ZOOM, BASE[2] / ZOOM, BASE[3] / ZOOM];
}

const coast = outline(620, 300, 590, 250, 0.5, 1.6);

// ⛔ 47r: the empty map's line — the board passes its own reason (no job profile yet) rather than "still being counted"
const EMPTY_TEXT = "THE MARKET IS STILL BEING COUNTED";

function Mountain({ mountain, summit, picked, onPick, onPreview }) {
  const { id, role, x, y, rx, ry, rings, fit, count, seed } = mountain;
  const px = x + rings * 3;
  const py = y - rings * 5 - 4;
  const countLabel = fmt.format(count);
  return (
    <g className="pl-finder__mountain" role="button" tabIndex={0} aria-pressed={picked}
      aria-label={`${role}: ${countLabel} openings${Number.isFinite(fit) ? `, your fit ${fit}%` : ""}`}
      onPointerEnter={(event) => { if (event.pointerType !== "touch") onPreview(mountain); }}
      onClick={() => onPick(id)}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        onPick(id);
      }}>
      {Array.from({ length: rings + 1 }, (_, ring) => {
        const ratio = 1 - ring / (rings + 0.6);
        return <path key={ring} className="pl-finder__contour" data-ring={ring}
          d={outline(x + ring * 3, y - ring * 5, rx * ratio, ry * ratio, seed + ring * 0.7)}
          strokeOpacity={ring === 0 ? 0.22 : 0.18 + ring * 0.06}/>;
      })}
      <path className="pl-finder__peak" data-summit={summit} d={`M${px - 7} ${py + 6} L${px} ${py - 6} l7 12 Z`}/>
      <text className="pl-finder__role" data-summit={summit} x={px} y={py + 22}>{role}</text>
      <text className="pl-finder__count" x={px} y={py + 36}>{countLabel}</text>
      {summit && <g className="pl-finder__flag">
        <path d={`M${px} ${py - 6} V${py - 46}`} strokeWidth="1.6"/>
        <path className="pl-finder__peak" data-summit="true" d={`M${px} ${py - 46} l34 8 -34 8 Z`} strokeWidth="1.2"/>
        <rect x={px - 156} y={py - 58} width="146" height="20" rx="5"/>
        <text x={px - 83} y={py - 44}>YOUR SUMMIT · {fit}%</text>
      </g>}
    </g>
  );
}

function FactBox({ mountain, week, onShow }) {
  if (!mountain) return null;
  const { role, sectorName, count, fit, newToday, strong, medianPay } = mountain;
  const number = (value) => Number.isFinite(value) ? fmt.format(value) : "—";
  const stats = [
    ["NEW TODAY", number(newToday)],
    ["STRONG FIT", number(strong)],
    ["MEDIAN PAY", Number.isFinite(medianPay) ? "$" + number(Math.round(medianPay / 1000)) + "k" : "—"],
    ["YOUR FIT", Number.isFinite(fit) ? fit + "%" : "—"],
  ];
  return (
    <aside className="pl-finder__facts" aria-label={"About " + role}>
      <div className="pl-finder__fact-header" aria-live="polite">
        <span className="pl-finder__fact-kicker">{sectorName} · WEEK {week}</span>
        <span className="pl-finder__fact-role">{role}</span>
      </div>
      <p className="pl-finder__listings"><span>{number(count)}</span> listings</p>
      <dl className="pl-finder__figures">
        {stats.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      <button type="button" className="pl-finder__show" onClick={() => onShow(mountain.id)}>
        <span>Show the {number(count)}</span><span aria-hidden="true">↓</span>
      </button>
    </aside>
  );
}



// ⭐ D204 (owner 11-29) · THE LIVE MAP — LEVELS OF DETAIL (plate/marketLod.js lays it out; the sketch `MapLOD`).
// (L1) the default = YOUR NEIGHBOURHOOD: your sector + its 3 nearest; only your sector's mountains are named (≤ 6), with
// counts; the neighbours show their shapes and a quiet name. (L2) ⤤ THE WHOLE MARKET = SECTORS ONLY: one range per sector,
// sized by openings, circle-packed with a gap; the name inside when it fits (first word, or none — on hover); no role
// names, no counts. (L3) INSIDE A RANGE = ROLES: hovering a range (180 ms intent) or a press glides the viewBox in (650 ms);
// its 8 biggest roles as contoured mountains with names + counts, the rest one "+N more" hill (its roles listed in the fact
// box). Hover previews in the fact box; Show / a press / Enter commits. The flag, YOU and the summit tag are drawn last.
const TEXT = { range: 15, quiet: 12, role: 13, count: 9.5, flag: 9 };   // px at the world's own scale

function LodRange({ sector, open, quiet, name, k, onEnter, onOpen, onPreview, interactive }) {
  const { x, y, r, rings, seed: s } = sector;
  const n = open ? 0 : rings;
  const size = (quiet ? TEXT.quiet : TEXT.range) * k;
  const hooks = interactive ? {
    role: "button", tabIndex: 0,
    "aria-label": `${sector.name}: ${fmt.format(sector.count)} openings in ${sector.roleCount} roles${Number.isFinite(sector.fit) ? `, your best fit ${sector.fit}%` : ""}. Open the range`,
    onPointerEnter: (e) => { if (e.pointerType !== "touch") onEnter(sector); },
    onFocus: () => onPreview(sector),
    onClick: () => onOpen(sector.id),
    onKeyDown: (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(sector.id); } },
  } : { "aria-hidden": true };
  return (
    <g className="pl-finder__sector" data-sector={sector.id} data-open={open ? "true" : "false"} {...hooks}>
      {Array.from({ length: n + 1 }, (_, ring) => {
        const ratio = 1 - ring / (n + 0.8);
        return <path key={ring} className="pl-finder__contour" data-ring={ring}
          d={outline(x + ring * r * 0.03, y - ring * r * 0.05, r * ratio, r * 0.86 * ratio, s + ring * 0.7)}
          strokeOpacity={ring === 0 ? 0.25 : 0.16 + ring * 0.06}/>;
      })}
      {name ? <text className="pl-finder__range" data-quiet={quiet ? "true" : undefined} x={x} y={y + size * 0.35}
        textAnchor="middle" style={{ fontSize: size, letterSpacing: "0.18em" }}>{name}</text> : null}
    </g>
  );
}

function LodMountain({ mountain, label, k, picked, onPick, onPreview }) {
  const { id, role, x, y, r, rings, fit, count, seed: s, kind } = mountain;
  const hill = kind === "hill";
  const countLabel = fmt.format(count);
  const px = x + rings * r * 0.04, py = y - rings * r * 0.06 - r * 0.28;
  const t = 6 * k;
  const act = () => (hill ? onPreview(mountain, true) : onPick(id));
  return (
    <g className="pl-finder__mountain" data-hill={hill ? "true" : undefined} role="button" tabIndex={0} aria-pressed={hill ? undefined : picked}
      aria-label={hill ? `${role} roles in ${mountain.sectorName}: ${countLabel} openings. List them` : `${role}: ${countLabel} openings${Number.isFinite(fit) ? `, your fit ${fit}%` : ""}`}
      onPointerEnter={(e) => { if (e.pointerType !== "touch") onPreview(mountain); }} onFocus={() => onPreview(mountain, true)}
      onClick={act}
      onKeyDown={(e) => { if (e.key !== "Enter" && e.key !== " ") return; e.preventDefault(); act(); }}>
      {Array.from({ length: rings + 1 }, (_, ring) => {
        const ratio = 1 - ring / (rings + 0.6);
        return <path key={ring} className="pl-finder__contour" data-ring={ring}
          d={outline(x + ring * r * 0.04, y - ring * r * 0.06, r * ratio, r * 0.78 * ratio, s + ring * 0.7)}
          strokeOpacity={ring === 0 ? 0.22 : 0.18 + ring * 0.06} strokeDasharray={hill ? `${4 * k} ${3 * k}` : undefined}/>;
      })}
      {hill ? null : <path className="pl-finder__peak" d={`M${px - t} ${py + t * 0.85} L${px} ${py - t * 0.85} L${px + t} ${py + t * 0.85} Z`}/>}
      {label ? <>
        <text className="pl-finder__role" x={label.x} y={label.y} style={{ fontSize: TEXT.role * k }}>{role}</text>
        <text className="pl-finder__count" x={label.x} y={label.y + TEXT.count * k * 1.35} style={{ fontSize: TEXT.count * k }}>{countLabel}</text>
      </> : null}
    </g>
  );
}

function LodFacts({ item, week, inRange, onShow, onOpen, onSector, onPick }) {
  if (!item) return null;
  const number = (value) => (Number.isFinite(value) ? fmt.format(value) : "—");
  const sector = item.kind === "sector", hill = item.kind === "hill";
  const name = sector ? item.name : item.role;
  const stats = hill ? [] : [
    ["NEW TODAY", number(item.newToday)],
    ["STRONG FIT", number(item.strong)],
    ["MEDIAN PAY", Number.isFinite(item.medianPay) ? "$" + number(Math.round(item.medianPay / 1000)) + "k" : "—"],
    [sector ? "BEST FIT" : "YOUR FIT", Number.isFinite(item.fit) ? item.fit + "%" : "—"],
  ];
  const show = (fn) => <button type="button" className="pl-finder__show" onClick={fn}>
    <span>Show the {number(item.count)}</span><span aria-hidden="true">↓</span></button>;
  return (
    <aside className="pl-finder__facts" aria-label={"About " + name} data-fact-kind={item.kind || "mountain"}>
      <div className="pl-finder__fact-header" aria-live="polite">
        <span className="pl-finder__fact-kicker">{item.note ? `${item.note} · ` : ""}{sector ? `${item.roleCount} ROLES` : item.sectorName} · WEEK {week}</span>
        <span className="pl-finder__fact-role">{hill ? `${item.folded.length} more roles` : name}</span>
      </div>
      <p className="pl-finder__listings"><span>{number(item.count)}</span> listings</p>
      {stats.length ? <dl className="pl-finder__figures">
        {stats.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl> : null}
      {hill ? <ul className="pl-finder__more" data-finder-more="">
        {item.folded.map((r) => <li key={r.id}><button type="button" onClick={() => onPick(r.id)}>
          <span>{r.role}</span><span>{fmt.format(r.count)}</span></button></li>)}
      </ul> : null}
      {sector && !inRange ? <button type="button" className="pl-finder__show" onClick={() => onOpen(item.id)}>
        <span>Open the range</span><span aria-hidden="true">↘</span></button> : null}
      {sector && inRange ? show(() => { onSector(item.id); onShow?.(); }) : null}
      {!sector && !hill ? show(() => { onPick(item.id); onShow?.(); }) : null}
    </aside>
  );
}

/** ⛔ owner 11-30: a clicked range sits at the centre of the view's LEFT half (its panel takes the right half) — the whole
 *  circle fits the left half's width and the full height, at the world's aspect. */
export function rangeView(s, pad = 1.12) {
  const d = s.r * 2 * pad;
  const w = Math.max(2 * d, d * WORLD[2] / WORLD[3]), h = w * WORLD[3] / WORLD[2];
  return [s.x - w / 4, s.y - h / 2, w, h];
}

function LodMap({ sectors, roles = [], picked, currentRole, onPick, onSector, onShow, week, emptyText = EMPTY_TEXT }) {
  // ⛔ owner 11-30: free traversal — scroll zooms about the pointer, a drag pans; the level buttons are icons (⤢ the whole
  // market, ⌖ locate me); a role search sits on the map.
  // ⛔ owner 11-30 (second pass): the fact panel is back ON the map, centred in its right half; a clicked range glides to the
  // centre of the LEFT half (rangeView), so the range and its panel sit side by side. After a click the hover previews hold
  // still (locked) — crossing the map to reach the panel never swaps what it shows — until the map is moved, zoomed or left.
  const [level, setLevel] = useState("near");       // near | market | range | free
  const [rangeId, setRangeId] = useState(null);
  const [userView, setUserView] = useState(null);   // the free view (scroll / drag)
  const [previewId, setPreviewId] = useState(null);
  const svg = useRef(null);
  const view = useRef(WORLD);
  const frameRef = useRef(null);
  const intent = useRef(null);
  const away = useRef(null);
  const drag = useRef(null);
  const dragged = useRef(false);
  const raf = useRef(0);
  const locked = useRef(false);
  const [wide, setWide] = useState(() => typeof window === "undefined" || !window.matchMedia || window.matchMedia("(min-width: 981px)").matches);
  useEffect(() => {
    const mq = window.matchMedia?.("(min-width: 981px)");
    if (!mq) return undefined;
    const on = () => setWide(mq.matches);
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);
  const sectorOfRole = (id) => (id ? roles.find((r) => r.id === id)?.sector ?? sectors.find((s) => s.mountains.some((m) => m.id === id))?.id ?? null : null);
  const yourSector = sectorOfRole(currentRole);
  const { you, near } = neighbourhood(sectors, yourSector);
  const allMountains = sectors.flatMap((s) => s.mountains.filter((m) => m.kind === "mountain"));
  const summit = allMountains.reduce((best, m) => (Number.isFinite(m.fit) && (!best || m.fit > best.fit) ? m : best), null);
  const summitSector = summit ? sectors.find((s) => s.id === summit.sector) : null;

  // a role picked from outside (the sentence's chooser, the map's role search) opens its range, centred
  const lastPicked = useRef(picked);
  useEffect(() => {
    if (lastPicked.current === picked) return;
    lastPicked.current = picked;
    const s = sectorOfRole(picked);
    if (s) { setRangeId(s); setLevel("range"); }
  });

  const openSector = level === "range" && rangeId ? sectors.find((s) => s.id === rangeId) || null : null;
  const target = level === "free" && userView ? userView
    : openSector ? (wide ? rangeView(openSector) : frame([openSector], 1.12)) : level === "near" && you ? frame([you, ...near], 1.12) : [...WORLD];
  const k = target[2] / WORLD[2];
  const targetKey = level === "free" ? "free" : target.map((n) => n.toFixed(1)).join(" ");

  const setView = (v) => { view.current = v; svg.current?.setAttribute("viewBox", v.map((n) => n.toFixed(2)).join(" ")); };
  const glide = useCallback((to) => {
    cancelAnimationFrame(frameRef.current);
    const start = performance.now();
    const from = view.current;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    function step(now) {
      const t = reduced ? 1 : Math.min(1, (now - start) / 650);
      const e = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      setView(from.map((value, i) => value + (to[i] - value) * e));
      if (t < 1) frameRef.current = requestAnimationFrame(step);
    }
    if (reduced) step(start); else frameRef.current = requestAnimationFrame(step);
  }, []);
  useEffect(() => { if (targetKey !== "free") glide(targetKey.split(" ").map(Number)); }, [targetKey, glide]);
  useEffect(() => () => { cancelAnimationFrame(frameRef.current); cancelAnimationFrame(raf.current); clearTimeout(intent.current); clearTimeout(away.current); }, []);

  // ── free traversal: the view clamped to the world, at most 8× in
  const clampView = ([x, y, w, h]) => {
    const minW = WORLD[2] / 8;
    const nw = Math.max(minW, Math.min(WORLD[2], w)), nh = nw * WORLD[3] / WORLD[2];
    return [Math.max(0, Math.min(WORLD[2] - nw, x)), Math.max(0, Math.min(WORLD[3] - nh, y)), nw, nh];
  };
  const commitFree = (v) => {
    locked.current = false;
    cancelAnimationFrame(frameRef.current);
    setView(v);
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => { setUserView(v); setLevel("free"); });
  };
  useEffect(() => {
    const el = svg.current;
    if (!el) return undefined;
    const onWheel = (e) => {
      const [x, y, w, h] = view.current;
      const f = Math.exp(Math.max(-0.6, Math.min(0.6, e.deltaY * 0.0015)));
      if (f > 1 && w >= WORLD[2] - 0.5) return;            // already the whole world: let the page scroll
      e.preventDefault();
      const r = el.getBoundingClientRect();
      const fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
      const px = x + fx * w, py = y + fy * h;
      const nw = w * f, nh = h * f;
      commitFree(clampView([px - fx * nw, py - fy * nh, nw, nh]));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);
  const onPointerDown = (e) => {
    if (e.button !== 0 || e.target.closest?.("button, input")) return;
    drag.current = { x: e.clientX, y: e.clientY, v: view.current, id: e.pointerId, moved: false };
    dragged.current = false;
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    const r = svg.current.getBoundingClientRect();
    // ⭐ 47s (owner 12-01: "the navigation and controls of the map are restricted to the space it occupies"): a drag that leaves the map's box ends
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) { onPointerUp(); return; }
    if (!d.moved) { d.moved = true; try { svg.current?.setPointerCapture?.(d.id); } catch { /* not capturable */ } }
    const [x, y, w, h] = d.v;
    commitFree(clampView([x - dx / r.width * w, y - dy / r.height * h, w, h]));
  };
  const onPointerUp = () => { if (drag.current?.moved) dragged.current = true; drag.current = null; };
  const onClickCapture = (e) => { if (dragged.current) { e.stopPropagation(); e.preventDefault(); dragged.current = false; } };

  const openRange = (id) => { clearTimeout(intent.current); locked.current = true; setPreviewId(`s:${id}`); setRangeId(id); setLevel("range"); };
  const commit = (id) => {
    clearTimeout(intent.current); setPreviewId(null); locked.current = true;
    const s = sectorOfRole(id);
    if (s) { setRangeId(s); setLevel("range"); }
    lastPicked.current = id;
    onPick(id);
  };
  const enterRange = (sector) => {   // hover previews the range's facts (no glide — the map stays under the pointer)
    if (locked.current) return;
    clearTimeout(intent.current); clearTimeout(away.current);
    intent.current = setTimeout(() => setPreviewId(`s:${sector.id}`), 160);
  };
  const previewMountain = (m, now = false) => {
    if (locked.current && !now) return;
    clearTimeout(intent.current); clearTimeout(away.current);
    if (now) setPreviewId(m.id); else intent.current = setTimeout(() => setPreviewId(m.id), 160);
  };
  const leave = () => { clearTimeout(intent.current); if (locked.current) return; away.current = setTimeout(() => setPreviewId(null), 500); };
  const go = (next) => { locked.current = false; setPreviewId(null); setUserView(null); setLevel(next); };

  // ── what is open: a picked range; your sector in the neighbourhood; when free, every range big enough on screen
  const isOpen = (s) => {
    if (openSector) return s === openSector;
    if (level === "near") return s === you;
    if (level === "free") {
      const [x, y, w, h] = target;
      return s.r * 2 >= w * 0.3 && s.x + s.r > x && s.x - s.r < x + w && s.y + s.r > y && s.y - s.r < y + h;
    }
    return false;
  };
  const openList = sectors.filter(isOpen);
  const rangeLabels = [];
  const mountainLabels = [];
  for (const s of sectors) {
    if (isOpen(s)) {
      const named = [...s.mountains].sort((a, b) => b.count - a.count).slice(0, level === "near" ? NEAR_NAMED : MAX_NAMED + 1);
      for (const m of named) {
        const w = Math.max(labelWidth(m.role, TEXT.role * k), labelWidth(fmt.format(m.count), TEXT.count * k));
        if (w > m.r * 1.9) continue;   // it waits for hover / focus — the fact panel names it
        mountainLabels.push({ id: m.id, x: m.x, y: m.y + m.r * 0.32, w, h: TEXT.role * k + TEXT.count * k * 1.6, count: m.count });
      }
    } else if (level === "market" || level === "free" || (level === "near" && near.includes(s))) {
      const quiet = level === "near";
      const size = (quiet ? TEXT.quiet : TEXT.range) * k;
      const name = fittedName(s.name, size, s.r * 1.72);
      if (name) rangeLabels.push({ id: s.id, name, quiet, x: s.x, y: s.y + size * 0.35, w: labelWidth(name, size, true), h: size, count: s.count });
    }
  }
  const keptRanges = new Map(dropCollisions(rangeLabels.sort((a, b) => b.count - a.count)).map((l) => [l.id, l]));
  const keptMountains = new Map(dropCollisions(mountainLabels.sort((a, b) => b.count - a.count)).map((l) => [l.id, l]));

  const facts = (() => {
    const id = previewId || (picked && allMountains.some((m) => m.id === picked) ? picked : null) || (openSector ? `s:${openSector.id}` : null);
    if (id?.startsWith("s:")) { const s = sectors.find((x) => x.id === id.slice(2)); return s ? { ...s, kind: "sector" } : null; }
    for (const s of sectors) { const m = s.mountains.find((x) => x.id === id); if (m) return m; }
    return summit || (you ? { ...you, kind: "sector" } : null);
  })();
  const inRange = !!facts && facts.kind === "sector" && openList.some((s) => s.id === facts.id);

  const currentM = currentRole ? openList.flatMap((s) => s.mountains).find((m) => m.id === currentRole) : null;
  const youSector = sectors.find((s) => s.id === yourSector);
  const summitOpen = summit && openList.some((s) => s.id === summit.sector);
  const flagAt = summitOpen
    ? { x: summit.x + summit.rings * summit.r * 0.04, y: summit.y - summit.rings * summit.r * 0.06 - summit.r * 0.28 - 6 * k * 0.85, fit: summit.fit }
    : summitSector ? { x: summitSector.x, y: summitSector.y - summitSector.r * 0.55, fit: summit.fit } : null;
  const youAt = currentM ? { x: currentM.x - currentM.r * 0.55, y: currentM.y + currentM.r * 0.5 }
    : youSector ? { x: youSector.x - youSector.r * 0.45, y: youSector.y + youSector.r * 0.45 } : null;
  const onScreen = openList.length ? openList.flatMap((s) => s.mountains.map((m) => m.role)) : level === "near" && you ? [you.name, ...near.map((s) => s.name)] : sectors.map((s) => s.name);
  const whole = level === "market" || (level === "free" && target[2] >= WORLD[2] - 0.5);

  return (
    <section className="pl-finder" aria-label="The market" data-finder-level={level} data-finder-lod="">
      <div className="pl-finder__mapwrap" onPointerEnter={() => clearTimeout(away.current)} onPointerLeave={leave}>
      <div className="pl-finder__land">
        <svg ref={svg} viewBox={WORLD.join(" ")} width="100%" aria-label="Market terrain. Range size shows openings; contours show your résumé's fit. Scroll to zoom, drag to move."
          onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onLostPointerCapture={onPointerUp} onClickCapture={onClickCapture}
          data-dragging={drag.current?.moved ? "true" : undefined}>
          <rect width="1280" height="560" className="pl-finder__sea"/>
          {Array.from({ length: 16 }, (_, i) => <path key={i} className="pl-finder__wave"
            d={`M0 ${18 + i * 36} C 320 ${8 + i * 36}, 900 ${30 + i * 36}, 1280 ${14 + i * 36}`}/>)}
          <path className="pl-finder__coast" d={coast}/>
          {sectors.map((s) => <LodRange key={s.id} sector={s} open={isOpen(s)} k={k} quiet={keptRanges.get(s.id)?.quiet}
            name={keptRanges.get(s.id)?.name} interactive={!isOpen(s)} onEnter={enterRange} onOpen={openRange}
            onPreview={(sec) => setPreviewId(`s:${sec.id}`)}/>)}
          {openList.flatMap((s) => s.mountains.map((m) => <LodMountain key={m.id} mountain={m} k={k}
            label={keptMountains.get(m.id)} picked={m.id === picked} onPick={commit} onPreview={previewMountain}/>))}
          {flagAt && <g className="pl-finder__flag" aria-hidden="true">
            <path d={`M${flagAt.x} ${flagAt.y} V${flagAt.y - 40 * k}`} strokeWidth={1.6 * k}/>
            <path className="pl-finder__peak" data-summit="true" d={`M${flagAt.x} ${flagAt.y - 40 * k} l${30 * k} ${7 * k} ${-30 * k} ${7 * k} Z`} strokeWidth={1.2 * k}/>
            <rect x={flagAt.x - 150 * k} y={flagAt.y - 52 * k} width={140 * k} height={19 * k} rx={5 * k}/>
            <text x={flagAt.x - 80 * k} y={flagAt.y - 39 * k} style={{ fontSize: TEXT.flag * k }}>YOUR SUMMIT · {flagAt.fit}%</text>
          </g>}
          {youAt && <g className="pl-finder__you" transform={`translate(${youAt.x} ${youAt.y}) scale(${Math.max(0.35, k)})`}>
            <circle r="8"/><circle r="15" fill="none" strokeWidth="1.4"/>
            <text x="-18" y="24">YOU</text>
          </g>}
          {!sectors.length && <text className="pl-finder__range" x="640" y="290" textAnchor="middle" fontSize="26" data-finder-empty="">{emptyText}</text>}
        </svg>
      </div>
        {sectors.length ? <RoleSearch roles={roles} onPick={commit} current={roles.find((r) => r.id === picked)?.role || null}/> : null}
        {sectors.length ? <div className="pl-finder__tools" data-finder-levels="">
          <button type="button" className="pl-finder__tool" data-level="market" aria-label="The whole market" title="The whole market" aria-pressed={whole} onClick={() => go("market")}>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5M4 4l6 6M20 4l-6 6M4 20l6-6M20 20l-6-6"/></svg>
          </button>
          {you ? <button type="button" className="pl-finder__tool" data-level="near" aria-label="Locate me — your neighbourhood" title="Locate me" aria-pressed={level === "near"} onClick={() => go("near")}>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="2.2" className="pl-finder__tool-dot"/><path d="M12 2v3.5M12 18.5V22M2 12h3.5M18.5 12H22"/></svg>
          </button> : null}
        </div> : null}
        <p className="pl-sr" aria-live="polite">On the map: {onScreen.join(", ")}.</p>
        {week && <LodFacts item={facts} week={week} inRange={inRange} onShow={onShow} onOpen={openRange}
          onSector={(id) => { lastPicked.current = null; onSector?.(id); }} onPick={commit}/>}
      </div>
    </section>
  );
}

/** ⛔ owner 11-30: a small role search on the map — type, pick, and the map opens that role's range (the role is committed). */
// ⭐ 47s (owner 12-01: "sync the role selector to the wheel like it already is with the filtering sentence"): the box shows the role in
// force (the board's subcategory — the same one the sentence's role wheel, the map and the dock set) whenever it is not being typed in.
function RoleSearch({ roles, onPick, current = null }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const needle = q.trim().toLowerCase();
  const hits = needle.length < 1 ? [] : roles.filter((r) => String(r.role || "").toLowerCase().includes(needle))
    .sort((a, b) => (String(a.role).toLowerCase().startsWith(needle) ? 0 : 1) - (String(b.role).toLowerCase().startsWith(needle) ? 0 : 1) || b.count - a.count).slice(0, 7);
  const pick = (r) => { if (!r) return; onPick(r.id); setQ(""); setOpen(false); };
  return (
    <div className="pl-finder__rolefind" role="search" data-finder-role-search="">
      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24"><path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"/></svg>
      <input type="search" value={q} placeholder={current || "Find a role on the map"} aria-label={current ? `Find a role on the map — now ${current}` : "Find a role on the map"} data-role-current={current || undefined} aria-expanded={open && hits.length > 0} aria-controls="pl-finder-rolehits"
        onChange={(e) => { setQ(e.target.value); setOpen(true); setAt(0); }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); setAt((i) => Math.min(hits.length - 1, i + 1)); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setAt((i) => Math.max(0, i - 1)); }
          else if (e.key === "Enter") { e.preventDefault(); pick(hits[at]); }
          else if (e.key === "Escape") { setQ(""); setOpen(false); }
        }}/>
      {open && hits.length ? <ul id="pl-finder-rolehits" className="pl-finder__rolehits" role="listbox">
        {hits.map((r, i) => <li key={r.id} role="option" aria-selected={i === at}>
          <button type="button" tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(r)}>
            <span>{r.role}<small>{r.sectorName}</small></span><span>{fmt.format(r.count)}</span></button></li>)}
      </ul> : null}
    </div>
  );
}


/** ⛔ owner 12-01 (seventh pass: "the search button can be removed now that theres a search above the filtering sentence, move all its
 *  functions to that search bar, and move that search bar below the sentence alongside the sort and import buttons"): THE MARKET'S ONE
 *  SEARCH. What you type IS the postings' word search (the board's localSearch — title, company, description; live, as the lane's search
 *  was), and the roles it matches drop down under it: pick one (a click, or ↓ / ↑ then Enter) and the role is set and the word cleared
 *  (each hand-off replaces the last). Esc clears the words, then leaves; Clear empties it. With no words it shows the role in force. */
// ⛔ owner 12-02: Home's applications search is this same search (noun "APPLICATION", its own placeholder; a row without a count shows none)
export function MarketSearch({ roles = [], onPick, current = null, text = "", onText, noun = "ROLE", placeholder = null }) {
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(-1);   // -1: no role row chosen — Enter keeps the words as the search
  const q = text || "";
  const needle = q.trim().toLowerCase();
  const hits = needle.length < 1 ? [] : roles.filter((r) => String(r.role || "").toLowerCase().includes(needle))
    .sort((a, b) => (String(a.role).toLowerCase().startsWith(needle) ? 0 : 1) - (String(b.role).toLowerCase().startsWith(needle) ? 0 : 1) || b.count - a.count).slice(0, 7);
  const pick = (r) => { if (!r) return; onPick?.(r.id); onText?.(""); setOpen(false); setAt(-1); };
  return (
    <div className="pl-finder__rolefind pl-msearch" role="search" data-finder-role-search="" data-market-search="">
      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24"><path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"/></svg>
      <input type="search" value={q} placeholder={placeholder || (current ? `${current} — search the postings or find a role` : "Search the postings or find a role")}
        aria-label={placeholder || (current ? `Search the postings or find a role — the role now ${current}` : "Search the postings or find a role")} data-role-current={current || undefined}
        aria-expanded={open && hits.length > 0} aria-controls="pl-finder-rolehits"
        onChange={(e) => { onText?.(e.target.value); setOpen(true); setAt(-1); }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setAt((i) => Math.min(hits.length - 1, i + 1)); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setAt((i) => Math.max(-1, i - 1)); }
          else if (e.key === "Enter") { e.preventDefault(); if (at >= 0 && hits[at]) pick(hits[at]); else setOpen(false); }
          else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); if (q) onText?.(""); else e.currentTarget.blur(); setOpen(false); setAt(-1); }
        }}/>
      {q ? <button type="button" className="pl-msearch__clear" aria-label="Clear the search" onMouseDown={(e) => e.preventDefault()} onClick={() => { onText?.(""); setAt(-1); }}>Clear</button> : null}
      {open && hits.length ? <ul id="pl-finder-rolehits" className="pl-finder__rolehits" role="listbox" aria-label={noun === "ROLE" ? "Roles that match" : "Matches"}>
        {hits.map((r, i) => <li key={r.id} role="option" aria-selected={i === at}>
          <button type="button" tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(r)}>
            <span>{r.role}<small>{r.sectorName} · {noun}</small></span><span>{Number.isFinite(r.count) ? fmt.format(r.count) : ""}</span></button></li>)}
      </ul> : null}
    </div>
  );
}

/** The approved MarketFinder board as drawn (hand-placed mountains + range labels — the board's fixture, its F5 pair). */
function BoardMap({ mountains, labels, picked, currentRole, onPick, onShow, week, emptyText = EMPTY_TEXT }) {
  const [previewId, setPreviewId] = useState(null);
  const svg = useRef(null);
  const view = useRef(BASE);
  const frame = useRef(null);
  const intent = useRef(null);
  const away = useRef(null);
  const previous = useRef(null);
  const chosen = mountains.find((mountain) => mountain.id === picked);
  const current = mountains.find((mountain) => mountain.id === currentRole);
  const summit = mountains.reduce((best, m) => Number.isFinite(m.fit) && (!best || m.fit > best.fit) ? m : best, null);

  const glide = useCallback((target) => {
    cancelAnimationFrame(frame.current);
    const start = performance.now();
    const from = view.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function step(now) {
      const t = reduced ? 1 : Math.min(1, (now - start) / 650);
      const k = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      view.current = from.map((value, i) => value + (target[i] - value) * k);
      svg.current?.setAttribute("viewBox", view.current.map((n) => n.toFixed(2)).join(" "));
      if (t < 1) frame.current = requestAnimationFrame(step);
    }
    if (reduced) step(start);
    else frame.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    const next = chosen?.id ?? null;
    if (previous.current === next) return;
    previous.current = next;
    clearTimeout(intent.current);
    clearTimeout(away.current);
    glide(targetFor(chosen));
  }, [chosen, glide]);

  useEffect(() => () => {
    cancelAnimationFrame(frame.current);
    clearTimeout(intent.current);
    clearTimeout(away.current);
  }, []);

  function commit(id) {
    clearTimeout(intent.current);
    clearTimeout(away.current);
    setPreviewId(null);
    previous.current = id;
    onPick(id);
    glide(targetFor(mountains.find((role) => role.id === id)));
  }

  function preview(mountain) {
    clearTimeout(intent.current);
    intent.current = setTimeout(() => {
      setPreviewId(mountain.id);
      glide(targetFor(mountain));
    }, 180);
  }

  function leave() {
    clearTimeout(intent.current);
    away.current = setTimeout(() => {
      setPreviewId(null);
      glide(targetFor(chosen));
    }, 500);
  }

  return (
    <section className="pl-finder" aria-label="The market" onPointerEnter={() => clearTimeout(away.current)} onPointerLeave={leave}>
      <div className="pl-finder__land">
        <svg ref={svg} viewBox={BASE.join(" ")} width="100%" aria-label="Market terrain. Mountain area shows openings and contours show résumé fit.">
          <rect width="1280" height="560" className="pl-finder__sea"/>
          {Array.from({ length: 16 }, (_, i) => <path key={i} className="pl-finder__wave"
            d={`M0 ${18 + i * 36} C 320 ${8 + i * 36}, 900 ${30 + i * 36}, 1280 ${14 + i * 36}`}/>)}
          <path className="pl-finder__coast" d={coast}/>
          {labels.map(({ name, x, y, rotation = 0, size }) => <text key={name} className="pl-finder__range"
            x={x} y={y} transform={`rotate(${rotation} ${x} ${y})`} fontSize={size}>{name.toUpperCase()}</text>)}
          {/* ⛔ 47q audit (c): with no counts the land was one empty island and said nothing — it says why */}
          {!mountains.length && <text className="pl-finder__range" x="640" y="290" textAnchor="middle" fontSize="26" data-finder-empty="">{emptyText}</text>}
          {mountains.map((mountain) => <Mountain key={mountain.id} mountain={mountain} summit={mountain === summit}
            picked={mountain === chosen} onPick={commit} onPreview={preview}/>)}
          {current && <g className="pl-finder__you" transform={`translate(${current.youX ?? current.x - 24} ${current.youY ?? current.y + 24})`}>
            <circle r="8"/><circle r="15" fill="none" strokeWidth="1.4"/>
            <text x="-18" y="24">YOU</text>
          </g>}
        </svg>
        {mountains.length ? <button type="button" className="pl-finder__reset" onClick={() => commit(null)}>⤢ The whole market</button> : null}
      </div>
      {week && <FactBox mountain={mountains.find((role) => role.id === previewId) || chosen || summit || mountains[0]}
        week={week} onShow={(id) => { commit(id); onShow?.(); }}/>}
    </section>
  );
}

/**
 * ⭐ D204: given `sectors` (terrainFromFacets — the live market) it draws the levels of detail; given hand-placed
 * `mountains` + `labels` (the approved board's fixture) it draws them as the board did.
 */
/** ⛔ owner 12-01 (fifth pass: "remove the map entirely put the sentence right below the find any role search … let the card beside it
 *  show stats of the selected filters just like it is now"): THE FINDER PANEL — the role search, the sentence under it (`sentence`), and
 *  the map's own stats card beside them: the picked role's, else the picked family's, else the whole market's. */
export function MarketFinderPanel({ sectors = [], mountains = [], picked = null, category = null, week, onPick, onSector, onShow, sentence = null, emptyText = "", preview = null, tools = null, text = "", onText = null }) {
  // ⭐ 47s (owner 12-01: "stats card should update when we scroll through filters, let the postings lazily update"): a wheel's centre row
  // is previewed here — a role or family row shows that role's / family's card; any other word's row shows the card in force with that
  // option's posting count — and nothing is filtered (the postings move only on a pick)
  const pp = preview?.patch || null;
  if (pp && ("subcategory" in pp || "category" in pp)) { picked = pp.subcategory || null; category = pp.category || null; }
  const sum = (xs, k) => { const v = xs.map((x) => x[k]).filter(Number.isFinite); return v.length ? v.reduce((n, x) => n + x, 0) : undefined; };
  const item = (() => {
    const m = picked ? mountains.find((x) => x.id === picked) : null;
    if (m) return { ...m, kind: "mountain" };
    const s = category ? sectors.find((x) => x.id === category) : null;
    if (s) return { ...s, kind: "sector", newToday: s.newToday ?? sum(mountains.filter((x) => x.sector === s.id), "newToday"), strong: s.strong ?? sum(mountains.filter((x) => x.sector === s.id), "strong") };
    if (!sectors.length) return null;
    const fits = sectors.map((x) => x.fit).filter(Number.isFinite);
    return { kind: "sector", id: "", name: "The whole market", roleCount: mountains.length, count: sum(sectors, "count") || 0,
      newToday: sum(mountains, "newToday"), strong: sum(mountains, "strong"), fit: fits.length ? Math.max(...fits) : undefined };
  })();
  const shown = item && preview && !(pp && ("subcategory" in pp || "category" in pp))
    ? { ...item, count: Number.isFinite(preview.count) ? preview.count : item.count, note: String(preview.label || "").toUpperCase() } : item;
  const current = picked ? mountains.find((r) => r.id === picked)?.role || null : null;
  return (
    <section className="pl-mfp" aria-label="Find a role" data-market-finder-panel="">
      <div className="pl-mfp__main">
        {mountains.length ? null : <p className="pl-mfp__empty" data-finder-empty="">{emptyText}</p>}
        {sentence}
        {/* ⛔ seventh pass: the one search, below the sentence, in a row with sort · Import a job · Starred */}
        <div className="pl-mfp__tools" data-market-tools="">
          <MarketSearch roles={mountains} onPick={onPick} current={current} text={text} onText={onText}/>
          {tools}
        </div>
      </div>
      <div className="pl-mfp__side">
        {shown && week ? <LodFacts item={shown} week={week} inRange onShow={onShow} onOpen={() => {}} onSector={(id) => onSector?.(id)} onPick={onPick}/> : null}
      </div>
    </section>
  );
}

export default function MarketFinderMap(props) {
  return props.sectors ? <LodMap {...props} roles={props.mountains}/> : <BoardMap {...props}/>;
}
