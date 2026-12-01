// ⭐ D196 P1 · THE BEARING AS A PRINTED CARTOUCHE — D184 B-7's sentence filter in the board's cartouche (strip, the serif
// sentence, its dashed italic parts as buttons, All filters beneath). The market board: "CARTOUCHE · THE BEARING".
// ⛔ R6: the SAME sentence and the SAME controls as components/BoardHeadline.jsx — one projection of the filter params
// (sentenceParts, D30), the same id (fh-sentence) and data-slot per word, aria-pressed (a choice is held) / aria-expanded
// (its panel is open) / aria-controls (fh-panel), the same press (onToggle → nextBoardPanel), and All filters with its id.
// Only the look changes. WordPanel still opens beneath it (App.jsx BoardHeadlineSlot).
// "FROM MAYA_CHEN.PDF · NOV 8" (47h): the active profile's résumé file and the day it was set (`from`, App reads
// /api/base-resume); unknown → the strip keeps "SET FROM YOUR RÉSUMÉ · YOURS TO CHANGE". Not drawn yet: "Back to my
// résumé's bearing" — the board has no reset action to call (nothing invented).
import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import PlateRoot from "./PlateRoot.jsx";
import { Icon } from "./icons.jsx";
import { sentenceParts, panelRows, panelPress, isOpenSet } from "../lib/filterSentenceModel.js";
import { SENTENCE_ID, PANEL_ID, ALL_FILTERS_ID } from "../components/BoardHeadline.jsx";

/** Pure: the strip's "FROM file · MON D" from the résumé's name and its set time (unix seconds) — null when no name. */
export function fromWords(from) {
  const name = String(from?.name || "").trim();
  if (!name) return null;
  const at = Number(from?.at);
  const day = from?.at != null && Number.isFinite(at) && at > 0
    ? new Date(at * 1000).toLocaleDateString("en-US", { month: "short", day: "numeric" }).toUpperCase() : null;
  return `FROM ${name.toUpperCase()}${day ? ` · ${day}` : ""}`;
}

// ⭐ D199 C2 (47h): `children` = the market's controls (search + sort, the filter chips, the open panel, the stats box), drawn
// INSIDE the cartouche under the sentence (the `Market` board); with them, All filters moves into the chips row.
// ⭐ 47q-MARKET c · THE SENTENCE (the MarketFinder board): `finder` draws it open — big italic, no cartouche box — its words the same
// buttons, then ", from <every posting · your starred · what you imported>" (the old Starred / Imported tabs, now a word) and the
// deck button beside it (`aside`). The role word's panel (WordPanel, `children`) is the role chooser; picking a role moves the map.
export const SCOPE_WORDS = Object.freeze([["all", "every posting"], ["saved", "your starred"], ["imported", "what you imported"]]);

