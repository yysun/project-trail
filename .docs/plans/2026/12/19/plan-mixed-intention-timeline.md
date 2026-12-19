# Shared intention timeline and default verification

Base f165ab136a4bac7bdb3a348e16bf34a0713ed6d4. Store only optional date facts on the existing team review, one calendar date or null per distinct requirement. Repeated dates are meaningful. No parsing private notes at render time. Older readers ignore the optional field. Prior records remain valid with no dates. No one-way migration. Use local calendar boundaries and keep personal timestamps and chat counts intact.

## Phased Tasks

### 1. Check both sources after discovery

- [ ] Update skills/project-trail/SKILL.md, review instructions, docs/reference.md and both quick starts. Require per-goal matching lookups, handle gaps, keep verification separate from discovery and report limits.

### 2. Make timing visible across origins

- [ ] Validate optional requirement dates in core. Share row times, labels, axis and chronological bounds in the board, detail and report. Tie by last date then stable order. Keep undated last. Keep existing topic groups and sort both origins together only within each topic. Keep print area sections and topic labels.
- [ ] Add regression cases for real dates, invalid or missing dates, repeated requirements, legacy data, privacy, mixed ordering and prompt counts. Rebuild the shipped skill and run npm run check.
- [ ] Exercise the installed workflow, isolated library and browser scenarios in test-mixed-intention-timeline.md. Confirm dates and ordering on PMS3 without rewriting prior reviews.
