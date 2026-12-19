# How it evolved

## Summary

A returning reader could see the latest decision without knowing why it mattered. ProjectTrail now asks what someone wanted, what challenged that aim and how the definition of success changed or held steady. The [examples](../../../../../skills/project-trail/references/narrative-examples.md) show how the amount of evidence shapes the telling. A simple choice can take one sentence.

Studio and the PDF keep paragraph breaks in the narrative. A blank line separates supporting evidence, which stays in the detail view.

## Verification

- `npm run check` passed type checking, all 85 tests and the build. Board and report tests cover paragraph breaks, citation cleanup and the boundary between the narrative and supporting evidence.
- In a read-only trial across seven projects, a blind Codex reviewer preferred 11 of 12 revised narratives and rated one pair equally. No material factual regressions were identified after correction. The trial covered six English and six Chinese records. The reviewer used the same model and could have inferred the revision from its length.
- Every revision was longer. Extra detail did little for the single-request case. Preserve the short decision when there is no additional choice to explain.

## Notes

Existing libraries need no migration. Refresh the analysis by ID. Curated conclusions retain their place on the board and in the PDF. The analysis proposal remains available in details. Alternate drafts and personal decisions stay separate.
