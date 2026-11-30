import { useCallback, useEffect, useRef, useState } from "react";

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

function seed(id) {
  return Array.from(id).reduce((hash, char) => (Math.imul(hash, 31) + char.codePointAt(0)) >>> 0, 7);
}

export function terrainFromFacets(options, fits) {
  const groups = new Map();
  for (const role of options) {
    if (!role.groupId || !role.value) continue;
    if (!groups.has(role.groupId)) groups.set(role.groupId, { name: role.group, roles: [] });
    groups.get(role.groupId).roles.push(role);
  }
  const ordered = [...groups.keys()].sort();
  const cols = Math.min(4, ordered.length);
  const rows = Math.ceil(ordered.length / cols);
  const mountains = [];
  const max = Math.max(1, ...options.map((role) => role.count || 0));
  const columnsPerRange = Math.ceil(Math.sqrt(Math.max(1, ...[...groups.values()].map((group) => group.roles.length))));
  const labels = ordered.map((id, i) => {
    const { name, roles } = groups.get(id);
    const width = 1040 / cols;
    const height = 390 / rows;
    const x = 115 + i % cols * width;
    const y = 105 + Math.floor(i / cols) * height;
    const count = Math.ceil(Math.sqrt(roles.length));
    [...roles].sort((a, b) => seed(a.value) - seed(b.value)).forEach((role, j) => {
      if (!(role.count > 0)) return;
      const fit = fits[role.value];
      const r = Math.min(width, height - 25) / columnsPerRange * 0.55 * Math.sqrt(role.count / max);
      mountains.push({ id: role.value, sector: id, sectorName: name, role: role.label, count: role.count, fit, ...role.market,
        rings: Number.isFinite(fit) ? Math.ceil(fit * 6 / 100) : 0,
        x: x + (j % count + 0.5) * width / count,
        y: y + 25 + (Math.floor(j / count) + 0.5) * (height - 25) / count,
        rx: r, ry: r * 0.72, seed: seed(role.value) % 628 / 100 });
    });
    return { name, x, y, size: 20 };
  });
  return { mountains, labels };
}

function targetFor(mountain) {
  if (!mountain) return BASE;
  const { x, y } = mountain;
  return [x - x / ZOOM, y - y / ZOOM, BASE[2] / ZOOM, BASE[3] / ZOOM];
}

const coast = outline(620, 300, 590, 250, 0.5, 1.6);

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


export default function MarketFinderMap({ mountains, labels, picked, currentRole, onPick, onShow, week }) {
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
          {!mountains.length && <text className="pl-finder__range" x="640" y="290" textAnchor="middle" fontSize="20" data-finder-empty="">THE MARKET IS STILL BEING COUNTED — ITS RANGES RISE WHEN THE NUMBERS ARRIVE</text>}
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
