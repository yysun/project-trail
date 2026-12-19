# One combined evidence reading

Base `56b00b395526a8fd962564e322934d74a11184fb`. Analysis runs in the installed skill. The CLI imports chat and validates human citations. Leave that division intact. Reading optional local records introduces a privacy boundary. Keep instructions reversible and restrict repository access by scope. No one-way changes.

## Phased Tasks

### 1. Give the author and reviewer the same evidence

- [x] Update skills/project-trail/SKILL.md and references/intention-review.md. Gather scoped local facts before drafting, keep Discover, Consolidate and Challenge as editorial steps, reconcile by outcome and revision, and preserve review and saving rules. Limit extra review to oversized inputs and material conflicts. Keep project locators out of source ID fields.
- [x] Update docs/reference.md, README.md and README.zh-CN.md for scope, privacy, missing data and acceptance. Use the existing skill and local Git and file reads. No new ingestion or configuration.
- [x] Check installed link, local reference links and the difference from the base. Confirm legacy non-analysis routing and read-only fallbacks by inspection.

### 2. Exercise installed behavior

- [x] Run npm run check for type checking, full unit and integration tests, skill packaging and Studio build.
- [x] Run .docs/tests/test-combined-intention-evidence.md using the linked skill, read-only scenarios and review recheck. Keep raw records private. Report only outcomes, coverage and limits.

Revert the skill and documentation together if the workflow misattributes approval or crosses project scope. The library needs no conversion.

## Implementation

Local milestone `e96f7f1` passed the linked installation, reference, non-analysis routing and diff checks. Full verification follows below.

AR passed on the proposed scope. CR found that the Memory-only fallback could read repositories and that the prompts disclosed replay answers. Scoped Memory to its packet or saved chats, removed those cues and passed CR recheck before running tests.

## Verification

- Node 22.23.4, npm run check passed. TypeScript, skill build, all 87 tests and production build passed. The bundled CLI was unchanged.
- ET 1 and 2. The installed skill produced one export history plus the receipt requirement. The preview grouped two duplicate messages, followed the rollback, separated tax work and retained only layout approval. It cited the visibility report and Server hashes. The symlink target content was absent from reader outputs. Git alone with C1 supported a reported download change. C1 in an empty folder supported only the request. Limits for packets, chat-only requests, truncation, provider failures, saved lookup and Memory were checked by instruction review.
- ET 3. The read-only replay matched 10 source hashes from the prior PMS3 sample (six messages, two reports, two Git messages). It limited approval to the format, kept prompt failure, reported unverified SQL coverage and separated 21 launches from an isolated time-slot write and readback. Saved revision 129 and selected project Git tips and status were unchanged.
- ET 4. The independent reviewer caught both injected overclaims and an ambiguous rule count. The first recheck required the backend-only confirmation limit in the visible summary. The final recheck found no material issues. Source aliases resolved to owner-local human messages. No preview changes were submitted.
