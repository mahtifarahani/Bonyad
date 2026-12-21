# Concurrent e2e runs

Keep `fileParallelism: false` within a run. Use distinct, non-overlapping port blocks for separate processes in the same checkout:

```sh
pnpm test:e2e
SKETCH_E2E_PORT_BASE=6131 pnpm test:e2e
```

`ports.ts` reserves 39 ports starting at `SKETCH_E2E_PORT_BASE` (default 6031). Existing ports retain their offsets: 6041 becomes 6141 at base 6131. Bases whose blocks intersect 6070/6071, 6080/6081 or 6090/6091 are rejected. Leave at least 39 ports between bases. `startSketch` translates its server, preview and fake-model ports once at entry. Direct fake-model, preview and listener calls must pass `e2ePort(defaultPort)` themselves; the recovery fake uses default port 6057. No Vitest module mock changes port behavior.

The Vitest config creates `.e2e/run-*` once per invocation, exports its `.sketch` and `demos` subdirectories as `SKETCH_STATE_DIR` and `SKETCH_DEMOS_DIR` to every test worker and spawned server, and removes that run directory in global teardown, including after test failures. Keep these sibling names: legacy provenance code derives `.sketch` relative to a demo. A forcibly killed test runner can leave its own directory behind. Do not delete another running process's directory.

The real server defaults remain `.sketch` and `demos`. Preview's `@sketch-demos` glob points at the selected demos directory; the scaffold's relative preview imports still resolve to the shared preview source. Run directories live under the app so demo dependencies can resolve through its `node_modules`. Cleanup helpers use the same overridden paths as the server. Shell optimizer caches and screenshots live in the isolated state directory; shell caches also include the server port so the two shell servers in one test file cannot collide. Preview caches remain per-port, and the runner's explicit cache is run-local.

## Acceptance reports

Run acceptance with the same `SKETCH_DEMOS_DIR` and `SKETCH_STATE_DIR` as its target server.
