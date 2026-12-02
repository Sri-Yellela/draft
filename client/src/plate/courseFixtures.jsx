// ⭐ 47q · D204 — THE COURSES' F5 BUILD PAGE: the real LessonView (pages/atlas/AtlasCourses.jsx) drawn with the approved
// AtlasLesson board's own example data (step 5 of 7 of "Putting a key away": "dog" about to drop into the slot "cat" holds),
// so each part's pair in scripts/d196Regress.mjs compares the build with the board (D196: ≤ 2 %).
import { MemoryRouter } from "react-router-dom";
import PlateRoot from "./PlateRoot.jsx";
import { LessonView, CourseView } from "../pages/atlas/AtlasCourses.jsx";

const SECTIONS = [["Foundations", 4, 4], ["Arrays and strings", 6, 10], ["Linked lists", 0, 6], ["Stacks and queues", 2, 7], ["Hashing", 1, 5], ["Trees", 0, 8], ["Heaps", 0, 6], ["Graphs", 0, 13], ["Sorting and searching", 0, 8], ["Greedy choices", 0, 3], ["Backtracking", 0, 4], ["Dynamic programming", 0, 8]];
const HASHING = ["How a table finds anything", "Putting a key away", "Two sums in one pass", "Counting with a table", "Sets: keys with no values"];
const OUTLINE = {
  id: "data-structures-and-algorithms", title: "Data structures and algorithms", total: 82,
  sections: SECTIONS.map(([title, done, all], i) => ({ n: i + 1, title, done, total: all,
    lessons: Array.from({ length: all }, (_, k) => ({ id: i === 4 ? HASHING[k].toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "") : `s${i}-l${k}`, title: i === 4 ? HASHING[k] : `Lesson ${k + 1}`, done: k < done })) })),
};
const STEPS = [["The table", "SETUP"], ["Turn the key into a number", "HASH"], ["Fold it into a slot", "FOLD"], ["Put it away", "PLACE"], ["Two keys, one slot", "COLLISION"], ["Chain them", "FIX"], ["Find it again", "RESULT"]];
const STATE = { size: 8, keys: [{ key: "cat", slot: 3 }, { key: "dog", slot: 3, hover: true }], tag: "\"dog\" → 59 → SLOT 3" };
const CODE = ["put(key, value):", "  n = hash(key)", "  slot = n mod size", "  if table[slot] is empty:", "    table[slot] = (key, value)", "  else:                     // a collision", "    chain (key, value) onto table[slot]"];
const LESSON = {
  course: { id: "data-structures-and-algorithms", title: "Data structures and algorithms", region: "III" },
  section: { n: 5, id: "hashing", title: "Hashing" },
  lesson: { id: "putting-a-key-away", title: "Putting a key away", minutes: 6, teaches: ["hash map", "hash function", "collision"].map((w) => w.replace(/ /g, "-")), playground: [],
    steps: STEPS.map(([title, tag]) => ({ title, tag, say: ["…"], scene: { primitive: "slots", state: STATE }, code: { lines: CODE, lit: [4, 6] } })) },
  prev: { id: "how-a-table-finds-anything", title: "How a table finds anything", ready: true },
  next: { id: "two-sums-in-one-pass", title: "Two sums in one pass", ready: true, steps: 6 },
  // ⭐ 47s: the server's teachLinks — every board word has a page here, so the board draws as approved
  teachLinks: { "hash-map": "hash-map", "hash-function": "hash-function", collision: "collision" },
  practice: { href: "/app/playground/pair-sum-target", title: "Pair to target", line: "Easy · uses exactly this lookup" },
};
LESSON.lesson.steps[4] = { ...LESSON.lesson.steps[4],
  say: ["“dog” turns into 59, and 59 folds into slot 3 — the slot “cat” already holds. Two different keys, one slot: that’s a collision.",
    "It isn’t a mistake. With more keys than slots it’s certain; the table only has to decide what to do when it happens."],
  callout: { kicker: "HOW OFTEN", text: "With 8 slots, the 4th key already has better-than-even odds of landing on a taken slot." } };
