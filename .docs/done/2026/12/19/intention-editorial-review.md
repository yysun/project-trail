# Review each intention as a whole

## Summary

A reader can recognize the right goal, see what they can rely on and trace how the goal developed. The [editorial guide](../../../../../docs/intention-writing.md) explains the questions behind all three sections. The skill and reviewer now check the visible row together, even when only one field changes. A single decision can stay brief.

## Verification

- Type checking, all 85 tests and the production build passed with `npm run check`. The skill validator passed.
- In a blind comparison on 12 existing intentions across seven projects, a Codex reviewer preferred the proposed summary in all 12 cases. Nine proposed titles won, two saved titles won and one tied. These judgments cover the tested drafts. The same model supplied both passes.
- Reading the three fields together uncovered five rows worth revising after the comparison. A separate reviewer rechecked all 12 with the saved histories. No material findings remained.
- Independent editorial reviews then covered 391 active proposals in 14 projects. The author reconciled findings with the evidence and returned changes for recheck. An in-memory run through the proposal and board code preserved all 62 curated histories, 66 alternate drafts, citation lists and manual edits.

## Notes

This change affects the writing and review instructions. It adds no schema, CLI or export changes. The editorial review used saved evidence and selected repository checks. It does not certify delivery of the underlying projects. Private proposals and reports stay outside version control.
