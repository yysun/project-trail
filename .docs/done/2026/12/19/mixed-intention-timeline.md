# Verify status by default and date team goals within each topic

## Summary

Every personal and team status analysis now checks matching Done reports and local Git messages within the authorized scope. Discovery still uses chats and requirements. Studio and print keep existing groups and order rows by first evidence. Team activity counts requirements separately from prompts.

## Verification

AR passed in round 2 after the user clarified grouping. CR found a crash for years below 100. The same reviewer verified the fix in round 2 across three time zones.

VR risk: non-low — Saved team dates affect Studio, print and the installed analysis workflow.
VR review round: 1; reviewer: reused

- **Verification complete.** The isolated preview checked Done and Git for both goals, preserved a later reversal and scoped test result, and inferred neither approval nor release. Discovery skipped delivery evidence.
- **Dates complete.** Tests covered invalid, repeated, unknown and legacy dates. The recorded PMS3 comparison preserved all 194 IDs and prior decisions while adding dates to 128 team reviews. Existing summaries were not reanalyzed.
- **Grouping complete.** Studio and filtered export retained topic groups, chronological rows and separate prompt counts. The recorded PDF check found all 194 titles and dates across 74 area/topic groups.
- **Gates complete.** All plan tasks and three scenarios passed. CR confirmed the calendar fix. `npm run check` passed all 91 tests and both builds. PMS3 evidence came from the recorded checks, with no live reread during VR.

VR passed: all acceptance criteria complete

## Notes

One of 530 requirement documents had no reliable date. The associated goal has other dated requirements. Older team reviews without date evidence remain readable. Opening a board or exporting a report does not run analysis.
