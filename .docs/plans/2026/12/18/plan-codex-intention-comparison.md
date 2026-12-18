# Subscription comparison

Base dc4135a7563a5f76d42aadc9c1c8a8dda70ac985, clean. No .docs index. Reuse the two recorded Gemma runs rather than rerunning Ollama. The command is opt-in because evidence leaves the machine. No migrations or one-way product changes. Subscription usage and transmitted inputs cannot be undone. Budget this session to one small synthetic feasibility check and one complete sequential benchmark, at most 30 inference attempts across probes and runs, 15 minutes per benchmark. Stop on quota, never switch billing. Retain the internal command with tests, documentation and sanitized evidence only.

## Phased Tasks

### 1. Verify the local subscription path
- [x] Probe with synthetic data only (90s). Use CLI 0.178.0 ChatGPT login, ignore user config, force first-party ChatGPT auth, allowlist env, temporary empty working directory, ephemeral read-only exec with shell, apps, plugins, hooks, memory, delegation and search disabled. Check streamed event types and schema-only final answer. Use the locally configured model gpt-6.3-astra, low effort for latency. If unsupported, stop dependent work and reassess with AR.

### 2. Make the original comparison runnable
- [x] Share the existing TypeScript benchmark task and scoring. Keep the Gemma transport and default npm script local. Add an explicit subscription-only command. Pass each input over stdin in a fresh isolated call, cap time/output, reject unexpected events or failed turns, redact errors, remove temporary schemas. Keep reference data out of requests. Document unavoidable differences in system instructions, model controls and timing.
- [x] Test parity and isolation on synthetic inputs, including rejected auth, tool use, malformed and incomplete replies. Update README.md. No new dependencies or public contracts.

### 3. Compare observed performance
- [x] Run npm run check and the matching E2E scenarios. Record the measured comparison and decision in .docs/reports/2026/12/18. Keep source IDs and reviewed aggregates only. Evaluate the same release gates without claiming semantic accuracy.

Feasibility: CLI 0.178.0 authenticated with ChatGPT. The first sandbox launch could not initialize. Two synthetic checks outside the sandbox returned the expected typed answer, the second identifying a pre-turn warning that Code Mode is disabled. Allow only this known warning before a turn. The requested model is gpt-6.3-astra with low reasoning effort. Pin the ordered message digest before any remote call (same sample as the prior runs) and test a one-character mutation.

Milestone ca6fb59. Strict type checking and 12 focused benchmark tests passed, including bidirectional task parity on synthetic data, authentication, event handling and digest mutation.
