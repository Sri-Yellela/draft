// ⭐ D196 F5 (47p) · the regression run's build side for the Gazetteer entry — the LIVE plate pieces (plate/Gazetteer.jsx,
// plate/RouteMap.jsx) composed the way pages/atlas/AtlasGazetteer.jsx GazetteerEntryPage composes them, on the approved
// board's example data (docs/sketches/final/project/Gazetteer.dc.html: *hash map*, PL. III, stop 4 of 11). Fixtures only,
// never the app. #ox / #oy / #sel: the compared element lands at the board element's own sub-pixel fraction.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import PlateRoot from "./PlateRoot.jsx";
import { RouteHead, StopsList, StopRow, RouteStamp, RouteFacts, ShowBrowse, DictRow, AzPage, AzLetter, PlateCards, RoleRows, StageBands, InterviewRows, IndexRail, DueRow, Door, RouteRow, GzCard, LookUp, GzSquares, EntryHead, WatchIt, WhereItRuns, WhyItWorks, PracticeLadder, Compass, ReadMore, EntryRoutes, EntrySide, WordChip, HeadPlate, EntryRouteLine } from "./Gazetteer.jsx";
import WhyHashMapSlots from "./drawings/WhyHashMapSlots.jsx";
import RouteMap, { RouteLegend, ProjectRoute } from "./RouteMap.jsx";
import { LETTERS, BROWSE, SHOW } from "../pages/atlas/gazetteerModel.js";

