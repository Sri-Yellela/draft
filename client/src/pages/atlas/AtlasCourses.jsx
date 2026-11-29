// ⭐ 47q · D204 ATLAS COURSES — the client (owner 11-29: "approved, go with your recs on the courses questions"): Atlas's nav is
// Courses · Gazetteer · Library; /atlas/courses (every course) · /atlas/courses/<course> (its contents — the approved board
// AtlasCourse: numbered sections, lessons inside, done / total, "start anywhere · nothing is locked", your place) ·
// /atlas/courses/<course>/<lesson> (the lesson player — the approved board AtlasLesson: one drawing that changes one thing per
// step, the step's words and callout, the pseudocode with this step's lines lit, Back / Next, the steps rail, Onward).
// A lesson is done when its steps are walked (answer (4)); it never gates. Written content only; no model (D190).
// The scene primitives: `slots` (the isometric table, the board's drawing). Every other primitive gets its canvas sketch
// before it is built (the plan) — until then a step's state shows as a plain list.
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PlateRoot from "../../plate/PlateRoot.jsx";
import { GzCard, GzSquares } from "../../plate/Gazetteer.jsx";
import { ErrorLine, Skeleton, Drawer } from "../../plate/PlateState.jsx";
import { api } from "../../lib/api.js";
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

// ── THE SLOTS SCENE: the board's isometric table of slots, the keys standing on theirs (a chain stacks up) ────────────
const TILE = { x0: 174.6, y0: 158.6, dx: 44.65, dy: 25.8, hw: 39.8, hh: 23, depth: 10.2 };
function SlotsScene({ state }) {
  const size = Math.max(1, Math.min(12, state?.size || 8)), keys = state?.keys || [];
  const at = (i) => ({ cx: TILE.x0 + TILE.dx * i, cy: TILE.y0 + TILE.dy * i });
  const used = new Set(keys.map((k) => k.slot));
  const W = TILE.x0 + TILE.dx * (size - 1) + TILE.hw + 40, H = TILE.y0 + TILE.dy * (size - 1) + 70;
  return (
    <svg className="co-scene" viewBox={`60 40 ${W - 40} ${H - 30}`} role="img"
      aria-label={`A table of ${size} slots${keys.length ? `: ${keys.map((k) => `${k.key} in slot ${k.slot}`).join(", ")}` : ", all empty"}`}>
      {Array.from({ length: size }, (_, i) => {
        const { cx, cy } = at(i), hot = keys.some((k) => k.slot === i && k.hover);
        return (
          <g key={i} className="co-slot" data-hot={hot ? "" : undefined} data-used={used.has(i) ? "" : undefined}>
            <polygon className="co-slot__left" points={`${cx - TILE.hw},${cy} ${cx},${cy + TILE.hh} ${cx},${cy + TILE.hh + TILE.depth} ${cx - TILE.hw},${cy + TILE.depth}`}/>
            <polygon className="co-slot__right" points={`${cx + TILE.hw},${cy} ${cx},${cy + TILE.hh} ${cx},${cy + TILE.hh + TILE.depth} ${cx + TILE.hw},${cy + TILE.depth}`}/>
            <polygon className="co-slot__top" points={`${cx},${cy - TILE.hh} ${cx + TILE.hw},${cy} ${cx},${cy + TILE.hh} ${cx - TILE.hw},${cy}`}/>
            <text className="co-slot__n" x={cx - TILE.hw + 2} y={cy + TILE.depth + 26}>{i}</text>
          </g>
        );
      })}
      {keys.map((k, j) => {
        const { cx, cy } = at(k.slot), lift = 30 + (k.chain || 0) * 30;
        return (
          <g key={`${k.key}-${j}`} className="co-key" data-hot={k.hover ? "" : undefined}>
            <line className="co-key__stem" x1={cx} y1={cy} x2={cx} y2={cy - lift + 12}/>
            <rect className="co-key__tag" x={cx - 30} y={cy - lift - 10} width="60" height="24" rx="6"/>
            <text className="co-key__word" x={cx} y={cy - lift + 6}>{k.key}</text>
          </g>
        );
      })}
    </svg>
  );
}
function PlainScene({ scene }) {
  return <pre className="co-scene co-scene--plain" aria-label={`The ${scene?.primitive} drawing (not drawn yet)`}>{JSON.stringify(scene?.state || {}, null, 1)}</pre>;
}
const Scene = ({ scene }) => (scene?.primitive === "slots" ? <SlotsScene state={scene.state}/> : <PlainScene scene={scene}/>);

