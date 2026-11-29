# Pyodide 314.0.8 (self-hosted)

The Playground's Python runner (`client/src/pages/playground/runnerWorker.js`) loads Pyodide from here, only when a person picks
Python. Self-hosted because the site's policy allows scripts from its own origin only. Owner's word 11-29 (47q): "Add it".

- Source: the npm package `pyodide@314.0.8` (published 2026-11-13), files copied unchanged: `pyodide.mjs`, `pyodide.asm.mjs`,
  `pyodide.asm.wasm`, `python_stdlib.zip`, `pyodide-lock.json`.
- Licence: Mozilla Public License 2.0 (Pyodide); CPython under the PSF licence.
- To update: `npm pack pyodide@<version>`, copy the same five files, change this note, run the Playground's Python tests.
