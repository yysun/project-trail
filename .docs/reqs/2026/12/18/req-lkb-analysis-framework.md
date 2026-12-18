# LKB as a reusable analysis framework

**A returning developer needs to decide where to resume work.** Today they may have to reread several chats to tell whether a request was replaced, implemented, or accepted. An analyst can cite every relevant message and still hide the decision. In [two ProjectTrail runs](../../../../reports/2026/12/18/project-wide-intentions.md), all sources for six missed intentions appeared somewhere in each answer.

**The goal is a repeatable way to reach and challenge a judgment.** Two analysts may disagree. A reader should be able to locate the first difference in their evidence, interpretation, or standard of proof and see what would settle it.

## Part I · The reusable method

**Layered Knowledge Base (LKB)** organizes analysis by the work each layer performs. Knowledge distillation means selecting what should influence a future decision while keeping the original evidence available for challenge. A shorter summary alone gives no assurance that the important distinction survived.

Start by naming the decision, who will make it, the subject, the time period, and the observation that would change the decision. Define which sources can establish each kind of claim. These choices belong to the domain. The following questions and checks travel across domains.

| Layer and question | Input and method | Output and quality check |
| --- | --- | --- |
| **1. Evidence** · What happened? | Collect relevant records. Identify the source, date, scope and gaps. Distinguish observations from reports. | Traceable facts. Can a reviewer find the original and tell what it actually establishes? |
| **2. Memory** · What should carry forward? | Compare facts across time. Reconcile corrections, preserve exceptions and separate enduring needs from temporary choices. | A scoped account of what persists and what changed. Would a later correction still be visible? |
| **3. Tension** · Where does reality differ from the expectation? | Compare the intended result with independent observations and contrary evidence. | A specific mismatch, missing check, or finding of agreement. Can we distinguish failure from lack of evidence? |
| **4. Insight** · What does this mean for the decision now? | Weigh alternative explanations against the evidence. State the strongest supported conclusion and its limits. | A judgment with reasons. What observation would overturn it? |
| **5. Action** · What should someone consider doing? | Compare the consequences of acting, waiting, or checking one missing fact. | A recommendation tied to the judgment. Which decision will it change? No action is a valid answer. |
| **6. Execution** · What was authorized and what happened? | The responsible person or system takes an approved action and checks the result. | A record of the commitment and observed result. Can we distinguish a proposal, a commitment and completion? |

Execution can sit outside the analysis. Its results become fresh evidence. The layers describe responsibilities and can be covered in one analysis.

**When evidence changes, revisit the affected judgment.** Preserve the original observation and any explicit decision. Correct the memory if its basis changed, then reconsider the tension, insight and recommendation. A prior summary can guide a search. Repeating it adds no independent support.

**Example outside software.** A customer has repeatedly required usage figures before renewal. The latest renewal meeting is booked, but the available record contains no usage report. The analyst can flag a preparation gap. Predicting churn would require more evidence. Ask the account owner to check whether the report was sent. A delivery receipt resolves that question while the customer's renewal decision remains open.

## Part II · Applying LKB to ProjectTrail

**What should I resume, leave closed, or verify first?** The unit of analysis is an intention whose result can succeed or fail independently. A single request can contain several intentions. One intention can span chats and repositories.

```mermaid
flowchart TD
    H[Human requests and corrections] --> M[Intention and its history]
    M --> T[Compare expected and observed results]
    D[Artifacts and scoped test results] --> T
    F[Feedback on a specific revision] --> T
    U[Observed use] --> T
    T --> J[Judge each question separately]
    J --> A[Recommend the next decision or check]
    A -. Authorized work outside ProjectTrail .-> E[New observations]
    E --> T
```

