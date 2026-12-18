# Can Gemma recover PeekPal Mac intentions?

**Keep the App Server reader. Do not use this extraction flow to populate ProjectTrail.** Gemma responded quickly, but it frequently split one intention into several single-message goals. Only six of the 25 reference goals cleared the overlap threshold in both runs.

| Measure | First complete run | Repeat after review | Target |
| --- | ---: | ---: | ---: |
| Matched by source overlap | 8/25 (32%) | 10/25 (40%) | ≥20/25 |
| Unmatched references | 17 | 15 | ≤5 |
| Predictions without a match | 54/62 | 77/87 | Report |
| Single-message predictions | 41 | 57 | Report |
| Distinct messages cited | 172/202 | 167/202 | Report |
| Valid source IDs | 176/176 | 169/169 | 100% |
| Unsupported acceptance / verification claims | 0 / 0 | 0 / 0 | 0 / 0 |
| Recorded acceptance identified | 0/1 | 0/1 | Report |
| Inference requests | 12 | 14 | ≤30 per run |
| Elapsed seconds | 31.929 | 57.880 | <300 |

The repeat at `2e23a9b` hit the output ceiling on the longest chat and successfully reprocessed all 87 messages in batches of 43 and 44. The time and call count include that discard. The model proposed two groups with repeated candidate numbers. Both were rejected. Neither run produced a usable merge. The original eight rejections have no recorded reason breakdown. The first discarded preliminary call and the synthetic setup probe bring total local inference requests to 28.

The extraction mistakes start before consolidation. The merger sees titles only and can combine different batches only. It cannot repair a feature split into four goals inside one chat. A useful follow-up would test whether giving a second pass the actual cited messages can reunite the filter history without merging delivery and display. Keep the same quality threshold and use held-out cases before deployment.

## Source coverage

Use Codex App Server for indexed local history. The reader recovered the expected volume without parsing the private SQLite schema or the underlying transcript files. Direct database access would add a second code path without evidence of a missing thread.

On December 18, 2026, `npm run history -- ../peeky-pal` returned 11 active chats, no archived chats, one checkout, 207 requests, 14 clarification replies and 183 separate final agent reports. No threads were skipped and no message gaps were reported. Nineteen user messages followed the snapshot cutoff of 19:56 Toronto time on December 17. Reports do not enter the user-message comparison.

| Source check | Result |
| --- | ---: |
| Chats with a unique matching message | 11/11 |
| Ordinary requests matched | 176/188 |
| Clarification replies matched | 14/14 |
| Same minute and kind, different text | 12 |
| Ambiguous exact matches | 0 |

The reader matches by normalized text, minute and message kind. The 12 unmatched requests each have a candidate with different text. The [snapshot notes](../../../../../docs/design/README.md) describe removed link destinations and simplified markup. That could explain some differences. The evidence does not establish 202 identical messages or complete coverage of deleted or unindexed chats.

## Blind extraction

`npm run benchmark` ran separately on the frozen 202 user messages, including context, from all 11 Mac chats. It omitted the story server, live transcripts, assistant reports and curated outcomes. Each call saw numbered messages from one chat. The consolidation call saw candidate numbers, batch numbers and generated titles only.

Node 22.23.4, Codex CLI 0.178.0, Ollama 0.40.21, local `gemma4:e4b` (installed manifest SHA-256 prefix `0314351184bcfc7f`). Temperature 0, seed 42, thinking off, context 8,192 tokens, output budget 3,072. Time covers the local model check and inference, including consolidation. It excludes the independent live reader and scoring. A small synthetic probe preceded the benchmark. These are warm runs, not cold-start estimates.

A preliminary run stopped on the 87-message chat at the output ceiling without issuing a score. The benchmark now discards a truncated extraction and splits that batch chronologically, with a hard stop on a truncated singleton or consolidation. No partial result counts as success.

## Reading the scores

Compare sets of source IDs, counting a shared prompt once per goal. F1 is twice the intersection size divided by the sum of the two set sizes. Match pairs greedily from highest F1 down to 0.5 inclusive. Break ties by prediction order and then reference order. Each side can match once. This tests grouping, with no model judge. It penalizes fragmented goals. A broad prediction can still clear the cutoff. Valid citation IDs establish existence and batch membership, not relevance.

The first completed run at `b0fac12` matched references 8, 9, 10, 14, 17, 20, 24 and 25 in the Mac snapshot’s one-based order. Its 62 candidates included 41 citing only one message. Eight proposed merges failed validation. Breakdown by rejection reason was added for the repeat run, with no prompt or scoring changes.

### Matched source sets

Numbers refer to the one-based order of Mac intentions in the snapshot. A dash means no match. All 13 other references missed in both runs.

| Reference | First F1 | Repeat F1 |
| --- | ---: | ---: |
| 6 · Catch up across sessions | — | 0.857 |
| 7 · Reconnect after relaunch | — | 0.727 |
| 8 · Navigate large project histories | 0.706 | 0.625 |
| 9 · Notice updates without losing my place | 0.625 | — |
| 10 · Read the same change only once | 0.889 | 0.727 |
| 14 · Animate a personal desktop cat | 0.914 | 0.593 |
| 17 · Where can PeekPal stand out? | 0.667 | 0.667 |
| 19 · Should the app be localized? | — | 1 |
| 20 · Discover real Codex sessions | 0.514 | — |
| 21 · Avoid redundant SQL scans | — | 0.571 |
| 24 · Reuse stories across updates | 0.667 | 0.667 |
| 25 · Choose the Mac implementation | 0.833 | 0.833 |

### Inspect the mistakes

These examples use the first completed run.

- **Project filter.** Prompts 210, 211, 213 and 214 became four separate predictions. Three carried project/filter keywords. None recovered the five-message intention. Independent single-message summaries would leave the reader to reconstruct the feature.
- **Session discovery.** One 52-message prediction matched 19 of 22 discovery prompts. Its F1 of 0.514 cleared the threshold, yet it also swallowed all seven reconnection prompts and both localization prompts. Counting this as a semantic success would overstate quality.
- **Desktop cat.** A candidate with the cat keyword matched 16 of 19 sources, F1 0.914. That is strong topic evidence. It does not establish that the model understood the pause.
- **Acceptance.** The model made no positive acceptance or verification claims in this run. It missed the one accepted naming decision. Zero false positives therefore gives little assurance that the model can recognize genuine acceptance.

These spot checks use sanitized title keywords and source IDs. They do not constitute a separate human-labeled semantic accuracy score.
