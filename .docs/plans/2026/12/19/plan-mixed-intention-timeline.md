# Shared intention timeline and default verification

Base f165ab136a4bac7bdb3a348e16bf34a0713ed6d4. Store only optional date facts on the existing team review, one calendar date or null per distinct requirement. Repeated dates are meaningful. No parsing private notes at render time. Older readers ignore the optional field. Prior records remain valid with no dates. No one-way migration. Use local calendar boundaries and keep personal timestamps and chat counts intact.

## Phased Tasks

### 1. Check both sources after discovery

- [x] Update skills/project-trail/SKILL.md, review instructions, docs/reference.md and both quick starts. Require per-goal matching lookups, handle gaps, keep verification separate from discovery and report limits.

### 2. Make timing visible across origins

- [x] Validate optional requirement dates in core. Share row times, labels, axis and chronological bounds in the board, detail and report. Tie by last date then stable order. Keep undated last. Keep existing topic groups and sort both origins together only within each topic. Keep print area sections and topic labels.
- [x] Add regression cases for real dates, invalid or missing dates, repeated requirements, legacy data, privacy, mixed ordering and prompt counts. Rebuild the shipped skill and run npm run check.
- [x] Exercise the installed workflow, isolated library and browser scenarios in test-mixed-intention-timeline.md. Confirm dates and ordering on PMS3 without rewriting prior reviews.

Milestone 1d77f0d. Typecheck, skill build and all 20 focused tests passed in America/Los_Angeles.

AR passed on the revised grouping rule in round 2. CR found a crash for years below 100. Milestone 2bab50f fixed calendar boundaries with setFullYear. Round 2 reproduced and verified the fix across three time zones. The rebuilt skill and 21 focused tests passed in Asia/Shanghai. npm run check passed with 91 tests and both builds.

## Scenario results

1. Used the installed skill on an isolated packet. Discovery read one message and one requirement only. Both summaries checked matching Done and Git. The personal desktop check was later reverted for incorrect timestamps. Team evidence covered one offline transcript on an Android debug build. No added goals, inferred acceptance or release. Independent review corrected an overstated symptom and passed on recheck.
2. Shipped CLI and temporary Studio with five goals. One topic showed team Feb 29, personal Mar 1, team Mar 2, undated, in order. The separate Feb 28 topic stayed intact. Two requirements on Feb 29 counted separately. Header counted one prompt. Filtering Features and searching Late gave one match. Export retained all five in grouped order without private notes.
3. PMS3 revision 528 → 656. Verified all 194 saved records with the CLI. Only 128 new team review edits, each identical to its prior review plus dates and edit timestamp. 529 of 530 linked requirements had dated archives. One undated document referenced earlier tests. All 128 team goals had at least one dated requirement. In Studio the single shared topic ran team July 15, personal Oct 22, team Nov 17, personal Nov 17. PDF had 111 Features, 24 Exploration and 59 Engineering, 74 ordered area/topic groups. All 194 titles and displayed date stamps present, 128 team labels, 44 nonblank A4 pages. No new status analysis of existing PMS3 rows.
