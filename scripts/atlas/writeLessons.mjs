// ⭐ 47s coverage run (12-02) — merges written lesson steps (scripts/atlas/lessons*.mjs, each exporting LESSONS = { lessonId: steps })
// into a course file: only lessons whose `steps` are still empty are filled, so a written lesson is never overwritten. The file
// keeps its 2-space JSON and its line endings. Then run: node scripts/atlas/checkCourses.mjs
// Usage: node scripts/atlas/writeLessons.mjs <course-id> <lessons module> [--replace]
// --replace: also rewrite lessons this module covers that already have steps (for revising a module's own lessons).
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const [course, mod] = process.argv.slice(2).filter((a) => !a.startsWith("--")), replace = process.argv.includes("--replace");
if (!course || !mod) { console.error("usage: writeLessons.mjs <course-id> <lessons module>"); process.exit(2); }
const { LESSONS } = await import(pathToFileURL(path.resolve(mod)).href);
const file = path.resolve(`content/atlas/courses/${course}.json`), raw = fs.readFileSync(file, "utf8"), crlf = raw.includes("\r\n"), c = JSON.parse(raw);
const lessons = new Map(c.sections.flatMap((s) => s.lessons).map((l) => [l.id, l]));
let filled = 0;
for (const [id, steps] of Object.entries(LESSONS)) {
  const l = lessons.get(id);
  if (!l) throw new Error(`${course}: no lesson ${id}`);
  if (l.steps.length && !replace) continue;
  l.steps = steps; filled++;
}
const out = JSON.stringify(c, null, 2) + "\n";
fs.writeFileSync(file, crlf ? out.split("\n").join("\r\n") : out);
console.log(`${course}: ${filled} lessons written`);
