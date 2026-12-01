// ⭐ 47q · D204 ATLAS COURSES — the client (owner 11-29: "approved, go with your recs on the courses questions"): Atlas's nav is
// Courses · Gazetteer · Library; /atlas/courses (every course) · /atlas/courses/<course> (its contents — the approved board
// AtlasCourse: numbered sections, lessons inside, done / total, "start anywhere · nothing is locked", your place) ·
// /atlas/courses/<course>/<lesson> (the lesson player — the approved board AtlasLesson: one drawing that changes one thing per
// step, the step's words and callout, the pseudocode with this step's lines lit, Back / Next, the steps rail, Onward).
// A lesson is done when its steps are walked (answer (4)); it never gates. Written content only; no model (D190).
// The scene primitives: `slots` (the isometric table, the board's drawing). Every other primitive gets its canvas sketch
// before it is built (the plan) — until then a step's state shows as a plain list. `bars` (47r) is drawn in the same projection, pending the owner's look.
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PlateRoot from "../../plate/PlateRoot.jsx";
import { GzSquares } from "../../plate/Gazetteer.jsx";
import { ErrorLine, Skeleton, Drawer } from "../../plate/PlateState.jsx";
import { api } from "../../lib/api.js";
import CourseGlyph from "./CourseGlyphs.jsx";   // ⭐ 47q D204: the AtlasCourse board's section drawings
import "../../plate/coursePlate.css";