function useFrac() {
  const q = new URLSearchParams((globalThis.location?.hash || "").slice(1));
  const want = { x: Number(q.get("ox")) || 0, y: Number(q.get("oy")) || 0 }, sel = q.get("sel");
  const ref = useRef(null);
  const [at, setAt] = useState({ x: 0, y: 0 });
  const [, bump] = useState(0);
  useEffect(() => { document.fonts?.ready.then(() => bump((n) => n + 1)); }, []);   // re-measure once the faces are in (the layout moves)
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

// ── THE INDEX (GazetteerIndex board: Look anything up, G – H on the dictionary page, the browse cards, the rail) ──
const R = (roman, name) => ({ roman, name });
const ROWS = [
  ["graph", R("III"), 1, <>Things joined by {x("edges")}: a map of who links to whom, from roads to friendships to package imports.</>, "ON 2 ROUTES · 6 QUESTIONS"],
  ["greedy algorithm", R("III"), 0, "Take the best-looking step every time and never go back; right for some problems, quietly wrong for others.", "ON 1 ROUTE · 4 QUESTIONS"],
  ["gRPC", R("IV"), 0, <>A way for one program to call a function on another machine as if it were local, over {x("HTTP/2")}.</>, "ON 1 ROUTE · ASKED AT NORTHWIND"],
  ["hash function", R("III"), 1, "Turns any input into a fixed-size number; the same input always gives the same number.", "ON 2 ROUTES · 3 QUESTIONS"],
  ["hash map", R("III"), 1, <>A table that finds any value from its {x("key")} in one step, at any size.</>, "ON 3 ROUTES · 4 QUESTIONS · YOU ARE HERE ON A ROUTE"],
  ["hash set", R("III"), 0, <>A {x("hash map")} with keys and no values: is this thing in the set, yes or no.</>, "ON 1 ROUTE · 2 QUESTIONS"],
  ["hashing (passwords)", R("V"), 0, <>Storing a password as a slow, {x("salted")} hash, so a stolen table can’t be read back.</>, "ON 1 ROUTE · ASKED IN SECURITY ROUNDS"],
  ["heap", R("III"), 2, "A tree that always keeps the smallest (or largest) item on top, ready to take.", "ON 2 ROUTES · 5 QUESTIONS"],
  ["heuristic", R("VIII"), 0, "A rule of thumb that is usually good enough and much faster than being sure.", "ON 1 ROUTE"],
  ["HTTP", R("IV"), 3, "The request-and-response language browsers and servers speak: a verb, a path, headers, a body.", "ON 2 ROUTES · LIT 11-18"],
  ["HTTP/2", R("IV"), 0, "HTTP over one connection with many streams at once, so slow requests stop blocking fast ones.", "ON 1 ROUTE"],
  ["HTTPS", R("IV"), 1, <>HTTP inside {x("TLS")}: the same conversation, encrypted and checked for who is on the other end.</>, "ON 2 ROUTES · 3 QUESTIONS"],
  ["Huffman coding", R("I"), 0, "Give common letters short codes and rare ones long codes, and the whole message shrinks.", "NOT ON A ROUTE YET"],
].map(([word, region, squares, line, meta]) => <DictRow key={word} word={word} href="#top" region={region} regionHref="#top" squares={squares} line={line} meta={meta}/>);
const PLATES = [["I", "Foundations", 132, 9], ["II", "[Part 2 name]", 118, 0], ["III", "Algorithms", 214, 21], ["IV", "Systems & networks", 196, 11], ["V", "Security & money", 140, 0],
  ["VI", "Languages & media", 158, 0], ["VII", "The physical world", 87, 0], ["VIII", "Intelligence", 139, 0]].map(([roman, name, entries, lit]) => ({ roman, name, entries, lit }));
const ROLES = [["Backend engineer", 64, 58], ["Data engineer", 51, 41], ["Frontend engineer", 47, 22], ["ML engineer", 72, 12], ["Site reliability", 55, 30]]
  .map(([name, asks, pct]) => ({ slug: name, name, asks, pct, postings: 0 }));
const STAGE_ROWS = [["start", "Start", "Lowlands", 312, 28], ["build", "Build", "Foothills", 441, 11], ["deepen", "Deepen", "Highlands", 356, 2], ["master", "Master", "Summit", 175, 0]]
  .map(([id, label, band, entries, lit], i) => ({ id, i, label, band, entries, lit }));
const many = (n) => Array.from({ length: n }, (_, i) => i);
const ROUNDS = [["coding", "Coding rounds", "arrays · hash maps · two pointers · graphs", 38], ["design", "System design", "caching · consistent hashing · queues · load balancers", 26],
  ["data", "Data rounds", "joins · window functions · partitions", 19], ["asked", "Asked at companies you applied to", "Kestrel · Northwind · Halcyon — 14 entries", 14]].map(([id, title, sub, n]) => ({ id, title, sub, entries: many(n) }));
const LOOK_GROUPS = [
  { id: "entries", label: "ENTRIES", items: [
    { id: "ch", href: "#top", word: "consistent hashing", match: ["", "consis", "tent hashing"], region: R("IV"), line: "Spread keys over servers so adding one moves the fewest.", squares: 0 },
    { id: "cd", href: "#top", word: "consistency (databases)", match: ["", "consis", "tency (databases)"], region: R("IV"), line: "Whether every reader sees the latest write, and when.", squares: 0 }] },
  { id: "also", label: "ALSO MATCHES", items: [
    { id: "q", href: "#top", kind: "question", kindLabel: "QUESTION", text: "“Spread a cache across 10 servers so adding one moves the fewest keys.”", tail: "→ consistent hashing · MASTER" },
    { id: "r", href: "#top", kind: "route", kindLabel: "ROUTE", text: "System design basics", tail: "· stop 6 of 14" },
    { id: "m", href: "#top", kind: "market", kindLabel: "⇄ MARKET", text: "[N] openings ask for consistent hashing" }] },
];

/** The board's index: the header (the open look-up, Show, Browse by), G – H on the dictionary page, the browse cards, the rail. */
export function GazetteerIndexBoard() {
  const [ref, at] = useFrac();
  return (
    <PlateRoot region="III" className="pl-at-page">
      <div ref={ref} style={at}>
        <div className="pl-gz-page">
          <header className="pl-gz-ihead">
            <span className="pl-gz-k">VOL. I · GAZETTEER · 1,284 ENTRIES · YOU’VE LIT 41</span>
            <h1 className="pl-gz-ihead__title">Look anything up</h1>
            <LookUp value="consis" onChange={() => {}} groups={LOOK_GROUPS}/>
            <ShowBrowse show="all" shows={SHOW} counts={{ all: 1284, due: 6, lit: 41, started: 17 }} browse="az" browses={BROWSE}/>
          </header>
          <div className="pl-gz-cols">
            <div className="pl-gz-main">
              <AzPage letter="H" letters={LETTERS} have={HAVE} range="graph — Huffman coding" cols={[[...ROWS.slice(0, 3), <AzLetter key="H" letter="H" count={214}/>, ...ROWS.slice(3, 6)], ROWS.slice(6)]}
                prev={{ letter: "G", onClick: () => {} }} next={{ letter: "I", onClick: () => {} }}/>
              <GzCard title="BROWSE BY REGION · THE EIGHT PLATES OF VOL. I" right="TAP A PLATE = ITS ENTRIES" id="by-region"><PlateCards regions={PLATES}/></GzCard>
              <GzCard title="BROWSE BY ROLE · WHAT THE MARKET ASKS, AND WHAT’S ON YOUR RÉSUMÉ" right="⇄ THE MARKET · YOUR SURVEY" id="by-role">
                <RoleRows rows={ROLES} signedIn roleHref={() => "#top"} surveyHref={() => "#top"}/>
                <p className="pl-gz-foot">The counts come from the openings on the market this week; the % counts only lit squares.</p>
              </GzCard>
              <GzCard title="BROWSE BY STAGE · ONE SCALE FOR EVERYTHING" right="HEIGHT = THE STAGE" id="by-stage"><StageBands stages={STAGE_ROWS}/></GzCard>
              <GzCard title="BROWSE BY INTERVIEW" split id="by-interview"><InterviewRows rows={ROUNDS}/></GzCard>
            </div>
            <IndexRail>
              <GzCard title="DUE FOR REVIEW · 6" tone="clay" data-gazetteer-due="">
                <p className="pl-gz-rail__lead">Entries you lit a while ago come back so they stay lit.</p>
                <DueRow word="heap" href="#top" region={R("III")} stage="BUILD" when="DUE TODAY"/>
                <DueRow word="TCP handshake" href="#top" region={R("IV")} stage="START" when="DUE TODAY"/>
                <DueRow word="idempotency" href="#top" region={R("IV")} stage="BUILD" when="2 DAYS OVER" over/>
                <DueRow word="binary search" href="#top" region={R("III")} stage="DEEPEN" when="DUE TOMORROW"/>
                <div className="pl-gz-acts"><a className="pl-btn pl-btn--ink" href="#top">Review 4 · about 6 min</a><button type="button" className="pl-btn">Show all 6</button></div>
              </GzCard>
              <GzCard title="START ANYWHERE">
                <div className="pl-gz-doors">
                  <Door kicker="A JOB’S MISSING SKILL" text="Kafka is missing on 3 of your saved openings" href="#top" tone="market"/>
                  <Door kicker="AN INTERVIEW QUESTION" text="“Why is my hash map slow when it’s full?”" href="#top" tone="question"/>
                  <Door kicker="A PLOT ON YOUR SURVEY" text="Networking · 2 of 9 on your résumé" href="#top" tone="route"/>
                  <Door kicker="A PLACE ON THE MAP" text="Region IV · the transport layer" href="#top" tone="place"/>
                </div>
              </GzCard>
              <GzCard title="YOUR ROUTES">
                <RouteRow name="Coding interview patterns" lit={4} total={11} href="#top"/>
                <RouteRow name="Software engineering" lit={12} total={46} href="#top"/>
                <RouteRow name="From silicon to software" lit={19} total={60} href="#top"/>
                <div className="pl-gz-acts pl-gz-acts--tight"><a className="pl-btn" href="#top">All routes →</a></div>
              </GzCard>
              <GzCard title="RECENTLY LOOKED UP">
                <div className="pl-gz-words">{["hash map", "TCP handshake", "idempotency", "load balancer"].map((w) => <WordChip key={w} href="#top">{w}</WordChip>)}</div>
              </GzCard>
            </IndexRail>
          </div>
        </div>
      </div>
    </PlateRoot>
  );
}

// ── A ROUTE (Route board: Coding interview patterns, 11 stops, hash map where you are) ──
const RT = [["array", "I", 0, "walked", 4], ["two pointers", "III", 0, "walked", 3], ["binary search", "III", 1, "elsewhere", 5], ["hash map", "III", 1, "here", 4],
  ["sliding window", "III", 1, "ahead", 3], ["stack", "III", 1, "ahead", 4], ["tree", "III", 2, "ahead", 6], ["heap", "III", 2, "elsewhere", 5], ["graph", "III", 2, "ahead", 6],
  ["dynamic programming", "III", 3, "ahead", 8], ["a mock round", "III", 3, "ahead", 3]];
const STAGE_WORD = ["START", "BUILD", "DEEPEN", "MASTER"], STAGE_ID = ["start", "build", "deepen", "master"];

/** The board's route: the header, the route on the physical map, the stops (hash map open), the rail. */
export function RouteBoard() {
  const [ref, at] = useFrac();
  const mapStops = RT.map(([name, region, stage, state], i) => ({ id: name, name, region, stage, state, href: "#top", round: i === RT.length - 1 }));
  const rows = RT.map(([name, region, stage, state, qs], i) => (
    <StopRow key={name} n={i + 1} word={name} href="#top" region={R(region)} regionHref="#top" stage={STAGE_WORD[stage]} stageId={STAGE_ID[stage]}
      squares={state === "walked" || state === "elsewhere" ? 3 : state === "here" ? 1 : 0} state={state} meta={i === RT.length - 1 ? "45 MIN · 3 QUESTIONS" : `${qs} QUESTIONS`}
      open={state === "here" ? (<>
        <div className="pl-gz-stop__next"><span className="pl-gz-k">UP NEXT IN THIS ENTRY · BUILD</span><span className="pl-gz-stop__q">Find two numbers in a list that add to a target, in one pass.</span>
          <span className="pl-gz-acts"><a className="pl-btn pl-btn--ink" href="#top">Try it</a><a className="pl-btn" href="#top">Open the entry</a></span></div>
        <a className="pl-gz-stop__watch" href="#top"><span className="pl-gz-k">WATCH IT · 58 S</span><span className="pl-gz-stop__wt">Big O, acted out</span><span className="pl-gz-stop__wl">the key “cat” drops into its bucket at beat 4</span></a>
      </>) : null}/>
  ));
  return (
    <PlateRoot region="III" className="pl-at-page">
      <div ref={ref} style={at}>
        <div className="pl-gz-page">
          <RouteHead kicker="ROUTE · 11 STOPS · PL. I → PL. III · LOWLANDS TO SUMMIT" name="Coding interview patterns"
            line={<>4 of 11 stops lit — two of them you lit on other routes. Next: <b>hash map</b>.</>}
            squares={RT.map(([, , , st]) => (st === "here" ? "here" : st === "ahead" ? "ahead" : "lit"))}
            actions={<><a className="pl-btn pl-btn--ink" href="#top">Continue at hash map →</a><a className="pl-btn" href="#top">Show on Your map</a></>}/>
          <section aria-label="The route on the map" className="pl-gz-card">
            <div className="pl-gz-card__strip" data-split=""><span className="pl-gz-k">THE ROUTE ON THE PHYSICAL MAP</span><span className="pl-gz-k pl-gz-k--muted">HEIGHT = STAGE · NO BORDERS ON ATLAS’S MAP</span></div>
            <div style={{ overflowX: "auto" }}><RouteMap stops={mapStops} interchange={{ at: 4, label: "System design basics", href: "#top" }}/></div>
            <RouteLegend/>
          </section>
          <div className="pl-gz-cols">
            <div className="pl-gz-main"><StopsList title="THE STOPS · 11 ENTRIES IN ORDER" stops={rows}/></div>
            <aside aria-label="About this route" className="pl-gz-rail">
              <GzCard title="THIS ROUTE">
                <RouteFacts rows={[["MADE BY", "draft (a starter route)"], ["CROSSES", "Plate I → Plate III"], ["ABOUT", "9 hours of practice, 49 questions"], ["ON IT", "[N] people"]]}/>
                <div className="pl-gz-acts"><button type="button" className="pl-btn">Copy as my route</button><button type="button" className="pl-btn">Leave</button></div>
                <p className="pl-gz-foot">A copy is yours to reorder, add or drop stops. Your progress stays on the entries either way.</p>
              </GzCard>
              <GzCard title="THE STAMP AT THE END" tone="r5"><RouteStamp total={11} logbook={<a href="#top">Logbook</a>}/></GzCard>
              <GzCard title="CHALLENGES OVER THIS ROUTE" right="OFF">
                <div className="pl-gz-chal"><span className="pl-gz-chal__t">Beat the bar</span><span className="pl-gz-chal__s">answer each stop’s BUILD question under the shared bar</span></div>
                <div className="pl-gz-chal"><span className="pl-gz-chal__t">Time attack</span><span className="pl-gz-chal__s">the route’s 11 questions against the clock</span></div>
                <div className="pl-gz-chal"><span className="pl-gz-chal__t">Friday duel</span><span className="pl-gz-chal__s">the same route as one person you follow</span></div>
                <p className="pl-gz-chal__foot">ONLY WITH COMPETE TURNED ON · <a href="#top">SETTINGS</a></p>
              </GzCard>
              <GzCard title="ROUTES THAT CROSS THIS ONE">
                <a href="#top" className="pl-gz-cross"><span className="pl-gz-cross__n">⇄ Software engineering</span><span className="pl-gz-k pl-gz-k--muted">AT HASH MAP · STOP 12 OF 46</span></a>
                <a href="#top" className="pl-gz-cross"><span className="pl-gz-cross__n">⇄ System design basics</span><span className="pl-gz-k pl-gz-k--muted">AT SLIDING WINDOW → CONSISTENT HASHING</span></a>
                <a href="#top" className="pl-gz-cross"><span className="pl-gz-cross__n">⇄ From silicon to software</span><span className="pl-gz-k pl-gz-k--muted">AT ARRAY · STOP 3 OF 60</span></a>
              </GzCard>
            </aside>
          </div>
        </div>
      </div>
    </PlateRoot>
  );
}

/** The Route board's *another kind*: a project route ending in a build, drawn at the board element's width (#w / #ox / #oy). */
export function ProjectRouteBoard() {
  const q = new URLSearchParams((globalThis.location?.hash || "").slice(1));
  const stops = [["hash map", "III", true], ["HTTP", "IV"], ["REST API", "IV"], ["database index", "IV"], ["hashing (passwords)", "V"], ["rate limiting", "V"]]
    .map(([name, region, lit]) => ({ id: name, name, region, lit: !!lit }));
  return (
    <PlateRoot>
      <div style={{ width: Number(q.get("w")) || 1060, marginLeft: Number(q.get("ox")) || 0, marginTop: Number(q.get("oy")) || 0, lineHeight: 0 }}>
        <ProjectRoute stops={stops} build={{ title: "build it", line: "a URL shortener" }}/>
      </div>
    </PlateRoot>
  );
}

export const GAZETTEER_FIXTURES = { GazetteerEntryBoard, GazetteerIndexBoard, RouteBoard, ProjectRouteBoard };
