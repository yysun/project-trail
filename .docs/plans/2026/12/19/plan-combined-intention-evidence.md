# Separate discovery from delivery verification

The original replay below excluded the invoice goal because it lacked a personal request. The [current requirement](../../../../reqs/2026/12/19/req-combined-intention-evidence.md) supersedes that exclusion. A clear, in-scope invoice requirement now qualifies as a team intention. Personal attribution and acceptance still require human evidence.

Original story base `56b00b395526a8fd962564e322934d74a11184fb`. Earlier milestone `e96f7f1` and delivery `f6bb9e5` implemented the broader default. The user's correction replaces that source policy and invalidates the earlier review. The skill owns the workflow. No CLI, data migration, configuration or one-way change.

## Phased Tasks

### 1. Limit discovery and preserve targeted verification

- [x] Update skills/project-trail/SKILL.md and references/intention-review.md. First identify goals from chat and relevant requirements in scope. Use local reports and commit messages only to resolve a specific delivery question for an existing goal. Retain scoped read safeguards, citation ownership, reconciliation, correction and recheck.
- [x] Align README.md, README.zh-CN.md and docs/reference.md with the new default and limits. Check installed link, references, privacy and unchanged non-analysis routes against the base.

### 2. Verify the installed skill

- [x] Run npm run check for typecheck, packaging, unit and integration tests and Studio build.
- [x] Exercise .docs/tests/test-combined-intention-evidence.md with read-only isolated previews and fresh review. Check discovery access separately from verification, including no REQ, rollback, duplicates, acceptance and the original PMS3 replay. Inspect oversized input and provider fallbacks.

Treat the skill and docs as one reversible milestone. Keep private evidence out of Git. No automatic claims about token savings.

## Correction evidence

Milestone `a7d5646` passed installed skill, reference link and diff checks before CR. The earlier review was replaced by a fresh review of the corrected source policy.

- TT passed on Node 22.23.4. Type checking, both builds and all 87 tests passed without a change to the packaged CLI.
- ET 0. The discovery reader opened the installed skill, narrative examples, two Client requirements and the PMS3 discovery packet. Inspection of its tool calls confirmed no Done or Git history access. It skipped the outside target and unanchored invoice idea, recognized the superseded wizard and kept the receipt request separate. Server and Empty had no requirements. Both returned the human download request alone.
- Source limits, paging, provider failure handling and non-analysis routing were checked by instruction review. The PMS3 sample had the original ten hash-matched records plus two hash-matched REQs, with discovery and verification in separate inputs.
- ET 1–3. After an explicit status question the reader opened the matching report and filtered Server messages by order, download, export or receipt. It pinned the local tip and checked the root. Tool outputs excluded the unrelated report, outside content and tax message. Duplicate claims and the reversal stayed with the export goal. The read-only Git case retained the change claim without asserting a successful test. The empty folder yielded only the request. The PMS3 replay kept the SQL scope unconfirmed and distinguished launched services, selected queries, the single backend write and independent readback from full workflow verification.
- ET 4. A fresh reviewer read discovery inputs and the discovery draft before targeted evidence. They caught both planted overclaims and requested that unpacketized Git metadata stay outside the draft. The corrected preview preserved original owner-local aliases, scoped approval to the format, restored the failure, distinguished the outstanding workflow checks and passed recheck. Library revision 129 and real project Git tips and status were unchanged. No proposals were saved.
