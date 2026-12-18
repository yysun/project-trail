# Project-wide benchmark E2E

1. From the reviewed code with ChatGPT login, run the new command twice sequentially. Expect two isolated requests per run and complete, sanitized scores over the same pinned 202 messages and 25 references. Document real failures and stop on incomplete outputs.
2. Recheck one-to-one matches, multi-chat coverage, source validity and decision errors from sanitized IDs. Compare against the previous reports. Verify the scorer, browser assets and existing entry points remain intact and no raw results enter the working tree.

## Verification on December 18, 2026

At `f6a2b85`, `npm run check` passed type checking, 26 tests and the Vite build. The sample, snapshot, scorer, extraction, previous benchmark entry points, frontend, design snapshot and Vite configuration were unchanged from `47a8461`. The JS and CSS hashes remained D2fIxGxA and CFmn3pDB. No project benchmark markers appeared in the built frontend.

Two sequential runs of `npm run benchmark:project` via the ChatGPT login completed four schema responses on the pinned Mac sample. Each run produced exactly two calls and 19 matches, with 20 and 22 predictions respectively. No raw model text, messages or credentials appeared in the recorded output or changes.

Recomputed one-to-one matches from numeric IDs for all five runs. All 62, 87, 129, 20 and 22 assignments agreed with the scorer. Each new decision citation belonged to its predicted group. Both runs cited 230 for acceptance on reference 18. All sources for the six misses appeared in other predictions. See the [comparison and limits](../done/2026/12/18/project-wide-intentions.md#verification). Both E2E scenarios passed. Both model runs fell short on recovery and unsupported verification.