// ── /atlas/courses — every course ─────────────────────────────────────────────────────────────────────────────────
export function CoursesPage({ base }) {
  const { data, err, retry } = useApi("/api/atlas/courses");
  if (err) return <PlateRoot className="co-page"><ErrorLine text={err} onRetry={retry}/></PlateRoot>;
  if (!data) return <PlateRoot className="co-page"><Skeleton label="Loading the courses" lines={5}/></PlateRoot>;
  return (
    <PlateRoot className="co-page" data-plate-page="courses">
      <header className="co-head"><span className="co-k">ATLAS · COURSES · START ANYWHERE · NOTHING IS LOCKED</span><h1 className="co-title">Courses</h1></header>
      {data.courses.length ? data.courses.map((c) => (
        <GzCard key={c.id} title={`COURSE · ${c.sections.length} SECTIONS · ${c.total} LESSONS${c.draft ? " · DRAFT" : ""}`} right={`${c.done} OF ${c.total} DONE`}>
          <Link className="co-course-link" to={`${base}/courses/${c.id}`}>{c.title}</Link>
          <p className="co-line">{c.line}</p>
        </GzCard>
      )) : <Drawer kicker="WAITING ON REVIEW" title="The first course is written and waiting for the owner's review." text="Data structures and algorithms — 12 sections, 82 lessons — goes live once it's approved."/>}
    </PlateRoot>
  );
}

// ── /atlas/courses/<course> — the contents (AtlasCourse) ──────────────────────────────────────────────────────────
export function CoursePage({ base, id }) {
  const { data, err, retry } = useApi(`/api/atlas/courses/${encodeURIComponent(id)}`);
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
  const lessonHref = (l) => `${base}/courses/${c.id}/${l.id}`;
  return (
    <PlateRoot className="co-page" data-plate-page="course" data-region="III">
      <header className="co-head">
        <span className="co-k">COURSE · {c.sections.length} SECTIONS · {c.total} LESSONS · PL. III ALGORITHMS{c.draft ? " · DRAFT" : ""}</span>
        <h1 className="co-title">{c.title}</h1>
        <p className="co-line co-line--lead">{c.line}</p>
        <div className="co-progress" role="img" aria-label={`${c.done} of ${c.total} lessons done`}>
          {c.sections.map((s) => <span key={s.n} className="co-progress__sec" data-done={s.done === s.total ? "" : undefined}>{two(s.n)}</span>)}
        </div>
        <div className="co-head__row">
          <span className="co-k">{c.done} OF {c.total} LESSONS DONE · A LESSON IS DONE WHEN YOU'VE WALKED ITS STEPS</span>
          {place ? <Link className="pl-btn pl-btn--primary" to={lessonHref(place.l)}>Continue · {place.l.title} →</Link> : null}
          <Link className="pl-btn pl-btn--secondary" to={`${base}/courses`}>Every course</Link>
        </div>
      </header>
      <GzCard title="THE CONTENTS · 12 SECTIONS IN ORDER" right="START ANYWHERE · NOTHING IS LOCKED">
        <ol className="co-sections">
          {c.sections.map((s) => {
            const minutes = s.lessons.reduce((m, l) => m + (l.minutes || 0), 0), isOpen = open === s.n;
            return (
              <li key={s.n} className="co-sec" data-open={isOpen ? "" : undefined}>
                <button type="button" className="co-sec__row" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? 0 : s.n)}>
                  <span className="co-sec__n">{two(s.n)}</span>
                  <span className="co-sec__body"><span className="co-sec__title">{s.title}</span><span className="co-sec__line">{s.line}</span></span>
                  <span className="co-k">{s.total} LESSONS · ABOUT {minutes} MIN</span>
                  <span className="co-k co-sec__done">{s.done === s.total ? `DONE · ${s.done} / ${s.total}` : `${s.done} / ${s.total}`}</span>
                  <span aria-hidden="true" className="co-sec__chev">{isOpen ? "⌄" : "›"}</span>
                </button>
                {isOpen ? (
                  <ol className="co-lessons">
                    {s.lessons.map((l, i) => (
                      <li key={l.id} className="co-lesson" data-done={l.done ? "" : undefined}>
                        <span className="co-lesson__n">{two(s.n)}.{i + 1}</span>
                        {l.steps ? <Link className="co-lesson__title" to={lessonHref(l)}>{l.title}</Link> : <span className="co-lesson__title" data-soon="">{l.title}</span>}
                        <span className="co-k">{l.done ? "DONE" : l.step ? `STEP ${l.step} OF ${l.steps}` : l.steps ? `${l.steps} STEPS · ${l.minutes} MIN` : "BEING WRITTEN"}</span>
                        {l.step && !l.done ? <Link className="pl-btn pl-btn--secondary pl-btn--paper" to={lessonHref(l)}>Continue →</Link> : <span/>}
                      </li>
                    ))}
                  </ol>
                ) : null}
              </li>
            );
          })}
        </ol>
      </GzCard>
    </PlateRoot>
  );
}

