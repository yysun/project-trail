# Library Projects home

Git base 217e0f849d1f4bd9e4e498285d0bf87e15f31590. Other in-progress benchmark work and the previous correction's uncommitted verification docs are outside this change.

Keep one live workspace mount, revision poll and group editor. Reuse the card styling and pointer behavior. Grouping by drag can preselect the editor for confirmation. Derive per-project message and chat totals without exposing paths or raw messages on the home API. Isolate the sample initializer from the main entry, including browser-only sample storage. Preserve old detail links. #examples replaces the previous sample index. All intentions stays available at a dedicated local route. Static builds cannot use the user API and should offer an explicitly labelled examples route.

No one-way data change or CLI removal. The explicit migration below is the only personal write. Switching #projects to the personal library is the requested route change. Rollback leaves real and example data intact. Main risks are confusing the two stores, stale or unsaved edits on poll, stale event handlers and navigation races. Limit the manual trial to isolated temporary homes and local servers for this story. Use no paid services.

## Phased Tasks

### 1. Separate entry points
- [x] Route personal Projects and All intentions separately from examples. Keep example deep links and isolate sample code and group preferences. Cover routing boundaries with tests.
### 2. One live Projects page
- [x] Render searchable library groups and project cards including counts. Reuse the editor, existing revision updates and drag behavior. Handle empty, missing, stale and failed data without a sample fallback. Test API counts and privacy.
- [x] Update README and skills/project-trail/SKILL.md with current routes and source-of-truth behavior.
### 3. Preserve existing analysis

The user requested migration after the first review. Inventory found eight matching sibling checkouts, 62 curated tracks (21 span projects), 375 prompts and a separate draft of 66 proposals. Example-only UI work can resume after revised AR. Original and alternate analyses share prompts but use different grouping. Browser example layout preferences and benchmark reports stay separate.
- [x] Use an explicit CLI-only atomic import into an empty library. Require all input and reject conflicts, including any existing library contents. Retry must not duplicate or overwrite. Bind checkouts to real paths, keep original inputs unchanged and avoid any model or history calls.
- [x] Keep workspace v1 readable by old clients. Use existing local proposals and citations for the decision project. Preserve curated facts and other project references as optional historical data. Keep user decisions untouched. Resolve complete histories for shared scopes and CLI/web details. Distinguish draft, curated and manual work. Add regression tests.
- [x] Rehearse against a disposable library before applying to the user library. Verify the original CLI can still read it. Verify the actual migrated inventory and view. Keep originals for recovery, never auto-clear a user library.
### 4. Discover local projects before analysis

The user's !! correction changes the empty-state scenario. The actual migration succeeded before this request. Never rerun it. Retain its verification and use isolated fixtures for the new discovery cases. Live inventory showed 61 distinct Codex roots plus session-only folders, and Claude folders in config, prompt history and transcripts.
- [x] Read local Codex project roots and interactive thread directories plus Claude project keys, history project fields and first transcript cwd. List existing directories by canonical path, including non-Git folders. Skip missing or unsafe inputs and signal partial coverage. Do not execute a provider, write on discovery or send absolute paths, message contents or settings to the browser. Keep discovery separate from static examples. Refresh the inventory without scanning histories on every workspace poll.
- [x] Keep named links and library IDs intact. Return opaque identities for discovered folders. Show provider labels, derived active intention badges including shared scopes, and Add group even when empty. Search and open discovered cards. Saving a group with selected discovered members can register only those members, after validation by the server against current discovery. Retain rejection of arbitrary path registration and stale writes. Cover changes in tests and docs.
### 5. Verify the user journey
- [x] TT run npm run check.
- [x] ET run .docs/tests/test-library-projects-home.md against isolated data in the in-app browser and record results.

AR risk: non-low — changes the default Studio route and exposes live library grouping on the home screen.
AR review round: 1; reviewer: new
AR passed: no blocking architecture flaws

The explicit migration request supersedes the original no-personal-write constraint and invalidates the first AR. Example separation work started before the request. No user data has been written.

AR risk: non-low — persistent migration into the user library and cross-project ownership.
AR review round: 2; reviewer: reused
AR passed: no blocking architecture flaws
SS 84b5542 — type checking and 11 route and workspace tests passed.

SS 9e0981a — migration tests passed, including an incomplete checkout and repeated import after editing. During ET the three Agent World cards showed identical AW labels. Use the first and last name components so the group mosaic distinguishes them.

SS 9e0981a rehearsal and real import completed before the correction. Older reader opened both, 375 sources, 62 histories, 21 shared, 66 draft proposals, zero manual edits. No repeat migration. Earlier AR/CR and TT require reassessment after this correction.

AR risk: non-low — automatic discovery reads local provider metadata and explicit group saves can register new folders.
AR review round: 3; reviewer: reused
AR passed: no blocking architecture flaws

