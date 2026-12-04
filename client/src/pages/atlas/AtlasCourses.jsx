// ⭐ 47q · D204 ATLAS COURSES — the client (owner 11-29: "approved, go with your recs on the courses questions"): Atlas's nav is
// Courses · Gazetteer · Library; /atlas/courses (every course) · /atlas/courses/<course> (its contents — the approved board
// AtlasCourse: numbered sections, lessons inside, done / total, "start anywhere · nothing is locked", your place) ·
// /atlas/courses/<course>/<lesson> (the lesson player — the approved board AtlasLesson: one drawing that changes one thing per
// step, the step's words and callout, the pseudocode with this step's lines lit, Back / Next, the steps rail, Onward).
// A lesson is done when its steps are walked (answer (4)); it never gates. Written content only; no model (D190).
// The scene primitives: `slots` (the isometric table, the board's drawing) and `bars` (47r, the same projection — 47s: kept,
// the agent's pick under the 12-01 standing order); ⭐ 47s: `graph`, `array`, `stack`, `queue`, `tree`, `heap`, `grid` drawn flat in the
// same ink and tint (no canvas sketch first — the agent's pick, owner 12-01: never stop for a review). A phone plays a lesson as
// a short video (LessonReel, the D198 explainer's clock).
import { useCallback, useEffect, useMemo, useState, useRef } from "react";
import { timeline, frameAt, wordsOf } from "../../plate/explainer/explainerModel.js";   // ⭐ 47s: the lesson reel's clock
import { Link, useLocation, useNavigate } from "react-router-dom";
import PlateRoot from "../../plate/PlateRoot.jsx";
import { GzSquares } from "../../plate/Gazetteer.jsx";
import { ErrorLine, Skeleton, Drawer } from "../../plate/PlateState.jsx";
import { api } from "../../lib/api.js";
import CourseGlyph from "./CourseGlyphs.jsx";   // ⭐ 47q D204: the AtlasCourse board's section drawings
import "../../plate/coursePlate.css";
import { BuildLink } from "./LearnChecks.jsx";   // ⭐ D210 P1: the lesson's build link (the one implementation)
import { useVolume } from "./AtlasVolume.jsx";   // ⭐ D210 P1: Volume I's course, circle and marks (one shared read)
import { volumeLessonOf, VOLUME, volumeOf, libraryOf, courseShelf, groupCourses, COURSE_GROUPINGS } from "./volumeModel.js";
import { CoursesShelf } from "../../plate/AtlasLibrary.jsx";   // ⭐ D210 P5: the one Courses page draws the catalogue cards
import { useLearnThumbs } from "../../components/ResourceTile.jsx";
// ⭐ D210 P6 (47t, owner 12-03): the presentation's pure parts — the math blank, live numbers, the side-by-side rows
import { mathBlank, blankLineOf, sameAnswer, evalExpr, fillTemplate, fmtNum, sliderToValue, valueToSlider, reviewRows } from "../../../../shared/lessonPlay.js";

const two = (n) => String(n).padStart(2, "0");
export { coursesOf } from "./atlasPanels.js";   // ⭐ D208 L1: the pure address reader lives in atlasPanels.js (AtlasPage reads it before this chunk loads)

// ⭐ 47s coverage · a taught word's Atlas address, from the server's teachLinks (a pattern page or a published term) — null
// when it has none, and the word is drawn without a link. It used to be <base>/gazetteer/<word>, which only takes a lesson id.
export const teachHref = (base, links, t) => (links && links[t] ? `${base}/${links[t]}` : null);

function useApi(path) {
  const [data, setData] = useState(null), [err, setErr] = useState(null);
  const load = useCallback(() => { setErr(null); setData(null); api(path).then(setData).catch((e) => setErr(e?.message || "This didn't load.")); }, [path]);
  useEffect(load, [load]);
  return { data, err, retry: load };
}

