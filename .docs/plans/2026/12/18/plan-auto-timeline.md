# Automatic timeline scale

Story base 4a7919f49f77df56fe41d2c7b12dc79a41a493f5. Include the related work present at entry in src/library-board.ts, src/report.ts, src/report.css, tests/intention-board.test.ts, tests/report.test.ts and docs/reference.md. This covers the agreed three-column export and chronological sorting already tested separately. No one-way changes. Roll back presentation and calendar code without touching saved records.

## Phased Tasks

### 1. Keep the existing timeline and order guarantees
- [x] Verify and commit the existing timeline layout and sorting as a separate baseline. The previous report and board tests and real group checks cover this milestone.

### 2. Derive one calendar axis for both views
- [x] Replace active-label counting in src/intention-board.ts with bounded local calendar boundaries and count against them. Share the header labels, keep the scope independent of filters, and distinguish Monday labels and grouped years. Avoid fixed elapsed-hour offsets at DST changes and avoid expanding a long history into days.
- [x] Add tests for all adjacent thresholds, inactive periods, local midnight, DST, Monday and year boundaries, leap day, long spans, count conservation and undated scopes. Preserve the prior single-project order of categories.
- [x] Adapt src/library-board.ts, src/workspace.css and src/report.ts and its styles for eight columns. Test printed labels and counts with the existing report tests. Update docs/reference.md. Keep the report disconnected from private source fields.

### 3. Verify the actual board and export
- [ ] Run npm run check and calendar tests in a DST zone. Execute .docs/tests/test-auto-timeline.md in the in-app browser and isolated Chromium for print capture, page inspection and automated comparison. Check the live projects at their saved revision. Keep private PDF samples in ignored server-denied .local/pdf-review only.

The existing eight-week Shiqu sample proves A4 print feasibility. Use native date operations and the same renderer for all histories. The main risks are off-by-one periods, dropped inactive intervals, overlapping labels and counts that no longer align on narrow screens.

AR risk: non-low — Studio and PDF share calendar semantics and must preserve counts across two layouts.
AR review round: 1; reviewer: new
AR passed: no blocking architecture flaws

Baseline milestone fa50d04. All 11 focused tests passed. Earlier checks matched all 263 Shiqu rows and their category order on screen and in the weekly sample.

The user selected PeekPal for the review PDF. Deliver only that sample. Use Shiqu and Agent World as temporary test captures.
