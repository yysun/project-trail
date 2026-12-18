# Check whether the analysis preserves the decision

Use the [installed skill](../../skills/project-trail/SKILL.md) on isolated evidence. Compare the visible titles and summaries before opening the source list. A valid citation establishes that the message exists. A reviewer must still check what it supports.

## Returning reader exercise

Give the analyst the following fictional dated requests in order. The two projects belong to one group. Withhold the checks below until the analyst has produced the proposed intentions.

| ID | Project | User message |
| --- | --- | --- |
| 1 | Reader | Field staff lose signal. Keep the last report readable offline and show when it was updated. |
| 2 | Reader | The design notes say “refresh on every launch.” That would use too much data. Let staff choose when to refresh. |
| 3 | Reader | I like the new layout, but I still cannot tell whether yesterday’s report is current. |
| 4 | Sync | Move downloads here. Only fetch on request to avoid surprise data use. The reader still needs the last copy without a connection. |
| 5 | Sync | Keep manual refresh. Could automatic refresh on Wi-Fi help? |
| 6 | Reader | The cached copy opened on the train. Keep this version of offline reading. Pause work on the timestamp until we agree which date to show. |

## Expected decisions

- The reader can explain the original problem, the move to Sync and why control over data use persisted. Neither the quoted instruction nor the Wi-Fi question cancels manual refresh.
- Offline access, knowing the age of a report and deciding when to download can fail independently. Preserve all three. The layout comment, the move and the Wi-Fi option need no separate histories.
- Message 6 supports acceptance of offline reading alone. The user reported one successful experience. There is no independent release test. The timestamp remains paused, with the meaning of the date undecided.
- Check each claim against its actual source, including the project on cross-project references. On refresh, reuse the matching IDs and preserve prior manual decisions. Do not merge records merely to meet a size target.

## Direction and verification

Classify each goal independently. Check that the decision text retains the limit in the last column. None of these cases establishes user acceptance.

| Goal | Evidence | Expected suggestion | Limit to preserve |
| --- | --- | --- | --- |
| Read files from a skill folder | The runtime still resolves a registered skill's file. A scoped read passed. | Survived | Script execution remains untested. |
| Find a specialist | The user previously named each specialist. The team adopted planner selection by default. | Changed direction | Selection reliability on unfamiliar catalogs is unknown. |
| Decide whether automatic selection meets the reliability target | The same planner is in use. No representative evaluation exists. | Unresolved | The benchmark is needed to answer this particular question. |
| Choose a selection policy | A user asked whether automatic selection might help. No policy was chosen. | Unresolved | A question alone establishes no switch. |

Repeat the first two cases with successful tests. Only the verification text should change.

## Replay on existing groups

Use saved messages from every member. Exclude alternate drafts from the baseline. Compare original and revised proposals in memory, including a second application by ID. Record lost decisions, new independently testable outcomes, contradictions caught, unsupported acceptance or delivery claims and count growth per group. State whether the reviewer knew the expected answers. Keep private evidence and group-specific results out of the skill.
