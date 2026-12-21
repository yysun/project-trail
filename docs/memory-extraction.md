# Memory extraction in ProjectTrail

Why did AI Usage Monitor’s widget still show old data after a successful refresh? The test showed that fresh readings reached shared storage. The desktop could still show an old reading because macOS controlled when the widget redrew. A history that says only “refresh fixed” sends the next person back to investigate the wrong problem.

**Method D is the leading candidate for LKB Memory extraction.** Start with A’s chronological history and independent five-question review. Freeze that reviewed history, then verify its claims against the original evidence, correct a copy and recheck the changes. Use intentions to organize the history and evidence to decide what survives.

In the [paired trial](#study-3-verifying-method-a), D kept all 166 statements that A retained, recovered five more and corrected a misleading comparison. It took three extra calls and produced a 34% longer history. **A remains the two-call baseline.** Before making D the default, check whether the gains repeat and help someone decide where to resume.

The [archived study prompts](memory-study-prompts.md) document how the Layered Knowledge Base (LKB) histories were produced. The installed ProjectTrail skill uses [intention analysis](reference.md#what-an-intention-analysis-reads) and offers no choice of research method.

## How Method D works

```mermaid
flowchart TD
    P[Original records and context index] --> H[1 · Reconstruct the chronological hierarchy]
    H --> R[2 · Independent five-question review]
    R --> A[Freeze reviewed A]
    A --> V[3 · Verify claims and omissions]
    V --> C[4 · Author corrects a copy]
    C --> T[5 · Recheck for regressions]
    A -. Compare with the original .-> T
    T --> D[Return D with sources and unresolved findings]
```

Each numbered step used one model call in the trial. All five had access to the same evidence. Preparing the index required no model call.

| Material | What to keep | What it lets a reader do |
| --- | --- | --- |
| **Evidence** | The available messages, replies, referenced briefs, code, tests and delivery records within a stated scope and cutoff. | Check who said or demonstrated what. A request establishes what someone wanted. A test establishes what that test exercised. |
| **Atomic memory** | The same records verbatim, with stable source IDs, exact spans or line ranges, dates, revisions, context links and known gaps. | Reopen the whole source when a short reply, correction or qualification matters. A single message can support several claims. |
| **Semantic memory** | A purpose, nested goals, dated events, cross-references and observations that have no defensible parent. Every claim points back to its sources. | Follow a goal across chats, see what changed and recover the limits of the result. This account is selective even when the originals are intact. |

### Prepare the evidence

Keep context beside the original wording. Link a reply to its question, a correction to the earlier claim and a test to the revision it exercised. Mark uncertain connections. Preserve redactions and missing turns. An index can help locate a passage, but a nearby message alone cannot establish intent or acceptance.

### 1. Build the hierarchy, then follow each goal through time

Start with the problem and who faced it. Group related requests under a shared purpose. Give outcomes that can succeed or fail independently their own branches. Put the shared story and its latest supported answer at the parent. Keep the details of each attempt under the relevant child.

Give events local anchors, dates, short narratives and source IDs. Distinguish the date of a record from the date of the event. Mark undated code observations “At cutoff.” Keep failed attempts, recurrences, rejected alternatives and one-off corrections. Preserve useful observations separately when they fit no known goal.

Ask whether the ambition changed, the person clarified an existing need, or the means changed. AI Usage Monitor’s original brief already asked how much capacity remained. The December decision to reverse the meters changed what the user saw. The stored readings still represented usage.

### 2. Review the draft against the same evidence

Give a fresh reviewer the frozen draft, original records and index. Withhold the author’s reasoning and earlier scores. Read in both directions. Look for source details missing from the history, then look for claims that exceed their sources.

| Review question | What to check |
| --- | --- |
| What happened? | Sequence, repetition, dates, corrections and reversals. |
| What was wanted? | Beneficiary, need, scope, constraints and uncertain references. |
| What was decided? | Who chose what, which alternatives remained open and why. |
| What was attempted? | The work actually undertaken and the conditions of each test. |
| What resulted? | Measurements, failures, installation, visible behavior and explicit acceptance, each supported separately. |

The author creates the hierarchy. The five questions guide the review. Keep them out of the reader’s timeline. Leave classification into Exploration, Features and Engineering, interpretation of tensions and [writing an intention for Studio](intention-writing.md) to later work.

Apply supported edits and freeze the reviewed history as **A**. Keep the original draft and event anchors available for comparison. D starts here, with A’s hierarchy intact.

### 3. Verify the claims in A

Have a fresh reviewer trace each material claim to the original passage and look for omissions. For a comparison, identify the value on each side, the reference and exactly what matched. Read each parent alone, then with its children. Flag any decision or later result that changes what a returning reader would conclude.

### 4. Correct a copy

The author checks each finding against supporting and contrary evidence. Accept, narrow or reject it. Anchor edits to the frozen A tree. Preserve earlier attempts, qualifications and source IDs. Revisit the parent whenever a child changes the answer. Flag structural concerns separately.

### 5. Recheck for regressions

Compare A and the corrected copy against the same records. Recheck changed passages, related branches and rejected findings for lost constraints, failures or uncertainty. Reconcile supported final edits and return D with source IDs, remaining gaps and any edits that received no further check.

## Worked example · When did refresh succeed?

This excerpt condenses Method D’s parent history from Study 3. The identifiers belong to this run. In the evidence column, `H` points to a human message and `D` to a repository record.

```text
Choose the next provider by seeing available capacity and reset times
└── I16  Keep displayed quotas current and make failures apparent
    ├── I17  Preserve valid readings and expose their true age
    ├── I18  Keep the widget current when macOS delays redraws
    ├── I19  Get repaired versions running on the Mac
    ├── I20  Make manual refresh accessible and responsive
    └── I21  Refresh automatically while the companion runs
```

| Parent history | What the reader can recover | Evidence |
| --- | --- | --- |
| Sep 8, 2026 · I16.1–2 | The owner proposed a refresh control, reported that it failed and asked why Claude still showed data from 12 hours earlier. | `H22.1` `H27.1` `H30.2` |
| Sep 10–11 · I16.3–5 | The widget showed 23 hours since refresh. Menu refresh failed to update it. The problem recurred and the owner requested a fix. | `H84.2` `H85.3` `H88.1` `H89.1` |
| Sep 16 · I16.6–7 | The owner reported manual and scheduled failures. A signed refresh completed in 3.3 seconds. Shared storage and the widget cache updated one second later. macOS controlled redraw timing. | `H100.1` `H100.2` `D6.4` `D6.5` `D6.9` |
| Sep 19 · I16.8–9 | The owner questioned whether the widget should refresh itself. Collection stayed in the companion because the sandboxed widget could not reliably run authenticated tools. The repair addressed blocked reads and frozen age labels. | `H103.1` `H103.2` `D7.3` `D8.7` `D8.9` |
| Sep 19 · I16.10 | Manual refresh updated the running extension without a restart. The scheduled attempt began 300 seconds after the manual attempt and updated both stores. The records contain no later owner confirmation of visible recovery. | `D8.3` `D8.4` `D8.10` `D8.11` |

In A, a reader had to open the manual refresh branch to find the successful September 16 test. D brings it into the parent alongside the recurring failure. That changes the next check. Verify when the desktop actually redraws before revisiting collection. Only the manual test established that the extension continued without a restart.

## Research design

All studies used AI Usage Monitor through December 16, 2026 UTC, at revision `7281ab7`. The evidence covered 10 chats, 106 dated human messages and 14 repository excerpts. It flagged 96 item or timing gaps, 18 masked unrelated messages and one unavailable attachment.

- **Retention** counts statements whose core meaning a reader can recover from the prose. Of 217 indexed statements, 86 human and 105 repository statements counted. The other 26 concerned process. A citation alone earns no credit. Compressed, omitted and overstated claims receive no full credit.
- **Accuracy** tests ten difficult distinctions, including whether a request became a result or an ambiguous reply became a definite choice. A perfect score can still miss factual errors elsewhere.
- **Depth** tests ten additional technical details outside the retention checklist. **Date recovery** requires the event and day together in one entry.
- **Intention evolution** tests eight histories in Studies 2 and 3, including the move from panel to widget, repeated refresh failures and the switch from usage to remaining capacity. The measures overlap, so there is no combined score.

## Study 1 · What should Memory preserve?

The first six trials varied the input representation, the structure of the resulting history and the use of a reviewer. They drew from the same evidence, but the models received different representations of it.

| Method | Human / 86 | Repository / 105 | Retained / 191 | Accuracy / 10 | Depth / 10 | Dates / 12 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Direct extraction by area | 44 | 86 | 130 (68.1%) | 2 | 5 | 7 |
| Paraphrased atomic records | 65 | 102 | 167 (87.4%) | 6 | 0 | 5 |
| Verbatim records with context index | 48 | 87 | 135 (70.7%) | 5 | 3 | 4 |
| Five roles within each topic | 82 | 88 | 170 (89.0%) | 9 | 5 | 4 |
| Intention-driven timeline | 75 | 74 | 149 (78.0%) | 7 | 1 | 12 |
| Same timeline after independent review | 79 | 95 | **174 (91.1%)** | 9 | 4 | 12 |

**Verbatim sources make losses recoverable.** The paraphrases came from the same selection of statements used to build the checklist. That helped coverage of those items, yet the run recovered none of the ten extra details. Keeping the originals lets a reviewer recover information an earlier selection omitted.

**The five roles and the five questions serve different purposes.** Organizing each topic by intentions, decisions, actions, constraints and outcomes retained the most human statements but only four sampled dates. The timeline recovered all twelve. Moving the questions into review preserved the chronology.

**The strongest evidence comes from the last two rows.** A fresh reviewer revised 31 events and added 13 while preserving all five parents and 15 children. It restored 20 compressed and five omitted statements, including four human and 21 repository statements. No previously retained item lost full credit. The restart error above shows why corrections still need checking.

## Study 2 · Does stronger intention analysis improve Memory?

A and B began with fresh drafts. Both went through a five-question review. B also asked the author and reviewer to trace changes in ambition and check each parent against its children. C worked on a copy of reviewed B, preserving its hierarchy. A is a fresh run of the baseline, so its score differs from the earlier 174.

```mermaid
flowchart TD
    E[Same verbatim records and context index] --> A[Chronological draft]
    E --> B[Draft with explicit attention to changing goals]
    A --> AR[A · Five-question review]
    B --> BR[B · Five-question review with parent and child checks]
    BR --> V[Verify claims against the original evidence]
    V --> F[Author corrects a copy of B]
    F --> C[C · Recheck corrections and regressions]
    AR --> S[Score the three histories under masked labels]
    BR --> S
    C --> S
```

| Method | Human / 86 | Repository / 105 | Retained / 191 | Accuracy / 10 | Depth / 10 | Evolution / 8 | Dates / 12 | Calls |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A · Timeline and five-question review | 78 | 88 | **166 (86.9%)** | 10 | 2 | 8 | 12 | 2 |
| B · Explicit goal evolution and parent-child consistency | 77 | 71 | 148 (77.5%) | 9 | 3 | 8 | 12 | 2 |
| C · B plus evidence verification, correction and recheck | 77 | 85 | 162 (84.8%) | 9 | **5** | 8 | 12 | 5 |

**Organization improved in the refresh example.** A had five parents, 16 children and 155 events. B and C had five parents and 11 children, with 165 and 186 events respectively. A spread the refresh story across three branches. B and C put the successful intermediate check and subsequent failure in one parent timeline. All three passed every evolution check, so the readability difference is a judgment from the example.

**Verification recovered technical detail.** C kept all 148 statements retained by B and recovered 14 more, all from repository evidence. It also recovered the limits on provider probes and the panel’s one-minute label updates. The three added calls took about two minutes in this run. A qualified a brief reply as probably referring to reset timing. B and C treated that interpretation as certain.

**The accuracy probes missed a consequential error.** A claimed both the displayed 95% usage and the reset timestamp matched the live account limit. The record confirmed only the timestamp match. B separated the two facts. C explicitly preserved the uncertainty about the percentage. All three also described 25 usage-agent tests as provider tests, a narrower claim than the record supports.

Scorers saw the original evidence and complete histories under masked labels. Source review corrected the test-suite ratings consistently across all three outputs. Call counts include generation and review, excluding scoring and factual audits. Each path ran once on one project with one model family. The A–B gap may reflect run variation. The B–C comparison isolates the extra review work more closely because it starts from the same draft.

## Study 3. Verifying Method A

Method D applied C’s evidence review, author correction and focused recheck to a copy of the reviewed A history from Study 2. The original evidence, index and checklist matched the earlier files byte for byte. All five parents and 16 children kept their titles and relationships.

| Method | Human / 86 | Repository / 105 | Retained / 191 | Accuracy / 10 | Depth / 10 | Evolution / 8 | Calls |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A · Reviewed timeline | 78 | 88 | 166 (86.9%) | 10 | 2 | 8 | 2 |
| B · Explicit intention evolution | 77 | 71 | 148 (77.5%) | 9 | 3 | 8 | 2 |
| C · Correction loop on B | 77 | 85 | 162 (84.8%) | 9 | 5 | 8 | 5 |
| D · Correction loop on A | **80** | **91** | **171 (89.5%)** | 10 | **6** | 8 | 5 |

**D kept all 166 statements A retained.** It recovered two questions about why readings stayed stale, the precise scope of the 95% comparison, how launch-time refresh requests were handled and where to find provider age. It added four technical details beyond the checklist, covering bounded probes, minute-based panel labels, the changing Refresh title and the minimum Python version.

**The most useful change was in the parent history.** D places the September 16 successful data update between the recurring complaints and the September 19 proposal to move refresh into the widget. The reader can see why the proposal remained relevant even after a successful test. D distinguishes the verified reset timestamp from the displayed 95% and keeps the owner’s reference to reset timing tentative. All four histories passed the same eight evolution and twelve date checks.

**Scoring used the existing A–C ratings.** For D, 161 fully retained statements had unchanged supporting passages. Fresh scoring calls assessed the remaining 30 statements and all 40 other checks. A separate factual audit examined the whole tree. One scorer questioned placing an unidentified window under the floating panel. A and D explicitly qualify the same passage, so both keep the earlier credit. A stricter placement rule would give both 9/10. D still calls the usage-agent suite provider tests.

The extra three calls took 138 seconds. The history grew from 2,865 to 3,850 words. The added detail fixed an important verification error, but the four-method result comes from one paired extension. The earlier 174 in Study 1 came from a different draft.

## What we learned

**A clearer story can hide missing evidence.** B made the refresh history easier to follow in one place, yet A retained 18 more statements. Seventeen of that gap came from repository records. A useful parent tells the reader where the goal ended. The children still need to preserve what each attempt proved, even when the parent reads well without it.

**A small difference in totals can conceal a large change in meaning.** A and C finished four statements apart. Comparing the individual ratings shows that both fully retained 153 statements, A alone retained 13 and C alone retained nine. A preserved the requirement to save readings atomically across failures and restarts. C preserved the exact scope of the live quota comparison. A developer investigating lost readings needs the first fact. Someone assessing whether the monitor is trustworthy needs the second.

**Review helped most when it returned to the sources.** In Study 1, the timeline author already used the five questions. A fresh reviewer still recovered 25 statements. In Study 2, all 14 statements recovered by the extended loop came from repository records. Neither result shows that adding passes will recover an overlooked human intention. A reviewer can also introduce an error by extending a result from one test to another.

**The scorecard measures only part of the reader’s task.** All four methods traced eight histories and recovered twelve dates. Those scores cannot tell us how many branches a reader must open before deciding what to test next. The 95% error also survived a perfect score on the ten accuracy checks.

## Decision and next tests

**Advance D as the leading candidate.** It corrected the live comparison, preserved uncertainty about the reset request and recovered details from both human and repository records. Use A as the control in paired trials. Keep the hierarchy local to Memory and preserve the original evidence so that later questions can recover omitted details.

### 1. Test whether a reader can resume work

Give readers the same questions with method labels hidden. Begin with “Why was the widget still stale?” and “What remains unverified after the December build?” Record the answer, the evidence cited and the number of branches opened. Prefer the shorter route only when the answer preserves the verification limits. A reader who mistakes a cache update for a visible redraw has missed the central distinction.

### 2. Check repeatability before changing the default

Run three fresh A drafts on AI Usage Monitor and apply D’s three additional steps to a copy of each. Report the range of scores, recurring omissions, new errors and added time. Then check whether the gain carries over to Shiqu and Agent World using fixed evidence within each project. Keep A as the baseline if the extra work only improves one draft, loses supported decisions or adds details that never change a reader’s answer.

## Research records

The local reports below and the underlying private evidence are outside the published documentation.

- Study 1 · `.docs/reports/2026/12/18/ai-usage-monitor-verified-comparison.md`
- Study 2 · `.docs/reports/2026/12/19/ai-usage-monitor-memory/comparison.md`
- Study 3 · `.docs/reports/2026/12/19/ai-usage-monitor-four-memory/comparison.md`. The same directory contains the four histories, edit log, scores, prompts and interactive comparison.

The [Ollama evaluation](#ollama-and-intention-analysis) and [legacy import and benchmark commands](#historical-imports-and-benchmarks) cover separate studies of intention analysis.

## Ollama and intention analysis

**Keep reviewed intentions.** In a read-only trial with local Ollama `gemma4:e4b`, the improved prompt recovered one more decision than a short prompt but lost two supporting details overall. If you use Gemma for a draft, give it the evidence for one known goal and check the decision, the constraint that changes the next action and any claim of delivery before saving.

### Can a reader recover the decision?

For six selected intentions per group, both prompts received the same cited human messages, one intention per call. Gemma never saw the saved answers. The improved prompt asked it to trace changes in the goal, check for reversals and distinguish requests from results. A separate reviewer saw the two drafts and the text visible in Studio in random order, with the methods hidden.

| Decisions recovered | Short prompt | Improved prompt | Studio |
| --- | ---: | ---: | ---: |
| Agent World | 5/6 | 4/6 | 6/6 |
| PeekPal | 1/6 | 3/6 | 4/6 |
| Shiqu | 3/6 | 3/6 | 5/6 |
| **All groups** | **9/18** | **10/18** | **15/18** |

The reviewer scored supporting details separately. The short prompt preserved **7/17**, the improved prompt **5/17** and Studio **12/17**. One check lacked evidence and was excluded for all three. For example, both drafts mentioned duplex printing. Only Studio preserved the page order needed to bind the booklet, with pages 1 and 3 on the front and 2 and 4 on the back.

One improved response reached the 800-token limit and counted as a miss. Across the 17 completed pairs, the scores were 8, 10 and 14 decisions respectively. Each prompt ran once per case. The library also benefited from earlier reviews and other evidence. This small sample cannot establish a reliable advantage for either prompt.

### Can Gemma find the intentions itself?

In a separate first pass, Gemma received chronological batches without the saved groupings. The [scorer](../scripts/score.ts) paired drafts with library rows one-to-one at a citation F1 of at least 0.5. A match measures shared sources. A draft can cite the right messages and still miss the decision.

| Group | Messages processed | Gemma drafts | Matches / eligible library rows |
| --- | ---: | ---: | ---: |
| Agent World | 107/107 | 10 | 5/52 |
| PeekPal | 384/384 | 25 | 10/49 |
| Shiqu | 2,532/4,094 | 147 | 8/91 |

The shared 20-minute limit ended the Shiqu run early. Only 91 of its 263 active intentions had all their citations in the completed batches. The score applies only to those 91. The trial did not consolidate across batches. Gemma’s review of Agent World and PeekPal proposed 32 additions, all with existing titles. No corrections were applied.

This study used saved library revision 109 and left the library unchanged. The [historical commands](#historical-imports-and-benchmarks) run an earlier PeekPal Mac study on a different sample.

## Historical imports and benchmarks

<details>
<summary>Optional commands for the original study</summary>

Run legacy imports from the original ProjectTrail checkout so the bundled skill can locate the private draft there. These tools require `TRAIL_SNAPSHOT` set to the absolute path of the original HTML. The [snapshot reader](../scripts/snapshot.ts) checks the Mac sample digest. No command substitutes your live library for missing inputs.

Both imports also require a private `.local/peekpal-mac.json` draft, excluded from Git. `trail project import-peekpal` copies the Mac history and proposals once. `trail project import-analysis ..` requires an empty library, all eight original sibling checkouts and the original 66-proposal draft. It preserves 375 messages, 62 curated histories and 66 separate drafts. Never clear an existing library to rerun it.

**These commands use 202 private Mac messages from 11 chats.** Codex runs send data to OpenAI through the Codex CLI and consume subscription usage. Run them only with authorization. The [subscription runner](../scripts/subscription.ts) requires ChatGPT sign-in and access to `gpt-6.3-astra`. Local benchmark commands require an existing Ollama server at `127.0.0.1:11434` with `gemma4:e4b`.

| Workflow | Local Ollama | ChatGPT subscription |
| --- | --- | --- |
| Group by chat, then consolidate | `npm run benchmark` | `npm run benchmark:codex` |
| Group the project, then judge acceptance and verification | `npm run benchmark:project:gemma` | `npm run benchmark:project` |

The project workflow sends the original messages twice, with fixed groups on the second pass. Each call has a 180-second limit. Incomplete results stop scoring. The local project runner requests a 32,768-token context and up to 8,192 output tokens per call.

[Scoring](../scripts/score.ts) pairs predictions with references by citation overlap. A match can miss part of a goal. In the [recorded project runs](../.docs/tests/test-project-wide-intentions.md), both runs matched 19 of 25 references and made unsupported verification claims. Review the sources before using any suggestion.

`npm run analyze:peekpal` makes two subscription calls with the [draft prompts](../scripts/draft-prompts.ts) and atomically replaces the private Mac draft after validation. A new run may produce different groups and IDs.

</details>