// ⭐ 47s (owner 12-01: "make the wheel part of the filtering sentence such that when i hover on a filter word it turns into a small
// wheel dynamically shifting the sentence smoothly so that we can use the wheel for all the filter words") · THE WORD WHEEL.
// Every filter word, hovered (or focused, or tapped), becomes a small snap-scrolling wheel of its own options in place; the
// sentence opens around it (the word's box glides from the word's size to the wheel's and back). The option on the centre line
// is the one in force: a scroll that settles on one picks it, a tap picks it, ↑ / ↓ step, Esc or Enter closes.
/** Pure: a word's wheel — { items: [{ id, label, count, patch }], at } (`at` = the id in force). One choice: a pick replaces. */
export function wheelItems(key, { params = {}, facets = null, clause = null, defaultDomain = null } = {}) {
  const roles = (facets?.clauses?.role || []).filter((o) => o.count > 0 && o.groupId && o.value);
  if (key === "domain" && roles.length) {
    const items = [{ id: "", label: "all", count: Number.isFinite(facets?.total) ? facets.total : null, patch: { category: "", subcategory: "" } },
      ...[...roles].sort((a, b) => b.count - a.count).map((o) => ({ id: String(o.value), label: String(o.label).toLowerCase(), count: o.count, patch: { category: o.groupId, subcategory: o.value } }))];
    return { items, at: String(params.subcategory || "") };
  }
  if (key === "sector") {
    const groups = new Map();
    for (const o of roles) { const g = groups.get(o.groupId) || { id: String(o.groupId), label: String(o.group || o.groupId).toLowerCase(), count: 0 }; g.count += o.count; groups.set(o.groupId, g); }
    const items = [...groups.values()].sort((a, b) => b.count - a.count).map((g) => ({ ...g, patch: { category: g.id, subcategory: "" } }));
    return { items, at: String(params.category || "") };
  }
  if (!clause) return { items: [], at: "" };
  let rows = panelRows(clause, params, facets, { defaultDomain }).filter((r) => r.kind !== "strict" && !r.disabled);
  // an open set (places, kinds of work, technologies): the most-posted first, at most 60, the chosen ones kept
  if (isOpenSet(clause)) { const head = rows.filter((r) => r.kind !== "option"), opts = rows.filter((r) => r.kind === "option").sort((a, b) => (b.selected - a.selected) || ((b.count ?? 0) - (a.count ?? 0))); rows = [...head, ...opts.slice(0, 60)]; }
  const anyRow = rows.find((r) => r.kind === "any");
  const cleared = anyRow ? panelPress(clause, params, anyRow) || {} : {};
  const items = rows.map((r) => {
    const id = `${r.kind}:${r.value}`;
    if (r.kind === "any" || r.kind === "remote-us" || r.kind === "all") return { id, label: r.label, count: r.count ?? null, patch: panelPress(clause, params, { ...r, selected: false }) || cleared };
    return { id, label: r.label, count: r.count ?? null, patch: { ...cleared, ...(panelPress(clause, { ...params, ...cleared }, r) || {}) } };
  });
  const held = rows.find((r) => r.selected && r.kind !== "any") || anyRow || rows[0];
  return { items, at: held ? `${held.kind}:${held.value}` : "" };
}

/** The wheel itself — a listbox; `at` is the option in force. ⛔ owner 12-01 (fifth pass: "the filters keep changing without any clicks
 *  or selections … let the scroll open on click and select on click / leave the box rather than hover and scroll"): SCROLLING NEVER
 *  PICKS. It only moves the wheel; the row on the centre line is marked. A pick is a click on a row, Enter, or the pointer leaving the
 *  word's box (WheelWord calls `commitRef`). Esc closes without a pick. */
const PREVIEW_REST_MS = 500;
export function WordWheel({ items, at, label, onPick, onClose, commitRef = null, onPreview = null }) {
  const list = useRef(null);
  const i0 = Math.max(0, items.findIndex((x) => x.id === at));
  const [hi, setHi] = useState(i0);
  const raf = useRef(0);
  const show = useCallback((i, smooth) => {
    const box = list.current, el = box?.children?.[i];
    if (!el) return;
    box.scrollTo({ top: Math.max(0, el.offsetTop - (box.clientHeight - el.offsetHeight) / 2), behavior: smooth ? "smooth" : "auto" });
  }, []);
  useLayoutEffect(() => { show(i0, false); setHi(i0); }, []);   // eslint-disable-line react-hooks/exhaustive-deps -- only on opening
  useEffect(() => { list.current?.focus({ preventScroll: true }); return () => cancelAnimationFrame(raf.current); }, []);
  const centred = () => {
    const box = list.current;
    if (!box) return -1;
    const mid = box.scrollTop + box.clientHeight / 2;
    let best = -1, gap = Infinity;
    [...box.children].forEach((el, i) => { const d = Math.abs(el.offsetTop + el.offsetHeight / 2 - mid); if (d < gap) { gap = d; best = i; } });
    return best;
  };
  const take = (i) => { const x = items[i]; if (x && x.id !== at) onPick?.(x); };
  // the centre row is previewed (the stats card follows it) — nothing is filtered until a pick. ⛔ owner 12-01: "let scrolling pick and
  // update when an option is left selected for more than 0.5 s and thats only for the stat card" — the card moves once a row has
  // rested on the centre line for 500 ms; the postings still move only on a click or on leaving the box
  useEffect(() => { const t = setTimeout(() => onPreview?.(items[hi] || null), PREVIEW_REST_MS); return () => clearTimeout(t); }, [hi]);   // eslint-disable-line react-hooks/exhaustive-deps -- the row, not the list's identity
  if (commitRef) commitRef.current = () => take(centred());
  return (
    <span className="pl-ww__drum">
      <ul ref={list} className="pl-ww__list" role="listbox" aria-label={label} tabIndex={0} aria-activedescendant={`pl-ww-${hi}`}
        onScroll={() => { cancelAnimationFrame(raf.current); raf.current = requestAnimationFrame(() => setHi(centred())); }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); show(Math.min(items.length - 1, centred() + 1), true); }
          else if (e.key === "ArrowUp") { e.preventDefault(); show(Math.max(0, centred() - 1), true); }
          else if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); take(centred()); onClose?.(); }
          else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onClose?.(); }
        }}>
        {items.map((x, i) => (
          <li key={x.id || "any"} id={`pl-ww-${i}`} role="option" aria-selected={i === i0} data-centre={i === hi ? "true" : undefined}
            className="pl-ww__item" data-wheel-value={x.id || "any"} onClick={() => { take(i); onClose?.(); }}>
            <span className="pl-ww__label">{x.label}</span>{x.count != null ? <span className="pl-ww__n">{Number(x.count).toLocaleString("en-US")}</span> : null}
          </li>
        ))}
      </ul>
      <span className="pl-ww__line" aria-hidden="true"/>
    </span>
  );
}

