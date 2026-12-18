# Subscription Codex comparison

## Summary

Added the opt-in `npm run benchmark:codex` command. The default benchmark continues to use local Gemma. The [comparison](../../../../reports/2026/12/18/codex-intention-comparison.md) shows why higher coverage still leaves a reader with too much manual verification.

## Verification

AR risk: non-low — private messages leave the machine and consume subscription quota.

AR review round: 1; reviewer: new

AR passed: no blocking architecture flaws

CR risk: non-low — private sample transmission and subscription authentication.

CR review round: 1; reviewer: reused

CR passed: no major findings

VR risk: non-low — private sample transmission and subscription usage.

VR review round: 1; reviewer: reused

1. **Blind run complete.** The ChatGPT-authenticated command processed 202 pinned Mac messages in 11 isolated calls plus one consolidation. No tool events, raw transcripts or account IDs appeared in the recorded output.
2. **Parity complete.** Shared prompts, schemas, validation, consolidation and scoring matched the original implementation. The default benchmark remains local. Negative tests covered changed inputs, authentication, tool events and incomplete responses.
3. **Comparison complete.** Codex matched 23/25 references versus Gemma’s 8/25 and 10/25. It took 119.154 seconds, cited 569 valid references and produced 106 extras. Four unsupported acceptance claims and one missed acceptance rule out automatic publication. Overlap measures grouping, not semantic accuracy.
4. **Verification complete.** At `ca6fb59`, type checking, 22 tests, build and both E2E scenarios passed. Browser assets stayed unchanged. README documents the remote command and limitations. All plan tasks are complete.

Reviewed recorded evidence without rerunning inference or accessing private history.

VR passed: all acceptance criteria complete

## Notes

One live Codex run used the existing ChatGPT subscription. The comparison used both earlier Gemma results. See the [execution record](../../../../tests/test-codex-intention-comparison.md) for checks and scope. No UI or live history changes.
