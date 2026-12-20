# Incremental analysis

Base `3a72e830a5e95b7567ac6ef652b4032fa910e02a`. Keep existing working edits to evidence/reviewer guidance, README, tutorials and prior records. A corrected message with an old date must still change the result. Use content identities, never a timestamp watermark alone.

## Phased Tasks

### 1. Compare scoped evidence
- [x] Add internal bundled `--delta SCOPE` preview and `begin` / `finish TOKEN REVISION` lifecycle. Keep only metadata in disposable private sidecars under TRAIL_HOME. Lock publication, validate scope/revision, use the exact pending inputs, preserve previous analysis on failure. No workspace schema change.
- [x] Reuse scoped chat readers. Compare message identities and content, ordered within each thread. Rescan where providers cannot certify append-only history. Reuse unchanged document fingerprints with reliable stat identity. Detect nested repositories and Done independently, limit REQ discovery to selected projects. Compare pinned Git ancestry, fall back to targeted full verification on rewrites. Include changed row IDs and stale sources.
- [x] Exercise the real packaged CLI on isolated fixtures for first/no-op/changed runs, both speakers, edit/removal, nested Git, source recovery, groups, private storage, manual changes and replay after interruption.

### 2. Connect the editorial workflow
- [x] Wire into unrestricted analysis and refresh only. Keep prior review safeguards. Document cache boundaries and recovery. Check the installed skill and references.
- [x] Run npm run check and .docs/tests/test-incremental-analysis.md. Compare full versus incremental results and input sizes with independent reviewers on the same synthetic data.

Bound the comparison to a single isolated corpus in this run. The cache can be deleted for a cold start. No live import or user project analysis.

AR risk: non-low — private evidence, immutable citations and checkpoint correctness.
AR review round: 1; reviewer: new
AR blocked: missing scoped history lookup and human citation conflict policy.

- [x] Extend the private review-context read with optional chat IDs. Use separate discovery and verification sections in delta output. Only unrestricted analysis can invoke delta. Keep delivery records out of discovery, including the reviewer. Compare actual CLI outputs with the full path, counting unchanged inventory and historical context.
- [x] If new human citations need import, import only with authority before pinning the run or restart after import. Reject completion on conflicting saved human text, changed saved sources, stale revision, superseded run or unlisted row mutations. No rewrite of old IDs or silent acceptance of corrections.

AR risk: non-low — private evidence, immutable citations and checkpoint correctness.
AR review round: 2; reviewer: reused
AR passed: no blocking architecture flaws

Milestone `5e44cfd` passed typecheck, bundle build and three isolated CLI tests. The CLI also supplies the visible inventory for cross-row review, omitting private notes and transcript bodies.

Milestone `fe14232` passed installed validation and link checks. Existing evidence and reviewer edits are retained in the working tree.

CR risk: non-low — evidence isolation and missed corrections.
CR review round: 1; reviewer: reused
CR blocked: protected child projects, archive subdirectories named build and same-HEAD changes in shallow history.

- [x] Correct the three failures and exercise each through the bundle. Fingerprint shallow boundaries independently of HEAD. Use all registered paths for ownership. Keep generated-directory exclusions outside the evidence archives.
- [x] The first packet measured 9,449 vs 28,959 bytes (67% reduction). Remove repeated message bodies and redundant envelopes from the actual reviewer inputs on both paths without changing the corpus, count both raw and deduplicated sizes.

Milestone `011f3c2` passed five CLI tests, typecheck, bundle generation and skill validation. The skill now consolidates overlapping reads by exact message locator in the review packet.

CR risk: non-low — evidence isolation and missed corrections.
CR review round: 2; reviewer: reused
CR fixed: registered child isolation, archive topic handling and shallow Git history detection; rerun result passed

The original reviewer replayed all three failures independently through the packaged CLI. Node 22.23.4 passed npm run check, all 101 tests, both builds, unchanged rebuild of the bundled CLI, the installed skill validator and 38 skill links. A separate temporary CLI replay changed the role under the same text and ID and returned an edit. Restricted routes and completion ordering were inspected in installed instructions. Checkpoint-free preview and conflict handling were exercised by the CLI tests.

Full and incremental readers received separate synthetic packets with the same final sources. Final prepared input was 26,720 vs 6,573 UTF-8 bytes (75.4% reduction). Raw compact JSON from overlapping CLI outputs plus documents and Git was 28,959 vs 9,860 (66.0% reduction). The first comparison was missing the map assistant response in the incremental context and explicit cutoff. Both were supplied before final rechecks. Each reader confirmed the same two personal changes and one new team intention. All three directions matched the fixture. Both retained the manual decision, rejected the assistant's exception and distinguished the rollback from abandonment. Codex was unavailable in the paired fixture. The CLI rescanned all 87 messages, emitted three changed messages and retrieved two conversations with seven messages in total for incremental review. File and Git scans were local. These are input sizes on one fixture, not token, timing or production estimates.

A separate reviewer cleared the reconciled proposals and their actual CLI readback at revision 8. Programmatic comparison found no lost IDs or citations and all ten unaffected records were identical, including a manual acceptance. The team record had no human citations. Finish then promoted the staged scan. The next preview reported unchanged and emitted no messages or inventory.
