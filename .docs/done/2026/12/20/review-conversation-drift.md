# Review saved outcomes and conversation drift

## Summary

Check what the row already says before evaluating a replacement. Preserve both speakers in authorized conversation review while keeping stored citations human-only.

## Verification

VR risk: non-low — private conversation access and evidence integrity.
VR review round: 1; reviewer: reused

1. **Saved outcomes complete.** Both reviewers caught the stored `Survived` contradiction on CLI readback. The corrected draft did not mask it. The restricted review withheld the title-only repair and preserved the manual pause.
2. **Conversation drift complete.** The reviewer traced the assistant’s substitution to T2, the user correction to T3 and unsupported deployment to T4. The saved-only reviewer reported missing context without guessing.
3. **Privacy and compatibility complete.** Isolated tests excluded foreign, hidden and tool text. Review returned five messages without changing the revision. Ordinary import retained only three human records with matching citation IDs. Instructions preserve packet and access limits.

Both CR rounds passed. All plan tasks are complete. `npm run check` passed 96 tests and both builds. Installed validation, 30 links and all three synthetic E2E scenarios passed.

VR passed: all acceptance criteria complete

## Notes

Milestone `3a72e83`. The internal read needs permission to read project-wide local history. Saved-only evidence cannot establish missing assistant replies. No live library review or migration.
