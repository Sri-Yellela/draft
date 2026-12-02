// ⭐ 47s coverage run (12-02) · Behavioural interviews: your stories — the 3 lessons that were outline-only. The D204 format;
// each recap says where it's used and names its foundations (the 12-01 format). Draft's own words — no model (D190). The stories
// are illustrations with synthetic details — never a real person's.
const S = (title, tag, say, scene, lines, lit) => ({ title, tag, say: [].concat(say), scene, code: { lines, lit } });
const arr = (items, lit = [], pointers = {}, kicker) => ({ primitive: "array", state: { items, lit, pointers, ...(kicker ? { kicker } : {}) } });

export const LESSONS = {
  "two-minute-versions": (() => { const c = ["situation: 1–2 sentences", "task: your part, 1 sentence", "action: 3–4 sentences, 'I', the decisions", "result: a number, and what you learned"]; return [
    S("The five-minute ramble", "setup", ["'Tell me about a hard project' — and five minutes later the answer is still describing the company's org chart. The interviewer stopped listening at minute two."], arr(["context", "context", "context", "action", "result?"], [0, 1, 2], {}, "Most of the time on the set-up"), c, [1]),
    S("Spend the time on the action", "idea", ["Give the situation and task in about 20 seconds, the actions in about a minute, the result in 20 seconds. The action is what's being assessed."], arr(["S", "T", "A", "A", "A", "R"], [2, 3, 4], {}, "Weighted to the action"), c, [3]),
    S("End on a number", "step", ["'Checkout errors fell from 4 % to 0.5 %, and I learned to stage risky changes behind a flag.' A result and a lesson make the story land."], arr(["S", "T", "A", "A", "A", "R"], [5], {}, "Result + learning"), c, [4]),
    S("Where it's used", "recap", ["Every behavioural round, and status updates at work: say the point first, the detail on request.", "Foundations: working memory is limited — a fixed shape (STAR) and a time budget keep the listener with you."], arr(["S", "T", "A", "R"], [0, 1, 2, 3]), c, [1, 2, 3, 4]),
  ]; })(),
  "the-failure-story": (() => { const c = ["what went wrong — plainly, your part in it", "what you did when you noticed", "what changed after (a process, a habit)", "evidence it worked"]; return [
    S("'Tell me about a time you failed'", "setup", ["The worst answers pick a fake failure ('I work too hard') or blame someone else. Both tell the interviewer you don't learn."], arr(["fake", "blame", "real + learned"], [2], {}, "Pick a real one"), c, [1]),
    S("Own your part", "idea", ["Example (synthetic): 'I shipped a migration without a rollback plan; it locked the orders table for 12 minutes on a Monday morning.' Say it plainly."], arr(["what happened", "my part"], [1], {}, "Plain and specific"), c, [1]),
    S("Show the change", "step", ["'I restored service, wrote the incident review, and since then every migration ships with a tested rollback — the last 30 ran clean.' The change is the point of the story."], arr(["what happened", "my part", "what I did", "what changed", "evidence"], [3, 4]), c, [2, 3, 4]),
    S("Where it's used", "recap", ["Failure and 'biggest mistake' questions, leadership principles like ownership and learning, and real incident reviews.", "Foundations: blameless post-mortems — focusing on systems and habits, not fault, is what turns a mistake into a lasting fix."], arr(["owned", "fixed", "changed", "proved"], [0, 1, 2, 3]), c, [1, 2, 3, 4]),
  ]; })(),
  "the-conflict-story": (() => { const c = ["the disagreement: about what, with whom (no villains)", "how you understood their view", "how you decided: data, a test, an escalation", "the outcome and the relationship after"]; return [
    S("'Tell me about a disagreement'", "setup", ["The question isn't whether you were right — it's how you work with someone who sees it differently."], arr(["me vs them", "us vs the problem"], [1], {}, "Frame it as a shared problem"), c, [1]),
    S("Understand their view first", "idea", ["Example (synthetic): a designer wanted a full redesign; I wanted a small fix first. I asked what they were seeing — users dropping off at one step, which I'd missed."], arr(["their view", "my view", "the shared goal"], [0, 2], {}, "Same goal, different routes"), c, [2]),
    S("Decide with evidence", "step", ["We agreed to test both on 10 % of traffic for two weeks; the redesign won on completion, so we shipped it — and I said so."], arr(["their view", "my view", "test", "decision"], [2, 3], {}, "A test settled it"), c, [3, 4]),
    S("Where it's used", "recap", ["Conflict and 'disagree and commit' questions, and every real cross-team decision.", "Foundations: separate people from the problem and decide on criteria both accept — the core of principled negotiation."], arr(["listen", "shared goal", "evidence", "commit"], [0, 1, 2, 3]), c, [1, 2, 3, 4]),
  ]; })(),
};
