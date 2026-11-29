// ⭐ 47q · cdx-03b/c — THE PLAYGROUND'S ONE TEST CONTRACT, shared by the content checker (scripts/playground/checkProblems.mjs,
// Node) and the browser runner (client/src/pages/playground/runnerWorker.js). A problem's tests are plain JSON; `list` /
// `tree` arguments arrive as arrays and are built into nodes ({ val, next } / { val, left, right }); a returned list / tree
// is turned back into an array (a tree level by level, trailing nulls trimmed). Pure — no DOM, no network, no model.

export function toList(arr) {
  let head = null;
  for (let i = (arr || []).length - 1; i >= 0; i--) head = { val: arr[i], next: head };
  return head;
}

export function fromList(head) {
  const out = [];
  for (let n = head, guard = 0; n && guard < 100000; n = n.next, guard++) out.push(n.val);
  return out;
}

export function toTree(arr) {
  if (!arr || !arr.length || arr[0] == null) return null;
  const root = { val: arr[0], left: null, right: null }, q = [root];
  let i = 1;
  while (q.length && i < arr.length) {
    const n = q.shift();
    if (i < arr.length && arr[i] != null) { n.left = { val: arr[i], left: null, right: null }; q.push(n.left); }
    i++;
    if (i < arr.length && arr[i] != null) { n.right = { val: arr[i], left: null, right: null }; q.push(n.right); }
    i++;
  }
  return root;
}

export function fromTree(root) {
  const out = [], q = [root];
  while (q.length) {
    const n = q.shift();
    if (n) { out.push(n.val); q.push(n.left, n.right); } else out.push(null);
  }
  while (out.length && out[out.length - 1] == null) out.pop();
  return out;
}

const clone = (v) => JSON.parse(JSON.stringify(v));
export const buildArg = (type, v) => (type === "list" ? toList(v) : type === "tree" ? toTree(v) : clone(v));
export const readResult = (type, v) => (type === "list" ? fromList(v) : type === "tree" ? fromTree(v) : v === undefined ? null : v);

const key = (v) => JSON.stringify(v);
const sortDeep = (v) => (Array.isArray(v) ? v.map(sortDeep).sort((a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0)) : v);

/** Does `got` match `expected` under the problem's compare mode? */
export function sameAnswer(mode, got, expected) {
  if (mode === "float") return typeof got === "number" && Math.abs(got - expected) <= 1e-5 * Math.max(1, Math.abs(expected));
  if (mode === "unordered" && Array.isArray(got) && Array.isArray(expected)) return key([...got].map(key).sort()) === key([...expected].map(key).sort());
  if (mode === "unordered-deep") return key(sortDeep(got)) === key(sortDeep(expected));
  return key(got) === key(expected);
}

/**
 * Run one test against a compiled entry (a function, or a class for design problems). Returns { ok, got, expected, error, ms }.
 * Runs in whatever sandbox calls it — the browser's worker, or the checker's own process (our written solutions only).
 */
export function runOneJs(problem, entry, test) {
  const t0 = Date.now();
  try {
    let got;
    if (problem.kind === "design") {
      got = [null];
      const obj = new entry(...clone(test.args[0]));
      for (let i = 1; i < test.ops.length; i++) {
        const r = obj[test.ops[i]](...clone(test.args[i]));
        got.push(r === undefined ? null : r);
      }
    } else {
      const args = test.args.map((v, i) => buildArg(problem.argTypes?.[i] || "json", v));
      got = readResult(problem.returnType || "json", entry(...args));
    }
    return { ok: sameAnswer(problem.compare, got, test.expected), got, expected: test.expected, ms: Date.now() - t0 };
  } catch (e) {
    return { ok: false, got: null, expected: test.expected, error: String(e && e.message || e), ms: Date.now() - t0 };
  }
}

/**
 * The Python side of the same contract (Pyodide in the browser, `python` in the checker): define ListNode / TreeNode, exec
 * the person's code, then run each test and print one JSON line of results. `__PROBLEM__` / `__CODE__` are JSON strings.
 */
export const PY_HARNESS = String.raw`
import json, time
class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right
def _to_list(a):
    h = None
    for v in reversed(a or []):
        h = ListNode(v, h)
    return h
def _from_list(h):
    out, g = [], 0
    while h is not None and g < 100000:
        out.append(h.val); h = h.next; g += 1
    return out
def _to_tree(a):
    if not a or a[0] is None:
        return None
    root = TreeNode(a[0]); q = [root]; i = 1
    while q and i < len(a):
        n = q.pop(0)
        if i < len(a) and a[i] is not None:
            n.left = TreeNode(a[i]); q.append(n.left)
        i += 1
        if i < len(a) and a[i] is not None:
            n.right = TreeNode(a[i]); q.append(n.right)
        i += 1
    return root
def _from_tree(r):
    out, q = [], [r]
    while q:
        n = q.pop(0)
        if n is not None:
            out.append(n.val); q.append(n.left); q.append(n.right)
        else:
            out.append(None)
    while out and out[-1] is None:
        out.pop()
    return out
def _key(v):
    return json.dumps(v, sort_keys=True, separators=(",", ":"))
def _sort_deep(v):
    return sorted((_sort_deep(x) for x in v), key=_key) if isinstance(v, list) else v
def _same(mode, got, exp):
    if mode == "float":
        return isinstance(got, (int, float)) and not isinstance(got, bool) and abs(got - exp) <= 1e-5 * max(1, abs(exp))
    if mode == "unordered" and isinstance(got, list) and isinstance(exp, list):
        return sorted(map(_key, got)) == sorted(map(_key, exp))
    if mode == "unordered-deep":
        return _key(_sort_deep(got)) == _key(_sort_deep(exp))
    return _key(got) == _key(exp)
def _norm(v):
    if isinstance(v, tuple):
        return [_norm(x) for x in v]
    if isinstance(v, list):
        return [_norm(x) for x in v]
    return v
def _run(problem, code, tests):
    ns = {"ListNode": ListNode, "TreeNode": TreeNode}
    try:
        exec(code, ns)
    except Exception as e:
        return [{"ok": False, "error": "%s: %s" % (type(e).__name__, e), "got": None, "expected": t.get("expected"), "ms": 0} for t in tests]
    entry = ns.get(problem["entry"]["py"])
    out = []
    for t in tests:
        t0 = time.time()
        try:
            if entry is None:
                raise NameError("%s is not defined" % problem["entry"]["py"])
            if problem.get("kind") == "design":
                got = [None]
                obj = entry(*json.loads(json.dumps(t["args"][0])))
                for op, a in zip(t["ops"][1:], t["args"][1:]):
                    got.append(_norm(getattr(obj, op)(*json.loads(json.dumps(a)))))
            else:
                types = problem.get("argTypes") or []
                args = []
                for i, v in enumerate(t["args"]):
                    ty = types[i] if i < len(types) else "json"
                    args.append(_to_list(v) if ty == "list" else _to_tree(v) if ty == "tree" else json.loads(json.dumps(v)))
                r = entry(*args)
                rt = problem.get("returnType") or "json"
                got = _from_list(r) if rt == "list" else _from_tree(r) if rt == "tree" else _norm(r)
            out.append({"ok": _same(problem.get("compare") or "exact", got, t["expected"]), "got": got, "expected": t["expected"], "ms": int((time.time() - t0) * 1000)})
        except Exception as e:
            out.append({"ok": False, "error": "%s: %s" % (type(e).__name__, e), "got": None, "expected": t["expected"], "ms": int((time.time() - t0) * 1000)})
    return out
`;
