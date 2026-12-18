# Combined project history acceptance

1. With an isolated home, temporary checkout and fixture Codex server, import Codex first, then add Claude records and reread. Verify an existing citation survives, both providers can support one intention, history list agrees and replay adds zero. A changed record under the same identity must fail without a partial write.
2. Use temporary private TRAIL_HOME directories and the real CLI to register ../peeky-pal and ../project-manager. Run history read twice for each, compare history list, stable source IDs, request/reply counts, gaps, skips and missing timestamps. Expect both sources and no duplicates on unchanged history. Compare with prior trial, investigate differences. Print aggregates only and discard trial workspaces.
3. Run npm run history for both roots and compare provider totals with CLI imports. Keep PeekPal comparison scoped to Codex.

## Observed on 2026-12-18

1. Passed via tests/workspace.test.ts. Two initial Codex citations remained stable, two distinct Claude messages appeared, including the same wording as one Codex prompt. Mixed citations and manual decisions survived replay. Conflicting text rejected the entire write. An independent CLI check also excluded foreign and nested checkouts and a command queued in a different session.
2. Passed with Node 22.23.4, Codex CLI 0.178.0 and separate temporary libraries removed after each test. The real bin/trail.mjs project add, history read, intention create, history read, history list and intention show commands produced unique IDs, dated-first output, zero additions on replay, identical source lists and two intact citations from different providers per test intention.

| Checkout | Codex sessions | Codex requests + replies | Claude sessions | Claude requests + replies | Combined |
| --- | ---: | ---: | ---: | ---: | ---: |
| PeekPal Mac | 11 | 207 + 14 | 1 | 5 + 0 | 226 |
| Project Manager | 35 | 187 + 0 | 17 | 93 + 10 | 290 |

Both Claude counts agree with the earlier trial. PeekPal excludes one shell action. Project Manager includes eight queued commands among requests and ten answers across seven question results. Neither Claude scan reported gaps or skips. The two disappeared subdirectories had ordinary tool results only. Coverage applies to these local transcript versions.

PeekPal had no Codex gaps or skipped threads. Project Manager skipped ten Codex threads. Of 347 Codex gaps, 184 were undated user messages and 163 were undated agent reports. The earlier six App Server records not matched in a separate SQLite comparison remain unverified. The CLI continues to use the App Server as its source of truth. No timestamp inference or direct SQLite fallback.

3. Passed. npm run history matched both provider breakdowns exactly. The existing strict PeekPal Codex comparison found 176 requests and 14 replies across all 11 chats. Twelve same-minute wording differences remain under strict matching and 19 messages postdate the sample. The earlier exploratory comparison normalized attachment and formatting differences. The shipped comparator and original evidence remain unchanged.

## Timestamp correction

4. Before the correction, prepare isolated CLI imports for both projects with a mixed-source intention and a recorded decision. Refresh each with the corrected CLI, compare the saved states except for revision and verified missing dates. Check every repaired timestamp independently against SQLite user rows and turn bounds. Require 178 direct and six unique alternate-thread matches for Project Manager, 184 repaired, no remaining undated Codex users. Compare all 221 PeekPal Codex dates with the baseline and index. Repeat the corrected read with zero additions and zero further repairs. Recheck scenarios 1–3 and remove private samples. The strict snapshot comparison remains unchanged.

## Timestamp correction observed on 2026-12-18

The same macOS host and Codex CLI version reproduced both pre-correction counts. The installed CLI and Studio on port 43173 both showed the same account library at revision zero with no registered projects. No account data was written. A temporary private library held the pre-fix CLI imports with a mixed-source intention and explicit acceptance for each project.

| Checkout | Codex users | Dated before | Filled by direct key | Filled by unique alternate | Undated after | Second refresh filled |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Project Manager | 187 | 3 | 178 | 6 | 0 | 0 |
| PeekPal Mac | 221 | 221 | 0 | 0 | 0 | 0 |

Passed at 217e0f8. A separate Python reader matched all 408 citation hashes, user text and creation times against SQLite and checked each against turn bounds. It recomputed the six alternate matches using the original chat ID. Each had a unique turn and item pair. Both reads added zero messages per project. A full comparison of the saved JSON after each read found only the expected 184 null dates filled and the normal revision increments. Every citation, prior timestamp, Claude source, intention and accepted decision survived. List order and intention show matched. The temporary library was removed.

Scenarios 1–3 passed again. The count-only command matched CLI provider counts. PeekPal strict coverage stayed at 190 of 202 with 12 same-minute wording differences and 19 newer messages. Project Manager still skipped ten threads. All 163 remaining Codex gaps concern reports, with zero undated imported user messages. The synthetic CLI and SQLite checks covered conflict, ambiguity and inaccessible index behavior. No fallback is used for Claude or agent reports.
