# One combined evidence reading

Base `56b00b395526a8fd962564e322934d74a11184fb`. Analysis runs in the installed skill. The CLI imports chat and validates human citations. Leave that division intact. Reading optional local records introduces a privacy boundary. Keep instructions reversible and restrict repository access by scope. No one-way changes.

## Phased Tasks

### 1. Give the author and reviewer the same evidence

- [x] Update skills/project-trail/SKILL.md and references/intention-review.md. Gather scoped local facts before drafting, keep Discover, Consolidate and Challenge as editorial steps, reconcile by outcome and revision, and preserve review and saving rules. Limit extra review to oversized inputs and material conflicts. Keep project locators out of source ID fields.
- [x] Update docs/reference.md, README.md and README.zh-CN.md for scope, privacy, missing data and acceptance. Use the existing skill and local Git and file reads. No new ingestion or configuration.
- [x] Check installed link, local reference links and the difference from the base. Confirm legacy non-analysis routing and read-only fallbacks by inspection.

### 2. Exercise installed behavior

- [ ] Run npm run check for type checking, full unit and integration tests, skill packaging and Studio build.
- [ ] Run .docs/tests/test-combined-intention-evidence.md using the linked skill, read-only scenarios and review recheck. Keep raw records private. Report only outcomes, coverage and limits.

Revert the skill and documentation together if the workflow misattributes approval or crosses project scope. The library needs no conversion.
