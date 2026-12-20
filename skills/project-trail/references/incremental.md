# Refresh a project or group

Use only for whole-scope intention analysis with access to all members, both local chat sources and repository evidence. For restricted requests, standalone discovery, saved lookups or explicit full rereads use the relevant [ordinary steps](evidence.md) instead. Never advance a checkpoint for those tasks.

## Compare

Run `trail --delta SCOPE` for a preview or `trail --delta SCOPE begin` for an authorized saved refresh. Keep the result private. A scan imports nothing. Check coverage, including unavailable providers, skipped records, gaps and shallow repositories. Keep discovery and verification evidence separate.

- **unchanged** — Return the last result and coverage limits. Skip rewriting and new analysis.
- **full** — No matching baseline. Use the [full analysis](evidence.md) with the returned chats, inventory and document paths. Retrieve missing saved evidence and check delivery per goal.
- **incremental** — Follow the changes below. Reuse the last reviewed conclusions for unaffected goals.

If a human message conflicts with a saved citation (`blocked`), report the affected IDs, preserve the originals and withhold completion. For new human citations with `saved: false`, import only when authorized, then restart the scan before writing. Keep import output local. A preview can use unsaved messages.

## Find affected intentions

1. Compare each member’s `discovery` with the visible inventory. Use changed human messages and requirements to discover goals. Read changed files at their member-relative paths. Examine both speakers for drift. Check removed messages, missing documents, saved source changes and `changedRows`. Follow changes in responsibility and shared decisions across members, even when names differ.
2. After identifying goals, use `verification` to find results affected by changed Done reports and Git ranges. Never create a goal from delivery evidence. Reconcile new, removed or rewritten checkouts, coverage changes and uncertain matches against all potentially affected rows. Widen to full evidence if impact is unclear.
3. For affected or new goals retrieve the relevant history with `trail intention show ID`, `trail --review-context PROJECT CHAT_ID...` and [targeted evidence checks](evidence.md#verify-delivery). Prepare the review packet locally. Include each message once by project, chat, turn and item, merging overlapping reads without losing order, roles, citations or corrections. Keep the inventory and relevant saved decisions, omit duplicate CLI envelopes. Review the complete goal instead of appending a progress note.
4. [Independently review](intention-review.md) the four fields for each affected goal. Check the whole inventory for omissions, duplicates, inconsistent directions and saved labels contradicting their text. Investigate flagged rows before passing. Keep unaffected IDs, citations, decisions and wording intact.

## Complete the run

For a preview return the comparison and stop. For a staged run, [save and read back](save.md) only reviewed changes. When the entire scope passes, including a verified no-op, run `trail --delta SCOPE finish TOKEN REVISION [WRITTEN_ID...]`. Use the token from begin, the last verified library revision and only the IDs actually written and rechecked. A scan alone never proves completion.

Do not finish partial, failed or unresolved reviews. On a conflict or interruption, start again against the last completed analysis, reconcile already saved rows and skip unchanged writes. Subsequent source changes belong to the next scan.
