// ⭐ 47s P4 · batch v8 — CONCURRENCY, the last course-only concept (docs/COVERAGE.md §6: 9 references). The runner is single-
// threaded, so each item models the coordination on an explicit scheduler: threads "arrive" in an order the test chooses, and the
// structure decides who may proceed now and who waits — exactly what locks, semaphores and condition variables decide. Real
// threads are a course's. The owner's 12-01 format, draft's own words; no LeetCode text; no model (D190). Every answer comes
// from a slow reference class through `designCase`.
const W = (name, time, line = "") => ({ name, time, line });
const T = (learn, realWorld, foundations) => ({ learn, realWorld: [realWorld], foundations });

function designCase(Make, ops, args) {
  let o = null;
  const expected = ops.map((op, i) => {
    if (i === 0) { o = new Make(...args[0]); return null; }
    const r = o[op](...args[i]);
    return r === undefined ? null : r;
  });
  return { ops, args, expected };
}
// slow references: keep every waiting arrival in a list and re-scan it after each event
class SlowStages {
  constructor(n) { this.n = n; this.done = 0; this.waiting = []; }
  arrive(step) { this.waiting.push(step); const out = []; for (let moved = true; moved; ) { moved = false; const i = this.waiting.indexOf(this.done + 1); if (i >= 0) { this.waiting.splice(i, 1); this.done++; out.push(this.done); moved = true; } } return out; }
}
class SlowBonds {
  constructor() { this.q = []; }
  arrive(atom) { this.q.push(atom); const h = this.q.filter((a) => a === "H").length, o = this.q.filter((a) => a === "O").length; if (h >= 2 && o >= 1) { let hs = 0, os = 0; this.q = this.q.filter((a) => (a === "H" && hs < 2 ? (hs++, false) : a === "O" && os < 1 ? (os++, false) : true)); return "HHO"; } return ""; }
}
class SlowQueue {
  constructor(cap) { this.cap = cap; this.items = []; this.producers = []; this.waiting = []; this.got = {}; this.next = 0; }
  settle() { for (let moved = true; moved; ) { moved = false; if (this.waiting.length && this.items.length) { this.got[this.waiting.shift()] = this.items.shift(); moved = true; } if (this.producers.length && this.items.length < this.cap) { this.items.push(this.producers.shift()); moved = true; } } }
  put(x) { this.producers.push(x); this.settle(); return this.producers.indexOf(x) === -1; }
  take() { const t = this.next++; this.waiting.push(t); this.settle(); return t in this.got ? this.got[t] : null; }
}

