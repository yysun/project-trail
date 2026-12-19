# Team outcomes and localized reports

## Summary

Team reviews can now carry a direction without a chat citation or a personal decision. Studio and the PDF localize area and outcome labels from the unfiltered scope. A personal decision and the team assessment can appear together in detail.

## Verification

Milestones `32e216b`, `96ceb99` and `a124a1e`. See the [scenario results](../../../../tests/test-team-outcomes-and-localized-reports.md).

AR risk: non-low — additive v1 review data, shared Studio/CLI/print semantics and 128 live records.
AR review round: 1; reviewer: new
AR passed: no blocking architecture flaws

CR risk: non-low — shared Studio output and persisted team reviews
CR review round: 2; reviewer: reused
CR passed: no major findings

### Independent verification

VR risk: non-low — persisted reviews, shared display behavior and 128 live records
VR review round: 1; reviewer: reused

1. **Complete.** CLI, Studio, filters and PDF share the five reviewed outcomes. Isolated v1 read/write, invalid input, replacement, personal takeover and decision coexistence checks passed.
2. **Complete.** Chinese and English display checks passed. Filtering preserved canonical keys and the full export. All 194 rows fit across 55 numbered A4 landscape pages, with 12 monthly headings on each detail page and no private notes.
3. **Complete.** Independent reviewers checked all 128 team goals against scoped Done and Git evidence. CLI readback at revision 791 confirmed one added review per team goal, unchanged prior records, dates, group membership and 66 personal records. Team counts were 102 retained, 14 changed direction, 10 unresolved and 2 superseded. PDF totals were 150, 24, 18 and 2 respectively. Direction remains separate from testing, release and personal approval.

All plan tasks complete. CR passed in round 2. Typecheck, 95 tests, build and the three E2E scenarios passed. Private-data conclusions rely on the supplied verification records. No live service checks were performed.

VR passed: all acceptance criteria complete

## Notes

The existing evidence ledger provided both sources for 86 team goals, Done alone for 36 and Git alone for 6. No reimport or automatic backfill. Old reviews still need an assessment before a direction can appear. Localized labels depend on the title language heuristic. Ties use English. The private evidence and exported reports stay outside the repository.
