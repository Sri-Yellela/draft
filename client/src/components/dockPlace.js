// ⭐ D197 Wave 1 #1 · A237 · WHERE THE DOCK GOES. Pure: AppNav.jsx measures, this decides.
// ⛔ D204 (owner 11-29, supersedes A237's "left rail at wide screens"): on a wide screen the dock sits ON TOP by default —
// a horizontal bar across the top. It moves to the LEFT or RIGHT side only when (i) the person moved it there (the dock
// setting, remembered — `pref` "left" | "right") or (ii) the page's top is taken by an area nav (Atlas's own nav, or any area
// that draws one — `topFree` false); then it docks to the side the person last chose (left by default). On the side it is
// borderless (icons over a translucent blur strip) and its names slide out on hover / focus (AppNav.css). Below 980 px the
// dock is the phone's bottom bar, whatever the setting.
export const DOCK_RAIL_PX = 84;    // the rail's width (styles/plate.css --pl-dock-width)
export const DOCK_EDGE_PX = 14;    // the dock's gap from the screen's edges
export const SIDE_MIN_PX = 980;    // the wide dock from here up; below it the bottom bar (the board's own breakpoint)
export const PHONE_MAX_PX = SIDE_MIN_PX - 1;
export const DOCK_PREFS = Object.freeze(["auto", "left", "right"]);   // auto = on top unless the page's top is taken
export const DOCK_PREF_KEY = "draft.dock.place";

/**
 * Where the dock goes at viewport width `vw`.
 * `topFree` — the page draws no area nav across its top (the market since owner 11-30). Omitted = taken (the old rail rule).
 * `pref` — the person's dock setting ("auto" | "left" | "right").
 * @returns {"top" | "side" | "phone"}  top = the horizontal bar; side = the left / right strip (dockSide); phone = the bottom bar
 */
export function dockPlace({ vw, topFree = false, pref = "auto" }) {
  if (vw < SIDE_MIN_PX) return "phone";
  if (pref === "left" || pref === "right") return "side";
  return topFree ? "top" : "side";
}

/** Which side the side dock takes: the person's choice, left by default. */
export function dockSide(pref = "auto") {
  return pref === "right" ? "right" : "left";
}

/** The person's remembered setting (localStorage; "auto" when blocked or unset). */
export function readDockPref() {
  try { const v = localStorage.getItem(DOCK_PREF_KEY); return DOCK_PREFS.includes(v) ? v : "auto"; } catch { return "auto"; }
}
export function writeDockPref(v) {
  try { localStorage.setItem(DOCK_PREF_KEY, DOCK_PREFS.includes(v) ? v : "auto"); } catch { /* storage blocked */ }
}
