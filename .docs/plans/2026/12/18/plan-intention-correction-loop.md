# Make the correction loop the default for intention analysis

Git base `16b5d6537796a4dcb7573a702a906b21ced787d8`. The existing working draft of the three passes is part of this change. Keep separate pending Memory and outcome-format work local. Verify the staged snapshot as well as the installed skill.

Keep orchestration in the skill, with prompts in one reference. The first reviewer sees the whole scope without the author's rationale. The author owns changes and checks them against original evidence. A focused recheck compares old and new text, including related goals. This avoids redoing discovery or treating reviewer agreement as evidence. No data migration, new public fields or one-way change. Reverting the guidance restores the earlier analysis flow.

## Phased Tasks

### 1. Review the proposal before any save

- [x] Route normal intention analysis in `skills/project-trail/SKILL.md` through the loop. Keep save, readback and scope boundaries intact.
- [x] Add `references/intention-review.md` with reusable prompts, regression comparisons, stop conditions and honest fallback reporting. Link the new reference from the CLI and Codex area of the documentation index.

### 2. Verify that review preserves the original meaning

- [x] Validate skill discovery and relative links from the installed path and staged checkout. Run the repository test suite against synthetic inputs.
- [x] Exercise the [isolated scenarios](../../../../tests/test-intention-correction-loop.md). Record the review result, the repair of a deliberately lossy edit and the limits of verification.

No additional service is needed. Existing ChatGPT-authorized fresh contexts can exercise the prompts on fictional inputs. Risk comes from sending private text beyond the allowed scope, copying a reviewer's error into storage, or spending repeated turns on an evidence gap.

## Implementation record

- `c45abe7` added the three-pass draft, correction loop, reference and isolated scenarios. Skill validation and link checks passed for both installed paths and the staged snapshot. Full tests and scenario results follow separately.

- TT passed in the committed snapshot (65 tests) and working checkout (66 tests). The latter includes an additional pending test unrelated to the loop.
- ET used the installed prompts in tool-free ChatGPT-authorized contexts. The first reviewer caught both overclaims. The recheck flagged the lost pause, dropped cost reasons and foreign local citation. The author restored all three and kept the IDs. Final review found no remaining material issue. The preview with independent review unavailable disclosed self-review and made no writes. Routing inspection kept lookup, manual edit and Memory-only outside the loop.
