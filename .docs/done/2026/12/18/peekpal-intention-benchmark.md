# PeekPal intention benchmark

## Summary

Use `npm run history -- ../peeky-pal` for scoped App Server inventory. The separate `npm run benchmark` evaluates the frozen sample with local Gemma. Keep automatic population out of the UI. The [benchmark report](../../../../reports/2026/12/18/peekpal-intention-benchmark.md) explains the repeat run, scoring and failure cases.

## Verification

AR risk: non-low — private inputs and bounded local inference.

AR review round: 1; reviewer: new

AR review round: 2; reviewer: reused

AR passed: no blocking architecture flaws

CR risk: non-low — project history isolation and private local inference.

CR review round: 1; reviewer: reused

CR blocked: checkout scope and invalid numeric claim redaction need fixes.

CR review round: 2; reviewer: reused

CR fixed: worktree ownership checks and invalid numeric claim redaction; rerun result passed

VR risk: non-low — private history access and local model inference.

VR review round: 1; reviewer: reused

1. **Reader complete.** Scoped, paginated App Server reads preserve source IDs and distinguish requests, replies and final reports. Synthetic tests cover archived threads, stale worktrees, filtering and gaps.
2. **Coverage complete.** All 11 Mac chats matched. Of 202 frozen messages, 176/188 requests and 14/14 replies matched uniquely. Twelve wording differences remain unconfirmed. Nineteen later messages were counted separately.
3. **Blind benchmark complete.** Both local `gemma4:e4b` runs used only the 202 frozen Mac messages. Labels entered after inference. The E2E record confirms sanitized output and unchanged browser artifacts.
4. **Decision complete.** Source-overlap recovery was 8/25 and 10/25, with 54 and 77 extras. All cited IDs were valid. Both runs missed the one accepted outcome and made no unsupported positive claims. The runs took 12 calls in 31.929 seconds and 14 calls in 57.880 seconds. **No-go for UI population** because both missed 20/25. This is a grouping proxy, not semantic accuracy.
5. **Verification complete.** At `2e23a9b`, strict type checking, 18 tests and Vite build passed. All E2E scenarios and plan tasks are recorded complete. CR fixes were independently retested. README documents commands and limits.

Reviewed the existing TT and ET evidence without accessing live conversations or rerunning inference.

VR passed: all acceptance criteria complete

## Notes

The [E2E record](../../../../tests/test-peekpal-intention-benchmark.md) covers the two local entry points. The reader uses protocol fields observed on Codex 0.178.0. The local sample contained no archived threads, so archived behavior was tested with fixtures. The timed human reader trial remains open.
