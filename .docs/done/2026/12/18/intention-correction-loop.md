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

### Follow-up trials

**Keep the current correction loop (A) as the default.** B asked whether someone could follow an intention exactly and still violate an explicit requirement. C added evidence verification to A during review, correction and recheck. It asked which facts were requested, observed or independently verified, what remained unknown and exactly which properties a comparison established.

On Shiqu, A and B recovered the same 24 decisions and 45 of 48 details. B recovered two additional details on eight further scenarios, including an instruction to hold a push. One gain depended on how explicitly the draft named the scope. Both drafts described a requested removal as completed.

On AI Usage Monitor, three runs per method used the same 19-row draft, 106 human records and 14 repository excerpts. All nine passed the ten interpretation checks. The table shows individual depth scores and passes across four additional checks repeated three times.

| Method | Details preserved per run, out of 38 | Extra checks, out of 12 | Mean seconds to scored draft |
| --- | --- | --- | --- |
| A · Current loop | 38, 37, 37 | 6 | 120.5 |
| B · Requirement question | 38, 37, 38 | 9 | 110.2 |
| C · Evidence verification | 37, 38, 37 | 12 | 135.5 |

C consistently distinguished a matching reset timestamp from an unverified percentage. It also lost a bounded refresh guarantee in one run and left credential handling implicit in another. A later recheck caught both omissions. Scores use the same checkpoint after two author corrections, before applying further findings. All three methods had the same depth standard deviation of 0.58 points.

These trials tested the review loop from fixed drafts. The additional checks target known failures. C still needs testing on a second project before changing the default. The detailed reports and drafts remain local under `.docs/reports/2026/12/18/`.