// ── THE SLOTS SCENE: the AtlasLesson board's drawing — an isometric table (the board's projection: 30°, 46 px a unit),
// Region III's hatch on the right faces, each key a block standing in its slot; a key with `hover` floats above its slot
// with a marching drop line and, when the state names it, the tag ("dog" → 59 → SLOT 3); `chain` stacks a key up. ─────
const S = 46, C30 = Math.cos(Math.PI / 6), OX = 130, OY = 120;
const P = (x, y, z) => [OX + (x - y) * C30 * S, OY + (x + y) * 0.5 * S - z * S];
const pt = (a) => a.map((v) => v.toFixed(1)).join(" ");
function IsoBox({ x, y, z, w, d, h, top = "co-iso-top", left = "co-iso-left", right = "co-iso-hatch", hot = false, label = "" }) {
  const A = P(x, y, z + h), B = P(x + w, y, z + h), Cc = P(x + w, y + d, z + h), D = P(x, y + d, z + h);
  const E = P(x + w, y + d, z), F = P(x, y + d, z), G = P(x + w, y, z);
  return (
    <g className={hot ? "co-iso co-iso--hot" : "co-iso"}>
      <polygon className={left} points={`${pt(D)} ${pt(Cc)} ${pt(E)} ${pt(F)}`}/>
      <polygon className={right} points={`${pt(B)} ${pt(Cc)} ${pt(E)} ${pt(G)}`}/>
      <polygon className={top} points={`${pt(A)} ${pt(B)} ${pt(Cc)} ${pt(D)}`}/>
      {label ? <text className="co-iso-label" x={((A[0] + Cc[0]) / 2).toFixed(1)} y={((A[1] + Cc[1]) / 2 + 5).toFixed(1)}>{label}</text> : null}
    </g>
  );
}
const GRID = Array.from({ length: 13 }, (_, i) => `M${pt(P(i - 2, -3, 0))} L${pt(P(i - 2, 5, 0))} M${pt(P(-2, i - 3, 0))} L${pt(P(10, i - 3, 0))}`).join(" ");
export function SlotsScene({ state, region = "III" }) {
  const size = Math.max(1, Math.min(8, state?.size || 8)), keys = state?.keys || [];
  const used = new Set(keys.filter((k) => !k.hover).map((k) => k.slot)), hotSlot = keys.find((k) => k.hover)?.slot;
  const sx = (i) => i * 1.12;
  const resting = keys.filter((k) => !k.hover), floating = keys.filter((k) => k.hover);
  const tagAt = floating.length && state?.tag ? P(sx(floating[0].slot) + 1.6, -0.6, 3.2) : null;
  return (
    <svg className="co-scene" role="img" viewBox="0 0 640 400" aria-label={`A table of ${size} slots drawn in three dimensions${keys.length ? `: ${keys.map((k) => `${k.key} ${k.hover ? "about to drop into" : "in"} slot ${k.slot}`).join(", ")}` : ", all empty"}.`}>
      <defs><pattern id="co-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" className="co-hatch-ground"/><path d="M0 0 L0 6" className="co-hatch-line"/></pattern></defs>
      <rect width="640" height="400" className="co-scene-ground"/>
      <path d={GRID} className="co-scene-grid"/>
      {Array.from({ length: size }, (_, i) => {
        const q = P(sx(i) + 0.5, 1.45, 0);
        return <g key={i}><IsoBox x={sx(i)} y={0} z={0} w={1} d={1} h={0.22} top={i === hotSlot ? "co-iso-tint" : "co-iso-top"} left="co-iso-sl" right="co-iso-right"/>
          <text className="co-iso-n" x={q[0].toFixed(1)} y={(q[1] + 4).toFixed(1)}>{i}</text></g>;
      })}
      {resting.map((k, j) => <IsoBox key={`r${j}`} x={sx(k.slot) + 0.1} y={0.1} z={0.22 + (k.chain || 0) * 0.9} w={0.8} d={0.8} h={0.8} label={k.key}/>)}
      {floating.map((k, j) => {
        const a = P(sx(k.slot) + 0.5, 0.5, 2.1), b = P(sx(k.slot) + 0.5, 0.5, 1.12);
        return <g key={`f${j}`}><path className="co-drop" d={`M${pt(a)} L${pt(b)}`}/><IsoBox x={sx(k.slot) + 0.1} y={0.1} z={2.15} w={0.8} d={0.8} h={0.8} label={k.key} hot/></g>;
      })}
      {tagAt ? <g><rect className="co-scene-tag" x={tagAt[0].toFixed(1)} y={(tagAt[1] - 16).toFixed(1)} width="150" height="26" rx="6"/><text className="co-scene-tagtext" x={(tagAt[0] + 75).toFixed(1)} y={(tagAt[1] + 1).toFixed(1)}>{state.tag}</text></g> : null}
      <text className="co-scene-kicker" x="20" y="30">Region {region} · a table of {size} slots</text>
    </svg>
  );
}
function PlainScene({ scene }) {
  return <pre className="co-scene co-scene--plain" aria-label={`The ${scene?.primitive} drawing (not drawn yet)`}>{JSON.stringify(scene?.state || {}, null, 1)}</pre>;
}
// ── THE BARS SCENE (47r item 6, Big O first): each item a column in the slots scene's projection, its height the number of
// steps it takes, the step's `lit` items tinted and outlined; the count over each column, the name under it. ⏸ PENDING the
// owner's look (drawn in the board's own projection and tokens; no separate canvas board yet). ─────
export function BarsScene({ state }) {
  const items = (state?.items || []).slice(0, 6), lit = new Set(state?.lit || []);
  const max = Math.max(1, ...items.map((it) => Number(it.value) || 0)), gap = items.length > 4 ? 1.35 : 1.6;
  const hOf = (v) => 0.2 + 2.2 * ((Number(v) || 0) / max);
  // ⭐ D210 P4: a scene may name what its bars measure (Volume I draws latencies, voltages, sizes) — the courses' default stays
  const kicker = String(state?.kicker || "How many steps each one takes").slice(0, 80);
  return (
    <svg className="co-scene" role="img" viewBox="0 0 640 400" data-scene="bars"
      aria-label={`${kicker}: ${items.map((it) => `${it.label} ${it.value}${lit.has(it.label) ? " (this step)" : ""}`).join(", ") || "nothing yet"}.`}>
      <defs><pattern id="co-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" className="co-hatch-ground"/><path d="M0 0 L0 6" className="co-hatch-line"/></pattern></defs>
      <rect width="640" height="400" className="co-scene-ground"/>
      <g transform="translate(40 80)">
        <path d={GRID} className="co-scene-grid"/>
        {items.map((it, i) => {
          const x = i * gap, h = hOf(it.value), on = lit.has(it.label);
          const top = P(x + 0.5, 0.5, h), foot = P(x + 0.5, 1.55, 0);
          return (
            <g key={`${it.label}-${i}`} data-bar={it.label} data-lit={on ? "" : undefined}>
              <IsoBox x={x} y={0} z={0} w={1} d={1} h={h} top={on ? "co-iso-tint" : "co-iso-top"} right={on ? "co-iso-hatch" : "co-iso-right"} hot={on}/>
              <text className="co-iso-label" x={top[0].toFixed(1)} y={(top[1] - 12).toFixed(1)}>{it.value}</text>
              <text className="co-iso-n" x={foot[0].toFixed(1)} y={(foot[1] + 14).toFixed(1)}>{it.label}</text>
            </g>
          );
        })}
      </g>
      <text className="co-scene-kicker" x="20" y="30">{kicker}</text>
    </svg>
  );
}
// ── ⭐ 47s P2 · THE GRAPH SCENE (system design, distributed systems, design): boxes on a small grid (col 0–4, row 0–3), arrows
// between them with an optional word on each, the step's lit boxes and arrows tinted and outlined. Flat, not isometric — an
// architecture drawing reads best square-on. state = { nodes: [{ id, label, col, row, kind? }], edges: [[from, to, word?]],
// lit: [id | "from>to"], kicker? }. ─────
const GX = (c) => 30 + c * 120, GY = (r) => 70 + r * 80, GW = 104, GH = 44;
export function GraphScene({ state }) {
  const nodes = (state?.nodes || []).slice(0, 20), at = Object.fromEntries(nodes.map((n) => [n.id, n])), lit = new Set(state?.lit || []);
  const edges = (state?.edges || []).filter(([a, b]) => at[a] && at[b]);
  const centre = (n) => [GX(n.col) + GW / 2, GY(n.row) + GH / 2];
  // the arrow leaves the box's edge toward the other box's centre (clipped to the box)
  const clip = (n, [tx, ty]) => {
    const [cx, cy] = centre(n), dx = tx - cx, dy = ty - cy, s = Math.min(Math.abs((GW / 2) / (dx || 1e-9)), Math.abs((GH / 2) / (dy || 1e-9)));
    return [cx + dx * s, cy + dy * s];
  };
  return (
    <svg className="co-scene" role="img" viewBox="0 0 640 400" data-scene="graph"
      aria-label={`${nodes.map((n) => n.label).join(", ")}${edges.length ? `; ${edges.map(([a, b, w]) => `${at[a].label} to ${at[b].label}${w ? ` (${w})` : ""}`).join(", ")}` : ""}.`}>
      <defs><marker id="co-g-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" className="co-g-head"/></marker></defs>
      <rect width="640" height="400" className="co-scene-ground"/>
      {edges.map(([a, b, w]) => {
        const A = at[a], B = at[b], [x1, y1] = clip(A, centre(B)), [x2, y2] = clip(B, centre(A)), on = lit.has(`${a}>${b}`);
        return (
          <g key={`${a}>${b}`} data-edge={`${a}>${b}`} data-lit={on ? "" : undefined}>
            <path className={on ? "co-g-edge co-g-edge--lit" : "co-g-edge"} d={`M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}`} markerEnd="url(#co-g-arrow)"/>
            {w ? <text className="co-g-word" x={((x1 + x2) / 2).toFixed(1)} y={((y1 + y2) / 2 - 6).toFixed(1)}>{w}</text> : null}
          </g>
        );
      })}
      {nodes.map((n) => {
        const on = lit.has(n.id);
        return (
          <g key={n.id} data-node={n.id} data-lit={on ? "" : undefined}>
            <rect className={on ? "co-g-node co-g-node--lit" : "co-g-node"} data-kind={n.kind || undefined} x={GX(n.col)} y={GY(n.row)} width={GW} height={GH} rx="8"/>
            <text className="co-g-label" x={GX(n.col) + GW / 2} y={GY(n.row) + GH / 2 + 4}>{n.label}</text>
          </g>
        );
      })}
      <text className="co-scene-kicker" x="20" y="30">{state?.kicker || "How the pieces connect"}</text>
    </svg>
  );
}
// ── ⭐ 47s · THE REST OF THE PRIMITIVES (the 47p plan's set: array, stack, queue, tree, heap, grid) — flat drawings in the graph
// scene's style (boxes, ink edges, the step's lit cells tinted), so no lesson ever falls back to the JSON dump. Each takes a
// small state: array / stack / queue { items, lit: [index], pointers?: { name: index } } · tree / heap { nodes: [value | null]
// in level order (a heap: its array), lit: [index] } · grid { rows: [string | [cell]], lit: [[row, col]] }. ─────
const cellText = (v) => (v == null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v));
// the width a grid label needs at the 11px mono label (≈ 7px a character + padding); scripts/atlas/checkCourses.mjs uses the same sum
export const GRID_CELL_PX = (chars) => chars * 7 + 8;
// ⭐ D210 P6 · IDEA 4 · MOVING PICTURES: a value keeps its identity from one step to the next (its text + which copy it is), and
// sits at its place by a CSS transform, so when a step inserts at the front the values SLIDE right instead of the picture
// jumping (coursePlate.css: the transition; none under prefers-reduced-motion). The position numbers stay where they are.
export const identityKeys = (items) => { const seen = {}; return items.map((v) => { const t = cellText(v); seen[t] = (seen[t] || 0) + 1; return `${t}#${seen[t]}`; }); };
function Cells({ items, lit, x0, y0, w, h, vertical = false, pointers = {}, kicker, label }) {
  const on = new Set(lit || []), keys = identityKeys(items);
  const at = (i) => (vertical ? [x0, y0 - (i + 1) * h] : [x0 + i * w, y0]);
  return (
    <svg className="co-scene" role="img" viewBox="0 0 640 400" data-scene={label}
      aria-label={`${kicker}: ${items.map((v, i) => `${cellText(v)}${on.has(i) ? " (this step)" : ""}`).join(", ") || "empty"}.`}>
      <rect width="640" height="400" className="co-scene-ground"/>
      {vertical ? null : items.map((v, i) => { const [x, y] = at(i); return <text key={`n${i}`} className="co-iso-n" x={x + (w - 6) / 2} y={y + h + 12}>{i}</text>; })}
      {items.map((v, i) => {
        const [x, y] = at(i);
        return (
          <g key={keys[i]} data-cell={i} data-lit={on.has(i) ? "" : undefined} className="co-move" style={{ transform: `translate(${x}px, ${y}px)` }}>
            <rect className={on.has(i) ? "co-g-node co-g-node--lit" : "co-g-node"} x={0} y={0} width={w - 6} height={h - 6} rx="6"/>
            <text className="co-g-label" x={(w - 6) / 2} y={(h - 6) / 2 + 4}>{cellText(v)}</text>
          </g>
        );
      })}
      {Object.entries(pointers || {}).filter(([, i]) => Number.isInteger(i) && i >= 0 && i < Math.max(items.length, 1)).map(([name, i]) => {
        const [x, y] = at(i);
        return <text key={name} className="co-g-word" data-pointer={name} x={x + (w - 6) / 2} y={vertical ? y + (h - 6) / 2 + 4 : y - 12} dx={vertical ? w : 0}>{vertical ? `← ${name}` : `${name} ↓`}</text>;
      })}
      <text className="co-scene-kicker" x="20" y="30">{kicker}</text>
    </svg>
  );
}
export function ArrayScene({ state }) {
  const items = (state?.items || []).slice(0, 12), w = Math.min(70, Math.floor(600 / Math.max(items.length, 1)));
  return <Cells label="array" kicker={state?.kicker || "The list, by position"} items={items} lit={state?.lit} pointers={state?.pointers} x0={(640 - w * items.length) / 2} y0={180} w={w} h={56}/>;
}
export function StackScene({ state }) {
  const items = (state?.items || []).slice(-6);
  return <Cells label="stack" vertical kicker={state?.kicker || "The stack · the top is the last one in"} items={items} lit={state?.lit} pointers={items.length ? { top: items.length - 1 } : {}} x0={250} y0={370} w={140} h={50}/>;
}
export function QueueScene({ state }) {
  const items = (state?.items || []).slice(0, 10), w = Math.min(70, Math.floor(560 / Math.max(items.length, 1)));
  const ptr = items.length ? { front: 0, back: items.length - 1 } : {};
  return <Cells label="queue" kicker={state?.kicker || "The queue · in at the back, out at the front"} items={items} lit={state?.lit} pointers={ptr} x0={(640 - w * items.length) / 2} y0={180} w={w} h={56}/>;
}
/** A binary tree in level order (index i's children at 2i + 1, 2i + 2), up to 4 levels — the heap's own layout too. */
export function TreeScene({ state, heap = false }) {
  const nodes = (state?.nodes || []).slice(0, 15), on = new Set(state?.lit || []), keys = identityKeys(nodes);
  const pos = (i) => { const lvl = Math.floor(Math.log2(i + 1)), first = 2 ** lvl - 1, n = 2 ** lvl; return [40 + ((i - first + 0.5) * 560) / n, 70 + lvl * 80]; };
  const kicker = state?.kicker || (heap ? "The heap · every parent beats its children" : "The tree");
  return (
    <svg className="co-scene" role="img" viewBox="0 0 640 400" data-scene={heap ? "heap" : "tree"}
      aria-label={`${kicker}: ${nodes.map((v, i) => (v == null ? null : `${cellText(v)}${on.has(i) ? " (this step)" : ""}`)).filter(Boolean).join(", ") || "empty"}.`}>
      <rect width="640" height="400" className="co-scene-ground"/>
      {nodes.map((v, i) => {
        if (v == null || i === 0) return null;
        const p = Math.floor((i - 1) / 2);
        if (nodes[p] == null) return null;
        const [x1, y1] = pos(p), [x2, y2] = pos(i);
        return <path key={`e${i}`} className={on.has(i) && on.has(p) ? "co-g-edge co-g-edge--lit" : "co-g-edge"} d={`M${x1.toFixed(1)} ${y1 + 18} L${x2.toFixed(1)} ${y2 - 18}`}/>;
      })}
      {nodes.map((v, i) => {
        if (v == null) return null;
        const [x, y] = pos(i);
        // ⭐ D210 P6 idea 4: keyed by the value, so a heap's swap slides the two circles past each other
        return (
          <g key={keys[i]} data-node={i} data-lit={on.has(i) ? "" : undefined} className="co-move" style={{ transform: `translate(${x.toFixed(1)}px, ${y}px)` }}>
            <circle className={on.has(i) ? "co-g-node co-g-node--lit" : "co-g-node"} cx={0} cy={0} r="18"/>
            <text className="co-g-label" x={0} y={4}>{cellText(v)}</text>
          </g>
        );
      })}
      <text className="co-scene-kicker" x="20" y="30">{kicker}</text>
    </svg>
  );
}
export function GridScene({ state }) {
  const rows = (state?.rows || []).slice(0, 8).map((r) => (typeof r === "string" ? [...r] : r || []).slice(0, 12));
  const R = rows.length, C = Math.max(1, ...rows.map((r) => r.length)), s = Math.min(48, Math.floor(300 / Math.max(R, 1)), Math.floor(560 / C));
  // ⭐ D210 P5: a cell widens to its label when the row has room (a 2-column table of words), never past its share of the width
  const w = Math.max(s, Math.min(Math.floor(560 / C), GRID_CELL_PX(Math.max(0, ...rows.flat().map((v) => String(v ?? "").length)))));
  const on = new Set((state?.lit || []).map(([r, c]) => `${r},${c}`)), x0 = (640 - C * w) / 2, y0 = 60 + (320 - R * s) / 2;
  const kicker = state?.kicker || "The grid";
  return (
    <svg className="co-scene" role="img" viewBox="0 0 640 400" data-scene="grid" aria-label={`${kicker}: ${R} rows by ${C} columns${on.size ? `, ${on.size} cells this step` : ""}.`}>
      <rect width="640" height="400" className="co-scene-ground"/>
      {rows.flatMap((row, r) => row.map((v, c) => (
        <g key={`${r},${c}`} data-cell={`${r},${c}`} data-lit={on.has(`${r},${c}`) ? "" : undefined}>
          <rect className={on.has(`${r},${c}`) ? "co-g-node co-g-node--lit" : "co-g-node"} data-kind={v === "#" ? "store" : undefined} x={x0 + c * w} y={y0 + r * s} width={w - 3} height={s - 3} rx="4"/>
          {v !== "." && v !== "" ? <text className="co-g-label" x={x0 + c * w + (w - 3) / 2} y={y0 + r * s + (s - 3) / 2 + 4}>{cellText(v)}</text> : null}
        </g>
      )))}
      <text className="co-scene-kicker" x="20" y="30">{kicker}</text>
    </svg>
  );
}
const SCENES = { bars: BarsScene, graph: GraphScene, array: ArrayScene, stack: StackScene, queue: QueueScene, tree: TreeScene, grid: GridScene,
  heap: (p) => <TreeScene {...p} heap/> };
const Scene = ({ scene }) => {
  if (scene?.primitive === "slots") return <SlotsScene state={scene.state}/>;
  const S = SCENES[scene?.primitive];
  return S ? <S state={scene.state}/> : <PlainScene scene={scene}/>;   // PlainScene: only an unknown primitive (checkCourses refuses one)
};

// ── /atlas/courses — every course ─────────────────────────────────────────────────────────────────────────────────
// ⭐ D210 P5 (47t, owner 12-02: "the courses are again divided into 2 sections, and the courses section on top bar is again in
// plain text lists, fix this"): ONE Courses page, the catalogue cards the Library's Courses had (CoursesShelf) — Volume I, Atlas's
// six courses and the outside courses the lessons link to, together. It opens IN ORDER (the A–Z sequence: Volume I, then the
// courses as services/learn/deepLessons.js COURSE_ORDER takes them); By provider · domain · level · format regroup it. The
// Library's Courses collection now opens this page (one place, not two). Each course appears once in a grouping.
export const COURSE_SEQUENCE = Object.freeze(["data-structures-and-algorithms", "object-oriented-design", "system-design",
  "distributed-systems-basics", "operational-excellence", "behavioural-stories"]);   // = deepLessons.js COURSE_ORDER
