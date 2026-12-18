# User-scoped ProjectTrail

## Summary

The installed CLI and skill share one personal library and discover the active local server from any project. Runtime metadata lives beside the existing data file. The original server stayed running.

## Verification

AR risk: non-low — account-level installation, private runtime metadata and concurrent server discovery.

AR review round: 1; reviewer: reused

AR passed: no blocking architecture flaws

CR risk: non-low — account-wide installation and shared private state.

CR review round: 2; reviewer: reused

CR fixed: corrected empty-library instructions for the installed CLI; rerun result passed

VR risk: non-low — account-level installation, private runtime metadata and concurrent server discovery.

VR review round: 1; reviewer: reused

1. **Complete.** CLI and skill links were installed without overwrites and resolved from two unrelated directories. Repository entry points remain available.
2. **Complete.** Default account opens created no workspace data. Relative project registration worked in isolated directories. Open and restart preserved workspace bytes, including IDs and revisions.
3. **Complete.** Private `server.json` matched the original listener on port 43173. Custom-port discovery reused the same process and returned correct project and group links.
4. **Complete.** Concurrent starts converged on one server. Missing, corrupted and mismatched records recovered safely. Foreign workspaces, unsafe metadata and cross-origin requests were rejected. Unrelated servers remained available.
5. **Complete.** At `52d3861`, typecheck, 39 tests, build, skill validation and isolated E2E passed. The in-app browser confirmed the corrected `trail project add .` guidance. README covers installation, use, storage and recovery. Natural-language invocation in a fresh Codex session was not exercised.

All plan tasks are complete. Both code review rounds passed after the guidance correction.

VR passed: all acceptance criteria complete

## Notes

Account links depend on this checkout. Keep it and its dependencies in place. A lost custom-port record requires the port once for rediscovery. No history was read and no projects were added to the user's library. Test processes and temporary homes were removed.
