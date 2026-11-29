// ⭐ 47q · cdx-03c — the page's side of the runner: one worker per run (a fresh one each time, so nothing a previous run left
// behind survives), terminated when the time limit passes — an endless loop costs the person nothing but the message.
// Pure of React; the page calls runTests().
export const TIME_LIMIT_MS = { js: 4000, py: 20000 };   // Python's first run loads Pyodide (a few MB), so it gets longer

export function runTests({ problem, code, tests, language }) {
  return new Promise((resolve) => {
    let worker;
    try { worker = new Worker(new URL("./runnerWorker.js", import.meta.url), { type: "module" }); }
    catch { resolve({ error: "no_worker" }); return; }
    const t0 = performance.now();
    const timer = setTimeout(() => { worker.terminate(); resolve({ error: "timeout", ms: Math.round(performance.now() - t0) }); }, TIME_LIMIT_MS[language] || 4000);
    worker.onmessage = (e) => { clearTimeout(timer); worker.terminate(); resolve({ ...e.data, ms: Math.round(performance.now() - t0) }); };
    worker.onerror = (e) => { clearTimeout(timer); worker.terminate(); resolve({ error: e.message || "worker_failed" }); };
    worker.postMessage({ id: 1, problem: { ...problem, solution: undefined, statement: undefined }, code, tests, language });
  });
}
