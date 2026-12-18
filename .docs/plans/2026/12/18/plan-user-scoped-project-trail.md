# User-scoped ProjectTrail

Base 4630f9f44f1b8431667ec00b36d86276f11ebd47. Preserve unrelated prior Gemma edits in package.json, README.md, scripts and tests and outstanding project-wide benchmark records. No .docs index. Existing store already uses the user's home. Keep the workspace format. The new runtime file is disposable. Install reversible per-user links, never overwrite another tool. No data migration.

## Phased Tasks

### 1. Establish one discoverable local server
- [x] First SS probe the existing listener and its workspace ping, user PATH, Node's ability to run the bin through a temporary link outside the checkout and skill resolution. Proceed if compatible, or diagnose before making changes. Preserve the existing development process.
- [x] Reuse private file validation and atomic writes. Publish PID, validated port, loopback URL and start time from Vite, with identity verified by ping. Discover from the effective home independent of cwd. Prefer its live server to a new port, otherwise try TRAIL_PORT or 43173. Repair stale records, handle concurrent opens, reject foreign listeners on the requested port. Never signal a PID from metadata or request arbitrary URLs. Keep static builds isolated. No workspace writes for discovery.

### 2. Make global use the default
- [x] Update the skill, help and README to use the global CLI from any project and keep a safe checkout fallback. Install the CLI under ~/.local/bin and skill under ~/.agents/skills as links to this checkout, checking for collisions. Keep Node and this checkout as prerequisites. No shell profile edits.
- [x] Add targeted automated tests and run npm run check. Complete isolated E2E including real cross-directory commands, default account installation, original process, private records, custom port reuse and stale recovery. Do not add sample records to the user's library.

AR round 1 passed. SS probe passed with Node 22.23.4. An external temporary CLI link ran, the skill link resolved, ~/.local/bin was on PATH, and the original Vite process 26566 answered on 43173 with the expected default-home identity. No existing global targets or library files.

9841065 added private runtime discovery. Typecheck and the four existing workspace tests passed. The original process published a mode 0600 server.json in a mode 0700 folder and trail open reused it without creating a data file.

ca21418 updated global usage and fallback guidance. Both account links were absent and were installed without overwrites. trail help succeeded from /private/tmp and skill validation passed.

80698bd added four passing runtime tests. First ET found the empty library still required starting from the checkout in its instructions. Include src/workspace.ts empty-state text in the global usage update so the real UI matches the CLI and README.

52d3861 aligned browser instructions with the global CLI. Final TT and ET passed including simultaneous cold starts and stale recovery. Evidence is in .docs/tests/test-user-scoped-project-trail.md.
