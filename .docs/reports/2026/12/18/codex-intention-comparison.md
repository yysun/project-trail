# Codex found more of the work, but overstated what the user accepted

**Keep automatic publication off.** Codex matched 23 of 25 reference intentions, clearing the target of 20. It proposed 129 intentions for the reader to sort through, missed the one recorded acceptance and treated two pieces of partial feedback as acceptance four times. The [Gemma baseline](peekpal-intention-benchmark.md) avoided those false positives but recovered fewer than half the references.

## Same sample, same scoring

| Measure | Gemma run 1 | Gemma run 2 | Codex |
| --- | ---: | ---: | ---: |
| Reference intentions matched by source overlap | 8/25 (32%) | 10/25 (40%) | **23/25 (92%)** |
| References missed | 17 | 15 | 2 |
| Final predictions | 62 | 87 | 129 |
| Predictions without a one-to-one match | 54 | 77 | 106 |
| Share of predictions matched | 12.9% | 11.5% | 17.8% |
| Predictions citing one message | 41 | 57 | 22 |
| Distinct Mac messages cited | 172/202 | 167/202 | 192/202 |
| Valid source references including claims | 176/176 | 169/169 | 569/569 |
| Unsupported acceptance claims | 0 | 0 | **4** |
| Genuine acceptance identified | 0/1 | 0/1 | 0/1 |
| Unsupported verification claims | 0 | 0 | 0 |
| Inference calls | 12 | 14 | 12 |
| End-to-end benchmark seconds | 31.929 | 57.880 | 119.154 |

Codex passed the recovery, citation validity and under-five-minute targets. It failed the requirement for zero unsupported claims. Both Gemma runs failed the recovery threshold. None of the three runs made any positive verification claim. The sample alone cannot verify software delivery.

A match requires source-set F1 of at least 0.5. F1 is twice the shared message count divided by the sum of the two set sizes. The scorer pairs predictions and references once each, highest F1 first. Ties prefer earlier prediction and then reference order. This measures evidence grouping. It can credit a partial history, and an extra prediction may be a fragment, a duplicate or a legitimate distinction missing from the curated sample. The unmatched count measures review burden. It does not prove the model invented that many goals.

## Which decisions would go wrong?

- **Acceptance.** Predictions 97 and 100 both cited prompt 250. The user liked the sidebar and reported a navigation defect. Predictions 9 and 125 both cited prompt 284, which expressed a preference for an earlier parallel view and requested changes. Neither establishes acceptance of the resulting implementation. Conversely, prediction 1 included prompt 230 in the naming history but missed its explicit acceptance.
- **Project filter.** Gemma split this into single-message predictions. Codex grouped 210, 211 and 213, matching three of the five sources with F1 0.75. It left 212 and 214 out of that match and correctly avoided claiming the delivered filter had been accepted.
- **Across chats.** Thirteen references span multiple conversations. Codex matched 11, but only four matched predictions included correct evidence from at least two chats. Both Gemma runs had zero such matches. For example, Codex recovered nine of the 15 second-monitor sources, all from one of the two chats. A passing overlap score can hide a missing handoff.
- **Fragmentation.** The 11 first passes produced 139 candidates. Nine valid merge groups reduced that to 129. Codex made 565 goal-to-message assignments plus four acceptance citations, versus 263 assignments in the curated histories. The merger sees only titles and can merge across batches only. It cannot recombine fragments of a goal from the same batch.

The next useful test is whether a second pass can combine fragments **within a chat** using cited messages, then distinguish acceptance of a delivered revision from a preference or bug report. Replay prompts 230, 250 and 284 as regression cases. Evaluate generalization on held-out histories before letting the UI assert acceptance.

## Per-intention evidence

A dash means no match. The sources column counts reference messages present in the matched Codex prediction. The chats column counts distinct reference conversations contributing at least one of those messages. The three score columns show F1. These diagnostics do not change the original release criteria.