// ── /atlas/courses/<course>/<lesson> — the lesson player (AtlasLesson) ────────────────────────────────────────────
export function LessonPage({ base, course, id, signedIn = true }) {
  const navigate = useNavigate();
  const { data, err, retry } = useApi(`/api/atlas/courses/${encodeURIComponent(course)}/${encodeURIComponent(id)}`);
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
  const { lesson: l, section: s, prev, next } = data;
  const lessonHref = (x) => `${base}/courses/${data.course.id}/${x.id}`;
  if (!steps.length) {
    return <PlateRoot className="co-page"><Drawer kicker="BEING WRITTEN" title={l.title} text="This lesson is listed in the course and not written yet."
      actions={<Link className="pl-btn pl-btn--secondary" to={`${base}/courses/${data.course.id}`}>← The contents</Link>}/></PlateRoot>;
  }
  const st = steps[i], last = i === steps.length - 1;
  return (
    <PlateRoot className="co-page co-page--lesson" data-plate-page="lesson" data-region="III">
      <header className="co-head">
        <span className="co-k"><Link to={`${base}/courses/${data.course.id}`}>{data.course.title.toUpperCase()}</Link> · {two(s.n)} {s.title.toUpperCase()}</span>
        <h1 className="co-title">{l.title}</h1>
        <div className="co-head__row">
          <span className="pl-gz-plate" data-region="III">PL. III</span>
          {l.teaches.length ? <span className="co-teaches">teaches {l.teaches.map((t, k) => <span key={t}>{k ? ", " : ""}<Link to={`${base}/gazetteer/${t}`}>{t.replace(/-/g, " ")}</Link></span>)}</span> : null}
          <span className="co-k">{steps.length} STEPS · ABOUT {l.minutes} MIN</span>
          <span className="co-gap"/>
          {prev ? <Link className="pl-btn pl-btn--secondary pl-btn--paper" to={lessonHref(prev)}>← {prev.title}</Link> : null}
          {next ? <Link className="pl-btn pl-btn--secondary pl-btn--paper" to={lessonHref(next)}>{next.title} →</Link> : null}
        </div>
      </header>
      <div className="co-player">
        <section className="co-stage" aria-label="The drawing">
          <Scene scene={st.scene}/>
          <ol className="co-rail" aria-label="In this lesson">
            {steps.map((x, k) => (
              <li key={k}><button type="button" className="co-rail__step" aria-current={k === i ? "step" : undefined} data-walked={k < i ? "" : undefined} onClick={() => walk(k)}>
                <span className="co-rail__n">{two(k + 1)}</span>{k === i ? <span className="co-rail__t">{x.title}</span> : null}
              </button></li>
            ))}
          </ol>
        </section>
        <section className="co-words" aria-live="polite">
          <span className="co-k">STEP {i + 1} / {steps.length} · {st.tag.toUpperCase()}</span>
          <h2 className="co-step__title">{st.title}</h2>
          {st.say.map((t) => <p key={t} className="co-step__say">{t}</p>)}
          {st.callout ? <aside className="co-callout"><span className="co-k">{st.callout.kicker}</span><p>{st.callout.text}</p></aside> : null}
          <div className="co-step__nav">
            <button type="button" className="pl-btn pl-btn--secondary" disabled={i === 0} onClick={() => setI(i - 1)}>← Back</button>
            {last ? (next?.ready ? <button type="button" className="pl-btn pl-btn--primary" onClick={() => { walk(i); navigate(lessonHref(next)); }}>Next lesson: {next.title} →</button>
              : <Link className="pl-btn pl-btn--primary" to={`${base}/courses/${data.course.id}`} onClick={() => walk(i)}>Done · the contents →</Link>)
              : <button type="button" className="pl-btn pl-btn--primary" onClick={() => walk(i + 1)}>Next: {steps[i + 1].title} →</button>}
          </div>
          <div className="co-code" aria-label="Pseudocode, this step's lines lit">
            <span className="co-k">PSEUDOCODE · THIS STEP'S LINES LIT</span>
            <ol>{st.code.lines.map((line, k) => <li key={k} data-lit={st.code.lit.includes(k + 1) ? "" : undefined}><span className="co-code__n">{k + 1}</span><code>{line}</code></li>)}</ol>
          </div>
        </section>
      </div>
      <GzCard title="ONWARD" right={`LESSON ${l.done ? "DONE" : `STEP ${i + 1} OF ${steps.length}`}`}>
        <div className="co-onward">
          <div><span className="co-k">LOOK IT UP · THE GAZETTEER</span><div className="co-onward__links">{l.teaches.map((t) => <Link key={t} to={`${base}/gazetteer/${t}`}>{t.replace(/-/g, " ")}</Link>)}</div></div>
          <div><span className="co-k">PRACTISE IT · THE PLAYGROUND</span><div className="co-onward__links"><Link to="/app/playground?view=pattern">Problems by pattern →</Link></div></div>
          {next ? <div><span className="co-k">NEXT LESSON</span><div className="co-onward__links"><Link to={lessonHref(next)}>{next.title}</Link></div></div> : null}
          <GzSquares n={l.done ? 3 : i + 1 >= steps.length ? 2 : 1} label="your squares for this lesson"/>
        </div>
      </GzCard>
    </PlateRoot>
  );
}
