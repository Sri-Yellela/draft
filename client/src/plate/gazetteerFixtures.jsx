// ⭐ D196 F5 (47p) · the regression run's build side for the Gazetteer entry — the LIVE plate pieces (plate/Gazetteer.jsx,
// plate/RouteMap.jsx) composed the way pages/atlas/AtlasGazetteer.jsx GazetteerEntryPage composes them, on the approved
// board's example data (docs/sketches/final/project/Gazetteer.dc.html: *hash map*, PL. III, stop 4 of 11). Fixtures only,
// never the app. #ox / #oy / #sel: the compared element lands at the board element's own sub-pixel fraction.
import { useLayoutEffect, useRef, useState } from "react";
import PlateRoot from "./PlateRoot.jsx";
import { LookUp, GzSquares, EntryHead, WatchIt, WhereItRuns, WhyItWorks, PracticeLadder, Compass, ReadMore, EntryRoutes, EntrySide, WordChip, HeadPlate, EntryRouteLine } from "./Gazetteer.jsx";
import WhyHashMapSlots from "./drawings/WhyHashMapSlots.jsx";
import { LETTERS, BROWSE } from "../pages/atlas/gazetteerModel.js";

function useFrac() {
  const q = new URLSearchParams((globalThis.location?.hash || "").slice(1));
  const want = { x: Number(q.get("ox")) || 0, y: Number(q.get("oy")) || 0 }, sel = q.get("sel");
  const ref = useRef(null);
  const [at, setAt] = useState({ x: 0, y: 0 });
  useLayoutEffect(() => {
    const el = sel ? ref.current?.querySelector(sel) : null;
    if (!el) return;
    const r = el.getBoundingClientRect(), fx = (v) => v - Math.floor(v);
    let dx = want.x - fx(r.left + scrollX), dy = want.y - fx(r.top + scrollY);
    if (dx < -0.5) dx += 1; if (dy < -0.5) dy += 1;
    if (Math.abs(dx) > 0.001 || Math.abs(dy) > 0.001) setAt((p) => ({ x: p.x + dx, y: p.y + dy }));
  });
  return [ref, { position: "relative", left: at.x, top: at.y }];
}

const R3 = { roman: "III", name: "Algorithms" }, R4 = { roman: "IV", name: "Networks" };
const x = (w) => <a href="#top" className="pl-gz-xref">{w}</a>;
const NEAR = [["hash function", R3], ["hash map", R3, true], ["hash set", R3], ["hashing (passwords)", R3], ["heap", R3], ["HTTP", R4], ["HTTPS", R4]]
  .map(([name, region, current]) => ({ key: name, name, region, current, href: "#top" }));
const HAVE = new Set(LETTERS);
const RUNGS = [
  { id: "start", label: "START", text: "Which finds a value by its key faster: an array or a hash map?", lit: true, action: <button type="button" className="pl-btn pl-gz-try" data-again="">Again</button> },
  { id: "build", label: "BUILD", text: "Find two numbers in a list that add to a target, in one pass.", asked: "ASKED AT KESTREL · NORTHWIND", action: <button type="button" className="pl-btn pl-gz-try">Try it</button> },
  { id: "deepen", label: "DEEPEN", text: "Why does a hash map slow down as it fills up, and what fixes it?", action: <button type="button" className="pl-btn pl-gz-try">Try it</button> },
  { id: "master", label: "MASTER", text: "Spread a cache across 10 servers so adding one moves the fewest keys.", asked: "ASKED IN SYSTEM DESIGN ROUNDS", action: <button type="button" className="pl-btn pl-gz-try">Try it</button> },
];
const STOPS = ["array", "two pointers", "binary search", "hash map", "sliding window", "stacks", "trees", "graphs"]
  .map((name, i) => ({ id: name, name, region: "III", state: i < 3 ? "walked" : i === 3 ? "here" : "ahead" }));