SS 795ae6a — type checking and six focused discovery and workspace tests passed. Independent inventory and discovery matched by sorted real-path digest. 91 Codex, 58 Claude Code, 37 shared, 112 distinct folders. No additional interactive session roots outside the index.

CR risk: non-low — provider discovery and explicit registration through group saves.
CR review round: 3; reviewer: reused

Reviewed 217e0f8..795ae6a including earlier routing and migration changes. Independent API check verified path and prompt privacy, no registration on load and rejection of an alias retargeted before save.

CR passed: no major findings

TT passed npm run check with 55 tests. ET passed isolated and live checks as recorded in .docs/tests/test-library-projects-home.md.

### 6. Historical folders correction

This correction reopens discovery, documentation and verification. AR/CR/VR invalidated. Include the pending human counts, intention styling and search changes since 795ae6a. Preserve unrelated benchmark and previous story edits. User now authorizes saving confirmed links. No one-way format change. Use optional workspace v1 path pairs for explicit associations only, understood by new clients and preserved by old readers. No triggers on names alone. Confirm by local repository history, worktree provenance or strong independent evidence. Apply verified associations via the CLI, never hard-code personal paths. Review unresolved cases in Studio. Do not repeat migration or import messages into the personal library.

- [x] Verify read-only feasibility for the confirmed rename and snapshot overlap, using at most one scoped historical read plus metadata checks. If Codex cannot query missing directories safely, revise this plan before dependent work.
- [x] Reuse server discovery, read-only provider scans and polling. Separate absent paths from access failures. Cache only counts and stable opaque identities, combine by original message and chat identity. Hide empty archives. Keep registration paths and examples separate.
- [x] Add reversible revision-checked links via validated CLI batch and Studio opaque selections. Check current directory and historical eligibility at save. Ignore associations when the old folder returns. Include missing roots only for confirmed links in explicit CLI history reads. Reuse canonical evidence identity. Reconcile numeric snapshot and live evidence only for unambiguous matching kind, normalized text, project and minute. Preserve stored citations, never delete duplicates or change decision records. Test replay, collisions and provider boundaries.
- [x] Connect historical summary, archived list, search and link/unlink controls to the real Projects page. Update README and skill. Test the earlier uncommitted human counts, search and styling in scope.
- [x] Rehearse the confirmed batch against isolated state, check real associations, then apply once using the CLI. Compare all original library data and verify Studio. Preserve remaining uncertain paths for explicit review. TT/ET as above.

AR risk: non-low — historical associations affect private history scope, evidence deduplication and stored links.
AR review round: 4; reviewer: reused
AR passed: no blocking architecture flaws

SS probe confirmed the missing llm-router path works alongside agent-world-runner in the read-only App Server query. 35 Codex human messages (34 current plus one historical), 68 Claude historical messages and 13 exact Codex snapshot matches. Limit numeric reconciliation to unique Codex matches in both directions. Unlink retains imported citations. Do not silently attach a returned directory.

SS bf29989 — pending human-only filters, search and highlighting. npm run check passed with 57 tests and the prior in-app browser verified both real provider totals, search persistence and absence of the overlapping Saved row.

SS focused checks passed for discovery, manual link/undo, identity overlap, numeric snapshot reconciliation and CLI replay. An isolated in-memory copy of revision 1 passed validation with eight proposed links contributing 376 human messages to five current folders. Removing those links reproduced the complete original data. The evidence includes one documented rename with a matching commit, two prior workspace checkouts with matching remote and commits, one nested path with ten matching commits, three Git worktrees with matching commits or recorded SHA and a provider worktree under the current repository. Other candidates stay unlinked.

SS 7fea06c — type check and 14 focused tests passed.
CR risk: non-low — cross-project evidence scope and persistent historical folder links.
CR review round: 4; reviewer: reused
CR blocked: distinct requests can disappear across refreshes.

SS 5ef1a52 — retained provider IDs on import and deduplicated the analysis view. A new test brings the same wording in two chats across separate reads and confirms ambiguity cannot suppress either request. All four archive tests passed.

CR risk: non-low — historical folder scope and persistent citation identity.
CR review round: 5; reviewer: reused

Independently retested the original failure at `5ef1a52`. Separate reads retained both distinct provider identities and the snapshot citation. Replay added zero, Claude evidence stayed separate, and changed citation text was rejected. All four archive tests passed. No personal data changed.

CR fixed: retained exact provider identities and deduplicated only the analysis view; rerun result passed

The installed CLI saved the eight rehearsed links in a single revision-checked write. The original state matched the rehearsal digest. Full state comparison passed after allowing only revision 1 → 2 and the exact links. TT passed type checking, 61 tests and production build. ET passed in the in-app browser on the disposable library and the live home page. See scenarios 7 and 8 for results.
