# Combined project history

A developer following one decision currently has to reconcile Claude Code transcripts with ProjectTrail's Codex citations by hand. In Project Manager, only 85 of 2,312 Claude user rows were direct prompts. Mistaking tool results for instructions changes the decision. Collect both local histories on explicit request.

- [x] One history read for a registered Git checkout combines current Codex evidence and scoped Claude prompts, slash commands with arguments and individual structured answers. Distinguish the originating chat, keep null times honest and expose source counts and gaps.
- [x] Exclude assistant prose, generated context, shell actions, ordinary tool results, subagents and foreign projects. Surface ambiguous records and malformed data without echoing them. No Claude process, model calls, browser import or extra dependency.
- [x] Preserve existing Codex IDs, stored evidence, decisions, atomic writes, import cap and Codex-only operation. Refresh adds new evidence and can fill missing Codex user timestamps only. Either source can be cited in one intention.
- [x] Verify real CLI reads and repeat imports against PeekPal Mac and Project Manager in isolation. Record aggregate results, limitations and deviations from the earlier sample.

- [x] On explicit history reads, prefer App Server dates and recover missing Codex user times from verified local item creation times only. Report recovered and remaining counts. Absent, incompatible, conflicting or ambiguous data must never invent a time or block normal reads.
- [x] Backfill all 184 originally undated Project Manager messages in an existing import. Preserve every citation, non-null date, Claude source and decision. Repeat with no further changes. Verify the 221 known PeekPal Codex dates.

No migration, automatic analysis, cloud recovery or new UI. Update README and the ProjectTrail skill. No prior story is superseded. No blocking questions.