export const COURSES_GROUPINGS = Object.freeze([{ id: "order", label: "In order" }, ...COURSE_GROUPINGS]);
/** The Courses page's groups for one grouping. "order": Volume I first, then the courses in sequence, then the outside ones. */
export function coursesPageGroups({ items = [], by = "order" }) {
  if (by !== "order") return groupCourses(items, by);
  const rank = (x) => { if (x.id === `atlas:${VOLUME.course}`) return -1; const k = COURSE_SEQUENCE.indexOf(x.id.replace(/^atlas:/, "")); return k < 0 ? 999 : k; };
  const own = items.filter((x) => x.own).sort((a, b) => rank(a) - rank(b));
  return [{ id: "a-to-z", title: "From A to Z — take them in this order", items: own },
    { id: "outside", title: "Outside courses, alongside the lessons", items: items.filter((x) => !x.own) }].filter((g) => g.items.length);
}
export function CoursesPage({ base, signedIn = true }) {
  const { data, err, retry } = useApi("/api/atlas/courses");
  const v = useVolume(signedIn);
  const thumbs = useLearnThumbs();
  const navigate = useNavigate(), location = useLocation();
  const params = new URLSearchParams(location.search);
  const by = COURSES_GROUPINGS.some((g) => g.id === params.get("by")) ? params.get("by") : "order";
  const setBy = (id) => { const q = new URLSearchParams(location.search); q.set("by", id); navigate(`${location.pathname}?${q}`, { replace: true }); };
  const vol = useMemo(() => (v.course ? volumeOf(v.course, v.marks) : null), [v.course, v.marks]);
  const items = useMemo(() => {
    if (!data) return [];
    const regions = vol?.regions || [];
    const outside = v.course && vol ? libraryOf(v.course, v.marks, vol).filter((x) => x.collection === "courses") : [];
    const volume = { id: `atlas:${VOLUME.course}`, title: VOLUME.title, line: `Volume ${VOLUME.roman} — how a computer works, from one switch to the software on top. Start here.`,
      provider: "Atlas", domain: regions[0] || null, level: "Start", format: "Interactive", href: base, own: true, lessons: vol?.lessons || 0 };
    const shelf = courseShelf({ outside, atlas: data.courses, regions, course: v.course, base });
    return [volume, ...shelf].map((c) => ({ ...c, thumb: c.own ? "" : thumbs[c.href]?.src || "" }));
  }, [data, v.course, v.marks, vol, base, thumbs]);
  if (err) return <PlateRoot className="co-page"><ErrorLine text={err} onRetry={retry}/></PlateRoot>;
  if (!data) return <PlateRoot className="co-page"><Skeleton label="Loading the courses" lines={5}/></PlateRoot>;
  return (
    <PlateRoot region="I" className="pl-at-page" data-plate-page="courses">
      <main className="pl-at-lmain" data-courses-page="">
        {/* ⭐ D210 P6 idea 3: the A–Z map of every lesson */}
        <Link className="co-map-link" to={`${base}/courses/map`} data-map-link=""><span className="co-k co-k--ink">The A–Z map</span><span className="co-line">Every lesson from Volume I to the last course as one route — what each builds on, and where you are.</span><span aria-hidden="true" className="co-onward__go">GO →</span></Link>
        <CoursesShelf kicker="Atlas" note="Start any lesson, nothing is locked. Atlas’s own courses open here; outside courses open on their own site."
          groupings={COURSES_GROUPINGS} by={by} onBy={setBy} groups={coursesPageGroups({ items, by })} onGo={(href) => navigate(href)}/>
      </main>
    </PlateRoot>
  );
}

// ── ⭐ D210 P6 · IDEA 3 · /atlas/courses/map — THE A–Z MAP ─────────────────────────────────────────────────────────────
// Every lesson of the A–Z sequence (GET /api/atlas/map) as a station on its course's line: Volume I first, then the six
// courses in order. A line runs left to right, then back (a snake of MAP_PER_ROW stations a row), so the whole order reads
// as one route. A walked station is filled; "you are here" rings the first one you have not walked. Point at (or tab to) a
// station and the lessons it builds on light, with lines drawn back to them, and the card under the title names them.
export const MAP_PER_ROW = 14;
const MAP_DX = 42, MAP_X0 = 47, MAP_ROW = 44, MAP_HEAD = 34, MAP_GAP = 18;
/** Where every station sits: { pos: Map(key → [x, y]), heads: [{ id, title, y, count, done }], height }. */
export function mapLayout(courses = [], stations = []) {
  const pos = new Map(), heads = [];
  let y = 12;
  for (const c of courses) {
    const of = stations.filter((s) => s.course === c.id);
    heads.push({ ...c, y: y + 14 });
    y += MAP_HEAD;
    of.forEach((s, k) => {
      const row = Math.floor(k / MAP_PER_ROW), col = k % MAP_PER_ROW;
      pos.set(s.key, [MAP_X0 + (row % 2 ? MAP_PER_ROW - 1 - col : col) * MAP_DX, y + row * MAP_ROW + 10]);
    });
    y += Math.ceil(of.length / MAP_PER_ROW) * MAP_ROW + MAP_GAP;
  }
  return { pos, heads, height: y };
}
/** A course's line through its stations in order, turning at each row's end. */
const linePath = (pts) => pts.map(([x, y], k) => {
  if (!k) return `M${x} ${y}`;
  const [px, py] = pts[k - 1];
  if (py === y) return `L${x} ${y}`;
  const side = x > 320 ? 1 : -1, r = (y - py) / 2;
  return `C${px + side * r * 1.3} ${py} ${x + side * r * 1.3} ${y} ${x} ${y}`;
}).join(" ");

export function CoursesMap({ base, signedIn = true }) {
  const { data, err, retry } = useApi("/api/atlas/map");
  const navigate = useNavigate();
  const [focus, setFocus] = useState(null);
  const lay = useMemo(() => mapLayout(data?.courses, data?.stations), [data]);
  const byKey = useMemo(() => new Map((data?.stations || []).map((s, k) => [s.key, { ...s, n: k + 1 }])), [data]);
  if (err) return <PlateRoot className="co-page"><ErrorLine text={err} onRetry={retry}/></PlateRoot>;
  if (!data) return <PlateRoot className="co-page"><Skeleton label="Loading the map" lines={8}/></PlateRoot>;
  const href = (s) => `${base}/courses/${s.course}/${s.lesson}`;
  const f = focus ? byKey.get(focus) : data.here ? byKey.get(data.here) : null;
  const back = new Set(f?.builds_on || []);
  const total = data.stations.length, walked = data.stations.filter((s) => s.done).length;
  return (
    <PlateRoot region="I" className="pl-at-page co-page" data-plate-page="courses-map">
      <main className="pl-at-lmain co-map-page" data-courses-map="">
        <header className="co-map__head">
          <span className="co-k co-k--region co-k--10">Atlas · Courses</span>
          <h1 className="co-map__title">From A to Z — the map</h1>
          <p className="co-line">{total} lessons in the order they are meant to be taken. Each line is a course; a station fills when you have walked its steps.{signedIn ? ` You have walked ${walked} of ${total}.` : " Sign in and the stations you walk light up."}</p>
          <div className="co-map__acts">
            <Link className="pl-btn co-btn" to={`${base}/courses`}>← Every course</Link>
            {data.here ? <Link className="co-next" to={href(byKey.get(data.here))}>Continue: {byKey.get(data.here).title} <span aria-hidden="true">→</span></Link> : null}
          </div>
        </header>
        <div className="co-map__card" aria-live="polite" data-map-focus={f?.key || undefined}>
          {f ? <>
            <span className="co-k co-k--ink">{f.key === data.here && !focus ? "You are here" : `Lesson ${f.n} of ${total}`}</span>
            <Link className="co-map__card-title" to={href(f)}>{f.title}</Link>
            <span className="co-line">{f.builds_on.length ? <>Builds on {f.builds_on.map((k, j) => <span key={k}>{j ? " · " : ""}{byKey.get(k)?.title}</span>)}</> : "The first lesson — it builds on nothing."}</span>
          </> : <span className="co-line">Point at a station to see what it builds on.</span>}
        </div>
        <svg className="co-azmap" role="group" aria-label="Every lesson, in order" viewBox={`0 0 640 ${lay.height}`} data-map="">
          {lay.heads.map((h) => (
            <g key={h.id} data-map-course={h.id}>
              <text className="co-map__course" x="20" y={h.y}>{h.title}</text>
              <text className="co-map__count" x="620" y={h.y}>{signedIn ? `${h.done} / ${h.count}` : `${h.count} lessons`}</text>
              <path className="co-map__line" data-course={h.id} d={linePath(data.stations.filter((s) => s.course === h.id).map((s) => lay.pos.get(s.key)))}/>
            </g>
          ))}
          {f ? f.builds_on.map((k) => {
            const [x1, y1] = lay.pos.get(k) || [], [x2, y2] = lay.pos.get(f.key) || [];
            if (x1 == null || x2 == null) return null;
            return <path key={k} className="co-map__back" d={`M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.min(y1, y2) - 30} ${x2} ${y2}`}/>;
          }) : null}
          {data.stations.map((s, k) => {
            const [x, y] = lay.pos.get(s.key) || [0, 0];
            const here = s.key === data.here, on = f?.key === s.key;
            return (
              <g key={s.key} className="co-map__stop" role="link" tabIndex={0} data-station={s.key} data-done={s.done ? "" : undefined} data-here={here ? "" : undefined}
                data-s={on ? "focus" : back.has(s.key) ? "back" : undefined} aria-label={`${k + 1}. ${s.title}${s.done ? " — walked" : ""}${here ? " — you are here" : ""}`}
                onMouseEnter={() => setFocus(s.key)} onFocus={() => setFocus(s.key)} onMouseLeave={() => setFocus(null)} onBlur={() => setFocus(null)}
                onClick={() => navigate(href(s))} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); navigate(href(s)); } }}>
                <title>{`${k + 1}. ${s.title}`}</title>
                {here ? <circle className="co-map__here" cx={x} cy={y} r="12"/> : null}
                <circle className="co-map__dot" cx={x} cy={y} r="7"/>
                {here ? <text className="co-map__here-word" x={x} y={y - 16}>you are here</text> : null}
              </g>
            );
          })}
        </svg>
      </main>
    </PlateRoot>
  );
}


// ── /atlas/courses/<course> — the contents, built to the approved board AtlasCourse ───────────────────────────────────
// The header (the course, the map of every lesson as squares, where you are, Continue / Every course), the contents (twelve
// sections, each its drawing, outline numeral, name, line, lessons · minutes, its squares and done / total; your section open:
// its lessons as a route, then their rows with step squares), the rail (your place, practise as you go, the words it teaches,
// other courses). Nothing is locked.
const Sq = ({ s, size = 12 }) => <span className="co-sq" data-s={s} style={{ "--co-sq": `${size}px` }}/>;
const statesOf = (lessons, isHere) => lessons.map((l) => (l.done ? "done" : isHere(l) ? "here" : "ahead"));

function SectionRoute({ s, here }) {
  const n = s.lessons.length, xs = s.lessons.map((_, i) => (n === 1 ? 450 : 40 + (i * 820) / (n - 1)));
  const walkedTo = Math.max(-1, ...s.lessons.map((l, i) => (l.done || l.id === here ? i : -1)));
  return (
    <svg className="co-route" role="img" viewBox="0 0 900 96" aria-label={`Section ${two(s.n)}'s lessons as a route: ${s.lessons.map((l) => `${l.title}${l.done ? " (walked)" : l.id === here ? " (you are here)" : ""}`).join(", ")}`}>
      <path className="co-route__edge" d="M40 40 L860 40"/>
      {walkedTo >= 0 ? <path className="co-route__walked" d={`M40 40 L${xs[walkedTo]} 40`}/> : null}
      <path className="co-route__ahead" d={`M${walkedTo >= 0 ? xs[walkedTo] : 40} 40 L860 40`}/>
      {s.lessons.map((l, i) => {
        const st = l.done ? "walked" : l.id === here ? "here" : "ahead";
        const anchor = i === 0 ? "start" : i === n - 1 ? "end" : "middle", dx = i === 0 ? -12 : i === n - 1 ? 12 : 0;
        return (
          <g key={l.id}>
            <circle className="co-route__stop" data-s={st} cx={xs[i]} cy="40" r={st === "here" ? 15 : 11}/>
            {st === "walked" ? <path className="co-route__tick" d={`M${xs[i] - 5} 40 l3.5 3.5 7-8`}/> : null}
            <text className="co-route__name" x={xs[i]} y="80" dx={dx} textAnchor={anchor}>{l.title}</text>
          </g>
        );
      })}
    </svg>
  );
}

