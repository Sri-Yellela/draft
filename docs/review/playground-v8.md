# Playground review — problems v8 (scenario format)

> concurrency on an explicit scheduler — who may proceed, who waits. Every JS and Python solution passes every test (`node scripts/playground/checkProblems.mjs`); approved by the agent after the checks — un-approve in content/playground/approvals.json.

## 167. Stages in order — easy · concurrency + designing-data-structures

_Covers: print-in-order, print-foobar-alternately, print-zero-even-odd, fizz-buzz-multithreaded, traffic-light-controlled-intersection_

**Scenario.** A deployment runs `n` stages on separate workers — build, test, release … — and the workers can turn up in any order. A stage may only run after every earlier stage has run. When a stage's worker turns up too early it waits; when the stage before it finishes, it goes at once (and so may the next, if it's already waiting).

**Task.** Build `Stages(n)`: `arrive(step)` (1 … n, each once) returns the list of stages that run right now, in order — possibly empty (this worker waits), possibly several (it unblocks waiting workers).

**Learn.** Ordering work across threads is a chain of signals: each stage waits on the event 'the one before me is done' (a semaphore or latch per gap), and finishing a stage releases the next.

**Used.** CI pipelines, database migrations in order, staged rollouts, and any producer → consumer hand-off between threads.

**Foundations.** Each stage k waits on a semaphore S_k (initially 0); stage k − 1 releases S_k when it finishes. Arrival order then cannot change the run order, only when each stage starts.

Walk: Mark waiting, then run every ready successor (O(n) total) · 4 tests

## 168. Two and one make water — medium · concurrency + queues-and-ring-buffers

_Covers: building-h2o, the-dining-philosophers_

**Scenario.** A chemistry simulation runs each atom on its own thread. Hydrogen and oxygen threads arrive in any order; a water molecule forms only when two hydrogens and one oxygen are all waiting, and then exactly those three leave together. Nobody else may join a molecule that's forming.

**Task.** Build `Bonds()`: `arrive(atom)` (`"H"` or `"O"`) returns `"HHO"` if this arrival completes a molecule (the two earliest waiting H and the earliest waiting O leave), else `""` (it waits).

**Learn.** Grouping threads into fixed-size teams uses counting: semaphores limit how many of each kind may enter, and a barrier releases a full team together.

**Used.** Batching requests into fixed-size jobs, matchmaking (two of one role, one of another), and resource pooling in game servers.

**Foundations.** Invariant: at most one molecule is forming at a time and it holds exactly 2 H and 1 O; FIFO queues per kind make it starvation-free — the earliest waiting atoms always go first.

Walk: Waiting counts per kind, release when 2 + 1 (O(1)) · 4 tests

## 169. A queue that makes you wait — hard · concurrency + queues-and-ring-buffers + designing-data-structures

_Covers: design-bounded-blocking-queue, web-crawler-multithreaded_

**Scenario.** An image pipeline has producers that put jobs on a shared queue and consumers that take them. The queue holds at most `cap` jobs: a producer that finds it full waits until there is room; a consumer that finds it empty waits until a job arrives. Waiting producers and consumers are served first come, first served.

**Task.** Build `WaitingQueue(cap)`: `put(x)` returns `true` if job `x` is in the queue (or handed to a waiting consumer) by the end of the call, `false` if its producer must wait. `take()` returns the job this consumer gets during the call, or `null` if it must wait. A waiting producer's job enters as soon as there is room; a waiting consumer gets the next job that becomes available — before anyone who arrives later.

**Learn.** A bounded blocking queue is the classic producer–consumer monitor: one lock, a 'not full' condition producers wait on, a 'not empty' condition consumers wait on, and FIFO wake-ups for fairness.

**Used.** Work queues in thread pools and web servers, back-pressure in streaming systems (Kafka consumers, Go channels), and job schedulers.

**Foundations.** Invariant: 0 ≤ queued ≤ cap, and nobody waits when they could proceed — a consumer waits only while the queue is empty, a producer only while it's full. Each job moves at most twice, so settling is O(1) amortised.

Walk: Three FIFO lines and a settle loop (O(1) amortised) · 4 tests