| Mac intention | Gemma 1 | Gemma 2 | Codex | Sources | Chats |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 · Follow several sessions at once | — | — | 0.609 | 7/16 | 1/2 |
| 2 · Read a request beside its answer | — | — | 0.703 | 13/24 | 2/4 |
| 3 · Filter sessions by project | — | — | 0.75 | 3/5 | 1/1 |
| 4 · See usage and cost on each card | — | — | 0.727 | 4/7 | 2/2 |
| 5 · Choose who writes the stories | — | — | — | 0/10 | 0/4 |
| 6 · Catch up across sessions | — | 0.857 | 0.5 | 1/3 | 1/1 |
| 7 · Reconnect after relaunch | — | 0.727 | 0.923 | 6/7 | 1/1 |
| 8 · Navigate large project histories | 0.706 | 0.625 | 0.737 | 7/11 | 1/1 |
| 9 · Notice updates without losing my place | 0.625 | — | 1 | 9/9 | 1/1 |
| 10 · Read the same change only once | 0.889 | 0.727 | 0.933 | 7/8 | 1/1 |
| 11 · Accept each requested outcome | — | — | 0.545 | 3/8 | 1/2 |
| 12 · Trace intentions across chats | — | — | 0.833 | 10/13 | 2/3 |
| 13 · Show live work on a second monitor | — | — | 0.75 | 9/15 | 1/2 |
| 14 · Animate a personal desktop cat | 0.914 | 0.593 | 0.813 | 13/19 | 1/1 |
| 15 · What should organize the project? | — | — | — | 0/29 | 0/4 |
| 16 · Can old fixes test better instructions? | — | — | 0.667 | 5/10 | 1/2 |
| 17 · Where can PeekPal stand out? | 0.667 | 0.667 | 0.857 | 3/4 | 1/1 |
| 18 · What should the app be called? | — | — | 0.889 | 4/4 | 3/3 |
| 19 · Should the app be localized? | — | 1 | 1 | 2/2 | 1/1 |
| 20 · Discover real Codex sessions | 0.514 | — | 0.844 | 19/22 | 1/2 |
| 21 · Avoid redundant SQL scans | — | 0.571 | 0.667 | 2/4 | 1/2 |
| 22 · Run automatic story generation | — | — | 0.571 | 10/20 | 1/4 |
| 23 · Call the writer only for useful changes | — | — | 0.857 | 3/4 | 1/1 |
| 24 · Reuse stories across updates | 0.667 | 0.667 | 0.8 | 2/2 | 1/1 |
| 25 · Choose the Mac implementation | 0.833 | 0.833 | 0.833 | 5/7 | 1/1 |

## Run conditions and limits

On December 18, 2026, `npm run benchmark:codex` at `ca6fb59` used Node 22.23.4 and Codex CLI 0.178.0 with ChatGPT sign-in. The command requested `gpt-6.3-astra` at low effort. It ran 11 sequential fresh ephemeral read-only calls, then one consolidation. Two small synthetic calls used to verify CLI behavior are outside the benchmark. No separately billed API path was used.

The ordered Mac sample matched SHA-256 `b8144fc9835f551e86768f5546340640a30985c98fd644b5e1550ad3cc42f96a`. Each extraction call received snapshot numbers and real user text, including clarification replies and context. Session names were omitted. The text was not anonymized. Consolidation used numbered candidates, batch numbers and generated titles. No live history, server sample, curated labels, agent reports or source files went into model requests. The runner rejected tool events and printed only diagnostics, counts, limited keywords and numeric references. Scoring ran after inference.

The two Gemma runs were recorded earlier on the same sample. The task text, schemas, scoring and matching rules were held fixed. Codex uses its own system instructions, receives task and data together over stdin, and includes CLI startup and subscription service latency. Local Ollama used separate system and user messages with thinking off. One Gemma run split an overlong response. One Codex run cannot establish run-to-run stability, generalization, or how much of the difference comes from the runtime versus the model.