function RailCard({ title, tone, children }) {
  return (
    <section className="co-rail-card" data-tone={tone}>
      <div className="co-panel__strip"><span className="co-k co-k--ink">{title}</span></div>
      <div className="co-rail-card__body">{children}</div>
    </section>
  );
}

/** The contents, stateless — CoursePage feeds it; the F5 fixture draws it with the board's data. */
export function CourseView({ base, c, place, open, onToggle, practice = [], words = [], others = [], links = null }) {
  const lessonHref = (l) => `${base}/courses/${c.id}/${l.id}`;
  const hereId = place?.l?.id;
  return (
    <div className="co-course">
      <header className="co-chead">
        <div className="co-chead__main">
          <span className="co-k co-k--region co-k--10">Course · {c.sections.length} sections · {c.total} lessons{c.kicker ? ` · ${c.kicker}` : ""}{c.draft ? " · draft" : ""}</span>
          <h1 className="co-chead__title">{c.title}</h1>
          <p className="co-chead__lead">{c.line}</p>
          <div className="co-map" role="img" aria-label={`${c.done} of ${c.total} lessons done${place ? `; you are on section ${two(place.s.n)}, lesson ${place.s.lessons.indexOf(place.l) + 1}` : ""}`}>
            {c.sections.map((s) => (
              <span key={s.n} className="co-map__sec"><span className="co-map__n" data-here={place?.s.n === s.n ? "" : undefined}>{two(s.n)}</span>
                <span className="co-map__sqs">{statesOf(s.lessons, (l) => l.id === hereId).map((st, k) => <Sq key={k} s={st} size={10}/>)}</span></span>
            ))}
          </div>
          <span className="co-k co-k--10">{c.done} of {c.total} lessons done · a lesson is done when you’ve gone through its steps</span>
        </div>
        <div className="co-chead__nav">
          {place ? <Link className="pl-btn co-btn co-btn--ink" to={lessonHref(place.l)}>Continue · {place.l.title} →</Link> : null}
          <Link className="pl-btn co-btn" to={`${base}/courses`}>Every course</Link>
        </div>
      </header>
      <div className="co-course__cols">
        <div className="co-course__main">
          <section className="co-contents" aria-label="The contents">
            <div className="co-panel__strip co-panel__strip--split"><span className="co-k co-k--ink">Contents · {c.sections.length} sections in order</span><span className="co-k">Start anywhere · nothing is locked</span></div>
            <ol className="co-contents__list">
              {c.sections.map((s) => {
                const isOpen = open === s.n, minutes = s.lessons.reduce((m, l) => m + (l.minutes || 0), 0);
                return (
                  <li key={s.n} className="co-csec" data-open={isOpen ? "" : undefined}>
                    <div className="co-csec__head">
                      <span className="co-csec__tile"><CourseGlyph n={s.n}/></span>
                      <span aria-hidden="true" className="co-csec__n">{two(s.n)}</span>
                      <span className="co-csec__body">
                        <button type="button" className="co-csec__title" aria-expanded={isOpen} onClick={() => onToggle(s.n)}>{s.title}</button>
                        <span className="co-csec__line">{s.line}</span>
                        <span className="co-k">{s.total} lessons · about {minutes} min</span>
                      </span>
                      <span className="co-csec__count">
                        <span className="co-csec__sqs">{statesOf(s.lessons, (l) => isOpen && l.id === hereId).map((st, k) => <Sq key={k} s={st}/>)}</span>
                        <span className="co-csec__done" data-s={s.done === s.total ? "done" : isOpen ? "here" : undefined}>{s.done === s.total ? "Done · " : ""}{s.done} of {s.total}</span>
                      </span>
                      <button type="button" className="co-csec__chev" aria-label={isOpen ? `Close ${s.title}` : `Open ${s.title}`} aria-expanded={isOpen} onClick={() => onToggle(s.n)}>›</button>
                    </div>
                    {isOpen ? (
                      <div className="co-csec__open">
                        <div className="co-csec__route"><SectionRoute s={s} here={hereId}/></div>
                        <ol className="co-csec__lessons">
                          {s.lessons.map((l, i) => {
                            const st = l.done ? "walked" : l.id === hereId ? "here" : "ahead";
                            return (
                              <li key={l.id} className="co-crow" data-s={st}>
                                <span className="co-crow__n">{two(s.n)}.{i + 1}</span>
                                {l.steps ? <Link className="co-crow__title" to={lessonHref(l)}>{l.title}</Link> : <span className="co-crow__title" data-soon="">{l.title}</span>}
                                <span className="co-crow__sqs">{Array.from({ length: l.steps || 0 }, (_, k) => <Sq key={k} size={9} s={st === "walked" ? "done" : st === "here" ? (k < l.step - 1 ? "done" : k === l.step - 1 ? "here" : "ahead") : "ahead"}/>)}</span>
                                <span className="co-crow__state">{st === "walked" ? "Done" : st === "here" && l.step ? `Step ${l.step} of ${l.steps}` : l.steps ? `${l.steps} steps · ${l.minutes} min` : "Being written"}</span>
                                {st === "here" ? <Link className="pl-btn co-btn co-btn--ink co-btn--flat" to={lessonHref(l)}>Continue →</Link> : null}
                              </li>
                            );
                          })}
                        </ol>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          </section>
        </div>
        <aside className="co-course__rail" aria-label="About this course">
          {place ? <RailCard title="Where you are" tone="region">
            <span className="co-k co-k--region">{two(place.s.n)} {place.s.title} · lesson {place.s.lessons.indexOf(place.l) + 1}{place.l.step ? ` · step ${place.l.step} of ${place.l.steps}` : ""}</span>
            <span className="co-rail-card__title">{place.l.title}</span>
            {place.nextUp ? <span className="co-rail-card__line">Next up: {place.nextUp}</span> : null}
            <span className="co-csec__sqs co-csec__sqs--left">{Array.from({ length: place.l.steps || 0 }, (_, k) => <Sq key={k} size={11} s={k < (place.l.step || 1) - 1 ? "done" : k === (place.l.step || 1) - 1 ? "here" : "ahead"}/>)}</span>
            <Link className="pl-btn co-btn co-btn--ink" to={lessonHref(place.l)}>Continue →</Link>
          </RailCard> : null}
          <RailCard title="Practise in the Playground" tone="play">
            <span className="co-rail-card__text">Each section has two problems in the Playground.{place ? ` ${place.s.title}’s:` : ""}</span>
            {practice.map((p) => <Link key={p.id} className="co-rail-row" to={`/app/playground/${p.id}`}><b>{p.title}</b><span className="co-rail-row__k" data-d={p.difficulty}>{p.difficulty} · {p.status ? p.status : "new"}</span></Link>)}
          </RailCard>
          {words.length ? <RailCard title="Terms it teaches">
            <span className="co-rail-card__text">Each lesson links to the Gazetteer entries it covers — {words.length} in this course.</span>
            <span className="co-onward__words">{words.slice(0, 6).map((w) => <Link key={w} className="co-onward__word" to={teachHref(base, links, w)}>{w.replace(/-/g, " ")}</Link>)}</span>
          </RailCard> : null}
          {others.length ? <RailCard title="Other courses">
            {others.map((o) => <Link key={o.id} className="co-rail-other" to={`${base}/courses/${o.id}`}><span className="co-rail-other__title">{o.title}</span><span className="co-k">{o.sections.length} sections · {o.total} lessons{o.plates ? ` · ${o.plates}` : ""}</span></Link>)}
          </RailCard> : null}
        </aside>
      </div>
    </div>
  );
}

export function CoursePage({ base, id }) {
  const { data, err, retry } = useApi(`/api/atlas/courses/${encodeURIComponent(id)}`);
  const { data: all } = useApi("/api/atlas/courses");
  const { data: pg } = useApi("/api/playground/problems");
  const [open, setOpen] = useState(null);
  const c = data?.course;
  const place = useMemo(() => {
    if (!c) return null;
    for (const s of c.sections) for (const l of s.lessons) if (l.step > 0 && !l.done) return { s, l };
    for (const s of c.sections) for (const l of s.lessons) if (!l.done && l.steps) return { s, l };
    return null;
  }, [c]);
  useEffect(() => { if (place && open == null) setOpen(place.s.n); }, [place, open]);
  if (err) return <PlateRoot className="co-page"><ErrorLine text={err} onRetry={retry}/></PlateRoot>;
  if (!c) return <PlateRoot className="co-page"><Skeleton label="Loading the course" lines={8}/></PlateRoot>;
  const sec = place?.s || c.sections[0];
  const teaches = new Set(sec.lessons.flatMap((l) => l.teaches));
  const practice = (pg?.problems || []).filter((p) => teaches.has(p.pattern)).slice(0, 2);
  const links = data.teachLinks || null;
  const words = [...new Set(c.sections.flatMap((s) => s.lessons.flatMap((l) => l.teaches)))].filter((w) => teachHref(base, links, w));   // ⭐ 47s: only words with an Atlas page
  const others = (all?.courses || []).filter((o) => o.id !== c.id);
  return (
    <PlateRoot className="co-page" data-plate-page="course" data-region="III">
      <CourseView base={base} c={c} place={place} open={open} onToggle={(n) => setOpen(open === n ? 0 : n)} practice={practice} words={words} others={others} links={links}/>
    </PlateRoot>
  );
}

// ── /atlas/courses/<course>/<lesson> — the lesson player, built to the approved board AtlasLesson ─────────────────────
// The course outline on the left (numbered sections, a square per lesson, this section open), then the lesson: its header,
// the scene, the steps strip, the step card (STEP n / N · its tag, the title, the words, the callout, Back / Next: the next
// step's name), the pseudocode (dark, this step's lines lit, the lines still ahead dimmed), the table so far, Onward.
const outlined = (n) => String(n).padStart(2, "0");
// ⭐ D210 P1 (47t, owner 12-02: "use the drop down menu for the lesson navigation since there are so many"): the outline is the
// lesson drop-down's panel (LessonJump) — every section opens in place (a button), the current one open first; a section may
// carry its own mark (Volume I's regions: I … VIII). It no longer stands as a column beside the lesson.
function CourseOutline({ course, sectionN, lessonId, lessonHref, note = "A lesson is done when you’ve walked its steps; one square per lesson." }) {
  const [openN, setOpenN] = useState(sectionN);
  if (!course) return null;
  return (
    <aside className="co-outline" aria-label="The course">
      <div className="co-outline__card">
        <div className="co-outline__head"><span className="co-outline__title">{course.title}</span><span className="co-k">{course.total} LESSONS</span></div>
        <ol className="co-outline__list">
          {course.sections.map((s) => {
            const open = s.n === openN, here = s.n === sectionN;
            return (
              <li key={s.n}>
                <button type="button" className="co-outline__row" data-open={open ? "" : undefined} data-here={here ? "" : undefined} aria-expanded={open} onClick={() => setOpenN(open ? null : s.n)}>
                  <span aria-hidden="true" className="co-outline__n">{s.mark ?? outlined(s.n)}</span>
                  <span className="co-outline__name">{s.title}</span>
                  <span className="co-outline__sqs" aria-label={`${s.done} of ${s.total} done`}>{s.lessons.map((l, k) => <span key={l.id} className="co-outline__sq" data-s={l.done ? "done" : here && l.id === lessonId ? "here" : undefined}/>)}</span>
                </button>
                {open ? (
                  <ol className="co-outline__lessons">
                    {s.lessons.map((l) => (
                      <li key={l.id}><Link className="co-outline__lesson" to={lessonHref(l)} aria-current={l.id === lessonId ? "page" : undefined}>
                        <span aria-hidden="true" className="co-outline__mark" data-s={l.done ? "done" : l.id === lessonId ? "here" : undefined}/>{l.title}</Link></li>
                    ))}
                  </ol>
                ) : null}
              </li>
            );
          })}
        </ol>
      </div>
      <p className="co-outline__note">{note}</p>
    </aside>
  );
}

/** ⭐ D210 P1 · the lesson drop-down: "All lessons · <where you are> ▾" opens the course's sections and their lessons (the
 *  outline). A native <details>: Esc or a press outside closes it; choosing a lesson goes there (the page remounts, closed). */
export function LessonJump({ here, ...outline }) {
  const ref = useRef(null);
  useEffect(() => {
    const off = (e) => { const d = ref.current; if (d?.open && !d.contains(e.target)) d.open = false; };
    document.addEventListener("pointerdown", off);
    return () => document.removeEventListener("pointerdown", off);
  }, []);
  const esc = (e) => { if (e.key === "Escape" && ref.current?.open) { ref.current.open = false; ref.current.querySelector("summary")?.focus(); } };
  return (
    <details ref={ref} className="co-jump" data-lesson-jump="" onKeyDown={esc}>
      <summary className="pl-btn co-btn co-jump__btn"><span className="co-k">All lessons</span><span className="co-jump__here">{here}</span><span aria-hidden="true" className="co-jump__caret">▾</span></summary>
      <div className="co-jump__panel"><CourseOutline {...outline}/></div>
    </details>
  );
}

function TableSoFar({ state }) {
  const size = Math.max(1, Math.min(8, state?.size || 8)), keys = state?.keys || [];
  const at = (i) => keys.filter((k) => k.slot === i);
  const stored = keys.filter((k) => !k.hover).length, waiting = keys.filter((k) => k.hover).length;
  const empty = Array.from({ length: size }, (_, i) => i).filter((i) => !at(i).length).length;
  return (
    <section className="co-panel co-sofar" aria-label="The table so far">
      <div className="co-panel__strip"><span className="co-k co-k--ink">The table so far</span></div>
      <div className="co-sofar__grid">
        {Array.from({ length: size }, (_, i) => (
          <div key={i} className="co-sofar__slot">
            <span className="co-sofar__cell" data-used={at(i).length ? "" : undefined}>{at(i).map((k) => <span key={k.key} data-wait={k.hover ? "" : undefined}>{k.key}{k.hover ? "?" : ""}</span>)}</span>
            <span className="co-sofar__n">{i}</span>
          </div>
        ))}
      </div>
      <p className="co-sofar__line">{stored} key{stored === 1 ? "" : "s"} stored{waiting ? ` · ${waiting} waiting` : ""} · {empty} slot{empty === 1 ? "" : "s"} empty</p>
    </section>
  );
}

const sayWords = (t) => String(t).split(/(\*\*[^*]+\*\*)/).map((x, k) => (x.startsWith("**") ? <b key={k}>{x.slice(2, -2)}</b> : x));

export const LAYER_WORD = Object.freeze({ plain: "In plain words", science: "The science", math: "The math", whole: "Putting it together" });
export const LAYER_ORDER = Object.freeze(["plain", "science", "math", "whole"]);

// ══ ⭐ D210 P6 (47t, owner 12-03: "build steps 1 through 6") · THE PRESENTATION ═══════════════════════════════════════════
// A layered lesson (depth "layered") reads in six new ways, each from its own written content (no model, D190):
//   1 · ONE PICTURE THAT ZOOMS IN — the zoom ladder (plain → science → math → whole, this step's rung lit) over the scene,
//       and the lesson's `names` ([plain word, real name]) under it: in a plain step the plain words; from the science on,
//       each slides open to its real name ("seat → index"). With idea 4 the scene itself moves rather than jumps.
//   2 · GUESS FIRST, THEN SEE — a step's `ask` (a question, 2–4 choices, why) is asked before its words show; a math step's
//       first worked line hides its result as a blank to type (shared/lessonPlay.js mathBlank), "Show me" reveals it.
//   3 · THE A–Z MAP (CoursesMap, /atlas/courses/map) and, on a lesson's first step, "Remember…" — each earlier lesson it
//       builds on with its one-line reminder (the first sentence of that lesson's "Putting it together").
//   4 · MOVING PICTURES — a value keeps its identity between steps and slides (Cells / TreeScene); the scene fades in when
//       the drawing changes; "Read aloud" speaks the step's words with the browser's own voice (the words are the captions).
//   5 · SIDE BY SIDE — "Side by side" lays the plain steps beside the science and math that explain them (reviewRows).
//   6 · LIVE NUMBERS — a math step's `live` (1–3 sliders, lines with {expressions}, optional bars) recomputes as you drag.
// A lesson that is not layered draws exactly as before (the F5 fixture's lesson is one).

/** Idea 1 · the zoom ladder: how deep this step goes. */
export function ZoomLadder({ layer }) {
  const at = LAYER_ORDER.indexOf(layer);
  if (at < 0) return null;
  return (
    <ol className="co-zoom" aria-label="How deep this step goes">
      {LAYER_ORDER.map((x, k) => (
        <li key={x} className="co-zoom__rung" data-layer={x} data-s={k < at ? "walked" : k === at ? "here" : undefined} aria-current={k === at ? "step" : undefined}>{LAYER_WORD[x]}</li>
      ))}
    </ol>
  );
}

/** Idea 1 · the same picture's plain words and, from the science on, their real names. */
export function SameNames({ names = [], layer }) {
  if (!names?.length || !LAYER_ORDER.includes(layer)) return null;
  const real = layer !== "plain";
  return (
    <p className="co-names" data-real={real ? "" : undefined} data-names="">
      <span className="co-k">{real ? "Same picture, real names" : "In this picture"}</span>
      {names.map(([plain, name]) => (
        <span key={plain} className="co-names__pair">
          <span className="co-names__plain">{plain}</span>
          <span className="co-names__real" aria-hidden={real ? undefined : "true"}><span aria-hidden="true"> → </span>{name}</span>
        </span>
      ))}
    </p>
  );
}

/** Idea 2 · guess first: the step's question; `picked` = the choice's index, −1 = "just show me", null = not yet. */
export function AskCard({ ask, picked = null, onPick }) {
  const done = picked != null, right = picked === ask.answer;
  return (
    <div className="co-ask" data-ask="" data-s={done ? (right ? "right" : "wrong") : undefined}>
      <span className="co-k co-k--ink">Guess first</span>
      <p className="co-ask__q">{ask.q}</p>
      <div className="co-ask__choices" role="group" aria-label="Your guess">
        {ask.choices.map((c, k) => (
          <button key={c} type="button" className="pl-btn co-btn co-ask__choice" disabled={done} aria-pressed={k === picked}
            data-s={done ? (k === ask.answer ? "answer" : k === picked ? "picked" : undefined) : undefined} onClick={() => onPick(k)}>{c}</button>
        ))}
      </div>
      {done ? (
        <p className="co-ask__why" role="status"><b>{right ? "Right." : picked < 0 ? `The answer: ${ask.choices[ask.answer]}.` : `Not quite — it’s ${ask.choices[ask.answer]}.`}</b> {ask.why}</p>
      ) : <button type="button" className="co-dotted co-ask__skip" onClick={() => onPick(-1)}>Just show me</button>}
    </div>
  );
}

/** Idea 2 · the math panel: the first worked line's result is a blank until it is typed (or shown); the lines after it wait. */
export function MathPanel({ lines, solved = null, onSolve }) {
  const b = blankLineOf(lines), blank = b >= 0 ? mathBlank(lines[b]) : null;
  const [typed, setTyped] = useState(""), [miss, setMiss] = useState(false);
  useEffect(() => { setTyped(""); setMiss(false); }, [lines]);
  const open = !!blank && !solved;
  const check = () => { if (sameAnswer(typed, blank.answer)) onSolve("right"); else setMiss(true); };
  return (
    <section className="co-panel co-code co-math" aria-label="The math">
      <div className="co-panel__strip co-panel__strip--split"><span className="co-k co-k--ink">The math</span><span className="co-k">{open ? "Work out the blank, then check" : solved === "right" ? "You worked it out" : "Worked through with real numbers"}</span></div>
      <pre className="co-code__pre">{lines.map((line, k) => (k === b && open ? (
        <span key={k} className="co-code__line co-math__blank" data-math-blank="">
          <span className="co-code__n">{k + 1}</span>{blank.before}
          <input className="co-math__input" aria-label="The missing number" inputMode="decimal" autoComplete="off" value={typed} size={Math.max(4, blank.answer.length + 1)}
            onChange={(e) => { setTyped(e.target.value); setMiss(false); }} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); check(); } }}/>
          {blank.after}
          <span className="co-math__acts">
            <button type="button" className="pl-btn co-btn" onClick={check}>Check</button>
            <button type="button" className="co-dotted" onClick={() => onSolve("shown")}>Show me</button>
            {miss ? <span className="co-math__miss" role="status">Not yet — try again</span> : null}
          </span>
        </span>
      ) : (
        <span key={k} className="co-code__line" data-s={k === b && solved === "right" ? "lit" : open && k > b ? "ahead" : undefined}><span className="co-code__n">{k + 1}</span>{line}</span>
      )))}</pre>
    </section>
  );
}

/** Idea 6 · live numbers: the step's sliders, its lines recomputed from them. */
export const liveStart = (live) => Object.fromEntries((live?.vars || []).map((v) => [v.name, v.value]));
export function liveScene(live, vals, scene) {
  if (!live?.bars?.length) return scene;
  const items = live.bars.map((bar) => { let v = 0; try { v = evalExpr(bar.expr, vals); } catch { v = 0; } return { label: fillTemplate(bar.label, vals), value: Number.isFinite(v) ? Math.round(Math.max(0, v) * 100) / 100 : 0 }; });
  return { primitive: "bars", state: { items, lit: [], kicker: live.kicker || scene?.state?.kicker } };
}
export function LivePanel({ live, vals, onVals }) {
  return (
    <section className="co-panel co-live" aria-label="Try the numbers" data-live="">
      <div className="co-panel__strip co-panel__strip--split"><span className="co-k co-k--ink">Try the numbers</span><span className="co-k">Move a slider — every line follows</span></div>
      <div className="co-live__vars">
        {live.vars.map((v) => (
          <label key={v.name} className="co-live__var">
            <span className="co-k">{v.label}</span>
            <input type="range" min="0" max="1000" step="1" value={valueToSlider(v, vals[v.name])} aria-valuetext={`${v.name} = ${fmtNum(vals[v.name])}`}
              onChange={(e) => onVals({ ...vals, [v.name]: sliderToValue(v, Number(e.target.value)) })}/>
            <output className="co-live__val">{v.name} = {fmtNum(vals[v.name])}</output>
          </label>
        ))}
      </div>
      <pre className="co-code__pre">{live.lines.map((t, k) => <span key={k} className="co-code__line"><span className="co-code__n">{k + 1}</span>{fillTemplate(t, vals)}</span>)}</pre>
    </section>
  );
}

/** Idea 4 · the step's words read aloud by the browser's own voice (no model, no audio file); stops when the step changes. */
export function ReadAloud({ text }) {
  const can = typeof window !== "undefined" && "speechSynthesis" in window && typeof window.SpeechSynthesisUtterance === "function";
  const [on, setOn] = useState(false);
  useEffect(() => { setOn(false); return () => { if (can) window.speechSynthesis.cancel(); }; }, [text, can]);
  if (!can) return null;
  const go = () => {
    const s = window.speechSynthesis;
    s.cancel();
    if (on) { setOn(false); return; }
    const u = new window.SpeechSynthesisUtterance(text);
    u.rate = 0.95; u.onend = () => setOn(false); u.onerror = () => setOn(false);
    s.speak(u); setOn(true);
  };
  return <button type="button" className="pl-btn co-btn co-read" aria-pressed={on} onClick={go}>{on ? "Stop reading" : "Read aloud"}</button>;
}

/** Idea 5 · the lesson side by side: each plain step beside the science and math that explain it, the whole at the foot. */
export function ReviewSheet({ steps, onOpen }) {
  const rows = reviewRows(steps), whole = steps.map((st, k) => [st, k]).filter(([st]) => st.layer === "whole");
  const Bit = ({ k }) => {
    const st = steps[k];
    return (
      <div className="co-review__bit" data-layer={st.layer}>
        <span className="co-step__tag" data-layer={st.layer}>{LAYER_WORD[st.layer]}</span>
        <button type="button" className="co-review__t" onClick={() => onOpen(k)}>{st.title}</button>
        {st.say.map((t) => <p key={t} className="co-review__say">{sayWords(t)}</p>)}
        {st.math?.lines?.length ? <pre className="co-review__math">{st.math.lines.join("\n")}</pre> : null}
      </div>
    );
  };
  return (
    <section className="co-review" aria-label="The lesson side by side" data-review="">
      <div className="co-review__head"><span className="co-k co-k--ink">In plain words</span><span className="co-k co-k--ink">The science and the math</span></div>
      {rows.map((r) => (
        <div key={r.plain} className="co-review__row">
          <div className="co-review__plain"><Bit k={r.plain}/></div>
          <div className="co-review__deep">{r.deeper.map((k) => <Bit key={k} k={k}/>)}</div>
        </div>
      ))}
      {whole.map(([, k]) => <div key={k} className="co-review__whole"><Bit k={k}/></div>)}
    </section>
  );
}

/** ⭐ D210 P4 (47t) · THE STEP PLAYER — the scene, the step strip, the step's words and its pseudocode: a D204 lesson's middle,
 *  shared by the course lesson (LessonView) and the Volume I lesson's walk-through (VolumeWalk). `last` is the last step's
 *  button. ⭐ D210 P6: `lesson` ({ depth, names }) turns on the presentation for a layered lesson (the block above). */
export function StepPlayer({ steps, i, onStep, onBack, last, lesson = null }) {
  const layered = lesson?.depth === "layered";
  const [mode, setMode] = useState("steps");
  const [picked, setPicked] = useState({}), [solved, setSolved] = useState({}), [vals, setVals] = useState({});
  useEffect(() => { setPicked({}); setSolved({}); setVals({}); setMode("steps"); }, [steps]);
  const st = steps[i], isLast = i === steps.length - 1;
  const maxLit = Math.max(0, ...(st.code?.lit || []));
  const asking = layered && st.ask && picked[i] == null;
  const live = layered && st.live ? { ...liveStart(st.live), ...(vals[i] || {}) } : null;
  const scene = live ? liveScene(st.live, live, st.scene) : st.scene;
  const spoken = [st.title, ...(asking ? [st.ask.q] : st.say), !asking && st.callout ? st.callout.text : null].filter(Boolean).join(" ").replace(/\*\*/g, "");
  const modes = layered ? (
    <div className="co-modes" role="group" aria-label="How to read this lesson">
      <button type="button" className="pl-btn co-btn" aria-pressed={mode === "steps"} onClick={() => setMode("steps")}>Step by step</button>
      <button type="button" className="pl-btn co-btn" aria-pressed={mode === "side"} onClick={() => setMode("side")}>Side by side</button>
    </div>
  ) : null;
  if (layered && mode === "side") return <>{modes}<ReviewSheet steps={steps} onOpen={(k) => { setMode("steps"); onStep(k); }}/></>;
  return (
    <>
        {modes}
        {layered ? (
          <section className="co-scene-card" aria-label="The scene" data-moving="">
            <ZoomLadder layer={st.layer}/>
            <div key={scene?.primitive || "none"} className="co-scene-swap"><Scene scene={scene}/></div>
            <SameNames names={lesson.names} layer={st.layer}/>
          </section>
        ) : <section className="co-scene-card" aria-label="The scene"><Scene scene={st.scene}/></section>}
        <nav className="co-strip" aria-label="This lesson's steps">
          <span className="co-k co-strip__k">In this lesson</span>
          {steps.map((x, k) => (
            <button key={k} type="button" title={x.title} className="co-strip__step" data-s={k < i ? "walked" : k === i ? "here" : undefined} aria-current={k === i ? "step" : undefined} onClick={() => onStep(k)}>
              {outlined(k + 1)}{k === i ? <span className="co-strip__t">{x.title}</span> : null}
            </button>
          ))}
        </nav>
        <section className="co-step" aria-label={`Step ${i + 1} of ${steps.length}`} aria-live="polite">
          <div className="co-step__top"><span className="co-k co-k--ink co-k--lg">Step {i + 1} of {steps.length}</span><span className="co-step__tag" data-layer={st.layer || undefined}>{LAYER_WORD[st.layer] || st.tag}</span>{layered ? <ReadAloud text={spoken}/> : null}</div>
          <h2 className="co-step__title">{st.title}</h2>
          {layered && st.ask ? <AskCard ask={st.ask} picked={picked[i] ?? null} onPick={(k) => setPicked({ ...picked, [i]: k })}/> : null}
          {asking ? null : st.say.map((t) => <p key={t} className="co-step__say">{sayWords(t)}</p>)}
          {!asking && st.callout ? <div className="co-callout"><span aria-hidden="true" className="co-callout__mark">!</span><span className="co-callout__body"><span className="co-k">{st.callout.kicker}</span><span className="co-callout__text">{st.callout.text}</span></span></div> : null}
          <div className="co-step__nav">
            <button type="button" className="pl-btn co-btn" disabled={i === 0} onClick={onBack}>← Back</button>
            {isLast ? last
              : <button type="button" className="co-next" onClick={() => onStep(i + 1)}>Next: {steps[i + 1].title} <span aria-hidden="true">→</span></button>}
          </div>
        </section>
        {st.math?.lines?.length ? (layered ? <MathPanel lines={st.math.lines} solved={solved[i] || null} onSolve={(how) => setSolved({ ...solved, [i]: how })}/> : (
          <section className="co-panel co-code co-math" aria-label="The math">
            <div className="co-panel__strip co-panel__strip--split"><span className="co-k co-k--ink">The math</span><span className="co-k">Worked through with real numbers</span></div>
            <pre className="co-code__pre">{st.math.lines.map((line, k) => <span key={k} className="co-code__line"><span className="co-code__n">{k + 1}</span>{line}</span>)}</pre>
          </section>
        )) : null}
        {live ? <LivePanel live={st.live} vals={live} onVals={(v) => setVals({ ...vals, [i]: v })}/> : null}
        {st.code?.lines?.length ? <div className="co-pair">
          <section className="co-panel co-code" aria-label="Pseudocode">
            <div className="co-panel__strip co-panel__strip--split"><span className="co-k co-k--ink">Pseudocode</span><span className="co-k">This step’s lines are highlighted</span></div>
            <pre className="co-code__pre">{st.code.lines.map((line, k) => {
              const c = line.search(/\/\/.*$/);
              return <span key={k} className="co-code__line" data-s={st.code.lit.includes(k + 1) ? "lit" : k + 1 > maxLit && maxLit ? "ahead" : undefined}>
                <span className="co-code__n">{k + 1}</span>{c >= 0 ? <>{line.slice(0, c)}<span className="co-code__cm">{line.slice(c)}</span></> : line}</span>;
            })}</pre>
          </section>
          {st.scene?.primitive === "slots" ? <TableSoFar state={st.scene.state}/> : null}
        </div> : null}
    </>
  );
}

/** ⭐ D210 P5 · "Builds on": the earlier lessons in the A–Z sequence this one stands on ([{ key: "<course>/<lesson>", title, recall }]).
 *  ⭐ D210 P6 idea 3: on the lesson's first step (`open`) each is a "Remember…" card with its one-line reminder. */
export function BuildsOn({ base, items = [], open = false }) {
  if (!items?.length) return null;
  if (open && items.some((x) => x.recall)) {
    return (
      <section className="co-remember" aria-label="Remember" data-builds-on="" data-remember="">
        <span className="co-k co-k--ink">Before you start, remember</span>
        <div className="co-remember__row">
          {items.map((x) => (
            <Link key={x.key} className="co-remember__card" to={`${base}/courses/${x.key}`}>
              <span className="co-k">{x.title}</span>
              {x.recall ? <span className="co-remember__line">{x.recall}</span> : null}
            </Link>
          ))}
        </div>
      </section>
    );
  }
  return (
    <p className="co-line co-builds-on" data-builds-on="">
      <span className="co-k">Builds on</span>{" "}
      {items.map((x, n) => <span key={x.key}>{n ? " · " : ""}<Link className="co-dotted" to={`${base}/courses/${x.key}`}>{x.title}</Link></span>)}
    </p>
  );
}


/** The lesson, stateless — LessonPage feeds it; the F5 fixture (plate/courseFixtures.jsx) draws it with the board's data. */
export function LessonView({ base, data, outline, i, onStep, onBack, onNextLesson }) {
  const { lesson: l, section: s, prev, next } = data, steps = l.steps;
  const lessonHref = (x) => `${base}/courses/${data.course.id}/${x.id}`;
  const ofLessons = outline?.sections?.find((x) => x.n === s.n)?.lessons || [];
  const nth = ofLessons.findIndex((x) => x.id === l.id) + 1;
  return (
    <div className="co-lesson-page">
      <div className="co-lesson-main">
        <header className="co-lhead">
          <div className="co-lhead__main">
            <span className="co-k co-k--region co-k--10">Course · {outlined(s.n)} {s.title}{nth ? ` · lesson ${nth} of ${ofLessons.length}` : ""}</span>
            <h1 className="co-lhead__title">{l.title}</h1>
            <div className="co-lhead__facts">
              <span className="pl-gz-plate" data-region={data.course.region === "VI" ? "III" : (data.course.region || "III")}>PL. III</span>
              {l.teaches.length ? <span>teaches {l.teaches.map((t, k) => <span key={t}>{k ? ", " : ""}{teachHref(base, data.teachLinks, t) ? <Link className="co-dotted" to={teachHref(base, data.teachLinks, t)}>{t.replace(/-/g, " ")}</Link> : t.replace(/-/g, " ")}</span>)}</span> : null}
              <span className="co-sep">·</span><span>{steps.length} steps · about {l.minutes} min</span>
            </div>
          </div>
          <div className="co-lhead__nav">
            {outline ? <LessonJump here={`${outlined(s.n)} · lesson ${nth} of ${ofLessons.length}`} course={outline} sectionN={s.n} lessonId={l.id} lessonHref={lessonHref}/> : null}
            {prev ? <Link className="pl-btn co-btn" to={lessonHref(prev)}>← Lesson {nth - 1 || ""}</Link> : null}
            {next ? <Link className="pl-btn co-btn" to={lessonHref(next)}>Lesson {nth + 1} →</Link> : null}
          </div>
        </header>
        <BuildsOn base={base} items={l.builds_on} open={i === 0}/>
        <StepPlayer steps={steps} i={i} onStep={onStep} onBack={onBack} lesson={l}
          last={<button type="button" className="co-next" onClick={onNextLesson}>{next ? `Next lesson: ${next.title}` : "Done · the contents"} <span aria-hidden="true">→</span></button>}/>
        <section className="co-onward" aria-label="Onward">
          <span className="co-k co-k--ink">ONWARD</span>
          <div className="co-onward__row">
            {data.practice ? <Link className="co-onward__card co-onward__card--play" to={data.practice.href}>
              <span className="co-onward__body"><span className="co-k co-k--play">Practise it in the Playground</span><span className="co-onward__title">{data.practice.title}</span><span className="co-onward__line">{data.practice.line}</span></span>
              <span aria-hidden="true" className="co-onward__go">GO →</span></Link> : null}
            {l.teaches.some((t) => teachHref(base, data.teachLinks, t)) ? <div className="co-onward__card"><span className="co-k co-k--ink">Look it up in the Gazetteer</span>
              <span className="co-onward__words">{l.teaches.filter((t) => teachHref(base, data.teachLinks, t)).map((t) => <Link key={t} className="co-onward__word" to={teachHref(base, data.teachLinks, t)}>{t.replace(/-/g, " ")}</Link>)}</span></div> : null}
            {next ? <Link className="co-onward__card co-onward__card--next" to={lessonHref(next)}><span className="co-k co-k--lit">Next lesson</span><span className="co-onward__title">{next.title}</span>
              <span className="co-onward__line">Lesson {nth + 1} of {ofLessons.length}{next.steps ? ` · ${next.steps} steps` : ""}</span></Link> : null}
          </div>
        </section>
      </div>
    </div>
  );
}

// ── ⭐ 47s · THE LESSON ON A PHONE = A SHORT VIDEO (owner 11-29: "courses are in the short video form that we wanted to make
// exportable with narration"): the D198 explainer's clock (plate/explainer/explainerModel.js — each beat speaks its line, then
// holds; with E3's audio a beat carries audioMs) over the lesson's own steps. The step's scene fills the top, its words run as
// captions word by word, the squares show the beats; it plays on its own, a tap pauses, ‹ › step, Reduce motion shows each
// line whole. lessonScript() is the explainer's script shape, so E3 (the Piper voice) and E4 (the export) can take a lesson as
// they take an explainer. Walking to a beat records the step as the desktop player does. ─────
/** A lesson → an explainer script: one beat per step, its words the step's `say` (and its callout), its title the kicker. */
export function lessonScript(lesson) {
  return { id: lesson?.id || "lesson", title: lesson?.title || "", aspect: "9:16",
    beats: (lesson?.steps || []).map((st) => ({ kicker: st.title, say: [...(st.say || []), st.callout ? `${st.callout.text}` : null].filter(Boolean).join(" "), scene: st.scene, ...(st.layer ? { layer: st.layer } : {}), ...(Number.isFinite(st.audioMs) ? { audioMs: st.audioMs } : {}) })) };
}
const REDUCE_Q = "(prefers-reduced-motion: reduce)";
// ⭐ D210 P6 on a phone (47t, the open item "the phone's short-video form shows none of the six"): a LAYERED lesson's reel
// carries the zoom ladder over the stage, the plain-word → real-name strip under it, the step's question BEFORE its words
// (the reel holds on it until a guess or "Just show me", then plays on), and the live sliders under the captions (moving one
// pauses the reel). Side by side and the typed math blank stay desktop-only — a 390 px column has no room for either.
export function LessonReel({ lesson, startAt = 0, onBeat, still = false }) {
  const script = useMemo(() => lessonScript(lesson), [lesson]);
  const tl = useMemo(() => timeline(script), [script]);
  const reduce = typeof window !== "undefined" && window.matchMedia ? window.matchMedia(REDUCE_Q).matches : false;
  const [ms, setMs] = useState(() => tl[Math.min(startAt, Math.max(tl.length - 1, 0))]?.start || 0);
  const [playing, setPlaying] = useState(!still);
  const [picked, setPicked] = useState({}), [vals, setVals] = useState({});
  const f = frameAt(script, ms, { reduce });
  const seen = useRef(-1);
  useEffect(() => { if (f.i !== seen.current) { seen.current = f.i; onBeat?.(f.i); } }, [f.i, onBeat]);
  const layered = lesson?.depth === "layered";
  const st = lesson?.steps?.[f.i] || {};
  const asking = layered && !!st.ask && picked[f.i] == null;
  useEffect(() => { if (asking) setPlaying(false); }, [asking, f.i]);
  const live = layered && st.live ? { ...liveStart(st.live), ...(vals[f.i] || {}) } : null;
  useEffect(() => {
    if (!playing || f.done) return undefined;
    let last = performance.now(), raf = 0;
    const tick = (now) => { setMs((m) => m + (now - last)); last = now; raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, f.done]);
  const go = (i) => { const r = tl[Math.max(0, Math.min(i, tl.length - 1))]; if (r) setMs(r.start); };
  const beat = script.beats[f.i] || {};
  const words = wordsOf(beat.say);
  return (
    <section className="co-reel" aria-label={`${lesson.title} — a short video`} data-lesson-reel="" data-beat={f.i}>
      <div className="co-reel__bar" aria-hidden="true">{script.beats.map((_, k) => <span key={k} className="co-reel__sq" data-s={k < f.i ? "done" : k === f.i ? "here" : "ahead"}/>)}</div>
      {layered ? <ZoomLadder layer={st.layer}/> : null}
      <button type="button" className="co-reel__stage" onClick={() => setPlaying((p) => !p)} aria-label={playing && !f.done ? "Pause" : "Play"} data-reel-toggle="">
        <Scene scene={live ? liveScene(st.live, live, beat.scene) : beat.scene}/>
      </button>
      {layered ? <SameNames names={lesson.names} layer={st.layer}/> : null}
      <p className="co-reel__kicker">{beat.kicker}</p>
      {layered && st.ask ? <AskCard ask={st.ask} picked={picked[f.i] ?? null} onPick={(k) => { setPicked({ ...picked, [f.i]: k }); setPlaying(true); }}/> : null}
      {asking ? null : <p className="co-reel__words" aria-live="polite">{words.map((w, k) => <span key={k} data-spoken={k < f.w ? "" : undefined}>{w} </span>)}</p>}
      {live ? <LivePanel live={st.live} vals={live} onVals={(v) => { setVals({ ...vals, [f.i]: v }); setPlaying(false); }}/> : null}
      <div className="co-reel__nav">
        <button type="button" className="pl-btn" onClick={() => go(f.i - 1)} disabled={f.i === 0} aria-label="The step before">‹</button>
        <span className="co-k co-k--tight">{f.i + 1} of {script.beats.length}{f.done ? " · the end" : playing ? "" : " · paused"}</span>
        <button type="button" className="pl-btn" onClick={() => go(f.i + 1)} disabled={f.i >= script.beats.length - 1} aria-label="The next step">›</button>
      </div>
    </section>
  );
}
const PHONE_Q = "(max-width: 720px)";
function usePhone() {
  const get = () => (typeof window !== "undefined" && window.matchMedia ? window.matchMedia(PHONE_Q).matches : false);
  const [phone, setPhone] = useState(get);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const m = window.matchMedia(PHONE_Q), on = () => setPhone(m.matches);
    m.addEventListener?.("change", on);
    return () => m.removeEventListener?.("change", on);
  }, []);
  return phone;
}

export function LessonPage({ base, course, id, signedIn = true }) {
  const phone = usePhone();
  const navigate = useNavigate();
  const { data, err, retry } = useApi(`/api/atlas/courses/${encodeURIComponent(course)}/${encodeURIComponent(id)}`);
  const { data: o } = useApi(`/api/atlas/courses/${encodeURIComponent(course)}`);
  const [i, setI] = useState(0);
  useEffect(() => { if (data?.lesson) setI(Math.min(Math.max((data.lesson.step || 1) - 1, 0), Math.max(data.lesson.steps.length - 1, 0))); }, [data]);
  const steps = data?.lesson?.steps || [];
  const walk = useCallback((n) => {
    setI(n);
    if (signedIn) api(`/api/atlas/courses/${encodeURIComponent(course)}/${encodeURIComponent(id)}/progress`, { method: "POST", body: JSON.stringify({ step: n + 1 }) }).catch(() => {});
  }, [course, id, signedIn]);
  useEffect(() => {
    const onKey = (e) => { if (e.target?.closest?.("input, textarea")) return; if (e.key === "ArrowRight" && i < steps.length - 1) walk(i + 1); if (e.key === "ArrowLeft" && i > 0) setI(i - 1); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [i, steps.length, walk]);
  if (err) return <PlateRoot className="co-page"><ErrorLine text={err} onRetry={retry}/></PlateRoot>;
  if (!data) return <PlateRoot className="co-page"><Skeleton label="Loading the lesson" lines={8}/></PlateRoot>;
  if (!steps.length) {
    return <PlateRoot className="co-page"><Drawer kicker="Being written" title={data.lesson.title} text="This lesson is listed in the course and not written yet."
      actions={<Link className="pl-btn pl-btn--secondary" to={`${base}/courses/${data.course.id}`}>← The contents</Link>}/></PlateRoot>;
  }
  const lessonHref = (x) => `${base}/courses/${data.course.id}/${x.id}`;
  const nextLesson = () => { walk(i); navigate(data.next?.ready ? lessonHref(data.next) : `${base}/courses/${data.course.id}`); };
  const practice = data.lesson.playground?.[0] ? { href: `/app/playground/${data.lesson.playground[0]}`, title: "A problem that uses it", line: "In the Playground" }
    : { href: "/app/playground?view=pattern", title: "Problems by pattern", line: "In the Playground" };
  if (phone) {
    return (
      <PlateRoot className="co-page co-page--lesson co-page--reel" data-plate-page="lesson" data-region="III">
        <Link className="co-reel__back" to={`${base}/courses/${data.course.id}`}>← {data.course.title}</Link>
        <h1 className="co-reel__title">{data.lesson.title}</h1>
        <LessonReel lesson={data.lesson} startAt={i} onBeat={(n) => { if (n > i) walk(n); }}/>
        {data.next?.ready ? <Link className="pl-btn pl-btn--secondary" to={lessonHref(data.next)} onClick={() => walk(steps.length - 1)}>Next lesson: {data.next.title} →</Link> : null}
      </PlateRoot>
    );
  }
  return (
    <PlateRoot className="co-page co-page--lesson" data-plate-page="lesson" data-region="III">
      <LessonView base={base} data={{ ...data, practice }} outline={o?.course} i={i} onStep={walk} onBack={() => setI(Math.max(0, i - 1))} onNextLesson={nextLesson}/>
    </PlateRoot>
  );
}

// ══ ⭐ D210 P1 (47t) · A VOLUME I LESSON — a lesson of its course ═══════════════════════════════════════════════════════════
// The owner (12-02): "when i click on a lesson its taking me to a gazeteer page with a bland definition and not an actual
// lesson" · "shouldn't the lessons be a part of the courses?". /atlas/courses/silicon-to-software/<id>: the course lesson's
// frame (the board AtlasVolumeLesson, real data) — the drop-down of the eight regions and their lessons, Volume › region ›
// lesson k of n, ← / →, what you'll learn, Needs · Opens (each a LESSON), the material in order (each opened link ticks its
// step: the /api/learn/opened write that lights the lesson), the worked example (its build), Onward, Go deeper. The Gazetteer
// only points here. A lesson whose walk-through is written elsewhere (a D204 lesson teaching the same term) links it.
let walkIndex = null;
function useWalkFor(slugs) {
  const [hit, setHit] = useState(null);
  const key = slugs.join(",");
  useEffect(() => {
    if (!key) return undefined;
    let live = true;
    walkIndex ||= api("/api/atlas/courses").then(async (r) => {
      const out = new Map();
      for (const c of r?.courses || []) {
        const o = await api(`/api/atlas/courses/${encodeURIComponent(c.id)}`).catch(() => null);
        for (const s of o?.course?.sections || []) for (const l of s.lessons) for (const t of l.teaches || []) if (l.steps && !out.has(t)) out.set(t, { course: c.id, courseTitle: c.title, lesson: l.id, title: l.title });
      }
      return out;
    }).catch(() => new Map());
    walkIndex.then((m) => { if (live) setHit(key.split(",").map((s) => m.get(s)).find(Boolean) || null); });
    return () => { live = false; };
  }, [key]);
  return hit;
}

/** ⭐ D210 P4 (47t) · A VOLUME LESSON'S OWN WALK-THROUGH — the D204 player (StepPlayer) over the lesson's written steps
 *  (content/atlas/volume/region-<n>.json); ← / → walk it, the last step hands on to the next lesson. */
export function VolumeWalk({ walk, next = null, base = "/atlas", signedIn = false }) {
  const [i, setI] = useState(0);
  const steps = walk.steps;
  useEffect(() => { setI(0); }, [walk.id]);
  // ⭐ D210 P6 idea 3: a walked step is recorded like a course lesson's, so the A–Z map lights the station
  const walkTo = useCallback((n) => {
    setI(n);
    if (signedIn) api(`/api/atlas/volume/${encodeURIComponent(walk.id)}/walk/progress`, { method: "POST", body: JSON.stringify({ step: n + 1 }) }).catch(() => {});
  }, [walk.id, signedIn]);
  return (
    <section className="co-vl-walkthrough" aria-label="Walk through it" data-volume-walk={walk.id}>
      <div className="co-vl-steps__head"><span className="co-k co-k--ink co-k--lg">Walk through it · step by step</span><span className="co-vl-steps__count">{steps.length} steps · about {walk.minutes} min</span></div>
      <BuildsOn base={base} items={walk.builds_on} open={i === 0}/>
      <StepPlayer steps={steps} i={i} onStep={walkTo} onBack={() => setI(Math.max(0, i - 1))} lesson={walk}
        last={next ? <Link className="co-next" to={next.href}>Next lesson: {next.title} <span aria-hidden="true">→</span></Link>
          : <span className="co-next" aria-disabled="true">The end of Volume I</span>}/>
    </section>
  );
}

const LessonCardLink = ({ x }) => (
  <Link className="co-vl-to" to={x.href} data-lesson-link={x.id}>
    <span className="co-vl-to__top"><span className="pl-gz-plate" data-region={x.roman}>PL. {x.roman}</span><span className="co-vl-to__title">{x.title}</span></span>
    <span className="co-vl-to__where">{x.where}</span>
  </Link>
);

/** The Volume lesson, stateless (the page feeds it). `v` = volumeLessonOf(…); `checks` = the lesson's "explain" lines. */
export function VolumeLessonView({ base, v, checks = [], walk = null, own = null, signedIn, onOpen, buildSaved, onBuild, practice = null }) {
  // ⭐ D210 P2 (47t): the handoff names what's waiting — the lesson's self-checks and the problems teaching its ideas
  const nProblems = practice?.problems?.length ?? null;
  const practiceTitle = nProblems ? `${nProblems} problem${nProblems === 1 ? "" : "s"} on this lesson` : "Check yourself on this lesson";
  const practiceLine = [checks.length ? `${checks.length} self-check${checks.length === 1 ? "" : "s"}` : null, nProblems === 0 ? "no coding problem yet" : null].filter(Boolean).join(" · ") || "In the Playground";
  const { lesson: l, region: r } = v;
  const href = (x) => `${base}/courses/${VOLUME.course}/${x.id}`;
  const words = v.teaches.filter((t) => t.slug);
  return (
    <div className="co-lesson-page co-lesson-page--volume">
      <div className="co-lesson-main">
        <header className="co-lhead">
          <div className="co-lhead__main">
            <span className="co-k co-k--vl co-k--10">Volume I · {r.roman} {r.name} · lesson {v.k} of {v.of}</span>
            <h1 className="co-lhead__title">{l.title}</h1>
            <div className="co-lhead__facts">
              <span className="pl-gz-plate" data-region={r.roman}>PL. {r.roman}</span>
              {v.teaches.length ? <span>teaches {v.teaches.map((t, k) => <span key={t.name}>{k ? ", " : ""}{t.slug ? <Link className="co-dotted" to={`${base}/${encodeURIComponent(t.slug)}`}>{t.name.toLowerCase()}</Link> : t.name.toLowerCase()}</span>)}</span> : null}
              <span className="co-sep">·</span><span>{own?.steps?.length ? `${own.steps.length}-step walk-through · ` : ""}{v.steps.length} to read and watch{v.build ? " · a build" : ""}</span>
            </div>
          </div>
          <div className="co-lhead__nav">
            <LessonJump here={`${r.roman} · lesson ${v.k} of ${v.of}`} course={v.outline} sectionN={r.n} lessonId={l.id} lessonHref={href}
              note="A lesson is done when you’ve opened its steps and saved its build; one square per lesson."/>
            {v.prev ? <Link className="pl-btn co-btn" to={v.prev.href} title={v.prev.title}>← {v.prev.roman === r.roman ? `Lesson ${v.prev.k}` : `Region ${v.prev.roman}`}</Link> : null}
            {v.next ? <Link className="pl-btn co-btn" to={v.next.href} title={v.next.title}>{v.next.roman === r.roman ? `Lesson ${v.next.k}` : `Region ${v.next.roman}`} →</Link> : null}
          </div>
        </header>
        <section className="co-vl-learn" aria-label="What you'll learn">
          <span className="co-k co-k--vl co-k--lg">What you’ll learn</span>
          {l.goal ? <p className="co-vl-learn__goal">{l.goal}</p> : null}
          {checks.length ? <div className="co-vl-learn__by"><span className="co-k">By the end you can explain</span><ul>{checks.map((c) => <li key={c}>{c}</li>)}</ul></div> : null}
        </section>
        {v.needs.length || v.opens.length ? (
          <section className="co-vl-sits" aria-label="Where it sits">
            {v.needs.length ? <div className="co-vl-sits__col"><span className="co-k">Needs · before this</span><div className="co-vl-sits__row">{v.needs.map((x) => <LessonCardLink key={x.id} x={x}/>)}</div></div> : null}
            {v.opens.length ? <div className="co-vl-sits__col co-vl-sits__col--wide"><span className="co-k">Opens · it leads to</span><div className="co-vl-sits__row">{v.opens.map((x) => <LessonCardLink key={x.id} x={x}/>)}</div></div> : null}
          </section>
        ) : null}
        {own?.steps?.length ? <VolumeWalk walk={own} next={v.next} base={base} signedIn={signedIn}/> : null}
        <section className="co-vl-steps" aria-label={own?.steps?.length ? "Read and watch" : "The lesson"}>
          <div className="co-vl-steps__head"><span className="co-k co-k--ink co-k--lg">{own?.steps?.length ? "Read and watch · in order" : "The lesson · in order"}</span>{v.steps.length ? <span className="co-vl-steps__count">{v.opened} of {v.steps.length} opened</span> : null}</div>
          <ol className="co-vl-steps__list">
            {v.steps.map((x, k) => (
              <li key={x.id} className="co-vl-step" data-opened={x.opened ? "" : undefined} data-step-link={x.id}>
                <span aria-hidden="true" className="co-vl-step__n">{two(k + 1)}</span>
                <span className="co-vl-step__body"><span className="co-k co-k--vl">{x.word}</span><span className="co-vl-step__title">{x.title}</span><span className="co-vl-step__by">{[x.by, x.kind].filter(Boolean).join(" · ")}</span></span>
                <span className="co-vl-step__go">
                  <a className="pl-btn co-btn" href={x.url} target="_blank" rel="noreferrer" onClick={() => onOpen?.(x)}>Open ↗</a>
                  <span className="co-vl-step__state"><span aria-hidden="true" className="co-vl-step__sq"/>{x.opened ? "Opened" : signedIn ? "Not opened yet" : "Sign in to keep your place"}</span>
                </span>
              </li>
            ))}
          </ol>
          {own?.steps?.length ? null : walk ? (
            <Link className="co-vl-walk" to={`${base}/courses/${walk.course}/${walk.lesson}`} data-walk-through="">
              <span className="co-k co-k--vl">Walk through it · step by step</span><span className="co-vl-walk__title">{walk.title}</span><span className="co-vl-walk__line">A drawn walk-through in {walk.courseTitle}</span>
            </Link>
          ) : <p className="co-vl-coming" data-walk-coming=""><span className="co-k">Walk-through coming</span> This lesson’s drawn, step-by-step walk-through is being written; until then its steps are the material above, in order.</p>}
        </section>
        {v.build ? (
          <section className="co-panel co-vl-build" aria-label="Worked example">
            <div className="co-panel__strip co-panel__strip--split"><span className="co-k co-k--ink">Worked example · build it</span><span className="co-k co-k--vl">{two(v.steps.length + 1)} · Try</span></div>
            <div className="co-vl-build__body">
              <h2 className="co-vl-build__title">{v.build.title}</h2>
              {v.build.brief ? <p className="co-vl-build__brief">{v.build.brief}</p> : null}
              <BuildLink step={v.build.step} saved={buildSaved} onBuild={onBuild} signedIn={signedIn}/>
            </div>
          </section>
        ) : null}
        <section className="co-onward" aria-label="Onward">
          <span className="co-k co-k--ink">ONWARD</span>
          <div className="co-onward__row">
            <Link className="co-onward__card co-onward__card--play" to={`/app/playground?lesson=${encodeURIComponent(l.id)}`}>
              <span className="co-onward__body"><span className="co-k co-k--play">Practise it in the Playground</span><span className="co-onward__title" data-practice-count={nProblems ?? ""}>{practiceTitle}</span><span className="co-onward__line">{practiceLine}</span></span>
              <span aria-hidden="true" className="co-onward__go">GO →</span></Link>
            {words.length ? <div className="co-onward__card"><span className="co-k co-k--ink">Look it up in the Gazetteer</span>
              <span className="co-onward__words">{words.map((t) => <Link key={t.slug} className="co-onward__word" to={`${base}/${encodeURIComponent(t.slug)}`}>{t.name.toLowerCase()}</Link>)}</span></div> : null}
            {v.next ? <Link className="co-onward__card co-onward__card--next" to={v.next.href}><span className="co-k co-k--lit">Next lesson</span><span className="co-onward__title">{v.next.title}</span>
              <span className="co-onward__line">Region {v.next.roman} · lesson {v.next.k} of {v.next.of}</span></Link> : null}
          </div>
        </section>
        {v.deeper.length ? (
          <section className="co-vl-deeper" aria-label="Go deeper">
            <span className="co-k">Go deeper · optional</span>
            <ul className="co-vl-deeper__list">{v.deeper.map((x) => (
              <li key={x.id}><a className="co-vl-deeper__row" href={x.url} target="_blank" rel="noreferrer" onClick={() => onOpen?.(x)}>
                <span className="co-k co-k--vl">{x.word}</span><span className="co-vl-deeper__title">{x.title}</span>{x.by ? <span className="co-vl-deeper__by">{x.by}</span> : null}<span aria-hidden="true" className="co-vl-deeper__go">↗</span></a></li>
            ))}</ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}

/** /atlas/courses/silicon-to-software/<id> — reads the course, the circle, your marks and the lesson's own "explain" lines. */
export function VolumeLessonPage({ base, id, signedIn = true }) {
  const vol = useVolume(signedIn, { circle: true });
  const { data: content } = useApi("/api/learn");
  const { data: practice } = useApi(`/api/playground/lesson/${encodeURIComponent(id)}`);
  const [own, setOwn] = useState(null);   // ⭐ D210 P4: the lesson's own drawn walk-through (404 = not written yet)
  useEffect(() => { let live = true; setOwn(null); api(`/api/atlas/volume/${encodeURIComponent(id)}/walk`).then((r) => { if (live) setOwn(r?.walk || null); }).catch(() => {}); return () => { live = false; }; }, [id]);   // ⭐ D210 P2: the count on Practise it
  const [marks, setMarks] = useState(null);
  const [builds, setBuilds] = useState({});
  useEffect(() => { if (vol.status === "ready") setMarks((m) => m || vol.marks || {}); }, [vol.status, vol.marks]);
  useEffect(() => {
    if (!signedIn) return undefined;
    let live = true;
    api("/api/learn/earned").then((r) => { if (live) setBuilds(r?.builds || {}); }).catch(() => {});
    return () => { live = false; };
  }, [signedIn]);
  const v = useMemo(() => (vol.course ? volumeLessonOf(vol.course, id, { circle: vol.circle, marks: marks || {}, base }) : null), [vol.course, vol.circle, marks, id, base]);
  const walk = useWalkFor((v?.teaches || []).map((t) => t.slug).filter(Boolean));
  useEffect(() => { if (v) document.title = `${v.lesson.title} · Atlas`; }, [v]);
  if (vol.status === "error") return <PlateRoot className="co-page"><ErrorLine text={vol.error || "This didn't load."} onRetry={vol.retry}/></PlateRoot>;
  if (vol.status !== "ready") return <PlateRoot className="co-page"><Skeleton label="Loading the lesson" lines={8}/></PlateRoot>;
  if (!v) {
    return <PlateRoot className="co-page"><Drawer kicker="Not found" title="No lesson by that name" text="This lesson isn’t in From silicon to software."
      actions={<><Link className="pl-btn pl-btn--secondary" to={base}>← Volume I</Link><Link className="pl-btn" to={`${base}/gazetteer?q=${encodeURIComponent(id)}`}>Look it up in the Gazetteer</Link></>}/></PlateRoot>;
  }
  let checks = [];
  for (const part of content?.PARTS || []) for (const ph of part.phases || []) for (const st of ph.steps || []) if (st.id === id) checks = st.c || [];
  const onOpen = (x) => {
    if (!signedIn || !x?.id) return;
    api("/api/learn/opened", { method: "POST", body: JSON.stringify({ id: x.id }), keepalive: true })
      .then(() => setMarks((m) => ({ ...(m || {}), [x.id]: Math.floor(Date.now() / 1000) }))).catch(() => {});
  };
  const onBuild = async (step, url, kind) => {
    try {
      const r = await api("/api/learn/built", { method: "PUT", body: JSON.stringify({ step, url, kind }) });
      setBuilds((b) => ({ ...b, [step]: { url, kind } }));
      setMarks((m) => ({ ...(m || {}), [v.build.id]: Math.floor(Date.now() / 1000) }));
      return r;
    } catch (e) { return { ok: false, message: e?.payload?.message || e?.message || "Could not save it just now." }; }
  };
  return (
    <PlateRoot className="co-page co-page--lesson co-page--volume" data-plate-page="volume-lesson" region={v.region.roman}>
      <VolumeLessonView base={base} v={v} checks={checks} walk={walk} signedIn={signedIn} onOpen={onOpen} buildSaved={builds[id]} onBuild={onBuild} practice={practice} own={own}/>
    </PlateRoot>
  );
}
