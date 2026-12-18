# Shared ProjectTrail workspace

Base f6a2b85a5a56b97692a57faf99c24c8f70627558. Entry has prior session work on benchmark reports, Gemma, the draft adapter and generation, including overlapping edits to README, package.json and Vite. Preserve that work. Include the prior source, tests and documentation required for the existing draft import and working checkout as a separate prerequisite milestone. Keep unrelated benchmark records out of story commits. No .docs index. Reference the project-manager skill workflow, CLI-backed folder state and Studio refresh. This is a local single-user developer checkout.

## Phased Tasks

### 1. Shared state and host workflow
- [x] First SS probe Node's native TS execution, secure temporary file creation and existing snapshot/draft resolution. Stop dependent work if unsupported. Capture the existing draft prerequisites separately. No live inference or private state in Git.
- [x] Add a small shared TypeScript core. Use a single new versioned private JSON workspace under ~/.project-trail or explicit absolute TRAIL_HOME. Atomic same-directory replacement, exclusive writer lock with documented crash recovery and revision checks. Refuse unsafe files, unknown versions and invalid state. No previous format is migrated. Existing examples remain browser-local.
- [x] Provide a repo-relative CLI via bin and npm. Register canonical project folders, list and manage groups, manage intentions, link evidence, correct and merge/split. Preserve human overrides independently of generated suggestions. Host refresh targets stable IDs explicitly, with revision checks and no implicit deletion. Preserve source identity and prior evidence. Include bounded scoped Codex history read and submission via JSON stdin, and explicit initial import of the pinned local Mac draft as an isolated sample. No user content in shell commands required.

### 2. Web and skill
- [x] Add a loopback-only local API to the Vite development app, consuming the core directly. Restrict origin/host, require a custom header and checked writes, reject oversized or unsupported operations. No browser-triggered history reads, arbitrary filesystem access, process control or model calls. Add trail open with server discovery/start and scoped URL for the host browser.
- [x] Add shared local navigation and editing to the existing UI, with scoped links and refresh when safe. Keep curated routes and localStorage intact. Use plain text for untrusted data. Implement repository skill, document use and limits, no global installation or external deployment.

### 3. Evidence
- [x] Cover local file integrity, revisions, durable corrections, source membership and read/write boundaries with automated tests. Run npm run check, run matching isolated E2E, check private artifacts stay outside Git and the production bundle.

Probe passed with Node 22.23.4, mode 0600 and 66 draft intentions validated. Prerequisite commit 0564dc6 isolated the existing draft source and tests. Previous unrelated Gemma edits and benchmark records remain unstaged. AR round 1 passed. Include wrong-workspace port, static state exclusion and concurrent form conflict in checks.

0ee365a added the core, CLI and Vite API. Typecheck passed. A disposable CLI workspace persisted a project, group, intention and the 66 draft items with mode 0600. Live HTTP and full checks pending.

873434c added the browser, skill and setup. Typecheck and quick_validate.py passed. 7b5ab00 added the four passing workspace tests, including real CLI subprocesses against a synthetic Codex server. TT and ET pending.

407dbf9 addressed CR round 1. Human decisions retain the title and proposal seen at the time. Same-name projects use stable IDs in the web view. Typecheck and focused tests passed. Verify colliding labels during ET.

2efe758 isolated Vite cache and process locks by port after ET exposed a collision with an existing Vite process. Focused startup and reuse on a separate loopback port passed.

Final TT and ET passed at 2efe758. See .docs/tests/test-shared-project-trail.md for the evidence.
