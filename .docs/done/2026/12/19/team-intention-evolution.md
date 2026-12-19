# Team intention evolution

## Summary

A team review can now explain how a requirement changed while retaining the original goal and current position. Studio search, comparison and PDF use the history. Older reviews still display the goal. The PMS3 refresh retained the existing inventory and individual decisions.

## Verification

Milestone `108bd40`. See [scenario results](../../../../tests/test-team-intention-evolution.md).

AR risk: non-low — persisted reviews, shared rendering and private data.
AR review round: 2; reviewer: reused
AR passed: no blocking architecture flaws

CR risk: non-low — shared report behavior and backward compatibility.
CR review round: 1; reviewer: reused
CR passed: no major findings

### Independent verification

VR risk: non-low — persisted team reviews, private evidence and a full-group PDF export.
VR review round: 1; reviewer: reused

1. **Complete.** Optional `team.evolution` validates nonblank text up to 4,000 characters. An older v1 CLI preserved the field through a note edit. Tests confirmed goal fallback, personal precedence and exclusion of private notes from reports.
2. **Complete.** Board, comparison and PDF share the reviewed history. Detail preserves the original goal and current position. English and Chinese Studio checks covered search, multiline text, escaping and preview. `npm run check` passed typecheck, 95 tests and build.
3. **Complete.** Two reviewers checked 64 histories each and rechecked corrections. All 128 had REQ and Git evidence. Five lacked matching Done reports, with gaps recorded. Direct evidence corrected 20 summaries and two inferred directions. Revision 791 to 919 added one review per team intention, preserved prior edits, dates, goals, IDs and actions, and left all 66 personal record hashes unchanged. All 194 rows matched the localized 56-page A4 landscape PDF with a 12-month timeline. Sampled pages showed no clipping.

All plan tasks are complete. The stale reference sentence was removed. This review reused the recorded CLI, editorial, Studio and PDF checks without accessing private records.

VR passed: all acceptance criteria complete

## Notes

Team directions were 103 retained, 15 changed, 8 unresolved and 2 superseded. A direction is an inference. A documentation commit can establish chronology without verifying a release or acceptance. The review did not exercise deployed services. The report and evidence index stay outside the repository.