/** A filter word that opens its wheel on a CLICK (fifth pass — no hover). Closed, the word is its own width; open, its box is the widest
 *  option's width (a hidden sizer stack in the sentence's own type) and the wheel sits over the word, overlapping the lines above and
 *  below. The pointer leaving the box picks the row on the centre line and closes it; a click on a row picks it. */
function WheelWord({ word, title, slot, wordKey, extra = {}, wheel, onPick, onPreview = null }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null), commit = useRef(null);
  const usable = (wheel?.items?.length || 0) > 1;
  const close = (refocus = true) => { setOpen(false); commit.current = null; onPreview?.(null); if (refocus) requestAnimationFrame(() => box.current?.querySelector("button")?.focus({ preventScroll: true })); };
  return (
    <span ref={box} className="pl-ww" data-wheel-word={wordKey} data-open={open && usable ? "true" : "false"}
      onPointerLeave={() => { if (!open) return; commit.current?.(); close(false); }}
      onBlur={(e) => { if (open && !box.current?.contains(e.relatedTarget)) close(false); }}>
      <button type="button" className="pl-finder__word" data-slot={slot} data-word={wordKey} {...extra} title={title}
        aria-haspopup="listbox" aria-expanded={open && usable}
        onClick={() => { if (usable) setOpen((v) => !v); }}
        onKeyDown={(e) => { if (usable && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); setOpen(true); } }}>{word}</button>
      {open && usable ? <span className="pl-ww__sizer" aria-hidden="true">
        {[word, ...(wheel?.items || []).map((x) => x.label)].map((l, i) => <span key={i} className="pl-ww__size">{l}</span>)}
      </span> : null}
      {open && usable ? <span className="pl-ww__pop">
        <WordWheel items={wheel.items} at={wheel.at} label={title} commitRef={commit} onClose={() => close(true)} onPick={onPick}
          onPreview={onPreview ? (x) => onPreview(x ? { key: wordKey, ...x } : null) : null}/>
      </span> : null}
    </span>
  );
}