/** The board's entry: the side index, the header, the seven cards (#sel names the compared piece). */
export function GazetteerEntryBoard() {
  const [ref, at] = useFrac();
  const link = (w) => <WordChip href="#top">{w}</WordChip>;
  return (
    <PlateRoot region="III" className="pl-at-page">
      <div ref={ref} style={at}>
        <div className="pl-gz-page">
          <div className="pl-gz-cols">
            <EntrySide search={<LookUp big={false} value="hash" onChange={() => {}} groups={[]} placeholder="Look up a concept"/>} letters={LETTERS} letter="H" have={HAVE}
              heading="H · 214 ENTRIES" near={NEAR} browse={BROWSE.filter((b) => b.id !== "az").map((b) => ({ id: b.id, label: b.label, href: "#top" }))}/>
            <article className="pl-gz-entry" data-atlas-card="">
              <EntryHead kicker={["GAZETTEER · ENTRY", "·", <HeadPlate key="pl" region={R3} href="#top"/>, "GRID C4 · STAGE: BUILD"]} word="hash map" also="noun" aliases="hash table, dictionary, map"
                meaning={<>A table that finds any value from its {x("key")} by turning the key into a {x("slot")} number, so a lookup takes the same time with ten keys or a billion.</>}
                squares={<GzSquares big n={1}/>}/>
              <div className="pl-gz-pair">
                <div className="pl-gz-main">
                  <WatchIt title="Big O, acted out" line={<>58 s · the key <i>“cat”</i> drops into its bucket at beat 4</>} href="#top" region={R3}/>
                  <WhereItRuns lines={[<>{x("Redis")} keeps every key in one, which is why a lookup feels instant at any size.</>, <>A Python {x("dict")} and a JavaScript {x("Map")} are hash maps.</>,
                    <>A {x("database index")} can be one: PostgreSQL’s hash index.</>]} market={{ href: "#top", text: "[N] openings ask for Redis · the market" }}/>
                </div>
                <div className="pl-gz-main pl-gz-main--wide">
                  <WhyItWorks title="WHY IT WORKS · THE MATH" figure={<WhyHashMapSlots/>} line="LOOKUP O(1) ON AVERAGE · O(n) WHEN EVERY KEY COLLIDES">
                    <p className="pl-gz-q__why">The key is turned into a number, and the number into one of the table’s slots, so finding it is one step, not a {x("scan")}. When two keys land in the same slot that’s a {x("collision")}; with <b>n</b> keys in <b>m</b> slots the table stays fast while <b>n / m</b> stays small, which is why it {x("resizes")} as it fills.</p>
                  </WhyItWorks>
                </div>
              </div>
              <PracticeLadder rungs={RUNGS}/>
              <Compass word="hash map" up={["array", "modulo", "function"]} roles={["Backend engineer", "Data engineer"]} side={["hash set", "hash function", "Python dict"]}
                down={["consistent hashing", "bloom filter", "cache", "database index"]} link={link}/>
              <ReadMore items={[{ id: "a", kind: "book", title: "Open Data Structures", by: "Pat Morin · the chapter on hash tables" }, { id: "b", kind: "book", title: "Algorithms", by: "Jeff Erickson · hashing" },
                { id: "c", kind: "docs", title: "How Python’s dict works", by: "the language’s own docs" }]}/>
              <EntryRoutes routes={[{ id: "p", name: "Coding interview patterns", at: 4, of: 11, href: "#top", current: true }, { id: "s", name: "Software engineering", at: 12, of: 46, href: "#top" },
                { id: "c", name: "From silicon to software", at: 19, of: 60, href: "#top" }]} drawn={<EntryRouteLine stops={STOPS} label="The Coding interview patterns route: arrays, two pointers and binary search are walked; hash map is where you are; sliding window, stacks, trees and graphs lie ahead"/>}/>
            </article>
          </div>
        </div>
      </div>
    </PlateRoot>
  );
}

export const GAZETTEER_FIXTURES = { GazetteerEntryBoard };
