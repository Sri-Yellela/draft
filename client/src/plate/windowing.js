// ⭐ D208 L3 + L4 (47t, owner 12-02: "they are not lazy loading and causing delay") · DRAW ONLY WHAT IS NEAR THE SCREEN.
//   L4 · the Gazetteer's A–Z page is virtualised: a letter can hold 226 entries (S, 1,819 terms in all), each with its prose.
//        `windowRange` (pure) picks the rows within an overscan of the viewport from MEASURED row heights (an estimate for
//        rows not yet drawn); spacers above / below keep the column's full height, so the scrollbar and the letter jumps
//        stay true. A short letter (≤ WINDOW_MIN rows) is drawn whole. ⌘F / Ctrl+F draws every row, so the browser's
//        find-in-page still finds any word on the page.
//   L3 · `useInView` — a section below the fold draws when it is within 400 px of the viewport (IntersectionObserver),
//        behind a fixed-height placeholder so nothing shifts; with no IntersectionObserver it draws at once.
// No dependency: one pure function + two hooks. A plate file: the Gazetteer page (L4), the Atlas home and the Library
// shelves (L3, plate/AtlasLibrary.jsx) share it.
import { createElement, useEffect, useLayoutEffect, useRef, useState } from "react";

export const WINDOW_MIN = 60;          // a letter with at most this many rows is drawn whole
export const ROW_ESTIMATE = 92;        // px — a DictRow with a two-line meaning and its meta line, before it is measured
export const OVERSCAN_PX = 800;        // rows drawn above and below the viewport
export const IN_VIEW_MARGIN = "400px";

/**
 * The rows to draw. `heights[i]` is row i's measured height (undefined = not drawn yet → `estimate`).
 * `top` is the viewport's top relative to the list's top (negative = the list starts below the viewport's top),
 * `height` the viewport's height. Returns { start, end (exclusive), before, after } — the spacer heights in px.
 */
export function windowRange({ count = 0, heights = [], estimate = ROW_ESTIMATE, top = 0, height = 0, overscan = OVERSCAN_PX } = {}) {
  if (count <= 0) return { start: 0, end: 0, before: 0, after: 0 };
  const h = (i) => (heights[i] > 0 ? heights[i] : estimate);
  const lo = top - overscan;
  const hi = top + height + overscan;
  let y = 0;
  let start = 0;
  while (start < count && y + h(start) <= lo) { y += h(start); start += 1; }
  if (start >= count) { start = count - 1; y -= h(count - 1); }   // the viewport is past the list: keep its last row
  const before = Math.max(0, y);
  let end = start;
  while (end < count && y < hi) { y += h(end); end += 1; }
  if (end === start) end = start + 1;
  let after = 0;
  for (let i = end; i < count; i += 1) after += h(i);
  return { start, end, before, after };
}

/** Every row drawn: a short list, or the person has asked the browser to find in the page. */
export function drawsWhole(count, finding) {
  return finding || count <= WINDOW_MIN;
}

/**
 * L4 · a windowed list of `count` rows under the element `ref` points at, scrolled by the window.
 * Returns { start, end, before, after, measure } — `measure(i)` is the ref callback for row i.
 * `resetKey` (the letter) clears the measured heights.
 */
export function useWindowedRows(ref, count, resetKey) {
  const heights = useRef([]);
  const [finding, setFinding] = useState(false);
  const [view, setView] = useState({ top: 0, height: typeof window === "undefined" ? 900 : window.innerHeight || 900 });
  const [, bump] = useState(0);
  useEffect(() => { heights.current = []; }, [resetKey]);
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const onKey = (e) => { if ((e.metaKey || e.ctrlKey) && String(e.key).toLowerCase() === "f") setFinding(true); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useLayoutEffect(() => {
    if (typeof window === "undefined" || drawsWhole(count, finding)) return undefined;
    let raf = 0;
    const read = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      setView((v) => (v.top === -r.top && v.height === window.innerHeight ? v : { top: -r.top, height: window.innerHeight }));
    };
    const onScroll = () => { if (!raf) raf = window.requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); if (raf) window.cancelAnimationFrame(raf); };
  }, [ref, count, finding, resetKey]);
  const whole = drawsWhole(count, finding);
  const range = whole ? { start: 0, end: count, before: 0, after: 0 } : windowRange({ count, heights: heights.current, top: view.top, height: view.height });
  const measure = (i) => (node) => {
    if (!node || whole) return;
    const hh = node.getBoundingClientRect().height;
    if (hh > 0 && Math.abs((heights.current[i] || 0) - hh) > 1) { heights.current[i] = hh; bump((n) => n + 1); }
  };
  return { ...range, whole, measure };
}

/** L3 · true once the element is within IN_VIEW_MARGIN of the viewport (and stays true); `force` draws it at once. */
export function useInView(ref, { force = false, margin = IN_VIEW_MARGIN } = {}) {
  const canObserve = typeof window !== "undefined" && typeof window.IntersectionObserver === "function";
  const [seen, setSeen] = useState(force || !canObserve);
  useEffect(() => {
    if (seen || !canObserve || !ref.current) return undefined;
    const io = new window.IntersectionObserver((list) => { if (list.some((x) => x.isIntersecting)) { setSeen(true); io.disconnect(); } }, { rootMargin: margin });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [seen, canObserve, ref, margin]);
  useEffect(() => { if (force) setSeen(true); }, [force]);
  return seen;
}

/**
 * L3 · a section that draws when it nears the screen. Until then a placeholder of `minHeight` holds its place (no shift)
 * and carries `anchor` as its id, so a link to that section (#anchor) scrolls to it and the section then draws; a page
 * opened ON #anchor draws it at once.
 */
export function InView({ minHeight = 480, anchor = null, children }) {
  const ref = useRef(null);
  const hashed = !!anchor && typeof window !== "undefined" && window.location?.hash === `#${anchor}`;
  const seen = useInView(ref, { force: hashed });
  if (seen) return children;
  return createElement("div", { ref, id: anchor || undefined, style: { minHeight }, "data-in-view-wait": "" });
}
