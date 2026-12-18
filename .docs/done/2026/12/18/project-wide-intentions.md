# Project-wide grouping with a separate acceptance pass

## Summary

Added `npm run benchmark:project` for two subscription calls over the same original PeekPal Mac evidence. Both runs produced shorter review lists while missing six independent goals. The detailed comparison is in the local report at `.docs/reports/2026/12/18/project-wide-intentions.md`.

## Verification

AR risk: non-low — real chat content leaves the device and consumes subscription quota.

AR review round: 1; reviewer: new

AR passed: no blocking architecture flaws

CR risk: non-low — private sample transmission and subscription usage.

CR review round: 1; reviewer: reused

CR passed: no major findings

VR risk: non-low — private project evidence and subscription usage.

VR review round: 1; reviewer: reused

1. **Grouping complete.** Each run processed the pinned 202 Mac messages from 11 chats in one blind grouping call using the existing Codex subscription.
2. **Decision pass complete.** A second isolated call assessed each fixed group. Both runs identified acceptance at 230 and avoided false acceptance at 250 and 284. All citations belonged to their groups.
3. **Comparison complete.** Both runs matched 19/25 intentions, versus 23 previously, with 1 and 3 extras versus 106. Multi-chat evidence improved from 4 to 7 matches. Runs took 32.612 and 30.787 seconds. Both missed the recovery target and made 12 and 13 unsupported verification claims respectively. Automatic publication remains unsuitable.
4. **Verification complete.** At `f6a2b85`, type checking, 26 tests, build and both E2E scenarios passed. The scorer, earlier entry points and browser assets remained unchanged. README and the sanitized report document the command and limitations. All planned tasks are complete.

Reviewed recorded evidence without rerunning inference or accessing live history.

VR passed: all acceptance criteria complete

## Notes

Four subscription calls covered two sequential runs. Earlier measurements were reused. See the [execution record](../../../../tests/test-project-wide-intentions.md). Live history access, browser behavior and the default local benchmark remain unchanged.
