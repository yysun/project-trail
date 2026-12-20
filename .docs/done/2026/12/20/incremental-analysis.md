# Refresh from the last reviewed evidence

## Summary

A whole-project or group refresh compares both chat roles, requirements, completion reports, Git and saved decisions against a private checkpoint. Only a completed review advances it. The skill retrieves prior context for affected goals and preserves untouched rows.

## Verification

VR risk: non-low — private evidence, immutable citations and checkpoint correctness.
VR review round: 1; reviewer: reused

1. **Complete.** Five bundled CLI tests, the role-change replay and independent retests covered chat changes, document edits, Git rewrites and deepening, unavailable sources, project ownership, group changes and manual edits.
2. **Complete.** Isolated CLI runs confirmed write-free previews, interruption recovery, stale completion rejection, citation conflict handling and detection of post-scan changes. The private cache leaves the workspace format unchanged.
3. **Complete.** Installed skill checks and paired reviews confirmed historical retrieval, assistant drift detection and inventory review. A reviewer cleared the saved rows at revision 8 before completion. The next preview returned unchanged.
4. **Complete.** Both readers found all three expected changes and matched every expected outcome. No IDs, citations or decisions were lost. All ten unaffected rows were identical. Prepared reviewer input fell 75.4%, from 26,720 to 6,573 UTF-8 bytes. Raw overlapping outputs fell 66.0%. All 87 messages were rescanned locally. This was one synthetic fixture with Codex unavailable.

All plan tasks are complete. The recorded `npm run check` passed 101 tests. No new tests were needed for VR.

VR passed: all acceptance criteria complete

## Notes

The first saved run establishes a baseline. Measurements cover prepared evidence bytes, excluding model instructions and later verification. No real project library was imported or updated. See [refresh from changes](../../../../../docs/reference.md#refresh-from-changes).
