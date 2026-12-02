// ⭐ D196 F3 · the page's big pieces: the title block, the plate hero, callout tags, the label tape, the stats strip,
// the leg header and binder tabs — the boards' markup in plate classes.
import { useEffect, useState } from "react";
import { plateState } from "./PlateState.jsx";
import { Kickers } from "./Marks.jsx";
import { usePlateMotion } from "./motion.js";
import { Icon } from "./icons.jsx";

/** A page title with its clay full stop ("The market."). Wraps, never clips (R2). */
export function PageTitle({ children, id, stop = true, as: Tag = "h1" }) {
  return <Tag id={id} className="pl-title">{children}{stop ? <span className="pl-title__stop">.</span> : null}</Tag>;
}

/** A stats strip: serif number + mono caps label, cells split by 1.5 px rules. tone "clay" on the one that needs you. */
export function StatsStrip({ cells = [], label, ...s }) {
  const gate = plateState(s, { height: 66, radius: "small", lines: 2, label: "Loading the figures" });
  if (gate) return gate;
  return (
    <div className="pl-stats" role="list" aria-label={label}>
      {cells.map((c) => {
        const body = <>
          <span className="pl-stats__num">{c.value == null ? "—" : typeof c.value === "number" ? c.value.toLocaleString("en-US") : c.value}</span>
          <span className="pl-label">{c.icon ? <Icon name={c.icon} size={14}/> : null}{c.label}</span>
        </>;
        // 47h (D200 Rule 2 — every number answers): a cell with `href` is a link, with `onClick` a button (`pressed` = the
        // filter it set is on); the look is the cell's. Without either, the markup is unchanged.
        return (
          <div key={c.label} role="listitem" className="pl-stats__cell" data-tone={c.tone} data-act={c.href || c.onClick ? "" : undefined} {...c.attrs}>
            {c.href ? <a className="pl-stats__act" href={c.href} onClick={c.onLink} aria-label={c.aria}>{body}</a>
              : c.onClick ? <button type="button" className="pl-stats__act" aria-pressed={c.pressed == null ? undefined : !!c.pressed} aria-label={c.aria} onClick={c.onClick}>{body}</button>
              : body}
          </div>
        );
      })}
    </div>
  );
}

/**
 * The plate hero: a framed drawing at a fixed aspect ratio (nothing shifts as data arrives — CLS ≈ 0), a 10 px shadow,
 * an optional figcaption strip and callout tags placed in % of the viewBox (hidden below 980 px).
 */
export function PlateHero({ children, aspect = "640 / 520", caption, captionBox = false, tags = [], ...s }) {
  const gate = plateState(s, { height: 360, radius: "hero", label: "Loading the plate" });
  return (
    <figure className="pl-platehero">
      {gate || (
        <div className="pl-platehero__frame" style={{ "--pl-aspect": aspect }}>{children}</div>
      )}
      {!gate && tags.map((t, i) => <CalloutTag key={i} {...t} index={i}/>)}
      {!gate && caption ? <figcaption className={`pl-platehero__cap${captionBox ? " pl-platehero__cap--box" : ""}`}>{caption}</figcaption> : null}
    </figure>
  );
}

/** A callout tag pinned on a plate: mono kicker (YOU ARE HERE / NEXT / AHEAD) + a bold line; floats (one of three bobs). */
export function CalloutTag({ kicker, line, sub, x = 50, y = 50, kind, index = 0, children, ...s }) {
  const gate = plateState(s, { height: 64, radius: "input", lines: 2 });
  if (gate) return gate;
  return (
    <div className={`pl-callout pl-hide-sm at-bob${(index % 3) + 1}`} data-kind={kind} style={{ left: `${x}%`, top: `${y}%` }}>
      <span className="pl-label">{kicker}</span>
      <span className="pl-callout__line">{line}</span>
      {sub ? <span className="pl-callout__sub">{sub}</span> : null}
      {children}
    </div>
  );
}

