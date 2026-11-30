// ⭐ 47q-MARKET e · SEARCH LIVES IN THE DOCK (the approved board MarketFinder; owner 11-29: "search is part of the dock that take the
// whole dock when typing or retracts, serves dual function searching in relevance to page or site wide or company pages as needed,
// tagged search can help"). The dock's first item is Search; pressing it (or "/") opens THIS — it takes the whole dock while you
// type: the /d tile and the field (tags become tokens: role: company: skill: in: remote visa new), the scopes This page (on the
// market it filters the postings, with the sort and All filters — nothing the old search row held is lost) · Companies (→ company
// pages) · Atlas (→ entries) · Everywhere, the results grouped, ↵ filters this page, ⇧↵ searches everywhere, Esc or a click
// outside retracts. The existing reads only: the board's own search (requestBoardSearch), /api/public/suggest?q= (companies with
// open jobs, people's public pages, roles, technologies — the old header search's own answer, so nothing it found is lost),
// /api/atlas/search?q=. No model (D190).
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api.js";
import { requestBoardSearch } from "../lib/boardSearch.js";
import { useJobBoard } from "../contexts/JobBoardContext.jsx";
import { sortRows, isSortChosen, nextBoardPanel, BOARD_PANEL } from "../lib/filterSentenceModel.js";
import "./DockFind.css";

export const FIND_TAGS = Object.freeze(["role:", "company:", "skill:", "in:", "remote", "visa", "new"]);
const BARE = new Set(["remote", "visa", "new"]);

/** PURE. "role:frontend remote react" → { tokens: [{ kind: "role", value: "frontend" }, { kind: "remote" }], text: "react" }. */
export function parseFind(q) {
  const tokens = [], words = [];
  for (const w of String(q || "").split(/\s+/).filter(Boolean)) {
    const m = /^(role|company|skill|in):(.+)$/i.exec(w);
    if (m) tokens.push({ kind: m[1].toLowerCase(), value: m[2] });
    else if (BARE.has(w.toLowerCase())) tokens.push({ kind: w.toLowerCase() });
    else words.push(w);
  }
  return { tokens, text: words.join(" ") };
}
/** PURE. The board's search words for the tokens and text (what the postings are filtered by). */
export function boardQueryOf({ tokens, text }) {
  return [text, ...tokens.map((t) => (t.value ? t.value : t.kind === "visa" ? "visa sponsorship" : t.kind))].filter(Boolean).join(" ").trim();
}

