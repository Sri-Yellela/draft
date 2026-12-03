// Playground batch v12 · M4 — coding practice for Volume I's media and physical-world lessons (m1 information and compression,
// m2 media formats, em4 sensors and feedback control, cnc1 G-code, car1 CAN bus). Draft's own words; no LeetCode text; no model
// (D190). Every answer comes from a slow `oracle` written a different way from the solution.
const W = (name, time, line = "") => ({ name, time, line });
const T = (learn, realWorld, foundations) => ({ learn, realWorld: [realWorld], foundations });

export const PROBLEMS_M4 = [
  { id: "runs-of-pixels-in-a-scanline", title: "Runs of pixels in a scanline", aka: "String Compression (run-length encoding)", lc: "string-compression", diff: "easy",
    pattern: "two-pointers", concepts: ["two-pointers", "arrays-and-hashing"], covers: ["string-compression", "decompress-run-length-encoded-list"],
    scenario: ["A fax or an old bitmap format stores each scanline as runs: `[count, value]` pairs, where the count fits in one byte. A row of 300 white pixels (255) therefore needs two pairs, `[255, 255]` and `[45, 255]`, because no single count may exceed 255."],
    statement: ["Write `encodeRow(pixels)`: return the run-length encoding of the row as a list of `[count, value]` pairs, left to right, merging equal neighbours into one run but splitting any run longer than 255 into pieces of at most 255 (full pieces first)."],
    constraints: ["0 ≤ pixels.length ≤ 10⁶", "0 ≤ pixels[i] ≤ 255"], fn: "encodeRow", params: ["pixels"],
    explain: ["Three blacks, two whites, one black: three runs.", "An empty row encodes to nothing."],
    tests: [{ args: [[0, 0, 0, 255, 255, 0]] }, { args: [[]] }, { args: [[7]] }, { args: [Array(300).fill(255)] }, { args: [[1, 2, 3, 3, 2, 1]] },
      { args: [[...Array(255).fill(9), ...Array(256).fill(9), 4]] }, { args: [Array(255).fill(0)] }],
    oracle: (px) => {
      // Encode one pixel at a time: extend the last pair if it has the same value and room, else start a new pair.
      const out = [];
      for (const v of px) { const last = out[out.length - 1]; if (last && last[1] === v && last[0] < 255) last[0]++; else out.push([1, v]); }
      return out;
    },
    idea: ["Walk the row with a start index and a scanning index: move the scanner while the value repeats, then emit the run's length in pieces of 255 followed by the remainder."],
    time: "O(n)", space: "O(runs)", walk: [W("Count each run, then split by 255", "O(n)")],
    teach: T("Run-length encoding replaces repeats with a (count, value) pair; a fixed-width count field forces long runs to be split.", "Fax machines (CCITT), BMP and TGA RLE modes, PackBits in TIFF, and the first stage of many image and video codecs.", "RLE helps only when runs are long: a row with no repeats doubles in size, which is why real formats add a 'literal' mode for noisy stretches."),
    js: `function encodeRow(pixels) {
  const out = [];
  let i = 0;
  while (i < pixels.length) {
    let j = i;
    while (j < pixels.length && pixels[j] === pixels[i]) j++;
    let run = j - i;
    while (run > 255) { out.push([255, pixels[i]]); run -= 255; }
    out.push([run, pixels[i]]);
    i = j;
  }
  return out;
}`,
    py: `def encode_row(pixels):
    out, i, n = [], 0, len(pixels)
    while i < n:
        j = i
        while j < n and pixels[j] == pixels[i]:
            j += 1
        run = j - i
        while run > 255:
            out.append([255, pixels[i]])
            run -= 255
        out.append([run, pixels[i]])
        i = j
    return out` },

  { id: "bits-for-the-best-prefix-code", title: "Bits for the best prefix code", aka: "a relative of Minimum Cost to Connect Sticks (Huffman coding)", lc: "minimum-cost-to-connect-sticks", diff: "medium",
    pattern: "greedy-algorithms", concepts: ["greedy-algorithms", "heaps-and-priority-queues", "sorting"], covers: ["minimum-cost-to-connect-sticks", "last-stone-weight"],
    scenario: ["A compressor counted the symbols in a file: 45 a's, 13 b's, 12 c's, 16 d's, 9 e's and 5 f's. It will give every symbol a binary codeword so that no codeword is the start of another (a prefix code), and it wants the shortest possible output."],
    statement: ["Write `huffmanBits(counts)`: `counts[i]` is how often symbol i occurs. Return the smallest total number of bits any prefix code can spend on the whole file (the sum over symbols of count × codeword length). With only one symbol, its codeword is 1 bit long."],
    constraints: ["1 ≤ counts.length ≤ 10⁵", "1 ≤ counts[i] ≤ 10⁶"], fn: "huffmanBits", params: ["counts"],
    explain: ["The textbook example: 224 bits (a gets 1 bit, c/b/d 3 bits, f/e 4 bits).", "One symbol: one bit per occurrence."],
    tests: [{ args: [[45, 13, 12, 16, 9, 5]] }, { args: [[7]] }, { args: [[1, 1]] }, { args: [[5, 5, 5, 5]] }, { args: [[1, 2, 4, 8, 16]] }, { args: [[10, 1, 1, 1, 1, 1, 1]] }, { args: [[3, 3, 3]] }],
    oracle: (counts) => {
      // The definition directly: try every assignment of codeword lengths that satisfies Kraft's inequality (sum 2^-len ≤ 1,
      // which is exactly when a prefix code with those lengths exists) and keep the cheapest. Small inputs only.
      const n = counts.length, maxL = Math.max(1, n - 1), len = Array(n).fill(1);
      let best = Infinity;
      for (;;) {
        let kraft = 0; for (const l of len) kraft += 2 ** (maxL - l);
        if (kraft <= 2 ** maxL) best = Math.min(best, counts.reduce((s, c, i) => s + c * len[i], 0));
        let k = 0; while (k < n && len[k] === maxL) { len[k] = 1; k++; }
        if (k === n) break; len[k]++;
      }
      return best;
    },
    idea: ["Repeatedly join the two rarest groups into one; each join pushes every symbol inside one level deeper, costing their combined count in bits. Summing the joined weights gives the total. Sorting once and keeping merged sums in a second, already-ordered list finds the two smallest in O(1) each time."],
    time: "O(n log n)", space: "O(n)", walk: [W("Try every length assignment", "exponential"), W("Re-sort after every join", "O(n² log n)"), W("Sort once, two ordered lists", "O(n log n)")],
    teach: T("Huffman's construction: joining the two least frequent items is always safe, and the total cost equals the sum of all joined weights.", "DEFLATE (zip, gzip, PNG), JPEG's entropy stage and MP3 all use Huffman codes built from symbol counts.", "Kraft's inequality says lengths l₁…lₙ admit a prefix code exactly when Σ 2^(−lᵢ) ≤ 1; Huffman finds the cheapest such lengths, within 1 bit per symbol of the entropy."),
    js: `function huffmanBits(counts) {
  if (counts.length === 1) return counts[0];
  const a = [...counts].sort((x, y) => x - y), b = [];
  let i = 0, j = 0, total = 0;
  const take = () => (j >= b.length || (i < a.length && a[i] <= b[j]) ? a[i++] : b[j++]);
  for (let k = 1; k < counts.length; k++) {
    const s = take() + take();
    total += s;
    b.push(s);
  }
  return total;
}`,
    py: `def huffman_bits(counts):
    if len(counts) == 1:
        return counts[0]
    a, b = sorted(counts), []
    i = j = total = 0
    def take():
        nonlocal i, j
        if j >= len(b) or (i < len(a) and a[i] <= b[j]):
            i += 1
            return a[i - 1]
        j += 1
        return b[j - 1]
    for _ in range(len(counts) - 1):
        s = take() + take()
        total += s
        b.append(s)
    return total` },

  { id: "bytes-into-email-safe-text", title: "Bytes into email-safe text", aka: "a relative of Encode and Decode Strings (Base64 encoding)", lc: "encode-and-decode-strings", diff: "easy",
    pattern: "bit-manipulation", concepts: ["bit-manipulation", "state-machines-and-parsing"], covers: ["utf-8-validation", "encode-and-decode-strings"],
    scenario: ["An email or a `data:` URL can only carry plain text, so an attached image's bytes are sent as Base64: every 3 bytes (24 bits) become 4 characters of 6 bits each. The bytes `[77, 97, 110]` (\"Man\") become `\"TWFu\"`."],
    statement: ["Write `base64Encode(bytes)`: return the standard Base64 text for the byte list, using the alphabet `A–Z a–z 0–9 + /`. If the last group has only 1 or 2 bytes, fill its missing bits with zeros and end the text with `==` or `=` so its length is a multiple of 4."],
    constraints: ["0 ≤ bytes.length ≤ 10⁶", "0 ≤ bytes[i] ≤ 255"], fn: "base64Encode", params: ["bytes"],
    explain: ["Three bytes, four characters, no padding.", "Two bytes: 16 bits become three characters plus one '='."],
    tests: [{ args: [[77, 97, 110]] }, { args: [[77, 97]] }, { args: [[77]] }, { args: [[]] }, { args: [[0, 0, 0]] }, { args: [[255, 255, 255, 255]] },
      { args: [[104, 101, 108, 108, 111, 32, 119, 111, 114, 108, 100]] }, { args: [[251, 255, 191]] }],
    oracle: (bytes) => {
      // Write every byte as 8 bits, cut the bit string into 6-bit pieces (zero-filled at the end), then pad to a multiple of 4.
      const abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
      let bits = bytes.map((b) => b.toString(2).padStart(8, "0")).join("");
      while (bits.length % 6) bits += "0";
      let out = "";
      for (let i = 0; i < bits.length; i += 6) out += abc[parseInt(bits.slice(i, i + 6), 2)];
      while (out.length % 4) out += "=";
      return out;
    },
    idea: ["Take 3 bytes at a time into one 24-bit number (b0 << 16 | b1 << 8 | b2) and read four 6-bit fields from it with shifts and a mask of 63. For a short last group, use zeros for the missing bytes, keep only the characters that hold real bits (2 for 1 byte, 3 for 2), and add '=' for the rest."],
    time: "O(n)", space: "O(n)", walk: [W("Build a string of bits, cut it into sixes", "O(n), 8× the memory"), W("Shift and mask 24 bits at a time", "O(n)")],
    teach: T("Base64 regroups 8-bit bytes into 6-bit symbols: three bytes always make four characters, and '=' marks the bytes a short last group lacked.", "Email attachments (MIME), data: URLs for inline images, HTTP Basic auth headers, JSON Web Tokens (in the URL-safe variant) and PEM certificates.", "lcm(8, 6) = 24, so 3 bytes map exactly onto 4 symbols; the output is 4·⌈n/3⌉ characters, about 33 % larger than the input."),
    js: `function base64Encode(bytes) {
  const abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const n = bytes.length - i;
    const v = (bytes[i] << 16) | ((n > 1 ? bytes[i + 1] : 0) << 8) | (n > 2 ? bytes[i + 2] : 0);
    out += abc[(v >> 18) & 63] + abc[(v >> 12) & 63];
    out += n > 1 ? abc[(v >> 6) & 63] : "=";
    out += n > 2 ? abc[v & 63] : "=";
  }
  return out;
}`,
    py: `def base64_encode(bytes):
    abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"
    out = []
    for i in range(0, len(bytes), 3):
        n = len(bytes) - i
        v = (bytes[i] << 16) | ((bytes[i + 1] if n > 1 else 0) << 8) | (bytes[i + 2] if n > 2 else 0)
        out.append(abc[(v >> 18) & 63] + abc[(v >> 12) & 63])
        out.append(abc[(v >> 6) & 63] if n > 1 else "=")
        out.append(abc[v & 63] if n > 2 else "=")
    return "".join(out)` },

  { id: "the-thermostat-that-learns-its-error", title: "The thermostat that learns its error", aka: "a relative of Find the Highest Altitude (a discrete PID loop: running sums and differences)", lc: "find-the-highest-altitude", diff: "easy",
    pattern: "simulation", concepts: ["simulation", "prefix-sums"], covers: ["moving-average-from-data-stream", "running-sum-of-1d-array"],
    scenario: ["A heater's controller reads the room temperature once a second and wants it at the setpoint. Each tick it computes a PID output: proportional to the error now, plus the error built up over time, plus how fast the error is changing."],
    statement: ["Write `pidOutputs(measured, setpoint, kp, ki, kd)`: the time step is 1 second. For each reading, error = setpoint − reading; integral = the sum of every error so far, this one included; derivative = error − previous error, except on the first reading where it is 0. Return the list of outputs kp × error + ki × integral + kd × derivative. Every input is a whole number, so every output is too."],
    constraints: ["0 ≤ measured.length ≤ 10⁵", "|values| ≤ 10⁴"], fn: "pidOutputs", params: ["measured", "setpoint", "kp", "ki", "kd"],
    explain: ["Errors 4, 2, 1: P 8 → 4 → 2, the integral 4 → 6 → 7, the derivative 0 → −2 → −1.", "A pure proportional controller with no integral or derivative gain."],
    tests: [{ args: [[16, 18, 19], 20, 2, 1, 1] }, { args: [[10, 12, 15], 15, 1, 0, 0] }, { args: [[], 20, 1, 1, 1] },
      { args: [[0, 1, 3, 6, 8], 8, 4, 1, 2] }, { args: [[25, 22, 20, 20], 20, 3, 2, 1] }, { args: [[5], 5, 4, 4, 4] }, { args: [[0, 0, 0, 0], 2, 0, 1, 0] }, { args: [[18, 22, 18, 22], 20, 1, 0, 5] }],
    oracle: (measured, setpoint, kp, ki, kd) => measured.map((m, k) => {
      // Straight from the definition: re-add every error so far for the integral, look back one step for the derivative.
      const e = (j) => setpoint - measured[j];
      let integral = 0; for (let j = 0; j <= k; j++) integral += e(j);
      const derivative = k === 0 ? 0 : e(k) - e(k - 1);
      return kp * e(k) + ki * integral + kd * derivative;
    }),
    idea: ["Keep two numbers between readings: the running integral and the previous error. Each tick updates both in O(1), so the whole run is one pass."],
    time: "O(n)", space: "O(1) besides the output", walk: [W("Re-sum every past error each tick", "O(n²)"), W("Carry the running integral and last error", "O(n)")],
    teach: T("A discrete PID controller is a running sum (the I term), a one-step difference (the D term) and the error itself (the P term), each scaled by its gain.", "Thermostats, drone attitude loops, cruise control, 3D-printer hot ends and motor speed controllers all run a loop like this many times a second.", "With a time step dt, integration becomes a running sum of error × dt and differentiation a backward difference divided by dt (here dt = 1); setting D to 0 on the first sample avoids a spike from a made-up previous error."),
    js: `function pidOutputs(measured, setpoint, kp, ki, kd) {
  const out = [];
  let integral = 0, prev = null;
  for (const m of measured) {
    const e = setpoint - m;
    integral += e;
    const d = prev === null ? 0 : e - prev;
    out.push(kp * e + ki * integral + kd * d);
    prev = e;
  }
  return out;
}`,
    py: `def pid_outputs(measured, setpoint, kp, ki, kd):
    out, integral, prev = [], 0, None
    for m in measured:
        e = setpoint - m
        integral += e
        d = 0 if prev is None else e - prev
        out.append(kp * e + ki * integral + kd * d)
        prev = e
    return out` },

  { id: "how-far-the-cutter-travels", title: "How far the cutter travels", aka: "a relative of Minimum Time Visiting All Points (summing G-code moves)", lc: "minimum-time-visiting-all-points", diff: "easy",
    pattern: "math-and-geometry", concepts: ["math-and-geometry", "state-machines-and-parsing"], covers: ["minimum-time-visiting-all-points", "walking-robot-simulation"],
    scenario: ["A CNC router reads G-code in absolute mode, starting at X0 Y0. `G0` is a rapid move with the cutter lifted; `G1` cuts in a straight line. A word left off a line keeps its last value, so `G1 Y5` after `G1 X10 Y0` cuts from (10, 0) to (10, 5)."],
    statement: ["Write `cutLength(lines)`: each line is a command `G0`/`G1` (also written `G00`/`G01`) followed by optional words like `X12.5`, `Y-3`, `F1200`, and possibly a `; comment`. Blank or comment-only lines do nothing; ignore any other words (F is feed rate). Return the total straight-line distance of the G1 moves, rounded to 3 decimals."],
    constraints: ["0 ≤ lines.length ≤ 10⁵", "|X|, |Y| ≤ 10⁴"], fn: "cutLength", params: ["lines"], compare: "float",
    explain: ["A rapid to (0, 0), then a 3-4-5 cut and a 4 mm cut along X: 9.", "Rapids only: nothing is cut."],
    tests: [{ args: [["G0 X0 Y0", "G1 X3 Y4 F600", "G1 X7"]] }, { args: [["G0 X10 Y10", "G0 X-5"]] }, { args: [[]] },
      { args: [["G1 X10 Y0", "G1 Y10", "G1 X0", "G1 Y0 ; back home"]] }, { args: [["; setup", "", "G00 X1 Y1", "G01 X2 Y2", "G01 X2.5 Y-1.5 F300"]] },
      { args: [["G1 X1 Y1", "G1 X1 Y1"]] }, { args: [["G1 X-3.2 Y4.1", "G0 X100 Y100", "G1 X101"]] }],
    oracle: (lines) => {
      // Collect every position the machine visits with a flag for whether it cut there, then sum the cut segments.
      const pts = [{ x: 0, y: 0, cut: false }];
      for (const raw of lines) {
        const code = raw.split(";")[0].trim();
        if (!code) continue;
        const words = code.split(/\s+/), g = Number(words[0].slice(1));
        const last = pts[pts.length - 1], p = { x: last.x, y: last.y, cut: g === 1 };
        for (const w of words.slice(1)) { if (w[0] === "X") p.x = Number(w.slice(1)); if (w[0] === "Y") p.y = Number(w.slice(1)); }
        pts.push(p);
      }
      let total = 0;
      for (let i = 1; i < pts.length; i++) if (pts[i].cut) total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      return Math.round(total * 1000) / 1000;
    },
    idea: ["Keep the current position. For each line, drop the comment, read the G number and any X / Y words (missing ones keep their value), add the Euclidean distance to the total if it was G1, then move."],
    time: "O(total characters)", space: "O(1)", walk: [W("Record every point, then sum the cut segments", "O(n) memory"), W("One pass with the current position", "O(1) memory")],
    teach: T("G-code is a tiny modal language: each line updates a machine state (position, mode), and words left off keep their previous values.", "CNC mills and routers, laser cutters and 3D printers; slicers and CAM tools estimate job time and material from exactly this sum.", "A straight move from (x₁, y₁) to (x₂, y₂) covers √((x₂−x₁)² + (y₂−y₁)²); summing segment lengths gives the length of the path."),
    js: `function cutLength(lines) {
  let x = 0, y = 0, total = 0;
  for (const line of lines) {
    const code = line.replace(/;.*$/, "").trim();
    if (!code) continue;
    const g = parseInt(code.slice(1), 10);
    let nx = x, ny = y;
    for (const m of code.matchAll(/([XY])(-?[\\d.]+)/g)) {
      if (m[1] === "X") nx = parseFloat(m[2]); else ny = parseFloat(m[2]);
    }
    if (g === 1) total += Math.sqrt((nx - x) ** 2 + (ny - y) ** 2);
    x = nx; y = ny;
  }
  return Math.round(total * 1000) / 1000;
}`,
    py: `import math, re

def cut_length(lines):
    x = y = total = 0.0
    for line in lines:
        code = line.split(";")[0].strip()
        if not code:
            continue
        g = int(re.match(r"G(\\d+)", code).group(1))
        nx, ny = x, y
        for axis, val in re.findall(r"([XY])(-?[\\d.]+)", code):
            if axis == "X":
                nx = float(val)
            else:
                ny = float(val)
        if g == 1:
            total += math.hypot(nx - x, ny - y)
        x, y = nx, ny
    return round(total, 3)` },

  { id: "who-wins-the-can-bus", title: "Who wins the CAN bus", aka: "a relative of Merge k Sorted Lists (CAN arbitration, repeated)", lc: "merge-k-sorted-lists", diff: "medium",
    pattern: "simulation", concepts: ["simulation", "bit-manipulation", "heaps-and-priority-queues"], covers: ["merge-k-sorted-lists", "number-of-1-bits"],
    scenario: ["On a car's CAN bus, every ECU with a frame waiting starts sending its 11-bit ID at the same moment, most significant bit first. A 0 bit is dominant: if anyone sends 0 the wire reads 0, and a node that sent 1 but reads 0 stops and waits for the next round. The engine ECU's 0x0C0 beats the dashboard's 0x3E8."],
    statement: ["Write `busOrder(queues)`: `queues[i]` lists node i's frame IDs (0–2047) in the order that node must send them; all IDs are different. Each round every node with frames left offers its next one, the arbitration picks one winner, and that frame is sent. Return the IDs in the order they go out on the bus."],
    constraints: ["1 ≤ queues.length ≤ 10³", "0 ≤ total frames ≤ 10⁵", "IDs are distinct, 0 ≤ id ≤ 2047"], fn: "busOrder", params: ["queues"],
    explain: ["Round 1: 0x0C0 (192) beats 1000 and 300; the engine's next frame 1500 then loses to 300, and so on.", "One node alone sends its frames in its own order, even when a later one has a lower ID."],
    tests: [{ args: [[[192, 1500], [1000], [300]]] }, { args: [[[700, 5, 900]]] }, { args: [[[], []]] }, { args: [[[2047], [0], [1024]]] },
      { args: [[[8, 1], [4, 2], [6, 3]]] }, { args: [[[100, 200, 300], [], [150, 50]]] }, { args: [[[1023], [1022], [511, 2046]]] }],
    oracle: (queues) => {
      // Simulate the wire: per round, send the 11 ID bits MSB first; the bus is the AND of what everyone still in sends,
      // and a node that sent 1 while the bus read 0 drops out. The one node left wins.
      const q = queues.map((x) => [...x]), out = [];
      for (;;) {
        let alive = q.map((x, i) => (x.length ? i : -1)).filter((i) => i >= 0);
        if (!alive.length) return out;
        for (let bit = 10; bit >= 0; bit--) {
          const sent = alive.map((i) => (q[i][0] >> bit) & 1), bus = sent.every((b) => b === 1) ? 1 : 0;
          alive = alive.filter((_, k) => sent[k] === bus);
        }
        out.push(q[alive[0]].shift());
      }
    },
    idea: ["Bit-by-bit with 0 dominant means the lowest ID always wins. So each round, take the smallest of the nodes' next frames; keeping those heads in a min-ordered structure makes every round O(log k) instead of a scan of all k nodes."],
    time: "O(F log k)", space: "O(k)", walk: [W("Simulate all 11 bits per round", "O(11 · F · k)"), W("Scan the heads for the minimum", "O(F · k)"), W("Heads in a binary min-ordered tree", "O(F log k)")],
    teach: T("Wired-AND arbitration where 0 dominates is a hardware 'minimum': the frame with the lowest ID wins without losing any time, so lower IDs mean higher priority.", "Car and truck networks (CAN, J1939), industrial machines (CANopen) and robots; designers give brake and engine messages the lowest IDs.", "Comparing two numbers MSB first, the first differing bit decides which is smaller — exactly what the bus does. Repeatedly taking the least head of k sequences is the k-way merge step."),
    js: `function busOrder(queues) {
  const h = [], pos = queues.map(() => 0), out = [];
  const up = (i) => { while (i > 0) { const p = (i - 1) >> 1; if (h[p][0] <= h[i][0]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } };
  const down = (i) => { for (;;) { let m = i; const l = 2 * i + 1, r = l + 1;
    if (l < h.length && h[l][0] < h[m][0]) m = l; if (r < h.length && h[r][0] < h[m][0]) m = r;
    if (m === i) return; [h[m], h[i]] = [h[i], h[m]]; i = m; } };
  queues.forEach((q, i) => { if (q.length) { h.push([q[0], i]); up(h.length - 1); } });
  while (h.length) {
    const [id, i] = h[0];
    out.push(id);
    if (++pos[i] < queues[i].length) h[0] = [queues[i][pos[i]], i];
    else { h[0] = h[h.length - 1]; h.pop(); }
    if (h.length) down(0);
  }
  return out;
}`,
    py: `import heapq

def bus_order(queues):
    h = [(q[0], i, 0) for i, q in enumerate(queues) if q]
    heapq.heapify(h)
    out = []
    while h:
        fid, i, k = heapq.heappop(h)
        out.append(fid)
        if k + 1 < len(queues[i]):
            heapq.heappush(h, (queues[i][k + 1], i, k + 1))
    return out` },
];
