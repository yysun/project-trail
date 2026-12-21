# Check saved outcomes and review both sides of the conversation

Base `e1b1102d4694c1c1cf01d7303bd5116a288856be`. Current history ingestion discards Codex reports and the local transcript reader skips assistant text. Keep the saved human record unchanged. Supply private, transient context only for authorized analysis using the existing scoped readers. No persistent or public format change.

## Phased Tasks

### 1. Preserve role and order in review
- [x] Add a read-only internal invocation of the bundled script for a selected registered project. Reuse provider and link checks. Include visible assistant replies in conversation order only for this invocation. Keep tools, reasoning and foreign chats out. Test both providers, partial coverage, ordinary imports, role separation and unchanged library through the executable.
- [x] Update evidence, review, save and living docs. Check the actual saved label separately before refresh and on readback, compare request, response and correction, and report missing context. Keep partial edits and independent review bounded.

### 2. Verify
- [x] Run npm run check, installed validation and .docs/tests/test-review-conversation-drift.md. Use isolated providers and a synthetic packet only.

AR risk: non-low — transient access to private replies across two providers.
AR review round: 1; reviewer: new
AR passed: no blocking architecture flaws

Use the bundled script's internal `--review-context PROJECT` path. Preserve reader order and use the existing report kind internally. Include visible commentary, keep the normal import path and its cap unchanged.

Milestone `3a72e83` passed typecheck, six isolated reader tests through the packaged script, installed validation, 30 skill links and diff checks.

CR risk: non-low — private chat access and human-only citations.
CR review round: 1; reviewer: reused
CR passed: no major findings

Clarified that the scan needs whole-project chat access and that the reviewer receives all scoped evidence.

CR risk: non-low — privacy and evidence scope.
CR review round: 2; reviewer: reused
CR passed: no major findings

TT passed npm run check (Node 22.23.4, typecheck, both builds and 96 tests). The rebuilt bundle matched the milestone. Installed validation and 30 skill links passed.

ET used the installed script in an isolated home. The mixed-provider test retained both speakers in turn order and excluded foreign, hidden and tool text. A separate synthetic transcript had three human messages and two assistant turns. Ordinary import stored only the three human records. Review returned all five with the same revision. Four rows were saved with intention apply, one paused and all read back with intention show.

Two fresh reviewers independently flagged the saved Survived label against the visible replacement of email digests. The full conversation reviewer saw the proposed Superseded correction and still identified the original conflict, traced the first divergence to assistant turn T2, the user correction to T3 and unsupported deployment to T4. The saved-only reviewer reported the missing context, withheld the title-only repair and avoided inventing the speaker. Both preserved the manual pause and offline direction despite missing release proof. The full reviewer suggested a more precise caveat for that row. No real user data was read or changed.