/** The label tape: a rotating word on its region's tape, flipping every 2.6 s (still under reduced motion). */
export function LabelTape({ words = [], every = 2600, ...s }) {
  const motion = usePlateMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!motion || words.length < 2) return undefined;
    const t = setInterval(() => setI((n) => (n + 1) % words.length), every);
    return () => clearInterval(t);
  }, [motion, words.length, every]);
  const gate = plateState(s, { height: 60, radius: "tag", lines: 1 });
  if (gate) return gate;
  const w = words[i] || { text: "" };
  return (
    <span className="pl-tape" aria-live="polite">
      <span key={i} className="pl-tape__word" data-region={w.region}>{w.text}</span>
    </span>
  );
}

/** A leg / section header: the serif title on a ruled bottom edge.
 *  ⛔ owner 12-01: "remove the numbered section along with their descriptions, completely scrap them across the site, they
 *  serve no purpose" — the outlined numeral (`n`) and the mono description line (`meta`) are no longer drawn anywhere. The
 *  props stay accepted so no caller breaks; they are ignored. */
// eslint-disable-next-line no-unused-vars
export function LegHeader({ n, meta, title, id, level = 2 }) {
  const H = `h${level}`;
  return (
    <div className="pl-leg" id={id}>
      <div className="pl-leg__text">
        <H className="pl-leg__title">{title}</H>
      </div>
    </div>
  );
}

/** The page's title block: kicker row, the title, the lead, a stats strip and the actions (the hero's left side). */
export function TitleBlock({ kickers = [], title, titleId, lead, stats, actions }) {
  return (
    <div className="pl-hero__main">
      {kickers.length ? <Kickers parts={kickers}/> : null}
      <PageTitle id={titleId}>{title}</PageTitle>
      {lead ? <p className="pl-lead">{lead}</p> : null}
      {stats ? <StatsStrip {...stats}/> : null}
      {actions ? <div className="pl-actions">{actions}</div> : null}
    </div>
  );
}

/**
 * Binder tabs: the tabs sit on the panel's top edge — the open one white with the region's shadow, the others 4 px lower.
 * Real tabs (role=tablist / tab / tabpanel, arrow keys move between them).
 */
// `panels` (optional) = { [tabId]: content }: every panel stays MOUNTED and only the selected one shows (`hidden` on the
// rest) — for views whose content must keep its state and its requests while another tab is open (the market's deck and
// board, D196 P1). Without it, the one panel holds `children` and re-renders on each switch.
export function BinderTabs({ tabs = [], selected, onSelect, label = "Views", idBase = "pl-tab", panels = null, children }) {
  const keys = (e, i) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = tabs[(i + d + tabs.length) % tabs.length];
    onSelect?.(next.id);
    document.getElementById(`${idBase}-${next.id}`)?.focus();
  };
  return (
    <>
      <div className="pl-tabs" role="tablist" aria-label={label}>
        {tabs.map((t, i) => (
          <button key={t.id} id={`${idBase}-${t.id}`} type="button" role="tab" className="pl-tab" aria-selected={selected === t.id}
            aria-controls={panels ? `${idBase}-panel-${t.id}` : `${idBase}-panel`} tabIndex={selected === t.id ? 0 : -1} onClick={() => onSelect?.(t.id)} onKeyDown={(e) => keys(e, i)}>
            <span className="pl-tab__label">{t.label}</span>{t.sub ? <span className="pl-tab__sub">{t.sub}</span> : null}
          </button>
        ))}
      </div>
      {panels ? tabs.map((t) => (
        <div key={t.id} id={`${idBase}-panel-${t.id}`} role="tabpanel" aria-labelledby={`${idBase}-${t.id}`} className="pl-tabpanel"
          hidden={selected !== t.id} data-tab={t.id}>{panels[t.id]}</div>
      )) : <div id={`${idBase}-panel`} role="tabpanel" aria-labelledby={`${idBase}-${selected}`} className="pl-tabpanel pl-in" key={selected}>{children}</div>}
    </>
  );
}
