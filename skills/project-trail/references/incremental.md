# Refresh a project or group

Use only for whole-scope intention analysis with access to all members, both local chat sources and repository evidence. For restricted requests, standalone discovery, saved lookups or explicit full rereads use the relevant [ordinary steps](evidence.md) instead. Never advance a checkpoint for those tasks.

## Compare

Run `trail --delta SCOPE` for a preview or `trail --delta SCOPE begin` for an authorized saved refresh. Keep the result private. A scan imports nothing. Check coverage, including unavailable providers, skipped records, gaps and shallow repositories. Keep discovery and verification evidence separate.

- **unchanged** — Return the last result and coverage limits. Skip rewriting and new analysis.
- **full** — No matching baseline. Use the [full analysis](evidence.md) with the returned chats, inventory and document paths. Retrieve missing saved evidence and reconstruct each intention’s full history.
- **incremental** — Follow the changes below. Reuse the last reviewed conclusions for unaffected goals.

If a human message conflicts with a saved citation (`blocked`), report the affected IDs, preserve the originals and withhold completion. For new human citations with `saved: false`, import only when authorized, then restart the scan before writing. Keep import output local. A preview can use unsaved messages.

## Find affected intentions

1. Compare each member’s `discovery` with the visible inventory. Use changed human messages and requirements to discover goals. Read changed files at their member-relative paths. Examine both speakers for drift. Check removed messages, missing documents, saved source changes and `changedRows`. Follow changes in responsibility and shared decisions across members, even when names differ.
2. Treat Done and Git changes in `verification` as context. Revisit an existing intention if they explain a turning point or contradict visible text. Routine implementation changes alone need no rewrite. Never discover goals from these records or start a delivery audit.
3. For each affected or new goal retrieve its earlier history with `trail intention show ID` where available and `trail --review-context PROJECT CHAT_ID...`. Widen the read if the change affects other goals or the sequence is unclear. Prepare the review packet locally. Include each message once by project, chat, turn and item, merging overlapping reads without losing order, roles, citations or corrections. Keep the inventory and relevant saved decisions, omit duplicate CLI envelopes. Review the complete goal instead of appending a progress note.
4. [Independently review](intention-review.md) the four fields for each affected goal. Check the whole inventory for omissions, duplicates, inconsistent directions and saved labels contradicting their text. Investigate flagged rows before passing. Keep unaffected IDs, citations, decisions and wording intact.

## Complete the run

For a preview return the comparison and stop. For a staged run, [save and read back](save.md) only reviewed changes. When the entire scope passes, including a verified no-op, run `trail --delta SCOPE finish TOKEN REVISION [WRITTEN_ID...]`. Use the token from begin, the last verified library revision and only the IDs actually written and rechecked. A scan alone never proves completion.

An `Unresolved` outcome or limited current summary can pass review. Do not finish a partial or failed review or one with outstanding contradictions. On a conflict or interruption, start again against the last completed analysis, reconcile already saved rows and skip unchanged writes. Subsequent source changes belong to the next scan.