export const PROBLEMS_I = [
  { id: "stages-in-order", title: "Stages in order", aka: "Print in Order", lc: "print-in-order", diff: "easy",
    pattern: "concurrency", concepts: ["concurrency", "designing-data-structures"], covers: ["print-in-order", "print-foobar-alternately", "print-zero-even-odd", "fizz-buzz-multithreaded", "traffic-light-controlled-intersection"], kind: "design", fn: "Stages",
    scenario: ["A deployment runs `n` stages on separate workers — build, test, release … — and the workers can turn up in any order. A stage may only run after every earlier stage has run. When a stage's worker turns up too early it waits; when the stage before it finishes, it goes at once (and so may the next, if it's already waiting)."],
    statement: ["Build `Stages(n)`: `arrive(step)` (1 … n, each once) returns the list of stages that run right now, in order — possibly empty (this worker waits), possibly several (it unblocks waiting workers)."],
    constraints: ["1 ≤ n ≤ 10⁴"],
    starterJs: "class Stages {\n  constructor(n) {\n  }\n  arrive(step) {}\n}\n", starterPy: "class Stages:\n    def __init__(self, n):\n        pass\n    def arrive(self, step): pass\n",
    explain: ["Stage 2 waits; stage 1 runs and releases 2; then 3 runs.", "In order, each runs as it arrives."],
    tests: [
      designCase(SlowStages, ["Stages", "arrive", "arrive", "arrive"], [[3], [2], [1], [3]]),
      designCase(SlowStages, ["Stages", "arrive", "arrive", "arrive"], [[3], [1], [2], [3]]),
      designCase(SlowStages, ["Stages", "arrive", "arrive", "arrive", "arrive", "arrive"], [[5], [5], [3], [4], [2], [1]]),
      designCase(SlowStages, ["Stages", "arrive"], [[1], [1]]),
    ],
    idea: ["Keep the number of the last stage run and a 'waiting' flag per stage. An arriving stage is marked waiting; then, while the next stage is waiting, run it. That loop is exactly a chain of signals: finishing stage k signals stage k + 1."],
    time: "O(1) amortised per arrival", space: "O(n)", walk: [W("Mark waiting, then run every ready successor", "O(n) total")],
    teach: T("Ordering work across threads is a chain of signals: each stage waits on the event 'the one before me is done' (a semaphore or latch per gap), and finishing a stage releases the next.", "CI pipelines, database migrations in order, staged rollouts, and any producer → consumer hand-off between threads.", "Each stage k waits on a semaphore S_k (initially 0); stage k − 1 releases S_k when it finishes. Arrival order then cannot change the run order, only when each stage starts."),
    js: `class Stages {
  constructor(n) { this.done = 0; this.waiting = new Array(n + 2).fill(false); }
  arrive(step) {
    this.waiting[step] = true;
    const ran = [];
    while (this.waiting[this.done + 1]) { this.done++; this.waiting[this.done] = false; ran.push(this.done); }
    return ran;
  }
}`,
    py: `class Stages:
    def __init__(self, n):
        self.done = 0
        self.waiting = [False] * (n + 2)
    def arrive(self, step):
        self.waiting[step] = True
        ran = []
        while self.waiting[self.done + 1]:
            self.done += 1
            self.waiting[self.done] = False
            ran.append(self.done)
        return ran` },

  { id: "two-and-one-make-water", title: "Two and one make water", aka: "Building H2O", lc: "building-h2o", diff: "medium",
    pattern: "concurrency", concepts: ["concurrency", "queues-and-ring-buffers"], covers: ["building-h2o", "the-dining-philosophers"], kind: "design", fn: "Bonds",
    scenario: ["A chemistry simulation runs each atom on its own thread. Hydrogen and oxygen threads arrive in any order; a water molecule forms only when two hydrogens and one oxygen are all waiting, and then exactly those three leave together. Nobody else may join a molecule that's forming."],
    statement: ["Build `Bonds()`: `arrive(atom)` (`\"H\"` or `\"O\"`) returns `\"HHO\"` if this arrival completes a molecule (the two earliest waiting H and the earliest waiting O leave), else `\"\"` (it waits)."],
    constraints: ["at most 3 · 10⁴ arrivals"],
    starterJs: "class Bonds {\n  constructor() {\n  }\n  arrive(atom) {}\n}\n", starterPy: "class Bonds:\n    def __init__(self):\n        pass\n    def arrive(self, atom): pass\n",
    explain: ["The third atom completes the molecule.", "Three oxygens wait for hydrogens."],
    tests: [
      designCase(SlowBonds, ["Bonds", "arrive", "arrive", "arrive"], [[], ["H"], ["O"], ["H"]]),
      designCase(SlowBonds, ["Bonds", "arrive", "arrive", "arrive", "arrive", "arrive"], [[], ["O"], ["O"], ["O"], ["H"], ["H"]]),
      designCase(SlowBonds, ["Bonds", "arrive", "arrive", "arrive", "arrive", "arrive", "arrive"], [[], ["H"], ["H"], ["H"], ["H"], ["O"], ["O"]]),
      designCase(SlowBonds, ["Bonds", "arrive", "arrive", "arrive", "arrive", "arrive", "arrive", "arrive"], [[], ["O"], ["H"], ["O"], ["H"], ["H"], ["H"], ["O"]]),
    ],
    idea: ["Count the waiting atoms of each kind (two queues, really — earliest first). After each arrival, if there are at least two H and one O, a molecule forms: take two H and one O off the fronts and report it. In a threaded version, two semaphores (H: 2 permits, O: 1) plus a barrier of 3 do the same."],
    time: "O(1) per arrival", space: "O(waiting atoms)", walk: [W("Waiting counts per kind, release when 2 + 1", "O(1)")],
    teach: T("Grouping threads into fixed-size teams uses counting: semaphores limit how many of each kind may enter, and a barrier releases a full team together.", "Batching requests into fixed-size jobs, matchmaking (two of one role, one of another), and resource pooling in game servers.", "Invariant: at most one molecule is forming at a time and it holds exactly 2 H and 1 O; FIFO queues per kind make it starvation-free — the earliest waiting atoms always go first."),
    js: `class Bonds {
  constructor() { this.h = 0; this.o = 0; }
  arrive(atom) {
    if (atom === "H") this.h++; else this.o++;
    if (this.h >= 2 && this.o >= 1) { this.h -= 2; this.o -= 1; return "HHO"; }
    return "";
  }
}`,
    py: `class Bonds:
    def __init__(self):
        self.h = self.o = 0
    def arrive(self, atom):
        if atom == "H":
            self.h += 1
        else:
            self.o += 1
        if self.h >= 2 and self.o >= 1:
            self.h -= 2
            self.o -= 1
            return "HHO"
        return ""` },

  { id: "a-queue-that-makes-you-wait", title: "A queue that makes you wait", aka: "Design Bounded Blocking Queue", lc: "design-bounded-blocking-queue", diff: "hard",
    pattern: "concurrency", concepts: ["concurrency", "queues-and-ring-buffers", "designing-data-structures"], covers: ["design-bounded-blocking-queue", "web-crawler-multithreaded"], kind: "design", fn: "WaitingQueue",
    scenario: ["An image pipeline has producers that put jobs on a shared queue and consumers that take them. The queue holds at most `cap` jobs: a producer that finds it full waits until there is room; a consumer that finds it empty waits until a job arrives. Waiting producers and consumers are served first come, first served."],
    statement: ["Build `WaitingQueue(cap)`: `put(x)` returns `true` if job `x` is in the queue (or handed to a waiting consumer) by the end of the call, `false` if its producer must wait. `take()` returns the job this consumer gets during the call, or `null` if it must wait. A waiting producer's job enters as soon as there is room; a waiting consumer gets the next job that becomes available — before anyone who arrives later."],
    constraints: ["1 ≤ cap ≤ 30", "at most 10⁴ calls", "job values distinct"],
    starterJs: "class WaitingQueue {\n  constructor(cap) {\n  }\n  put(x) {}\n  take() {}\n}\n", starterPy: "class WaitingQueue:\n    def __init__(self, cap):\n        pass\n    def put(self, x): pass\n    def take(self): pass\n",
    explain: ["Capacity 1: the second put waits until a take makes room.", "A consumer that came first gets the next job."],
    tests: [
      designCase(SlowQueue, ["WaitingQueue", "put", "put", "take", "take", "take"], [[1], [1], [2], [], [], []]),
      designCase(SlowQueue, ["WaitingQueue", "take", "put", "take", "put", "put"], [[2], [], [7], [], [8], [9]]),
      designCase(SlowQueue, ["WaitingQueue", "put", "put", "put", "take", "take", "take", "take"], [[2], [1], [2], [3], [], [], [], []]),
      designCase(SlowQueue, ["WaitingQueue", "take", "take", "put", "put", "put", "take"], [[1], [], [], [5], [6], [7], []]),
    ],
    idea: ["Keep three FIFO lines: the jobs in the queue, the jobs of producers who are waiting, and the consumers who are waiting (each with a ticket). After every call, settle: while a consumer waits and a job is queued, hand it to the consumer at the front; while a producer waits and there is room, move its job in. Repeat until nothing moves. In a threaded version, a lock plus two condition variables (not-full, not-empty) do exactly this."],
    time: "O(1) amortised per call", space: "O(cap + waiting)", walk: [W("Three FIFO lines and a settle loop", "O(1) amortised")],
    teach: T("A bounded blocking queue is the classic producer–consumer monitor: one lock, a 'not full' condition producers wait on, a 'not empty' condition consumers wait on, and FIFO wake-ups for fairness.", "Work queues in thread pools and web servers, back-pressure in streaming systems (Kafka consumers, Go channels), and job schedulers.", "Invariant: 0 ≤ queued ≤ cap, and nobody waits when they could proceed — a consumer waits only while the queue is empty, a producer only while it's full. Each job moves at most twice, so settling is O(1) amortised."),
    js: `class WaitingQueue {
  constructor(cap) { this.cap = cap; this.items = []; this.producers = []; this.waiting = []; this.got = new Map(); this.ticket = 0; }
  settle() {
    for (let moved = true; moved; ) {
      moved = false;
      if (this.waiting.length && this.items.length) { this.got.set(this.waiting.shift(), this.items.shift()); moved = true; }
      if (this.producers.length && this.items.length < this.cap) { this.items.push(this.producers.shift()); moved = true; }
    }
  }
  put(x) { this.producers.push(x); this.settle(); return !this.producers.includes(x); }
  take() {
    const me = this.ticket++;                 // this consumer's place in the waiting line
    this.waiting.push(me);
    this.settle();
    return this.got.has(me) ? this.got.get(me) : null;
  }
}`,
    py: `from collections import deque

class WaitingQueue:
    def __init__(self, cap):
        self.cap, self.items, self.producers, self.waiting, self.got, self.ticket = cap, deque(), deque(), deque(), {}, 0
    def _settle(self):
        moved = True
        while moved:
            moved = False
            if self.waiting and self.items:
                self.got[self.waiting.popleft()] = self.items.popleft()
                moved = True
            if self.producers and len(self.items) < self.cap:
                self.items.append(self.producers.popleft())
                moved = True
    def put(self, x):
        self.producers.append(x)
        self._settle()
        return x not in self.producers
    def take(self):
        me = self.ticket
        self.ticket += 1
        self.waiting.append(me)
        self._settle()
        return self.got.get(me)` },
];