Use the [existing analysis passes](../../../../../skills/project-trail/SKILL.md#analyze-only-when-requested) to apply the framework.

1. **Discover** gathers evidence and reconstructs memory. Infer intent from human requests and replies. Identify the beneficiary, original problem, distinctive behavior, constraints and later corrections. Follow explicit handoffs across projects. Keep unknown reasons and uncertain chronology visible.
2. **Consolidate** tests the boundaries of each intention. Keep retries and changes of approach with their goal. Split results when one can pass while another fails. For each, compare what the user wanted with what the evidence shows. Name the gap.
3. **Challenge** checks the judgment against the strongest contrary source. Revisit quoted suggestions, partial praise, pauses and later reversals. State the smallest next check that could change the reader's decision. Leave execution and explicit user decisions to their owners.

### What counts as an ending?

| Question | Evidence and limits |
| --- | --- |
| **Direction** · What became of the goal? | Use the [existing outcome meanings](../../../../../docs/product.md#how-to-read-an-ending). A continuing capability **Survived**. A different approach to the same goal **Changed direction**. A replacement leaves the earlier requirement **Superseded**. An explicit stop without a successor means **Abandoned**. Use **Unresolved** when the answer is missing. Preserve a pause explicitly. |
| **Delivery** · What worked, where and on which revision? | Name the artifact or test, conditions and scope. A user's report can establish a reported experience. A passing component test covers only the exercised path. |
| **Acceptance** · What did the user explicitly keep? | Cite the response about that result and revision. Design approval, permission to proceed, partial praise and silence cannot establish acceptance of the implementation. |
| **Effectiveness** · Did it solve the original problem? | Look for observed use against the original need. If unavailable, name the missing observation. This is a question for the analysis, with no new stored status. |

The [proposal input](../../../../../skills/project-trail/SKILL.md#save-and-verify) uses `outcome` for suggested direction and `accepted` for a supporting human message ID, or `null` when absent. ProjectTrail [stores the suggestion](../../../../../src/core/trail.ts) separately as `suggestedOutcome`. Use `decision` to explain the evidence, its limits and the next check. For example, “The user reports that the cached copy opened on the train. Release verification is missing.” A later test can change the delivery judgment without changing what the user accepted.

### Worked example · Can I rely on PeekPal's second monitor?

The [December 18 replay](../../../../reports/2026/12/18/skill-analysis-replay.md#peekpal) and [trial proposals](../../../../reports/2026/12/18/skill-analysis-proposals.md#explain-a-live-project-on-a-second-monitor) describe the evidence available at the time.

| Layer | Finding |
| --- | --- |
| Evidence | PeekPal Mac #127, #137 and #138 describe the display and handoff. Server #162, #174 and #190 concern the feed. The replay records a fixture test for publication and reconnect. The display played a sample. |
| Memory | The reader wanted to understand live project changes at a glance without reopening chats. Responsibility moved to the server project. |
| Tension | Publishing a story and showing it on the second monitor can succeed independently. The test stopped at the feed. |
| Insight | [Publishing stories](../../../../reports/2026/12/18/skill-analysis-proposals.md#publish-live-project-stories) **Survived**. The display goal **Changed direction** in the handoff. Live delivery to the screen, acceptance of that experience and comprehension at a glance remain unconfirmed. |
| Action | Check the display connection first. Trigger a real change, watch for it on screen and ask the reader what changed without opening the chat. |

If the story appears but the reader cannot explain it, the connection check passes and the usability question remains open. Investigate the story's clarity before rebuilding the feed. Explicit acceptance still requires separate evidence.

## Acceptance criteria for the documentation

- [ ] A reader can apply the same six questions to the customer and software examples, identify the input, method, output and quality check for each layer, and locate the handoff to execution.
- [ ] A reader can trace the PeekPal recommendation back to the test boundary and human requests, explain the two independent intentions, and say which judgments change if a live story appears.
- [ ] On the [offline reader exercise](../../../../tests/test-skill-analysis.md#returning-reader-exercise), the guidance supports three independent intentions, acceptance limited to offline reading, a paused timestamp decision and no claim of a verified release.
- [ ] The documentation distinguishes what the method requires from what ProjectTrail currently records. A reader can see where to report uncertainty when only human messages are available.

## Scope and limits

The reusable guide and the ProjectTrail application should be readable separately and linked from the [documentation index](../../../../README.md). The index currently covers product behavior and the installed skill but has no reusable analysis guide. No earlier requirements, plans or living documents are superseded. The product rules and skill contract remain unchanged.

Use the existing decision text for evidence limits and open checks. Keep source IDs scoped to the owning project. Preserve manual decisions. No new storage, ingestion, automation, task management, model calls, UI or benchmark run. Whether LKB improves reader decisions over the current three passes remains untested.

**Blocking questions** · None.