const noop = () => {};

export function LessonBoard() {
  return (
    <MemoryRouter>
      <PlateRoot className="co-page co-page--lesson" data-region="III">
        <LessonView base="/app/atlas" data={LESSON} outline={OUTLINE} i={4} onStep={noop} onBack={noop} onNextLesson={noop}/>
      </PlateRoot>
    </MemoryRouter>
  );
}


// ── the contents (AtlasCourse): the board's twelve sections, Hashing open at "Putting a key away", step 5 of 7 ──
const LINES = ["How work grows with the input; memory and pointers; recursion.", "Two pointers, sliding windows, prefix sums, in-place moves.", "Nodes and next pointers; reversing, merging, finding the middle.", "Last in first out, first in first out, and the monotonic stack.", "Turning a key into a slot: lookups, counting, sets, collisions.", "Roots and children; walks in every order; binary search trees.", "The smallest on top, always; the top k; merging sorted streams.", "Things joined by edges; breadth and depth first; shortest paths.", "Merge, quick and counting sorts; binary search on anything.", "Take the best step now — when that's right and when it isn't.", "Choose, explore, un-choose: permutations, subsets, N-queens.", "Remember the answers to smaller questions; tables and choices."];
const MINUTES = [30, 70, 40, 45, 35, 60, 40, 95, 55, 25, 35, 70];
const H5 = [["How a table finds anything", 6, 8, "walked"], ["Putting a key away", 7, 8, "here"], ["Two sums in one pass", 6, 7, "ahead"], ["Counting with a table", 5, 6, "ahead"], ["Sets: keys with no values", 5, 6, "ahead"]];
const CONTENTS = {
  id: "data-structures-and-algorithms", title: "Data structures and algorithms", total: 82, done: 13,
  line: "Every idea the coding rounds lean on, one short lesson at a time: a drawing that changes one thing per step, the words for it, and the code that does it.",
  sections: SECTIONS.map(([title, done, all], i) => ({ n: i + 1, id: `s${i + 1}`, title, line: LINES[i], done, total: all,
    lessons: i === 4 ? H5.map(([t, steps, minutes, st], k) => ({ id: t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, ""), title: t, steps, minutes, done: st === "walked", step: st === "here" ? 5 : 0, teaches: [] }))
      : Array.from({ length: all }, (_, k) => ({ id: `s${i}-l${k}`, title: `Lesson ${k + 1}`, steps: 5, minutes: k ? Math.floor(MINUTES[i] / all) : MINUTES[i] - Math.floor(MINUTES[i] / all) * (all - 1), done: k < done, step: 0, teaches: [] })) })),
};
const PLACE = { s: CONTENTS.sections[4], l: CONTENTS.sections[4].lessons[1], nextUp: "two keys, one slot — a collision." };
const WORDS = ["hash-map", "two-pointers", "stack", "binary-search", "heap", "graph", ...Array.from({ length: 58 }, (_, i) => `w${i}`)];
const OTHERS = [{ id: "from-silicon-to-software", title: "From silicon to software", sections: Array.from({ length: 8 }), total: 108, plates: "PL. I → VIII" }];
const PRACTICE = [{ id: "pair-to-target", title: "Pair to target", difficulty: "easy", status: "attempted" }, { id: "group-the-anagrams", title: "Group the anagrams", difficulty: "medium", status: null }];

export function CourseBoard() {
  return (
    <MemoryRouter>
      <PlateRoot className="co-page" data-region="III">
        <CourseView base="/app/atlas" c={CONTENTS} place={PLACE} open={5} onToggle={noop} practice={PRACTICE} words={WORDS} others={OTHERS} links={Object.fromEntries(WORDS.map((w) => [w, w]))}/>
      </PlateRoot>
    </MemoryRouter>
  );
}
export const COURSE_FIXTURES = { LessonBoard, CourseBoard };
