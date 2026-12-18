# Studio-only URLs

## Summary

Studio is the only app view. The browser and CLI open personal projects and groups directly. Valid Studio bookmarks resolve in place. The dated intention board remains unchanged. The separate design reference stays local.

## Verification

VR risk: non-low — direct links and private historical inputs affect the browser and CLI.
VR review round: 1; reviewer: reused

1. Complete. The viewer and sample modules are gone. Retired example links open Projects. The build scan found no sample content, and static preview showed startup instructions only.
2. Complete. Studio and `trail open` agreed on `/group/agent-world`. Tests covered duplicate names and legacy IDs. Browser checks passed for encoded names, reload, Back, Forward and stale-bookmark recovery after `17bdd66`.
3. Complete. Agent World retained 28 intentions, 107 prompts and five quarters. PeekPal Mac retained six Engineering intentions and daily counts of 14, 3 and 3. Filters and editing controls remained available.
4. Complete. Both JSON fixtures are absent. The design file matches `cef8254` byte for byte, and both Studio design URLs returned 403. CLI data matched before and after at revision 2, including 375 messages, 62 intentions and 66 drafts. Missing offline input stopped extraction. Explicit input passed the digest check.

All plan tasks and five browser and data scenarios passed. The isolated delivery passed type checking, 63 tests and the production build. The working tree passed 65 tests, including two unrelated tests. CR passed after the bookmark fix.

VR passed: all acceptance criteria complete

## Notes

The standalone HTML retains its embedded prompts. The two ignored JSON files were moved to Trash. Historical tools require an explicit absolute `TRAIL_SNAPSHOT` path. Neither those inputs nor a new analysis are needed for saved Studio history.
