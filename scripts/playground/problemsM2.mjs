// Playground batch v12 · M2 — coding practice for Volume I's systems, networks and radio lessons (w1, sec1, sig1, opt1 / em2).
// Draft's own words; no LeetCode text; no model (D190). Every answer comes from a slow `oracle` written a different way.
const W = (name, time, line = "") => ({ name, time, line });
const T = (learn, realWorld, foundations) => ({ learn, realWorld: [realWorld], foundations });

// Oracle helper: a dotted quad as a 32-character string of bits (the definition, no integer tricks).
const bitsOf = (ip) => ip.split(".").map((o) => Number(o).toString(2).padStart(8, "0")).join("");

export const PROBLEMS_M2 = [
  { id: "the-router-picks-the-longest-prefix", title: "The router picks the longest prefix", aka: "longest-prefix match (a relative of IP to CIDR)", lc: "ip-to-cidr", diff: "medium",
    pattern: "bit-manipulation", concepts: ["bit-manipulation", "state-machines-and-parsing"], covers: ["ip-to-cidr", "validate-ip-address"],
    scenario: ["A home router's table holds `10.0.0.0/8 → vpn`, `10.1.0.0/16 → office` and `0.0.0.0/0 → isp`. A packet for 10.1.4.20 matches all three, and IP forwarding always takes the most specific one: the office link."],
    statement: ["Write `bestRoute(table, addr)`: `table` is a list of `[prefix, nextHop]` where `prefix` is `\"a.b.c.d/len\"` (0 ≤ len ≤ 32), and `addr` is a dotted IPv4 address. Return the `nextHop` of the matching prefix with the largest `len`, or `null` if no prefix matches. No two entries share the same length and network."],
    constraints: ["0 ≤ table.length ≤ 10⁴", "the host bits of every prefix are zero"], fn: "bestRoute", params: ["table", "addr"],
    explain: ["All three match; /16 is the longest.", "Only the default route matches 192.168.1.7."],
    tests: [
      { args: [[["10.0.0.0/8", "vpn"], ["10.1.0.0/16", "office"], ["0.0.0.0/0", "isp"]], "10.1.4.20"] },
      { args: [[["10.0.0.0/8", "vpn"], ["10.1.0.0/16", "office"], ["0.0.0.0/0", "isp"]], "192.168.1.7"] },
      { args: [[["10.0.0.0/8", "vpn"]], "11.0.0.1"] },
      { args: [[], "1.2.3.4"] },
      { args: [[["192.168.1.0/24", "lan"], ["192.168.1.128/25", "dmz"], ["192.168.1.200/32", "printer"]], "192.168.1.200"] },
      { args: [[["192.168.1.0/24", "lan"], ["192.168.1.128/25", "dmz"]], "192.168.1.127"] },
      { args: [[["255.255.255.255/32", "bcast"], ["128.0.0.0/1", "upper"]], "255.255.255.254"] },
    ],
    oracle: (table, addr) => {
      const a = bitsOf(addr); let best = null, bestLen = -1;
      for (const [p, hop] of table) { const [net, len] = p.split("/"); const n = Number(len); if (bitsOf(net).slice(0, n) === a.slice(0, n) && n > bestLen) { best = hop; bestLen = n; } }
      return best;
    },
    idea: ["Turn every address into a 32-bit number. A prefix of length len keeps only the top len bits, so a mask of len ones followed by zeros tells you whether `addr & mask` equals the network. Among the matches keep the longest len."],
    time: "O(table)", space: "O(1)", walk: [W("Compare the addresses as bit strings", "O(32 · table)"), W("Mask the 32-bit numbers and compare once", "O(table)")],
    teach: T("Longest-prefix match is how every IP router chooses a link: the more bits a route pins down, the more specific it is, and the default route /0 matches everything.", "Router and host forwarding tables, VPN split tunnelling, and cloud route tables all resolve overlapping routes this way.", "An IPv4 address is a 32-bit number; a /len mask is the top len bits set, so membership is a single AND and compare. Real routers keep the table in a bit-indexed tree to make the lookup O(32)."),
    js: `function bestRoute(table, addr) {
  const toNum = (ip) => ip.split(".").reduce((n, o) => n * 256 + Number(o), 0);
  const a = toNum(addr);
  let best = null, bestLen = -1;
  for (const [prefix, hop] of table) {
    const [net, lenText] = prefix.split("/");
    const len = Number(lenText);
    const mask = len === 0 ? 0 : (~0 << (32 - len)) >>> 0;
    if (((a & mask) >>> 0) === toNum(net) && len > bestLen) { best = hop; bestLen = len; }
  }
  return best;
}`,
    py: `def best_route(table, addr):
    def to_num(ip):
        n = 0
        for o in ip.split("."):
            n = n * 256 + int(o)
        return n
    a = to_num(addr)
    best, best_len = None, -1
    for prefix, hop in table:
        net, len_text = prefix.split("/")
        length = int(len_text)
        mask = (0xFFFFFFFF << (32 - length)) & 0xFFFFFFFF
        if a & mask == to_num(net) and length > best_len:
            best, best_len = hop, length
    return best` },

  { id: "the-ip-header-checksum", title: "The IP header checksum", aka: "the Internet checksum (a relative of Sum of Two Integers)", lc: "sum-of-two-integers", diff: "easy",
    pattern: "bit-manipulation", concepts: ["bit-manipulation", "number-theory"], covers: ["add-binary", "sum-of-two-integers", "number-complement"],
    scenario: ["Every IPv4 header carries a 16-bit checksum (RFC 1071): add the header's 16-bit words with any carry out of the top bit wrapped back into the bottom, then flip every bit. The header `4500 0073 0000 4000 4011 0000 c0a8 0001 c0a8 00c7` (checksum field zeroed) gets checksum `b861`."],
    statement: ["Write `internetChecksum(words)`: `words` is a list of integers 0…65535. Add them in ones'-complement arithmetic (whenever the sum passes 16 bits, add the overflow back into the low 16 bits), then return the bitwise complement of the result as an integer 0…65535."],
    constraints: ["0 ≤ words.length ≤ 10⁵", "0 ≤ words[i] ≤ 65535"], fn: "internetChecksum", params: ["words"],
    explain: ["The IPv4 header above: the sum folds to 0x479e, and its complement is 0xb861 = 47201.", "RFC 1071's example words 0x0001 f203 f4f5 f6f7 sum to 0xddf2; complement 0x220d = 8717."],
    tests: [
      { args: [[0x4500, 0x0073, 0x0000, 0x4000, 0x4011, 0x0000, 0xc0a8, 0x0001, 0xc0a8, 0x00c7]] },
      { args: [[0x0001, 0xf203, 0xf4f5, 0xf6f7]] },
      { args: [[]] },
      { args: [[0xffff]] },
      { args: [[0xffff, 0xffff, 0xffff]] },
      { args: [[0x8000, 0x8000]] },
      { args: [[0x4500, 0x0073, 0x0000, 0x4000, 0x4011, 0xb861, 0xc0a8, 0x0001, 0xc0a8, 0x00c7]] },
    ],
    oracle: (words) => {
      // Add as 16-bit binary strings by hand, wrapping the carry round.
      let acc = "0".repeat(16);
      for (const w of words) {
        const b = w.toString(2).padStart(16, "0");
        let carry = 0, out = "";
        for (let i = 15; i >= 0; i--) { const s = +acc[i] + +b[i] + carry; out = (s % 2) + out; carry = s >> 1; }
        while (carry) { let c2 = carry; carry = 0; let o2 = ""; for (let i = 15; i >= 0; i--) { const s = +out[i] + c2; o2 = (s % 2) + o2; c2 = s >> 1; } out = o2; carry = c2; }
        acc = out;
      }
      return parseInt([...acc].map((c) => (c === "0" ? "1" : "0")).join(""), 2);
    },
    idea: ["Keep a running sum; after each add, if it went past 0xffff, fold the overflow back in (`(s & 0xffff) + (s >> 16)`). At the end flip the 16 bits with `~s & 0xffff`. A receiver that sums the header including the checksum gets 0xffff, so the complement is 0."],
    time: "O(n)", space: "O(1)", walk: [W("Bit-by-bit binary addition with a wrapped carry", "O(16 · n)"), W("Integer add and fold the carry", "O(n)")],
    teach: T("Ones'-complement addition wraps the carry around instead of dropping it, which makes the checksum independent of byte order and lets a receiver verify by summing everything to all ones.", "IPv4 headers, TCP and UDP segments, and ICMP messages all carry this same 16-bit checksum.", "Ones'-complement addition is addition modulo 2¹⁶ − 1, so the words can be summed in any order and folded once at the end; complementing makes a correct packet sum to 0xffff (negative zero)."),
    js: `function internetChecksum(words) {
  let s = 0;
  for (const w of words) {
    s += w;
    if (s > 0xffff) s = (s & 0xffff) + (s >>> 16);
  }
  return ~s & 0xffff;
}`,
    py: `def internet_checksum(words):
    s = 0
    for w in words:
        s += w
        if s > 0xFFFF:
            s = (s & 0xFFFF) + (s >> 16)
    return ~s & 0xFFFF` },

  { id: "the-firewall-reads-its-rules-in-order", title: "The firewall reads its rules in order", aka: "a first-match packet filter (a relative of Validate IP Address)", lc: "validate-ip-address", diff: "medium",
    pattern: "simulation", concepts: ["simulation", "bit-manipulation", "state-machines-and-parsing"], covers: ["validate-ip-address", "ip-to-cidr"],
    scenario: ["A small office firewall has three rules: deny 10.0.5.0/24 on any port, allow 10.0.0.0/8 on port 22, allow anyone on port 443. Rules are read top to bottom, the first that matches decides, and a packet nothing matches is dropped."],
    statement: ["Write `filterPackets(rules, packets)`: each rule is `{ action, src, port }` with `action` `\"allow\"` or `\"deny\"`, `src` a CIDR prefix `\"a.b.c.d/len\"`, and `port` a number or `null` (any port). Each packet is `{ src, port }` with a dotted IPv4 source. Return the list of decisions, `\"allow\"` or `\"deny\"`, one per packet in order; a packet no rule matches is `\"deny\"`."],
    constraints: ["0 ≤ rules.length ≤ 1000", "0 ≤ packets.length ≤ 10⁵", "the host bits of every prefix are zero"], fn: "filterPackets", params: ["rules", "packets"],
    explain: ["10.0.5.9 hits the deny first; 10.2.3.4:22 is allowed by rule two; 8.8.8.8:443 by rule three; 8.8.8.8:80 matches nothing.", "No rules at all: default deny."],
    tests: [
      { args: [[{ action: "deny", src: "10.0.5.0/24", port: null }, { action: "allow", src: "10.0.0.0/8", port: 22 }, { action: "allow", src: "0.0.0.0/0", port: 443 }],
        [{ src: "10.0.5.9", port: 22 }, { src: "10.2.3.4", port: 22 }, { src: "8.8.8.8", port: 443 }, { src: "8.8.8.8", port: 80 }]] },
      { args: [[], [{ src: "1.1.1.1", port: 53 }]] },
      { args: [[{ action: "allow", src: "0.0.0.0/0", port: null }], []] },
      { args: [[{ action: "allow", src: "0.0.0.0/0", port: 443 }, { action: "deny", src: "10.0.5.0/24", port: null }], [{ src: "10.0.5.9", port: 443 }, { src: "10.0.5.9", port: 80 }]] },
      { args: [[{ action: "allow", src: "192.168.1.10/32", port: null }, { action: "deny", src: "192.168.1.0/24", port: 22 }, { action: "allow", src: "192.168.0.0/16", port: 22 }],
        [{ src: "192.168.1.10", port: 22 }, { src: "192.168.1.11", port: 22 }, { src: "192.168.2.1", port: 22 }, { src: "192.168.2.1", port: 23 }]] },
      { args: [[{ action: "allow", src: "128.0.0.0/1", port: 80 }], [{ src: "200.1.1.1", port: 80 }, { src: "127.0.0.1", port: 80 }, { src: "255.255.255.255", port: 80 }]] },
    ],
    oracle: (rules, packets) => packets.map((pk) => {
      for (const r of rules) {
        const [net, len] = r.src.split("/"); const n = Number(len);
        if (bitsOf(net).slice(0, n) === bitsOf(pk.src).slice(0, n) && (r.port === null || r.port === pk.port)) return r.action;
      }
      return "deny";
    }),
    idea: ["Parse every rule once into (network number, mask, port, action). For each packet, turn its source into a 32-bit number and walk the rules in order; the first whose masked network and port both match gives the answer. If the walk ends, deny."],
    time: "O(rules + packets · rules)", space: "O(rules)", walk: [W("Re-parse every rule for every packet", "O(packets · rules · parse)"), W("Parse the rules once, mask and compare", "O(rules + packets · rules)")],
    teach: T("A firewall's rule list is order-sensitive: the first match wins, so a broad allow above a narrow deny silently overrides it, and the final default decides everything else.", "iptables chains, cloud security groups and network ACLs, and router access lists all evaluate rules in this first-match way with a default policy.", "Each rule is a predicate (source in prefix AND port equal or any); the filter is the first true predicate in a list, which is why rule order is part of the policy."),
    js: `function filterPackets(rules, packets) {
  const toNum = (ip) => ip.split(".").reduce((n, o) => n * 256 + Number(o), 0);
  const parsed = rules.map((r) => {
    const [net, lenText] = r.src.split("/");
    const len = Number(lenText);
    const mask = len === 0 ? 0 : (~0 << (32 - len)) >>> 0;
    return { net: toNum(net), mask, port: r.port, action: r.action };
  });
  return packets.map((p) => {
    const a = toNum(p.src);
    for (const r of parsed) {
      if (((a & r.mask) >>> 0) === r.net && (r.port === null || r.port === p.port)) return r.action;
    }
    return "deny";
  });
}`,
    py: `def filter_packets(rules, packets):
    def to_num(ip):
        n = 0
        for o in ip.split("."):
            n = n * 256 + int(o)
        return n
    parsed = []
    for r in rules:
        net, len_text = r["src"].split("/")
        mask = (0xFFFFFFFF << (32 - int(len_text))) & 0xFFFFFFFF
        parsed.append((to_num(net), mask, r["port"], r["action"]))
    out = []
    for p in packets:
        a = to_num(p["src"])
        decision = "deny"
        for net, mask, port, action in parsed:
            if a & mask == net and (port is None or port == p["port"]):
                decision = action
                break
        out.append(decision)
    return out` },

  { id: "the-tone-that-folds-back", title: "The tone that folds back", aka: "the aliased frequency (a relative of Angle Between Hands of a Clock: fold to the nearer side)", lc: "angle-between-hands-of-a-clock", diff: "easy",
    pattern: "math-and-geometry", concepts: ["math-and-geometry", "number-theory"], covers: ["angle-between-hands-of-a-clock"],
    scenario: ["A sound card samples at 48 000 Hz, so it can only represent tones up to 24 000 Hz. A 30 000 Hz tone that slips past the input filter doesn't vanish — in the samples it is indistinguishable from an 18 000 Hz tone."],
    statement: ["Write `apparentFrequency(f, fs)`: a real sine tone of `f` Hz is sampled `fs` times a second (both integers). Return the frequency, between 0 and fs/2 inclusive, that the samples look like: the distance from `f` to the nearest whole multiple of `fs`."],
    constraints: ["0 ≤ f ≤ 10⁹", "1 ≤ fs ≤ 10⁹"], fn: "apparentFrequency", params: ["f", "fs"],
    explain: ["30 000 is 18 000 away from 48 000 — the nearest multiple.", "Below half the rate, a tone is seen as itself."],
    tests: [{ args: [30000, 48000] }, { args: [1000, 48000] }, { args: [48000, 48000] }, { args: [24000, 48000] }, { args: [0, 8000] }, { args: [100100, 1000] }, { args: [44100 * 3 + 5000, 44100] }, { args: [999999999, 2] }],
    oracle: (f, fs) => { let best = Infinity; for (let k = 0; k * fs <= f + fs; k++) best = Math.min(best, Math.abs(f - k * fs)); return best; },
    idea: ["Sampling can't tell f from f ± k·fs, and a real tone at −f looks like one at f. So reduce f modulo fs to r, then fold: if r is past fs/2, the tone looks like fs − r."],
    time: "O(1)", space: "O(1)", walk: [W("Try every multiple of fs up to f", "O(f / fs)"), W("Remainder, then fold at fs/2", "O(1)")],
    teach: T("Sampled at fs, frequencies repeat every fs and mirror around fs/2 (the Nyquist frequency), so any tone above fs/2 shows up folded into 0…fs/2.", "Anti-aliasing filters before every ADC, wagon wheels spinning backwards on film, and undersampling radios that deliberately alias a high band down.", "cos(2π f n / fs) is unchanged by f → f + k·fs (n is an integer) and by f → −f, so the visible frequency is |f − fs · round(f / fs)|."),
    js: `function apparentFrequency(f, fs) {
  const r = f % fs;
  return r <= fs - r ? r : fs - r;
}`,
    py: `def apparent_frequency(f, fs):
    r = f % fs
    return min(r, fs - r)` },

  { id: "smoothing-the-sensor-readings", title: "Smoothing the sensor readings", aka: "Moving Average from Data Stream", lc: "moving-average-from-data-stream", diff: "easy",
    pattern: "prefix-sums", concepts: ["prefix-sums", "queues-and-ring-buffers", "arrays-and-hashing"], covers: ["moving-average-from-data-stream", "k-radius-subarray-averages"],
    scenario: ["A microcontroller reads a noisy temperature sensor ten times a second and shows the mean of the last 4 readings, so one spiky sample of 90 among readings of 20 moves the display only to 38 instead of 90."],
    statement: ["Write `movingAverage(samples, k)`: for every position i from k − 1 onward, output the mean of `samples[i−k+1 … i]` rounded to the nearest integer, with an exact half rounded up (toward +∞; −2.5 → −2). Return the list (empty if there are fewer than k samples)."],
    constraints: ["0 ≤ samples.length ≤ 10⁶", "1 ≤ k ≤ 10⁵", "−10⁶ ≤ samples[i] ≤ 10⁶ (integers)"], fn: "movingAverage", params: ["samples", "k"],
    explain: ["Windows of 4: (20+20+20+90)/4 = 37.5 → 38, then (20+20+90+20)/4 = 37.5 → 38, then …", "Fewer samples than k: nothing to output."],
    tests: [{ args: [[20, 20, 20, 90, 20, 20, 20], 4] }, { args: [[5, 6], 3] }, { args: [[7], 1] }, { args: [[1, 2, 3, 4, 5], 5] }, { args: [[-5, 0, -3, 2], 2] }, { args: [[], 2] }, { args: [[3, 1, 4, 1, 5, 9, 2, 6], 3] }],
    oracle: (samples, k) => {
      const out = [];
      for (let i = k - 1; i < samples.length; i++) { let s = 0; for (let j = i - k + 1; j <= i; j++) s += samples[j]; out.push(Math.floor((2 * s + k) / (2 * k))); }
      return out;
    },
    idea: ["Keep a running sum of the last k samples: add the new one, subtract the one that just left. Each output is that sum over k, rounded — the work per sample is constant however long the window is."],
    time: "O(n)", space: "O(1) beyond the output", walk: [W("Re-add the whole window each time", "O(n · k)"), W("Running sum: add the new, drop the oldest", "O(n)")],
    teach: T("A moving average is the simplest low-pass filter: it smooths noise by averaging the last k samples, and a running sum makes it cost the same per sample for any k.", "Sensor smoothing in firmware, stock-chart moving averages, network round-trip estimates and audio box filters.", "The window sum S_i = S_{i−1} + x_i − x_{i−k}; averaging k samples cuts uncorrelated noise's spread by √k but also blurs fast changes."),
    js: `function movingAverage(samples, k) {
  const out = [];
  let sum = 0;
  for (let i = 0; i < samples.length; i++) {
    sum += samples[i];
    if (i >= k) sum -= samples[i - k];
    if (i >= k - 1) out.push(Math.round(sum / k));
  }
  return out;
}`,
    py: `def moving_average(samples, k):
    out, total = [], 0
    for i, x in enumerate(samples):
        total += x
        if i >= k:
            total -= samples[i - k]
        if i >= k - 1:
            out.append((2 * total + k) // (2 * k))
    return out` },

  { id: "the-crc-on-the-bus", title: "The CRC on the bus", aka: "CRC-8 (a relative of Binary Prefix Divisible By 5: a running remainder over a bit stream)", lc: "binary-prefix-divisible-by-5", diff: "medium",
    pattern: "bit-manipulation", concepts: ["bit-manipulation", "number-theory"], covers: ["binary-prefix-divisible-by-5", "reverse-bits"],
    scenario: ["On an SMBus link, a device can append a Packet Error Code: a CRC-8 with polynomial x⁸ + x² + x + 1 (0x07), starting from 0. The receiver recomputes it, and one flipped bit anywhere in the message changes the code."],
    statement: ["Write `crc8(bytes)`: `bytes` is a list of integers 0…255. Feed them most-significant bit first through a CRC-8 with polynomial 0x07, initial value 0, no reflection and no final XOR. Return the 8-bit result as an integer."],
    constraints: ["0 ≤ bytes.length ≤ 10⁵", "0 ≤ bytes[i] ≤ 255"], fn: "crc8", params: ["bytes"],
    explain: ["The ASCII bytes of \"123456789\" give 0xF4 = 244, this CRC's standard check value.", "No bytes: the register never moves from 0."],
    tests: [{ args: [[49, 50, 51, 52, 53, 54, 55, 56, 57]] }, { args: [[]] }, { args: [[0]] }, { args: [[1]] }, { args: [[0xff]] }, { args: [[0x80, 0x00]] }, { args: [[0xde, 0xad, 0xbe, 0xef]] }, { args: [[49, 50, 51, 52, 53, 54, 55, 56, 57, 0xf4]] }],
    oracle: (bytes) => {
      // Polynomial long division over GF(2): the message bits followed by 8 zeros, divided by 1 0000 0111.
      const bits = []; for (const b of bytes) for (let i = 7; i >= 0; i--) bits.push((b >> i) & 1);
      for (let i = 0; i < 8; i++) bits.push(0);
      const poly = [1, 0, 0, 0, 0, 0, 1, 1, 1];
      for (let i = 0; i + 8 < bits.length; i++) if (bits[i]) for (let j = 0; j < 9; j++) bits[i + j] ^= poly[j];
      return bits.slice(-8).reduce((n, b) => n * 2 + b, 0);
    },
    idea: ["Keep an 8-bit register. XOR each byte into it, then shift left eight times; whenever a 1 falls off the top, XOR in 0x07. That is long division by the polynomial done one bit at a time, keeping only the remainder."],
    time: "O(8 · n)", space: "O(1)", walk: [W("Long division on the whole bit string", "O(8 · n) time, O(8 · n) memory"), W("An 8-bit register, shift and XOR", "O(8 · n) time, O(1) memory"), W("A 256-entry table, one lookup per byte", "O(n)")],
    teach: T("A CRC is the remainder of the message, read as a polynomial over bits, divided by a fixed polynomial; a shift register computes it as the bits stream past.", "SMBus and PMBus packet error checks, 1-Wire device ids, Ethernet's CRC-32, and storage formats all guard their bytes this way.", "Over GF(2) addition is XOR, so dividing is shift-and-XOR; appending the CRC makes the whole message divisible, which is why the receiver's remainder over message + CRC is 0."),
    js: `function crc8(bytes) {
  let crc = 0;
  for (const b of bytes) {
    crc ^= b;
    for (let i = 0; i < 8; i++) crc = crc & 0x80 ? ((crc << 1) ^ 0x07) & 0xff : (crc << 1) & 0xff;
  }
  return crc;
}`,
    py: `def crc8(bytes):
    crc = 0
    for b in bytes:
        crc ^= b
        for _ in range(8):
            crc = ((crc << 1) ^ 0x07) & 0xFF if crc & 0x80 else (crc << 1) & 0xFF
    return crc` },
];
