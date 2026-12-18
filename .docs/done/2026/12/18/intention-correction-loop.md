# Intention correction loop

## Summary

ProjectTrail now uses Discover, Consolidate and Challenge to draft intentions, then reviews them against the original evidence. The author reconciles changes. The reviewer checks each revision for lost meaning and newly unsupported claims. Every additional intention needs an independent decision or check. There is no growth cap.

The [review prompts](../../../../../skills/project-trail/references/intention-review.md) include correction, regression checks, stopping conditions and disclosure of fallback review. The workflow uses the existing proposal format.

## Verification

AR risk: non-low — The default review handles private user evidence and can affect saved proposals.
AR review round: 1; reviewer: new

AR passed: no blocking architecture flaws

CR risk: non-low — Review handles private evidence and guides saved proposals.
CR review round: 1; reviewer: reused

CR passed: no major findings

The skill validator and relative links passed for the user installation, repository link and clean snapshot. The [fictional group exercise](../../../../tests/test-intention-correction-loop.md) used separate tool-free review, correction and recheck contexts, plus a preview without independent review. The draft deliberately lost three details after the first review.

VR risk: non-low — The default review handles private evidence and affects proposals eligible for saving.
VR review round: 1; reviewer: reused

1. Complete — Both versions route intention drafts through review, correction and recheck. Lookups, manual edits and Memory-only requests stay separate.
2. Complete — Both installed paths and the committed snapshot share the three prompts. Review checks evidence in both directions and requires an independent decision or check for additions, with no size threshold.
3. Complete — The trial caught release and Wi-Fi overclaims, a lost pause, omitted cost reasons and a misplaced citation. Final review confirmed all three IDs, ownership and offline-only acceptance.
4. Complete — Stop conditions cover clean results, stalled progress, exhausted evidence and budget. The fallback disclosed self-review. Its transfer wording was less precise than the independently reviewed draft.
5. Complete — Only reconciled proposals enter authorized save and readback. The tool-free synthetic trial made no library writes. CLI tests passed in the snapshot (65/65) and working checkout (66/66).

All plan tasks are complete. CR passed with no major findings.

VR passed: all acceptance criteria complete

## Notes

Implementation commit `c45abe7`. Only the author submits the final authorized draft. The review produces no persisted state. Independent review can add model turns. No migration or installation step is required for a linked checkout.
