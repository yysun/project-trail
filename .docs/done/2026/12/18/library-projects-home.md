# Library Projects home

Example navigation and fragment URLs superseded by [Studio-only URLs](studio-only-routes.md).

## Summary

Projects combines the user library with local Codex and Claude Code discovery. Cards show human activity and saved intentions. Search persists. Examples stay separate.

Eight verified historical folders now contribute to five current projects. Eleven unmatched folders remain searchable under Archived projects. Users can link or unlink a folder. Explicit history reads include linked folders and deduplicate the evidence used for analysis while retaining every citation.

## Verification

VR risk: non-low — private history discovery, persistent folder associations and citation preservation.
VR review round: 2; reviewer: reused

1. Complete. All home routes showed the library and discovered projects. CLI edits refreshed the view. Empty and failure states never substituted examples.
2. Complete. Search, drag, group edits, removal and navigation passed. Stale saves preserved the draft.
3. Complete. Examples retained separate grouping, legacy bookmarks and a return path. Static preview had no library access.
4. Complete. Disposable trials verified CLI and browser consistency without automatic registration, imports or model calls.
5. Complete. The one-time migration preserved eight checkouts, two groups, 375 sources, 62 curated histories including 21 shared, and 66 distinct drafts. The previous reader opened the result. Retry preserved edits.
6. Complete. Discovery matched 112 current folders, including 37 shared. Same-name folders stayed distinct. All cards showed intention status. Add group worked when empty and registered only selected members.
7. Complete. Provider rows counted human messages and distinct chats. Saved intentions were highlighted. Search survived reload and the redundant Saved row was absent.
8. Complete. Eight verified links contributed 376 messages across five targets. Only links and revision changed in the real library. Disposable CLI reads included linked history.
9. Complete. Studio showed 19 historical folders with 652 messages, including 11 unresolved archives. Search, linking, reload and undo passed without disclosing prompts or absolute paths.
10. Complete. Independent retesting confirmed distinct requests survived separate reads. Replay added zero. Numeric citations and personal decisions survived. Tests covered malformed metadata, stale writes, ambiguity and returned folders.

All plan tasks complete. AR and CR passed after correction. Type checking, 61 tests, production build and all eight ET scenarios passed.

VR passed: all acceptance criteria complete

## Notes

The delivery check ran `npm run check` on a clean export of `5ef1a52`. Type checking, all 59 committed tests and the production build passed. The earlier 61-test run included two unrelated benchmark tests in the working tree.

Linking updates scope without importing messages. A returned folder suspends its link. Unlinking retains existing evidence. The installed ProjectTrail skill documents the matching rules. See [trial evidence](../../../../tests/test-library-projects-home.md).
