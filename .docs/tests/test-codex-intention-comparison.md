# Subscription comparison E2E

1. With the existing ChatGPT login and supported CLI, run the documented opt-in command. Verify the fixed Mac sample, 11 per-chat passes and consolidation (including any retries), completed structured outputs and aggregate scoring. No live chats, reference labels, account identifiers or raw chat/model text in command output.
2. Compare measured results to the original two Gemma runs. Inspect the project filter, naming acceptance and examples of fragmentation. Report latency and controls that differ. Verify the unchanged sample and scoring, local-only default path and no new benchmark code in browser assets.

## Verification on December 18, 2026

At `ca6fb59`, `npm run check` passed TypeScript, all 22 tests and the Vite build. The sample adapter, HTML prototype, frontend and Vite configuration have no diff against `dc4135a`. The JS and CSS asset hashes remained D2fIxGxA and CFmn3pDB. No subscription transport markers were found in the bundle. The default benchmark imports the Ollama transport only. The parity test used local fixtures.

Compared the shared instruction strings, schemas, citation validation and merge checks with the corresponding source at `dc4135a`. The text matched. Only the type import changed in the scorer. The ordered Mac sample passed its pinned digest and the one-character substitution test failed closed.

The opt-in command completed via ChatGPT on December 18, 2026. Eleven input sizes of 87, 8, 3, 13, 18, 5, 9, 2, 40, 8 and 9 totaled 202. Twelve schema responses completed with no tool events or truncations. Consolidation took 139 candidates and returned nine valid groups. The sanitized output reported 129 predictions, 23 matches, two missed references (5 and 15), 106 extras, 569 valid citations, four unsupported acceptances, one missed acceptance and no verification claims in 119.154 seconds. No transcript, raw model text or account ID appeared in the benchmark output or project changes.

Recomputed greedy pairs from the sanitized per-prediction IDs across the three runs. All 62, 87 and 129 prediction assignments agreed with the scorer. See [comparison and decision](../reports/2026/12/18/codex-intention-comparison.md). Both E2E scenarios passed. The model failed the acceptance safety criterion.