export default function PlateBearing({ params = {}, defaultDomain = null, nothingMatches = false, open = null, onToggle, allOpen = false, onAll, allSlot, from = null, children = null,
  finder = false, scope = "all", onScope = null, aside = null, count = null, sector = null, facets = null, onPatch = null, onPreview = null }) {
  const { verb, slots } = sentenceParts(params, { defaultDomain, nothingMatches });
  if (finder) {
    const words = (s, after = null) => {
      return (
        <Fragment key={s.key}>
          {s.lead}
          <WheelWord word={s.key === slots[0]?.key ? String(s.text).toLowerCase() : s.text} slot={s.key} wordKey={s.key} title={`${s.clause.label} — scroll to change it`}
            extra={{ "aria-pressed": s.active || !!s.clause.floor }} wheel={wheelItems(s.key, { params, facets, clause: s.clause, defaultDomain })}
            onPick={(x) => onPatch?.(x.patch)} onPreview={onPreview}/>
          {after}{s.noun ? ` ${s.noun}` : ""}
        </Fragment>
      );
    };
    const countWord = Number.isFinite(count) ? <> <span className="pl-finder__count" data-word="count">{count.toLocaleString("en-US")}</span></> : null;
    const allRole = Number.isFinite(count) && String(slots[0]?.text || "").toLowerCase() === "all";
    const sc = SCOPE_WORDS.find(([k]) => k === scope) || SCOPE_WORDS[0];
    return (
      <div className="pl-finder__sentence" data-plate-bearing="" data-finder-sentence="">
        <div className="pl-finder__row">
          <p className="pl-finder__text" id={SENTENCE_ID} data-board-headline="" data-nothing-matches={nothingMatches ? "true" : "false"}>
            {/* the live count and the role's sector ride in the sentence (the board: "discovering 1,204 frontend roles in software engineering …") */}
            {/* ⛔ 47q audit: with no role picked the count follows the word — "discovering all 746 roles", never "746 all roles" */}
            {/* ⛔ owner 12-01 (fourth pass: "remove the discovering all part of the sentence so the number and roles are the first part"):
                the sentence opens on the count — "721 roles at all career levels …", "1,204 frontend roles in software engineering …";
                with no role picked the role's wheel is the word "roles" itself */}
            {Number.isFinite(count) ? <span className="pl-finder__count" data-word="count" data-verb={verb ? "" : undefined}>{count.toLocaleString("en-US")}</span> : null}{" "}
            {slots.slice(0, 1).map((x) => (allRole || String(x.text || "").toLowerCase() === "all")
              ? <WheelWord key={x.key} word={x.noun || "roles"} slot={x.key} wordKey={x.key} title={`${x.clause.label} — scroll to change it`}
                  extra={{ "aria-pressed": x.active || !!x.clause.floor }} wheel={wheelItems(x.key, { params, facets, clause: x.clause, defaultDomain })}
                  onPick={(p) => onPatch?.(p.patch)} onPreview={onPreview}/>
              : words({ ...x, lead: null }))}{sector ? <> in <WheelWord word={sector.toLowerCase()} wordKey="sector" title="The sector — scroll to change it" wheel={wheelItems("sector", { params, facets })} onPick={(x) => onPatch?.(x.patch)} onPreview={onPreview}/></> : null}
            {slots.slice(1).map((x) => words(x))}, from{" "}
            <WheelWord word={sc[1]} wordKey="scope" extra={{ "data-scope": sc[0] }} title="Which postings — scroll to change it"
              wheel={{ items: SCOPE_WORDS.map(([id, label]) => ({ id, label, count: null })), at: sc[0] }} onPick={(x) => onScope?.(x.id)} onPreview={onPreview}/>.
          </p>
          {aside}
        </div>
        {children}
      </div>
    );
  }
  return (
    <PlateRoot className="pl-bearing" data-plate-bearing="">
      <div className="pl-cartouche">
        <div className="pl-cartouche__strip"><span className="pl-label">CARTOUCHE · THE BEARING</span>
          <span className="pl-label pl-muted" data-bearing-from={fromWords(from) ? "" : undefined}>{fromWords(from) || (children ? "FROM YOUR RÉSUMÉ · YOURS TO CHANGE" : "SET FROM YOUR RÉSUMÉ · YOURS TO CHANGE")}</span></div>
        <h1 className="pl-cartouche__text" id={SENTENCE_ID} data-board-headline="" data-nothing-matches={nothingMatches ? "true" : "false"}>
          <span>{verb}</span>
          {slots.map((s) => {
            const expanded = open === s.key;
            return (
              <Fragment key={s.key}>
                {s.lead}
                <button type="button" className="pl-cartouche__part" data-slot={s.key}
                  aria-pressed={s.active || !!s.clause.floor} aria-expanded={expanded} aria-controls={expanded ? PANEL_ID : undefined}
                  title={`${s.clause.label} — ${expanded ? "close its options" : "change it"}`}
                  onClick={() => onToggle?.(s.key)}>{s.text}</button>
                {s.noun ? ` ${s.noun}` : ""}
              </Fragment>
            );
          })}
          .
        </h1>
        {children ? <div className="pl-cartouche__controls" data-market-controls="">{children}</div> : null}
        {children ? null : <div className="pl-cartouche__actions">
          <button type="button" className="pl-btn" id={ALL_FILTERS_ID} data-slot={allSlot} aria-expanded={allOpen}
            aria-controls={allOpen ? PANEL_ID : undefined} onClick={onAll}><Icon name="filters"/>All filters</button>
        </div>}
      </div>
    </PlateRoot>
  );
}
