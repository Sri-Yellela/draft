// ⭐ 47q · cdx-03c — THE PLAYGROUND'S RUNNER, a Web Worker. ⛔ No code ever runs on draft's server: the person's code runs
// HERE, in their own browser, in a worker (no DOM), with the network taken away before it runs, and the page terminates the
// worker when the time limit passes (runner.js). JavaScript is compiled in the worker; Python runs in Pyodide (WebAssembly),
// self-hosted at /pyodide/ (the CSP allows only our origin) and loaded only when Python is picked. The test contract is the
// checker's (shared/playgroundHarness.js). No model (D190).
import { runOneJs, PY_HARNESS } from "../../../../shared/playgroundHarness.js";

// the network goes before any person's code is compiled — fetch, XHR, sockets, workers, importScripts
for (const k of ["fetch", "XMLHttpRequest", "WebSocket", "EventSource", "importScripts", "Worker", "SharedWorker", "BroadcastChannel", "indexedDB", "caches"]) {
  try { Object.defineProperty(self, k, { value: undefined, configurable: false, writable: false }); } catch { /* not present */ }
}

let pyodide = null;
async function loadPython() {
  if (pyodide) return pyodide;
  const mod = await import(/* @vite-ignore */ `${self.location.origin}/pyodide/pyodide.mjs`);
  pyodide = await mod.loadPyodide({ indexURL: `${self.location.origin}/pyodide/` });
  pyodide.runPython(PY_HARNESS);
  return pyodide;
}

function runJs(problem, code, tests) {
  let entry;
  try {
    // eslint-disable-next-line no-new-func
    entry = new Function(`"use strict";\n${code}\nreturn typeof ${problem.entry.js} !== "undefined" ? ${problem.entry.js} : undefined;`)();
  } catch (e) {
    return tests.map((t) => ({ ok: false, got: null, expected: t.expected, error: `${e.name}: ${e.message}`, ms: 0 }));
  }
  if (typeof entry !== "function") return tests.map((t) => ({ ok: false, got: null, expected: t.expected, error: `${problem.entry.js} is not defined`, ms: 0 }));
  return tests.map((t) => runOneJs(problem, entry, t));
}

async function runPy(problem, code, tests) {
  const py = await loadPython();
  py.globals.set("_p_json", JSON.stringify(problem));
  py.globals.set("_c", code);
  py.globals.set("_t_json", JSON.stringify(tests));
  return JSON.parse(py.runPython("json.dumps(_run(json.loads(_p_json), _c, json.loads(_t_json)))"));
}

self.onmessage = async (e) => {
  const { id, problem, code, tests, language } = e.data || {};
  try {
    const results = language === "py" ? await runPy(problem, code, tests) : runJs(problem, code, tests);
    self.postMessage({ id, results });
  } catch (err) {
    self.postMessage({ id, error: language === "py" ? "python_unavailable" : String(err?.message || err) });
  }
};
