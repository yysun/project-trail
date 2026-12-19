# Team outcomes and localized reports

Base 213e297973f6d7d42678c2627f7f2f310eb80845. Preserve v1 compatibility and the active library. No one-way change. An optional team.outcome records a dated reviewer suggestion in an existing edit. Derive the current label from the latest applicable review, never from keywords or a decision. Existing records without an outcome keep their fallback until reviewed. A replacement review without an outcome clears it. Keep manual history and decision precedence intact.

## Phased Tasks

### 1. One outcome across surfaces
- [x] In src/core/trail.ts reuse outcome validation, teamOf and a shared suggestion accessor. Use it in src/cli/main.ts and src/library-board.ts. Test old data, invalid inputs, replacement, later notes, personal takeover and manual decisions including v1 read compatibility on an isolated sample.

Milestone `32e216b`. Typecheck, 13 report tests and isolated old/new CLI read and write passed.

### 2. Display language
- [x] Share a presentation helper across src/intention-board.ts, library-board.ts, workspace.ts and report.ts. Chinese when a strict majority of active titles contain Han text excluding the team marker and Japanese titles with kana, default English on ties or empty scopes. Use each intention for individual detail. No locale setting. Keep canonical keys in filters, search and tone logic. Translate standard areas, outcomes, associated headings and PDF overview. Preserve mixed content and English defaults. Check mixed, filtered and English examples.
- [x] Update current docs and skill, regenerate tracked CLI via npm run build:skill. Run npm run check and the matching E2E spec. Check HTML escaping and layout on real data.

Milestones `96ceb99` (localized presentation, 14 report tests) and `a124a1e` (detail shows both decision and direction). The final bundle passed all 95 tests, typecheck and build.

### 3. Verified PMS3 refresh
- [x] Freeze group and CLI revision, match existing verification ledger by ID, check cited Done and Git evidence including qualifications and later changes in the packet. Review outcomes per intention with an independent reviewer before saving. Keep data outside Git. Use CLI edits with revision checks, preserve existing fields and history except evidence-backed corrections to the reviewed summary or goal, stop on conflicting edits and reconcile. Verify each ID and summary, unchanged personal records and aggregate counts. Export through Studio and check the PDF against saved data. No live service testing or new evidence discovery.

Editorial scope clarification. The frozen evidence review found outdated stop-class rules and missing deployment limits. Correct the affected narrative in the new team review, preserving prior versions and user titles.