const two = (n) => String(n).padStart(2, "0");
export const coursesOf = (slug) => {
  const m = /^courses(?:\/([a-z0-9][a-z0-9-]*)(?:\/([a-z0-9][a-z0-9-]*))?)?$/.exec(String(slug || ""));
  return m ? { course: m[1] || null, lesson: m[2] || null } : null;
};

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
  return (
    <svg className="co-scene" role="img" viewBox="0 0 640 400" data-scene="bars"
      aria-label={`Steps each one takes: ${items.map((it) => `${it.label} ${it.value}${lit.has(it.label) ? " (this step)" : ""}`).join(", ") || "nothing yet"}.`}>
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
      <text className="co-scene-kicker" x="20" y="30">How many steps each one takes</text>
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
const Scene = ({ scene }) => (scene?.primitive === "slots" ? <SlotsScene state={scene.state}/>
  : scene?.primitive === "bars" ? <BarsScene state={scene.state}/>
  : scene?.primitive === "graph" ? <GraphScene state={scene.state}/> : <PlainScene scene={scene}/>);

// ── /atlas/courses — every course ─────────────────────────────────────────────────────────────────────────────────
export function CoursesPage({ base }) {
  const { data, err, retry } = useApi("/api/atlas/courses");
  if (err) return <PlateRoot className="co-page"><ErrorLine text={err} onRetry={retry}/></PlateRoot>;
  if (!data) return <PlateRoot className="co-page"><Skeleton label="Loading the courses" lines={5}/></PlateRoot>;
  // ⭐ 47s P2 (owner 12-01: "the fan out kinda library for grouped courses like system design etc and … everything an amazon
  // ic 4 would know"): the library fans out by GROUP — a tier (SDE II / IC4, the FAAMG superset — never "asked at") and the
  // tracks — each listing its courses as plain rows; a course in no group is listed after them. Minimal: no card per course.
  const byId = Object.fromEntries(data.courses.map((c) => [c.id, c]));
  const groups = (data.groups || []).map((g) => ({ ...g, list: g.courses.map((id) => byId[id]).filter(Boolean) })).filter((g) => g.list.length);
  const grouped = new Set(groups.flatMap((g) => g.courses)), rest = data.courses.filter((c) => !grouped.has(c.id));
  const row = (c) => (
    <li key={c.id} className="co-lib-row" data-course={c.id}>
      <Link className="co-course-link" to={`${base}/courses/${c.id}`}>{c.title}</Link>
      <span className="co-k co-k--tight">{c.total} lessons · {c.ready ?? c.total} ready{c.done ? ` · ${c.done} done` : ""}{c.draft ? " · draft" : ""}</span>
      <span className="co-line">{c.line}</span>
    </li>
  );
  return (
    <PlateRoot className="co-page" data-plate-page="courses">
      <header className="co-head"><span className="co-k">Atlas · start any lesson, nothing is locked</span><h1 className="co-title">Courses</h1></header>
      {data.courses.length ? (
        <div className="co-lib">
          {groups.map((g) => (
            <section key={g.id} className="co-lib-group" data-group={g.id} data-kind={g.kind} aria-label={g.title}>
              <h2 className="co-lib-group__title">{g.title}</h2>
              <p className="co-line">{g.line}{g.path ? <> · <Link to={`/app/playground?view=paths&path=${g.path}`}>Practise it in the Playground →</Link></> : null}</p>
              <ul className="co-lib-rows">{g.list.map(row)}</ul>
            </section>
          ))}
          {rest.length ? <section className="co-lib-group" aria-label="More courses"><h2 className="co-lib-group__title">More courses</h2><ul className="co-lib-rows">{rest.map(row)}</ul></section> : null}
        </div>
      ) : <Drawer kicker="Coming soon" title="The first course is almost ready." text="Data structures and algorithms — 12 sections, 82 lessons, each walked through one step at a time."/>}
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
export function CourseView({ base, c, place, open, onToggle, practice = [], words = [], others = [] }) {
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
            <span className="co-onward__words">{words.slice(0, 6).map((w) => <Link key={w} className="co-onward__word" to={`${base}/gazetteer/${w}`}>{w.replace(/-/g, " ")}</Link>)}</span>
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
  const words = [...new Set(c.sections.flatMap((s) => s.lessons.flatMap((l) => l.teaches)))];
  const others = (all?.courses || []).filter((o) => o.id !== c.id);
  return (
    <PlateRoot className="co-page" data-plate-page="course" data-region="III">
      <CourseView base={base} c={c} place={place} open={open} onToggle={(n) => setOpen(open === n ? 0 : n)} practice={practice} words={words} others={others}/>
    </PlateRoot>
  );
}

// ── /atlas/courses/<course>/<lesson> — the lesson player, built to the approved board AtlasLesson ─────────────────────
// The course outline on the left (numbered sections, a square per lesson, this section open), then the lesson: its header,
// the scene, the steps strip, the step card (STEP n / N · its tag, the title, the words, the callout, Back / Next: the next
// step's name), the pseudocode (dark, this step's lines lit, the lines still ahead dimmed), the table so far, Onward.
const outlined = (n) => String(n).padStart(2, "0");
function CourseOutline({ course, sectionN, lessonId, lessonHref }) {
  if (!course) return null;
  return (
    <aside className="co-outline" aria-label="The course">
      <div className="co-outline__card">
        <div className="co-outline__head"><span className="co-outline__title">{course.title}</span><span className="co-k">{course.total} LESSONS</span></div>
        <ol className="co-outline__list">
          {course.sections.map((s) => {
            const open = s.n === sectionN;
            return (
              <li key={s.n}>
                <span className="co-outline__row" data-open={open ? "" : undefined}>
                  <span aria-hidden="true" className="co-outline__n">{outlined(s.n)}</span>
                  <span className="co-outline__name">{s.title}</span>
                  <span className="co-outline__sqs" aria-label={`${s.done} of ${s.total} done`}>{s.lessons.map((l, k) => <span key={l.id} className="co-outline__sq" data-s={l.done ? "done" : open && l.id === lessonId ? "here" : undefined}/>)}</span>
                </span>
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
      <p className="co-outline__note">A lesson is done when you’ve walked its steps; one square per lesson.</p>
    </aside>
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

/** The lesson, stateless — LessonPage feeds it; the F5 fixture (plate/courseFixtures.jsx) draws it with the board's data. */
export function LessonView({ base, data, outline, i, onStep, onBack, onNextLesson }) {
  const { lesson: l, section: s, prev, next } = data, steps = l.steps, st = steps[i], last = i === steps.length - 1;
  const lessonHref = (x) => `${base}/courses/${data.course.id}/${x.id}`;
  const ofLessons = outline?.sections?.find((x) => x.n === s.n)?.lessons || [];
  const nth = ofLessons.findIndex((x) => x.id === l.id) + 1;
  const maxLit = Math.max(0, ...st.code.lit);
  return (
    <div className="co-lesson-page">
      <CourseOutline course={outline} sectionN={s.n} lessonId={l.id} lessonHref={lessonHref}/>
      <div className="co-lesson-main">
        <header className="co-lhead">
          <div className="co-lhead__main">
            <span className="co-k co-k--region co-k--10">Course · {outlined(s.n)} {s.title}{nth ? ` · lesson ${nth} of ${ofLessons.length}` : ""}</span>
            <h1 className="co-lhead__title">{l.title}</h1>
            <div className="co-lhead__facts">
              <span className="pl-gz-plate" data-region={data.course.region === "VI" ? "III" : (data.course.region || "III")}>PL. III</span>
              {l.teaches.length ? <span>teaches {l.teaches.map((t, k) => <span key={t}>{k ? ", " : ""}<Link className="co-dotted" to={`${base}/gazetteer/${t}`}>{t.replace(/-/g, " ")}</Link></span>)}</span> : null}
              <span className="co-sep">·</span><span>{steps.length} steps · about {l.minutes} min</span>
            </div>
          </div>
          <div className="co-lhead__nav">
            {prev ? <Link className="pl-btn co-btn" to={lessonHref(prev)}>← Lesson {nth - 1 || ""}</Link> : null}
            {next ? <Link className="pl-btn co-btn" to={lessonHref(next)}>Lesson {nth + 1} →</Link> : null}
          </div>
        </header>
        <section className="co-scene-card" aria-label="The scene"><Scene scene={st.scene}/></section>
        <nav className="co-strip" aria-label="This lesson's steps">
          <span className="co-k co-strip__k">In this lesson</span>
          {steps.map((x, k) => (
            <button key={k} type="button" title={x.title} className="co-strip__step" data-s={k < i ? "walked" : k === i ? "here" : undefined} aria-current={k === i ? "step" : undefined} onClick={() => onStep(k)}>
              {outlined(k + 1)}{k === i ? <span className="co-strip__t">{x.title}</span> : null}
            </button>
          ))}
        </nav>
        <section className="co-step" aria-label={`Step ${i + 1} of ${steps.length}`} aria-live="polite">
          <div className="co-step__top"><span className="co-k co-k--ink co-k--lg">Step {i + 1} of {steps.length}</span><span className="co-step__tag">{st.tag}</span></div>
          <h2 className="co-step__title">{st.title}</h2>
          {st.say.map((t) => <p key={t} className="co-step__say">{sayWords(t)}</p>)}
          {st.callout ? <div className="co-callout"><span aria-hidden="true" className="co-callout__mark">!</span><span className="co-callout__body"><span className="co-k">{st.callout.kicker}</span><span className="co-callout__text">{st.callout.text}</span></span></div> : null}
          <div className="co-step__nav">
            <button type="button" className="pl-btn co-btn" disabled={i === 0} onClick={onBack}>← Back</button>
            {last ? <button type="button" className="co-next" onClick={onNextLesson}>{next ? `Next lesson: ${next.title}` : "Done · the contents"} <span aria-hidden="true">→</span></button>
              : <button type="button" className="co-next" onClick={() => onStep(i + 1)}>Next: {steps[i + 1].title} <span aria-hidden="true">→</span></button>}
          </div>
        </section>
        <div className="co-pair">
          <section className="co-panel co-code" aria-label="Pseudocode">
            <div className="co-panel__strip co-panel__strip--split"><span className="co-k co-k--ink">Pseudocode</span><span className="co-k">This step’s lines are highlighted</span></div>
            <pre className="co-code__pre">{st.code.lines.map((line, k) => {
              const c = line.search(/\/\/.*$/);
              return <span key={k} className="co-code__line" data-s={st.code.lit.includes(k + 1) ? "lit" : k + 1 > maxLit && maxLit ? "ahead" : undefined}>
                <span className="co-code__n">{k + 1}</span>{c >= 0 ? <>{line.slice(0, c)}<span className="co-code__cm">{line.slice(c)}</span></> : line}</span>;
            })}</pre>
          </section>
          {st.scene?.primitive === "slots" ? <TableSoFar state={st.scene.state}/> : null}
        </div>
        <section className="co-onward" aria-label="Onward">
          <span className="co-k co-k--ink">ONWARD</span>
          <div className="co-onward__row">
            {data.practice ? <Link className="co-onward__card co-onward__card--play" to={data.practice.href}>
              <span className="co-onward__body"><span className="co-k co-k--play">Practise it in the Playground</span><span className="co-onward__title">{data.practice.title}</span><span className="co-onward__line">{data.practice.line}</span></span>
              <span aria-hidden="true" className="co-onward__go">GO →</span></Link> : null}
            {l.teaches.length ? <div className="co-onward__card"><span className="co-k co-k--ink">Look it up in the Gazetteer</span>
              <span className="co-onward__words">{l.teaches.map((t) => <Link key={t} className="co-onward__word" to={`${base}/gazetteer/${t}`}>{t.replace(/-/g, " ")}</Link>)}</span></div> : null}
            {next ? <Link className="co-onward__card co-onward__card--next" to={lessonHref(next)}><span className="co-k co-k--lit">Next lesson</span><span className="co-onward__title">{next.title}</span>
              <span className="co-onward__line">Lesson {nth + 1} of {ofLessons.length}{next.steps ? ` · ${next.steps} steps` : ""}</span></Link> : null}
          </div>
        </section>
      </div>
    </div>
  );
}

export function LessonPage({ base, course, id, signedIn = true }) {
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
  return (
    <PlateRoot className="co-page co-page--lesson" data-plate-page="lesson" data-region="III">
      <LessonView base={base} data={{ ...data, practice }} outline={o?.course} i={i} onStep={walk} onBack={() => setI(Math.max(0, i - 1))} onNextLesson={nextLesson}/>
    </PlateRoot>
  );
}
