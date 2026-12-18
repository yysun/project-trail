# Shared ProjectTrail workspace

## Summary

The ProjectTrail skill translates requests into CLI commands. Both the CLI and the existing local web app operate on a revision-checked private workspace. Human decisions retain the proposal and title reviewed at the time.

## Verification

AR risk: non-low — shared persistence, concurrent edits and private history cross CLI and browser boundaries.

AR review round: 1; reviewer: new

AR passed: no blocking architecture flaws

CR risk: non-low — concurrent local servers must keep private workspaces isolated.

CR review round: 3; reviewer: reused

Round 1 blocked on changing accepted titles and duplicate project labels. Round 2 confirmed both fixes. Round 3 checked the Vite lock correction found during ET.

CR fixed: isolated Vite process locks by port; rerun result passed

VR risk: non-low — private evidence, durable user decisions and concurrent CLI and browser edits.

VR review round: 1; reviewer: reused

1. **Complete.** The repository skill and CLI share TypeScript operations with the app. Isolated CLI runs confirmed registration, grouping, inspection, scoped links and server reuse.
2. **Complete.** The Codex fixture supplied two scoped messages. Manual creation, cited updates and import of 66 proposals linked to 202 PeekPal messages passed. Proposals remain distinct from human decisions. No live history or inference was used.
3. **Complete.** Fresh processes and reloads preserved corrections, decisions and reviewed proposals. Tests covered all decision actions, merge, split, source retention and rejection of ambiguous, invalid and stale writes.
4. **Complete.** In-app browser checks confirmed group and intention edits, duplicate-name disambiguation, citations, CLI refresh and preservation of an unsaved form during a conflict. Both curated groups and eight example projects remained available. Import leaves the existing draft intact.
5. **Complete.** At `2efe758`, typecheck, 35 tests, build, skill validation and isolated E2E passed. HTTP and bundle checks confirmed private state stayed outside static delivery and Git. README covers setup, privacy, limits and recovery.

All plan tasks are complete. Prior review findings and the Vite port collision were resolved and retested.

VR passed: all acceptance criteria complete

## Notes

The private JSON file is for one local user. No automatic import or migration. The existing examples still contain real prompts and must stay local. The test server and disposable workspace were removed. No global skill installation or provider calls.