export default function DockFind({ onClose, market = false }) {
  const navigate = useNavigate();
  const board = useJobBoard();
  const [q, setQ] = useState("");
  const [scope, setScope] = useState(market ? "page" : "everywhere");
  const [g, setG] = useState(null);   // the suggest answer: { companies, people, roles, technologies }
  const [entries, setEntries] = useState([]);
  const ref = useRef(null), box = useRef(null);
  const parsed = useMemo(() => parseFind(q), [q]);
  useEffect(() => { ref.current?.focus?.(); }, []);
  // ⛔ owner 11-30: the DOCK is the search bar — the field takes the dock's own place (its box), and a small companion panel
  // hangs under it with the scopes, the tags and the results. The dock hides while you type (<html data-dock-finding>).
  const [at, setAt] = useState(null);
  useLayoutEffect(() => {
    const root = document.documentElement;
    const place = () => {
      const d = document.querySelector("[data-nav-dock]")?.getBoundingClientRect();
      const vw = root.clientWidth || window.innerWidth;
      if (!d || !d.width) { setAt(null); return; }
      const where = root.getAttribute("data-dock-place");
      const width = Math.min(vw - 16, Math.max(where === "top" ? d.width : 420, 420));
      const side = root.getAttribute("data-dock-side");
      let left = where === "top" ? d.left + d.width / 2 - width / 2 : side === "right" && where === "side" ? d.right - width : d.left;
      left = Math.max(8, Math.min(vw - width - 8, left));
      setAt(where === "phone" ? null : { left, top: d.top, width, height: where === "top" ? d.height : 56 });
    };
    place();
    root.setAttribute("data-dock-finding", "true");
    window.addEventListener("resize", place);
    return () => { window.removeEventListener("resize", place); root.removeAttribute("data-dock-finding"); };
  }, []);
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose?.(); };
    const onDown = (e) => { if (box.current && !box.current.contains(e.target)) onClose?.(); };
    window.addEventListener("keydown", onKey); document.addEventListener("pointerdown", onDown);
    return () => { window.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDown); };
  }, [onClose]);
  // the reads, as you type (a short pause; the latest answer only)
  useEffect(() => {
    const words = parsed.text || parsed.tokens.find((t) => t.kind === "company" || t.kind === "role" || t.kind === "skill")?.value || "";
    if (words.length < 2) { setG(null); setEntries([]); return undefined; }
    let live = true;
    const t = setTimeout(() => {
      fetch(`/api/public/suggest?q=${encodeURIComponent(words)}`, { headers: { Accept: "application/json" } }).then((r) => (r.ok ? r.json() : null)).then((r) => live && setG(r)).catch(() => live && setG(null));
      api(`/api/atlas/search?q=${encodeURIComponent(words)}`).then((r) => live && setEntries((r?.results || []).slice(0, 4))).catch(() => live && setEntries([]));
    }, 180);
    return () => { live = false; clearTimeout(t); };
  }, [parsed]);
  const filterPage = () => { const words = boardQueryOf(parsed); requestBoardSearch({ query: words }); if (!market) navigate("/app/jobs"); onClose?.(); };
  const everywhere = () => { requestBoardSearch({ query: boardQueryOf(parsed) }); navigate("/app/jobs"); onClose?.(); };
  // the sort keeps its state in words ("Best match" until an order is chosen — the same rule the old sort button read)
  const chosen = isSortChosen(board?.sortBy);
  const sortLabel = chosen ? (sortRows(board?.atsSortAvailable).find((r) => r.value === board?.sortBy)?.label || "") : "Best match";
  const openPanel = (key) => { board?.setBoardPanel?.((current) => nextBoardPanel(current, key)); onClose?.(); requestAnimationFrame(() => document.getElementById("bearing")?.scrollIntoView?.({ block: "start", behavior: "smooth" })); };
  const onKeyDown = (e) => { if (e.key === "Enter") { e.preventDefault(); if (e.shiftKey || scope === "everywhere") everywhere(); else if (scope === "page") filterPage(); } };
  const SCOPES = [market ? ["page", "This page"] : null, ["companies", "Companies"], ["atlas", "Atlas"], ["everywhere", "Everywhere"]].filter(Boolean);
  // ⛔ 47r (owner 11-30: "all of them are broken and returns nothing"): on the market the default scope is This page, and it
  // showed ONLY the page group — every company, role, skill and Atlas answer was hidden until another scope was pressed. This
  // page now lists them under its own group; a named scope still narrows to itself.
  const show = (k) => scope === k || scope === "everywhere" || scope === "page";
  const wide = scope === "everywhere" || scope === "page";
  return (
    <div className="df" ref={box} role="search" aria-label="Search draft" data-dock-find="" data-anchored={at ? "true" : undefined}
      style={at ? { left: at.left, top: at.top, width: at.width } : undefined}>
      <div className="df__top" style={at ? { minHeight: at.height } : undefined}>
        <span className="df__mark" aria-hidden="true">/d</span>
        <label className="df__field">
          <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" className="df__glass"><path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M20 20l-4-4"/></svg>
          {parsed.tokens.map((t, i) => <span key={i} className="df__tok" data-tag={t.value ? "" : undefined}>{t.value ? `${t.kind}:${t.value}` : t.kind}</span>)}
          <input ref={ref} className="df__input" aria-label="Search" placeholder={market ? "Filter the postings, or find anything…" : "A company, a role, a word…"} value={q}
            onChange={(e) => setQ(e.target.value)} onKeyDown={onKeyDown}/>
        </label>
      </div>
      <div className="df__panel" data-find-panel="">
      <div className="df__scopes" role="group" aria-label="Where to search">
        {SCOPES.map(([k, w]) => <button key={k} type="button" className="df__scope" aria-pressed={scope === k} onClick={() => setScope(k)}>{w}</button>)}
      </div>
      <div className="df__tags"><span className="df__k">TAGS</span>{FIND_TAGS.map((t) => <button key={t} type="button" className="df__tag" onClick={() => { setQ((x) => `${x}${x && !x.endsWith(" ") ? " " : ""}${t}${t.endsWith(":") ? "" : " "}`); ref.current?.focus?.(); }}>{t}</button>)}</div>
      <div className="df__results">
        {market && show("page") ? (
          <div className="df__group" data-find-group="page">
            <div className="df__ghead"><span className="df__k">THIS PAGE · THE POSTINGS</span><button type="button" className="df__go" onClick={filterPage}>Filter the postings ↵</button></div>
            <div className="df__row-acts">
              <button type="button" className="df__mini" onClick={() => openPanel(BOARD_PANEL.SORT)} data-find-sort="" data-active={chosen ? "true" : "false"}>Sort · {sortLabel}</button>
              <button type="button" className="df__mini" onClick={() => openPanel(BOARD_PANEL.ALL)} data-find-all-filters="">All filters</button>
            </div>
          </div>
        ) : null}
        {show("companies") && (g?.companies?.length || g?.people?.length) ? (
          <div className="df__group" data-find-group="companies"><span className="df__k">COMPANIES · PEOPLE</span>
            {(g.companies || []).slice(0, 4).map((c) => <button key={c.slug} type="button" className="df__hit" onClick={() => { navigate(`/app/companies/${c.slug}`); onClose?.(); }}>
              <span className="df__kind df__kind--co">COMPANY</span><b>{c.name}</b>{c.openJobs != null ? <span className="df__sub">{c.openJobs} open</span> : null}</button>)}
            {(g.people || []).slice(0, 3).map((p) => <button key={p.path} type="button" className="df__hit" onClick={() => { window.location.assign(p.path); }}>
              <span className="df__kind df__kind--co">PERSON</span><b>{p.name}</b>{p.label ? <span className="df__sub">{p.label}</span> : null}</button>)}
          </div>
        ) : null}
        {wide && g?.titles?.length ? (
          <div className="df__group" data-find-group="titles"><span className="df__k">JOB TITLES</span>
            {g.titles.slice(0, 4).map((t) => <button key={t.value} type="button" className="df__hit" onClick={() => { requestBoardSearch({ query: t.value }); if (!market) navigate("/app/jobs"); onClose?.(); }}>
              <span className="df__kind">TITLE</span><b>{t.value}</b>{t.count != null ? <span className="df__sub">{t.count} open</span> : null}</button>)}
          </div>
        ) : null}
        {wide && (g?.roles?.length || g?.technologies?.length) ? (
          <div className="df__group" data-find-group="roles"><span className="df__k">ROLES · TECHNOLOGIES</span>
            {(g.roles || []).slice(0, 3).map((r) => <button key={r.id} type="button" className="df__hit" onClick={() => { requestBoardSearch({ role: { id: r.id, categoryId: r.categoryId } }); navigate("/app/jobs"); onClose?.(); }}>
              <span className="df__kind">ROLE</span><b>{r.name}</b>{r.category ? <span className="df__sub">{r.category}</span> : null}</button>)}
            {(g.technologies || []).slice(0, 3).map((t) => <button key={t.name} type="button" className="df__hit" onClick={() => { requestBoardSearch({ tech: { name: t.name } }); navigate("/app/jobs"); onClose?.(); }}>
              <span className="df__kind">SKILL</span><b>{t.name}</b></button>)}
          </div>
        ) : null}
        {show("atlas") && entries.length ? (
          <div className="df__group" data-find-group="atlas"><span className="df__k">ATLAS</span>
            {entries.map((e) => <button key={e.slug} type="button" className="df__hit" onClick={() => { navigate(`/app/atlas/gazetteer/${e.slug}`); onClose?.(); }}>
              <span className="df__kind df__kind--at">ATLAS</span><b>{e.name}</b>{e.kind ? <span className="df__sub">{e.kind}</span> : null}</button>)}
          </div>
        ) : null}
        {g && q.trim().length >= 2 && !entries.length && !(g.companies?.length || g.people?.length || g.roles?.length || g.technologies?.length || g.titles?.length)
          ? <p className="df__none" data-find-none="">No company, role, skill or entry by that name — ↵ searches the postings{market ? " on this page" : ""} for it.</p> : null}
        {scope === "everywhere" ? <button type="button" className="df__hit" onClick={everywhere}><span className="df__kind">JOBS</span><b>Search every posting for “{boardQueryOf(parsed) || "…"}”</b></button> : null}
      </div>
      <span className="df__k df__help">↵ {market ? "FILTER THIS PAGE" : "SEARCH"} · ⇧↵ SEARCH EVERYWHERE · ESC RETRACTS THE DOCK</span>
      </div>
    </div>
  );
}
