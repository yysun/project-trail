# Discover intentions from chat and requirements

## Summary

ProjectTrail uses human messages and relevant requirements to find intentions. Without requirements it works from chat alone. For **Where it stands**, an identified goal and a specific question can trigger a targeted check of a Done report or local Git messages. The reviewer follows the same boundary. Only human evidence can establish personal acceptance.

## Team discovery update

The [current requirement](../../../../reqs/2026/12/19/req-combined-intention-evidence.md) removes the personal-chat prerequisite for team goals. A requirement can establish a team goal on its own. Save it with a localized team label and keep the requirement references and verification limits in its note. On refresh, reuse the existing ID. Done and Git remain limited to targeted verification.

`npm run check` passed all 88 tests, type checking and both builds. The new isolated CLI test creates a team goal without chat, updates its note, and checks the group for one unchanged ID, no linked messages and no personal decision.

## Original verification

AR risk: non-low — The correction changes which private records discovery and verification may read.
AR review round: 2; reviewer: reused

AR passed: no blocking architecture flaws

CR risk: non-low — The correction changes access to private repository records during analysis.
CR review round: 3; reviewer: reused

CR passed: no major findings

VR risk: non-low — The corrected workflow changes when the agent may read private project records.
VR review round: 2; reviewer: reused

1. **Complete.** Recorded discovery reads used chats and relevant requirements only. With no requirements, chat sufficed. Discovery accessed neither Done nor Git history.
2. **Complete.** A targeted status question led to a matching report and filtered commits. The preview retained the rollback, collapsed duplicate claims and excluded unrelated work. The PMS3 replay distinguished 21 launches from one backend write and readback. SQL coverage remained unconfirmed.
3. **Complete.** The preview excluded superseded and unsupported scope, retained owner-local human citations and limited approval to the layout or format. Checkboxes, DD, GC and technical checks supplied no broader acceptance.
4. **Complete.** Independent review used discovery evidence first, caught both planted overclaims and cleared the corrected preview. Outside records were excluded. Library revision and real project Git states stayed unchanged. Source limits, paging, provider gaps and non-analysis routes were checked by inspection. Both quick starts and the reference match the installed skill.

All plan tasks are complete. CR passed. `npm run check` passed all 87 tests, type checking and both builds. Verification used isolated previews, including 12 PMS3 records. No proposals were saved.

VR passed: all acceptance criteria complete

## Notes

[Scenarios](../../../../tests/test-combined-intention-evidence.md) · [Plan and evidence](../../../../plans/2026/12/19/plan-combined-intention-evidence.md)

This correction changes the installed workflow. No CLI, library or Studio changes were required. The replay did not measure token savings or exercise a full-history load.
