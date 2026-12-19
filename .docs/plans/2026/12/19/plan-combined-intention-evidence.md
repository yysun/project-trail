# Separate discovery from delivery verification

Original story base `56b00b395526a8fd962564e322934d74a11184fb`. Earlier milestone `e96f7f1` and delivery `f6bb9e5` implemented the broader default. The user's correction replaces that source policy and invalidates the earlier review. The skill owns the workflow. No CLI, data migration, configuration or one-way change.

## Phased Tasks

### 1. Limit discovery and preserve targeted verification

- [x] Update skills/project-trail/SKILL.md and references/intention-review.md. First identify goals from chat and relevant requirements in scope. Use local reports and commit messages only to resolve a specific delivery question for an existing goal. Retain scoped read safeguards, citation ownership, reconciliation, correction and recheck.
- [x] Align README.md, README.zh-CN.md and docs/reference.md with the new default and limits. Check installed link, references, privacy and unchanged non-analysis routes against the base.

### 2. Verify the installed skill

- [ ] Run npm run check for typecheck, packaging, unit and integration tests and Studio build.
- [ ] Exercise .docs/tests/test-combined-intention-evidence.md with read-only isolated previews and fresh review. Check discovery access separately from verification, including no REQ, rollback, duplicates, acceptance and the original PMS3 replay. Inspect oversized input and provider fallbacks.

Treat the skill and docs as one reversible milestone. Keep private evidence out of Git. No automatic claims about token savings.
