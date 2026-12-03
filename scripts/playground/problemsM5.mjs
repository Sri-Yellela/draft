// Playground batch v12 · M5 — coding practice for Volume I's intelligence lessons (s8 linear algebra, h1 optimisation, ml1 classical
// ML, s11 attention, z2 retrieval, ml3 reinforcement learning). Draft's own words; no LeetCode text; no model at runtime (D190).
// Every answer comes from a slow `oracle` written a different way (closed forms, composed matrices, repeated selection).
const W = (name, time, line = "") => ({ name, time, line });
const T = (learn, realWorld, foundations) => ({ learn, realWorld: [realWorld], foundations });
// Round half up to 4 decimals, the same float steps in JS and Python (Python's helper also turns 2.0 into 2 so JSON matches).
const r4 = (v) => Math.round(v * 1e4) / 1e4;

export const PROBLEMS_M5 = [
  { id: "shear-then-rotate-the-sprite", title: "Shear, then rotate, the sprite", aka: "a relative of Sparse Matrix Multiplication (matrix × vector)", lc: "sparse-matrix-multiplication", diff: "easy",
    pattern: "math-and-geometry", concepts: ["math-and-geometry", "matrix-and-grids"], covers: ["sparse-matrix-multiplication", "rotate-image", "transpose-matrix"],
    scenario: ["A 2-D game engine moves a sprite's corner points through a list of 2×2 integer transforms — a shear `[[1, 1], [0, 1]]`, a quarter turn `[[0, -1], [1, 0]]`, a mirror `[[-1, 0], [0, 1]]` — applying the first transform first. A matrix `[[a, b], [c, d]]` sends the point (x, y) to (a·x + b·y, c·x + d·y)."],
    statement: ["Write `applyTransforms(points, mats)`: `points` is a list of `[x, y]`, `mats` a list of 2×2 matrices `[[a, b], [c, d]]`. Return every point after all the transforms, in the same order (no transforms: the points unchanged)."],
    constraints: ["0 ≤ points.length ≤ 10⁴", "0 ≤ mats.length ≤ 50", "entries are small integers (every result fits a 32-bit integer)"], fn: "applyTransforms", params: ["points", "mats"],
    explain: ["Shear (1, 2) → (3, 2), then the quarter turn → (−2, 3).", "No transforms: the point stays where it is."],
    tests: [{ args: [[[1, 2]], [[[1, 1], [0, 1]], [[0, -1], [1, 0]]]] }, { args: [[[5, -7]], []] },
      { args: [[[1, 0], [0, 1], [2, 3]], [[[0, -1], [1, 0]], [[0, -1], [1, 0]], [[0, -1], [1, 0]], [[0, -1], [1, 0]]]] },
      { args: [[[1, 1], [-2, 4]], [[[2, 0], [0, 3]], [[-1, 0], [0, 1]]]] }, { args: [[], [[[1, 2], [3, 4]]]] },
      { args: [[[3, -1], [0, 0]], [[[1, 2], [3, 4]], [[0, 1], [1, 0]], [[1, -1], [0, 1]]]] }],
    oracle: (points, mats) => {
      // Compose first: M = M_k · … · M_1, then apply the single matrix to each point.
      let M = [[1, 0], [0, 1]];
      for (const A of mats) M = [[A[0][0] * M[0][0] + A[0][1] * M[1][0], A[0][0] * M[0][1] + A[0][1] * M[1][1]], [A[1][0] * M[0][0] + A[1][1] * M[1][0], A[1][0] * M[0][1] + A[1][1] * M[1][1]]];
      return points.map(([x, y]) => [M[0][0] * x + M[0][1] * y, M[1][0] * x + M[1][1] * y]);
    },
    idea: ["Each transform is a matrix times a vector: x' = a·x + b·y, y' = c·x + d·y. Apply the matrices in order to each point — or multiply them together once (later ones on the left) and apply that one matrix to every point, which is cheaper when there are many points."],
    time: "O(points · mats), or O(mats + points) by composing first", space: "O(1) extra",
    walk: [W("Apply every matrix to every point", "O(points · mats)"), W("Compose the matrices once, apply one", "O(mats + points)")],
    teach: T("A 2×2 matrix is a rule for moving the plane: its columns say where (1, 0) and (0, 1) land, and doing one transform after another is multiplying their matrices, newest on the left.", "Game engines and graphics pipelines compose rotate / scale / shear into one matrix per object; GPUs then apply it to millions of vertices.", "Matrix multiplication is associative, so (M₂·M₁)·v = M₂·(M₁·v); it is not commutative, so the order of transforms matters (shear-then-rotate ≠ rotate-then-shear)."),
    js: `function applyTransforms(points, mats) {
  return points.map(([x, y]) => {
    for (const [[a, b], [c, d]] of mats) [x, y] = [a * x + b * y, c * x + d * y];
    return [x, y];
  });
}`,
    py: `def apply_transforms(points, mats):
    out = []
    for x, y in points:
        for (a, b), (c, d) in mats:
            x, y = a * x + b * y, c * x + d * y
        out.append([x, y])
    return out` },

  { id: "the-learning-rate-walk", title: "The learning-rate walk", aka: "a relative of Sqrt(x) (an iterative numeric update)", lc: "sqrtx", diff: "easy",
    pattern: "math-and-geometry", concepts: ["math-and-geometry", "simulation"], covers: ["sqrtx"],
    scenario: ["Before training a real model, a course demo fits one number: the loss is f(x) = a·(x − b)², its slope is f′(x) = 2a·(x − b), and every step moves x to x − lr·f′(x). With a = 1, b = 3, lr = 0.1 and x starting at 0, the first step lands on 0.6."],
    statement: ["Write `descend(a, b, x0, lr, n)`: start at `x0`, take `n` gradient steps x ← x − lr·2a·(x − b), and return the final x rounded half up to 4 decimals (`Math.round(x · 10⁴) / 10⁴`)."],
    constraints: ["0 < a ≤ 10", "0 ≤ lr ≤ 2", "0 ≤ n ≤ 1000", "|x0|, |b| ≤ 100 (the tests keep |x| below 10⁴)"], fn: "descend", params: ["a", "b", "x0", "lr", "n"],
    explain: ["One step: 0 − 0.1 · 2 · (0 − 3) = 0.6.", "lr · 2a = 1 jumps straight to the minimum b = −1."],
    tests: [{ args: [1, 3, 0, 0.1, 1] }, { args: [2, -1, 5, 0.25, 1] }, { args: [1, 3, 0, 0.1, 10] }, { args: [0.5, 2, 10, 0.1, 0] },
      { args: [1, 0, 1, 1, 3] }, { args: [1, 0, 1, 1.1, 4] }, { args: [3, 1.5, -2, 0.05, 25] }, { args: [0.2, -4, 7, 0.3, 200] }],
    oracle: (a, b, x0, lr, n) => r4(b + (x0 - b) * Math.pow(1 - 2 * a * lr, n)),
    idea: ["Just run the update n times. (Each step multiplies the distance to b by (1 − 2a·lr), so x_n = b + (x0 − b)·(1 − 2a·lr)ⁿ: it shrinks toward b when that factor is between −1 and 1, bounces when it is negative, and blows up when it is beyond ±1.)"],
    time: "O(n), or O(log n) with the closed form", space: "O(1)", walk: [W("Run the update n times", "O(n)"), W("The closed form b + (x0 − b)·(1 − 2a·lr)ⁿ", "O(log n)")],
    teach: T("Gradient descent steps against the slope; on a quadratic every step scales the error by the same factor (1 − 2a·lr), which is why too large a learning rate makes it oscillate or diverge.", "Every neural network is trained by this update (with millions of numbers in place of one); choosing the learning rate is the first knob anyone tunes.", "For f(x) = a(x − b)², x − b evolves as a geometric sequence with ratio 1 − 2a·lr; it converges exactly when 0 < lr < 1/a."),
    js: `function descend(a, b, x0, lr, n) {
  let x = x0;
  for (let i = 0; i < n; i++) x -= lr * 2 * a * (x - b);
  return Math.round(x * 1e4) / 1e4;
}`,
    py: `import math

def descend(a, b, x0, lr, n):
    x = x0
    for _ in range(n):
        x -= lr * 2 * a * (x - b)
    r = math.floor(x * 10000 + 0.5) / 10000
    return int(r) if r == int(r) else r` },

  { id: "label-by-the-nearest-neighbours", title: "Label by the nearest neighbours", aka: "k-nearest neighbours (a relative of Find K Closest Elements)", lc: "find-k-closest-elements", diff: "medium",
    pattern: "sorting", concepts: ["sorting", "math-and-geometry", "arrays-and-hashing"], covers: ["find-k-closest-elements", "k-closest-points-to-origin", "majority-element"],
    scenario: ["A fruit sorter has measured training fruit as `[weight, width, label]` (label 0 = apple, 1 = pear …). Each new fruit gets the label most common among the k training fruit closest to it — the simplest classifier there is, with no training step at all."],
    statement: ["Write `knnClassify(train, queries, k)`: `train` is a list of `[x, y, label]`, `queries` a list of `[x, y]`. For each query take the `k` training points with the smallest squared distance (x − x′)² + (y − y′)² — on equal distance, the earlier training point first — and return the label that appears most often among them (a tie goes to the smaller label). Return one label per query."],
    constraints: ["1 ≤ k ≤ train.length ≤ 2000", "0 ≤ queries.length ≤ 500", "coordinates and labels are small integers"], fn: "knnClassify", params: ["train", "queries", "k"],
    explain: ["Query (1, 1): nearest three are labels 0, 0, 1 → 0. Query (9, 9): 1, 1, 0 → 1.", "k = 2 with one vote each: the tie goes to the smaller label, 3."],
    tests: [{ args: [[[0, 0, 0], [1, 2, 0], [2, 1, 1], [8, 8, 1], [9, 10, 1], [5, 5, 0]], [[1, 1], [9, 9]], 3] },
      { args: [[[0, 0, 7], [2, 0, 3]], [[1, 0]], 2] },
      { args: [[[0, 0, 1], [0, 1, 2], [1, 0, 2], [5, 5, 1]], [[0, 0], [4, 4], [3, 3]], 1] },
      { args: [[[1, 1, 0], [1, 1, 1], [1, 1, 1], [9, 9, 0]], [[1, 1]], 4] },
      { args: [[[0, 0, 5], [3, 0, 2], [-3, 0, 9], [0, 3, 2]], [[0, 0], [1, 1]], 3] },
      { args: [[[2, 2, 4]], [], 1] },
      { args: [[[0, 0, 0], [4, 0, 1], [0, 4, 1], [-4, 0, 0], [0, -4, 2]], [[0, 1], [2, 2], [0, 0]], 4] }],
    oracle: (train, queries, k) => queries.map(([qx, qy]) => {
      const used = new Set(), votes = {};
      for (let t = 0; t < k; t++) {
        let best = -1, bd = Infinity;
        train.forEach(([x, y], i) => { const d = (x - qx) ** 2 + (y - qy) ** 2; if (!used.has(i) && d < bd) { bd = d; best = i; } });
        used.add(best); const lab = train[best][2]; votes[lab] = (votes[lab] || 0) + 1;
      }
      let win = null;
      for (const lab of Object.keys(votes).map(Number)) if (win === null || votes[lab] > votes[win] || (votes[lab] === votes[win] && lab < win)) win = lab;
      return win;
    }),
    idea: ["For each query, compute every training point's squared distance (no square root needed — it keeps the order), sort the indices by (distance, index), take the first k, count their labels, and pick the highest count, smaller label on a tie."],
    time: "O(q · n log n) (O(q · n) with a selection step)", space: "O(n)",
    walk: [W("Pick the nearest unused point k times", "O(q · n · k)"), W("Sort by (distance, index) and take k", "O(q · n log n)")],
    teach: T("k-nearest neighbours 'trains' by remembering the data: a new point takes the majority label of its k closest examples, so the work is all at query time.", "Recommendations, anomaly checks and the retrieval step of modern search all start from 'find the nearest stored examples'.", "Squared distance is monotone in distance, so ranking by it gives the same neighbours without square roots; a fixed tie rule makes the answer deterministic."),
    js: `function knnClassify(train, queries, k) {
  return queries.map(([qx, qy]) => {
    const order = train.map(([x, y], i) => [(x - qx) ** 2 + (y - qy) ** 2, i]);
    order.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    const votes = new Map();
    for (const [, i] of order.slice(0, k)) votes.set(train[i][2], (votes.get(train[i][2]) || 0) + 1);
    let win = null, most = 0;
    for (const [lab, c] of votes) if (c > most || (c === most && lab < win)) { win = lab; most = c; }
    return win;
  });
}`,
    py: `def knn_classify(train, queries, k):
    out = []
    for qx, qy in queries:
        order = sorted(range(len(train)), key=lambda i: ((train[i][0] - qx) ** 2 + (train[i][1] - qy) ** 2, i))
        votes = {}
        for i in order[:k]:
            votes[train[i][2]] = votes.get(train[i][2], 0) + 1
        out.append(min(votes, key=lambda lab: (-votes[lab], lab)))
    return out` },

  { id: "one-row-of-attention", title: "One row of attention", aka: "scaled dot-product attention (a relative of Random Pick with Weight: scores → normalised weights)", lc: "random-pick-with-weight", diff: "medium",
    pattern: "math-and-geometry", concepts: ["math-and-geometry", "arrays-and-hashing"], covers: ["random-pick-with-weight"],
    scenario: ["In a transformer, one token's query vector q is compared with every token's key kᵢ: score sᵢ = (q · kᵢ) / √d, where d is the length of q. Softmax turns the scores into weights wᵢ = e^(sᵢ) / Σ e^(sⱼ) that add to 1, and the token's output is Σ wᵢ · vᵢ over the value vectors."],
    statement: ["Write `attendRow(q, keys, values)`: return `{ weights, out }` — the softmax weights (one per key) and the weighted sum of the value vectors — every number rounded half up to 4 decimals (`Math.round(x · 10⁴) / 10⁴`) after computing with full precision. Scores can be large (hundreds or thousands), so e^(score) itself may not fit in a float."],
    constraints: ["1 ≤ keys.length = values.length ≤ 500", "1 ≤ d ≤ 64", "all value vectors have the same length"], fn: "attendRow", params: ["q", "keys", "values"],
    explain: ["Scores 0.7071 and 0: weights 0.6698 / 0.3302, so the output leans toward the first value.", "Equal keys: equal weights, the output is the average of the values."],
    tests: [{ args: [[1, 0], [[1, 0], [0, 1]], [[10, 0], [0, 10]]] }, { args: [[2], [[1], [1], [1], [1]], [[4], [8], [0], [4]]] },
      { args: [[100, 100], [[10, 10], [0, 0]], [[1, 2], [3, 4]]] }, { args: [[1, 2, 3], [[1, 0, 0]], [[7, -7]]] },
      { args: [[0.5, -1], [[2, 1], [-1, 3], [0, 0]], [[1], [2], [3]]] }, { args: [[3, 4], [[-200, 0], [200, 0], [0, 1]], [[1, 1], [2, 2], [3, 3]]] }],
    oracle: (q, keys, values) => {
      // Each weight directly as 1 / Σ e^(sⱼ − sᵢ) — never overflows, since the largest term in each sum is e^0 for the top score.
      const s = keys.map((k) => k.reduce((acc, x, i) => acc + x * q[i], 0) / Math.sqrt(q.length));
      const w = s.map((si) => 1 / s.reduce((acc, sj) => acc + Math.exp(sj - si), 0));
      const out = values[0].map((_, c) => values.reduce((acc, v, i) => acc + w[i] * v[c], 0));
      return { weights: w.map(r4), out: out.map(r4) };
    },
    idea: ["Compute the scores, subtract the largest score from each before exponentiating (e^(sᵢ − max) is at most 1 and the ratios are unchanged), divide by their sum, then add up wᵢ · vᵢ column by column. Round only at the end."],
    time: "O(n · (d + value length))", space: "O(n)", walk: [W("Exponentiate the raw scores", "overflows to Infinity / NaN on big scores"), W("Subtract the max first", "O(n · d), always finite")],
    teach: T("Attention is a soft lookup: dot products say how well each key matches the query, softmax turns that into weights that add to 1, and the output is the weighted average of the values.", "Every transformer layer (the core of modern language and vision models) computes this row for every token in parallel.", "Softmax is unchanged by adding a constant to every score, so subtracting the max keeps every exponent ≤ 0 — the standard trick that makes it numerically safe; the √d scale keeps scores from growing with the vector length."),
    js: `function attendRow(q, keys, values) {
  const r4 = (x) => Math.round(x * 1e4) / 1e4;
  const s = keys.map((k) => k.reduce((acc, x, i) => acc + x * q[i], 0) / Math.sqrt(q.length));
  const top = Math.max(...s);
  const e = s.map((x) => Math.exp(x - top));
  const total = e.reduce((a, b) => a + b, 0);
  const w = e.map((x) => x / total);
  const out = new Array(values[0].length).fill(0);
  values.forEach((v, i) => v.forEach((x, c) => { out[c] += w[i] * x; }));
  return { weights: w.map(r4), out: out.map(r4) };
}`,
    py: `import math

def _r4(x):
    r = math.floor(x * 10000 + 0.5) / 10000
    return int(r) if r == int(r) else r

def attend_row(q, keys, values):
    s = [sum(x * q[i] for i, x in enumerate(k)) / math.sqrt(len(q)) for k in keys]
    top = max(s)
    e = [math.exp(x - top) for x in s]
    total = sum(e)
    w = [x / total for x in e]
    out = [0.0] * len(values[0])
    for i, v in enumerate(values):
        for c, x in enumerate(v):
            out[c] += w[i] * x
    return {"weights": [_r4(x) for x in w], "out": [_r4(x) for x in out]}` },

  { id: "the-closest-passages", title: "The closest passages", aka: "top-k by cosine similarity (a relative of Top K Frequent Elements)", lc: "top-k-frequent-elements", diff: "easy",
    pattern: "sorting", concepts: ["sorting", "math-and-geometry"], covers: ["top-k-frequent-elements", "k-closest-points-to-origin"],
    scenario: ["A retrieval step for a question-answering tool has turned every stored passage, and the question, into an embedding vector. It hands the k passages whose vectors point most nearly the same way as the question's to the next step: cosine similarity cos = (q · d) / (|q| · |d|), so a passage's length doesn't matter, only its direction."],
    statement: ["Write `topKSimilar(query, docs, k)`: `docs` is a list of vectors the same length as `query` (none of them all zeros). Return the indices of the `k` docs with the highest cosine similarity to the query, highest first; equal similarity → the lower index first."],
    constraints: ["1 ≤ k ≤ docs.length ≤ 10⁴", "1 ≤ dimension ≤ 256", "query is not all zeros"], fn: "topKSimilar", params: ["query", "docs", "k"],
    explain: ["Doc 2 points almost along the query; doc 0 is at 90°; doc 1 points away.", "Docs 0 and 2 are the same vector, so they tie — the lower index goes first."],
    tests: [{ args: [[1, 1], [[1, -1], [-1, -1], [2, 1.9]], 2] }, { args: [[0, 1], [[3, 4], [1, 0], [3, 4]], 3] },
      { args: [[1, 0, 0], [[5, 0, 0], [0, 1, 0], [-1, 0, 0], [1, 1, 0]], 1] }, { args: [[2, -1, 0.5], [[1, 1, 1], [4, -2, 1], [0, 0, 3], [-2, 1, -0.5], [1, 0, 0]], 4] },
      { args: [[1], [[3], [-2], [0.5], [-7]], 4] }, { args: [[1, 2, 3, 4], [[4, 3, 2, 1], [1, 2, 3, 4.5], [0, 0, 0, 1], [1, 1, 1, 1]], 2] }],
    oracle: (query, docs, k) => {
      // Normalise both sides first, then pick the best remaining doc k times (first one wins a tie).
      const unit = (v) => { const n = Math.sqrt(v.reduce((a, x) => a + x * x, 0)); return v.map((x) => x / n); };
      const u = unit(query), sims = docs.map((d) => { const ud = unit(d); return ud.reduce((a, x, i) => a + x * u[i], 0); });
      const picked = [], used = new Set();
      for (let t = 0; t < k; t++) { let best = -1; sims.forEach((s, i) => { if (!used.has(i) && (best < 0 || s > sims[best])) best = i; }); used.add(best); picked.push(best); }
      return picked;
    },
    idea: ["Score every doc by cosine (dot product divided by both lengths), then sort the indices by (score high to low, index low to high) and keep the first k. For large collections keep only a running best k instead of sorting everything."],
    time: "O(n · d + n log n)", space: "O(n)", walk: [W("Pick the best remaining doc k times", "O(n · d + n · k)"), W("Score once, sort, take k", "O(n · d + n log n)")],
    teach: T("Retrieval ranks stored vectors by the angle to the query: cosine similarity ignores length, so a long and a short passage about the same thing score alike.", "Search engines, recommendation and retrieval-augmented generation all start with this ranking, run over millions of vectors by approximate indexes.", "cos θ = (q · d) / (|q||d|) is the dot product of the two unit vectors; it is 1 for the same direction, 0 at right angles and −1 for opposite directions."),
    js: `function topKSimilar(query, docs, k) {
  const norm = (v) => Math.sqrt(v.reduce((a, x) => a + x * x, 0));
  const qn = norm(query);
  const sim = docs.map((d) => d.reduce((a, x, i) => a + x * query[i], 0) / (qn * norm(d)));
  return docs.map((_, i) => i).sort((a, b) => sim[b] - sim[a] || a - b).slice(0, k);
}`,
    py: `import math

def top_k_similar(query, docs, k):
    norm = lambda v: math.sqrt(sum(x * x for x in v))
    qn = norm(query)
    sim = [sum(x * query[i] for i, x in enumerate(d)) / (qn * norm(d)) for d in docs]
    return sorted(range(len(docs)), key=lambda i: (-sim[i], i))[:k]` },

  { id: "values-along-the-corridor", title: "Values along the corridor", aka: "value iteration (a relative of Number of Ways to Stay in the Same Place After Some Steps)", lc: "number-of-ways-to-stay-in-the-same-place-after-some-steps", diff: "medium",
    pattern: "dynamic-programming", concepts: ["dynamic-programming", "simulation"], covers: ["number-of-ways-to-stay-in-the-same-place-after-some-steps", "knight-probability-in-chessboard"],
    scenario: ["A robot lives in a corridor of cells 0 … n−1. Cells 0 and n−1 are exits: stepping into cell 0 pays `leftReward`, stepping into cell n−1 pays `rightReward`, and the episode ends there. From any other cell the robot moves one cell left or right, every other step pays 0, and future reward is discounted by γ per step."],
    statement: ["Write `lineWorldValues(n, leftReward, rightReward, gamma, sweeps)`: start with every value V(s) = 0, then do `sweeps` sweeps where every inner cell s takes, all at once from the previous values, V(s) = max(reward for entering s−1 + γ·V(s−1), reward for entering s+1 + γ·V(s+1)). The exits keep value 0. Return all n values, each rounded half up to 4 decimals (`Math.round(x · 10⁴) / 10⁴`)."],
    constraints: ["3 ≤ n ≤ 200", "0 ≤ leftReward, rightReward ≤ 100", "0 < γ ≤ 1", "0 ≤ sweeps ≤ 1000"], fn: "lineWorldValues", params: ["n", "leftReward", "rightReward", "gamma", "sweeps"],
    explain: ["After 2 sweeps only cells within 2 steps of an exit know about it: cell 3 is 1, cell 2 is 0.9, and cell 1 (three steps from the right exit) is still 0.", "Enough sweeps: cell 1 takes the near left exit (0.9 beats 0.81 the long way round); cells 2 and 3 head right (0.9 and 1)."],
    tests: [{ args: [5, 0, 1, 0.9, 2] }, { args: [5, 0.9, 1, 0.9, 10] }, { args: [3, 2, 1, 0.5, 1] }, { args: [6, 1, 1, 1, 0] },
      { args: [7, 0, 10, 0.5, 100] }, { args: [8, 4, 1, 0.8, 3] }, { args: [10, 1, 5, 0.95, 50] }],
    oracle: (n, L, R, g, sweeps) => {
      // After k sweeps a cell knows an exit exactly when it is ≤ k steps away; the best plan walks straight to one exit.
      const out = [0];
      for (let s = 1; s < n - 1; s++) {
        const left = s <= sweeps ? L * Math.pow(g, s - 1) : 0;
        const right = n - 1 - s <= sweeps ? R * Math.pow(g, n - 2 - s) : 0;
        out.push(r4(Math.max(left, right, 0)));
      }
      out.push(0);
      return out;
    },
    idea: ["Keep the previous sweep's values in one array and build the new sweep in another: each inner cell looks at its two neighbours (adding the exit's reward when the neighbour is an exit) and keeps the better. Swap and repeat; round at the end."],
    time: "O(n · sweeps)", space: "O(n)", walk: [W("Update one array in place", "mixes this sweep with the last — not what is asked"), W("Two arrays, one sweep at a time", "O(n · sweeps)")],
    teach: T("Value iteration repeats one backup — a state's value is the best of reward-now plus discounted value-next — until the values settle; after k sweeps each state knows the best it can do in k steps.", "The same backup sits under game-playing agents, robot path planning and the Q-learning used in reinforcement learning.", "With discount γ < 1 the backup is a contraction, so the values converge to the unique fixed point V*(s) = max_a [r(s, a) + γ·V*(s′)] whatever they start from."),
    js: `function lineWorldValues(n, leftReward, rightReward, gamma, sweeps) {
  let v = new Array(n).fill(0);
  const enter = (t) => (t === 0 ? leftReward : t === n - 1 ? rightReward : 0);
  for (let k = 0; k < sweeps; k++) {
    const next = new Array(n).fill(0);
    for (let s = 1; s < n - 1; s++) next[s] = Math.max(enter(s - 1) + gamma * v[s - 1], enter(s + 1) + gamma * v[s + 1]);
    v = next;
  }
  return v.map((x) => Math.round(x * 1e4) / 1e4);
}`,
    py: `import math

def line_world_values(n, left_reward, right_reward, gamma, sweeps):
    enter = lambda t: left_reward if t == 0 else right_reward if t == n - 1 else 0
    v = [0.0] * n
    for _ in range(sweeps):
        v = [0.0] + [max(enter(s - 1) + gamma * v[s - 1], enter(s + 1) + gamma * v[s + 1]) for s in range(1, n - 1)] + [0.0]
    out = []
    for x in v:
        r = math.floor(x * 10000 + 0.5) / 10000
        out.append(int(r) if r == int(r) else r)
    return out` },
];
