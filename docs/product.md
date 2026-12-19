# ProjectTrail

**What did I ask for, what became of it, and what still needs my decision?**

A developer returns to a project after weeks away. The work spans several AI chats and repositories. Today they search prompts, skim agent replies and compare commits to piece together the last decision. A convincing answer in an old chat can send them back to a plan they already replaced.

ProjectTrail follows each intention from its first request to the latest evidence. The developer should be able to decide whether to resume the work, leave it alone or ask for verification.

[Open the prototype](design/index.html) · [Read the design and source notes](design/README.md)

## The decision this should change

In Agent World, Skill dropped its scripts. Reading that repository alone, a developer might decide to restore the router. Runner had already copied the router from Skill. The capability survived in a different project. The first place to investigate is Runner.

A different decision in the same project replaced a YAML requirement with `world.json`. Reopening the YAML work would revive an obsolete requirement. ProjectTrail must show the replacement, link back to the original request and explain where the new requirement applies.

## The core experience

1. **Choose the scope.** Open one project or drag related projects into a named group. A repository can belong to several groups. Editing a group leaves the original files and chats untouched.
2. **Find the intention.** Browse Exploration, Features and Engineering. Expand a category to see goals that progressed independently. Compare the same category across aspects when a product question and an implementation share evidence.
3. **Follow changes.** Open a goal to see the requests that changed it, in order. Follow a handoff or replacement across projects. A project filter should retain the context needed to understand the ending.
4. **Check the ending.** See what was delivered, what the user accepted and which question remains open. Open the source prompt to challenge the interpretation.

An **intention** is a goal whose outcome can change independently. One prompt may advance several intentions. Several chats may continue a single intention. For example, delivering stories from a server and displaying them on a second monitor have separate completion criteria.

## How to read an ending

Keep three judgments separate. A working implementation can survive a move, lack user acceptance and still have an open issue.

| Question | Evidence to show |
| --- | --- |
| What happened to the goal? | The latest decision, any change in direction and a link to a successor when one exists. |
| What was delivered? | The artifact, test or report and its limits. Distinguish a prototype, a reported result and a verified release. |
| Did the user accept it? | A response about the delivered result. Silence, permission to proceed and approval of a design choice leave acceptance unconfirmed. |

For team intentions, the original requirement states the goal. The evolution explains what changed or held steady across revisions. The current position describes what a reader can rely on today. Keep the three distinct even when the record is brief.

Personal and team reviews use the same five outcomes to describe the direction of the goal. A missing deployment check can limit delivery evidence while the direction remains clear. Only an explicit personal decision establishes acceptance. PeekPal also shows explicit user decisions such as putting an idea on hold.

| Outcome | Use it when |
| --- | --- |
| Survived | The capability continues somewhere in the group, even after a move. |
| Changed direction | The goal continues with a materially different approach or owner. |
| Superseded | A later decision replaces the old requirement. Link the two decisions in both directions. |
| Abandoned | The user explicitly stops the work without choosing a successor. A pause alone is insufficient. |
| Unresolved | The direction of this goal is still open. Identify the missing decision or evidence. |

When a team switches from naming specialists by hand to letting the planner choose them, label specialist selection **Changed direction**. Record any uncertainty about the planner’s reliability separately. A benchmark can settle that question without changing the direction.

A shared category alone cannot establish that two goals are the same. Count a shared history once per group and keep every supporting source accessible. Preserve requests, user responses and delivery evidence so future interpretations can be revised.

## What exists today

The [interactive HTML](design/index.html) is a curated, read-only snapshot of eight projects. Group edits are local browser preferences. Changing a group combines existing histories without analyzing the chats again.

| Group | Coverage | What to inspect |
| --- | --- | --- |
| Agent World | 6 projects, 51 chats, 107 selected messages, 28 intentions | Filter by **Superseded** and follow YAML to JSON. Check where the router survived. |
| PeekPal | 2 projects, 15 chats, 268 messages, 34 intentions | Choose **Trace handoff**. Compare the server delivery with the missing live display connection. |

The snapshot contains real text and should stay local. Its labels are human interpretations. Coverage differs between groups, so raw totals are unsuitable for comparing productivity. The [design notes](design/README.md) document source selection and limitations.

## What to validate next

The riskiest assumption is that someone returning to a project can trust the ending enough to act without rereading whole conversations. Test that first with the existing snapshot. No new ingestion pipeline, background watcher, model calls or packaging work is needed for this trial.

Give a returning reader 15 seconds per question, then ask them to open the supporting evidence.

| Ask | A correct answer includes |
| --- | --- |
| Should we restore the router to Skill? | Runner retained the router. Its removal from Skill alone gives no reason to restore it. |
| Should we finish the YAML requirement? | The later JSON decision replaced it. The reader can find that decision. |
| Is the PeekPal second monitor working end to end? | The server published stories. A live display connection remains unconfirmed. |
| Did the user accept the completed project filter? | They chose tabs. Acceptance of the delivered filter is unconfirmed. |

**Proposed threshold.** Get at least three of four answers right within the time limit, with no false claim of delivery or acceptance. If the reader misses the replacement or mistakes a report for acceptance, revise the ending and its evidence before automating analysis. This trial has not been run.

If the trial passes, test whether on-demand analysis of one local project can reproduce these distinctions. Decide on live monitoring and distribution after observing how often readers need fresh results. No public CLI, storage format or deployment target is committed yet.
