// ⭐ 47q · D204 — THE COURSES' F5 BUILD PAGE: the real LessonView (pages/atlas/AtlasCourses.jsx) drawn with the approved
// AtlasLesson board's own example data (step 5 of 7 of "Putting a key away": "dog" about to drop into the slot "cat" holds),
// so each part's pair in scripts/d196Regress.mjs compares the build with the board (D196: ≤ 2 %).
import { MemoryRouter } from "react-router-dom";
import PlateRoot from "./PlateRoot.jsx";
import { LessonView } from "../pages/atlas/AtlasCourses.jsx";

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

export const COURSE_FIXTURES = { LessonBoard };
