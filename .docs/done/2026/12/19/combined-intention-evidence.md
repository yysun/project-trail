# Combined intention evidence

## Summary

On a requested analysis or refresh, ProjectTrail now drafts one history from the selected chats, local done reports and Git messages. It looks for overlooked requests across group members and distinguishes what changed, what was checked and what the user approved. Reports and Git are optional. The independent review uses the same evidence.

## Verification

AR risk: non-low — Default analysis expands access to private local project records across group members.
AR review round: 1; reviewer: new

AR passed: no blocking architecture flaws

CR risk: non-low — Intention analysis adds access to private local repository records.
CR review round: 2; reviewer: reused

CR fixed: restored Memory-only scope and removed replay answers from installed prompts; rerun result passed

VR risk: non-low — Intention analysis adds access to private local project records.
VR review round: 1; reviewer: reused

1. **Complete.** The installed skill combined Client chat and report evidence with Server commits. Missing reports and empty folders yielded narrower claims. Source limits and provider gaps were checked by inspection.
2. **Complete.** The preview reconciled duplicates and a rollback without treating DD or GC as approval. The PMS3 sample preserved the format-only approval, unverified SQL coverage and distinction between 21 launches and one isolated write and readback.
3. **Complete.** The preview retained the receipt request, separated unmatched tax work and kept structured citations human-only. All final report paths and commit references matched the frozen inputs. Independent review caught both injected overclaims and cleared the corrected draft after two rechecks.
4. **Complete.** The scope test excluded outside report content. Inspection confirmed paging, conflict handling, Memory and lookup limits. Both quick starts and the reference document the reads. The library revision and selected Git states were unchanged. No CLI, storage or export code changed.

All plan tasks are complete. CR passed after correction. `npm run check` passed with 87 tests and both builds. The PMS3 replay covered ten records in preview mode.

VR passed: all acceptance criteria complete

## Notes

[Scenarios](../../../../tests/test-combined-intention-evidence.md) · [Plan and evidence](../../../../plans/2026/12/19/plan-combined-intention-evidence.md)

The agent performs the reading on request. There is no background import or repository evidence store. Large-input handling was inspected, not load-tested. The replay made no saved proposals.
