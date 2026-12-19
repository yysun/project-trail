# Team intention evolution

Base 4976f19f2bf543c5d5305a3b77bbb836fade6c91. Store an optional field in the existing append-only team review. No schema migration or one-way change. Older binaries ignore the field. A new review is a complete snapshot, so the skill should carry forward still-valid text. A missing narrative falls back to the goal. Never display the private note as narrative.

## Phased Tasks

### 1. Represent team evolution
- [x] Validate optional nonblank team.evolution in src/core/trail.ts with the same 4,000-character limit as summaries. Use teamOf precedence and the existing paragraph renderer in src/library-board.ts. Include history in search and src/workspace.ts detail. Use the shared localized history heading in board and src/report.ts. Preserve timeline order, private notes, English labels and team identity. Update living docs, skill and review instructions. Add focused CLI and rendering tests, rebuild bundled CLI and check old v1 round trip in isolation.
- [x] Run npm run check and the matching E2E scenarios. Exercise short and missing histories and personal takeover.

### 2. Refresh only the selected group
- [x] Freeze CLI inventory and revision. Resolve existing requirement and Done locators, check Git messages at pinned local revisions and targeted matches where a source is absent. Check for later changes and duplicated claims. Draft Chinese team histories grounded in those records. Keep gaps explicit when relevant. Review read-only against fixed evidence with separate reviewers and recheck corrections.
- [x] Use authorized CLI edits by ID and revision only after review. Preserve unrelated review fields, IDs, decisions and earlier edits. Reconcile conflicts before retrying. Compare saved records with the frozen inventory. Export in Studio, compare text and counts against all 194 rows, inspect page breaks and return the private PDF. Keep data and evidence out of the checkout.

Evidence clarification. Reports newly matched by requirement filename contradict a prior unverified summary. Correct a summary or inferred direction only when direct evidence requires it for a coherent history. Review these cases separately and retain all old versions and personal decisions.

Implementation milestone `108bd40`. The [E2E scenarios](../../../../tests/test-team-intention-evolution.md) cover both phases.
