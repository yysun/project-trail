# PeekPal intention benchmark E2E

1. With a signed-in local Codex and sibling peeky-pal checkout, run the documented reader on that checkout. Expect aggregate active/archived counts, attribution and Mac snapshot coverage or explicit gaps. No transcript text, identity or changes to conversations. A missing checkout must fail without falling back to another project.
2. With the installed local gemma4:e4b, run the documented benchmark. Expect 202 Mac messages, 11 sessions, no server prompts, bounded calls, timing, evidence checks, one-to-one recovery against 25 references and reviewable misses and extras. Check claim audit, terminal output and Git status for leaks. Record actual results even for a no-go.
3. Verify both internal commands stay outside the browser build and the standalone prototype is unchanged.

## Execution on December 18

- At `2e23a9b`, `npm run history -- ../peeky-pal` completed with 11 active, 0 archived, 207 requests, 14 replies, 183 reports, zero skipped threads and zero gaps. The comparison found 190 unique matches, 0 ambiguous, 12 same-minute differences and 19 later messages. A nonexistent checkout exited 1 with only a generic read error.
- `npm run benchmark` ran all 202 Mac messages in 11 sessions. It completed 14 inference requests including one failed-length request and a consolidation pass in 57.880 seconds. It reported only aggregate counts, limited topic keywords and snapshot or candidate numbers. No raw text, private IDs or history files appeared in output or Git changes. See the [two-run assessment](../reports/2026/12/18/peekpal-intention-benchmark.md). The experiment ran successfully and the model missed the recovery target.
- Compared `src/`, `index.html`, `vite.config.ts` and `docs/design/index.html` against the story base with no diff. After building, the assets had the same hashes as the scaffold build. A search of dist found no new reader, RPC, model or Ollama endpoint markers.
