# Writing an intention someone can return to

A reader comes back after weeks away. They remember a problem but may have forgotten what they called it, what they decided or why they changed their mind. Each row should help them find that thread and decide where to resume.

| Section | Reader’s question | What earns its place |
| --- | --- | --- |
| **Title** | Which intention am I looking for? | The distinctive goal, choice or question. |
| **Outcome** | What became of the goal? | A best-effort reading of the direction taken, separate from delivery and personal approval. |
| **Where it stands** | What was the last known position? | A best-effort summary of the decision, open choice or known result. |
| **How it evolved** | How did we get here? | The original need and every consequential turn, with reasons, corrections and what held steady. |

## Read the evidence once for all four fields

Discover goals from human messages and requirements. Keep ideas that never became requirements. Use available evidence for all four fields. A separate delivery check is optional and requires an explicit request. Respect the requested scope, including chat-only reviews.

| Evidence | What it can establish |
| --- | --- |
| Human messages | The person’s request, corrections and explicit acceptance of a particular result. |
| Assistant replies | How the assistant interpreted the request, what it proposed or reported and where it departed from the user’s constraints. |
| Requirements (REQ) | What the team intended, which constraints applied and which earlier plans changed. A team goal can stand on its own without a personal request. |
| Completion reports (Done) | What was checked, on which version, in which setting and with what limits. |
| Local Git messages | When a change was recorded and whether later work revised or reversed it. A commit alone cannot prove deployment. |

Follow the dates and distinguish parallel versions. If the team changed its approach, describe the team’s choice. Only the person’s own words can establish a change in what they wanted or accepted. When a source is missing, use what remains and state any uncertainty that affects the reader’s next move.

## Title

- What was someone trying to accomplish across the available records?
- Which detail would help them distinguish this intention from the one beside it?
- Does the wording still fit after a reversal? Could a reader mistake a retired plan for a new instruction?

Read the titles as a list. Keep the user's own title if they chose one. Otherwise write an editorial title in the language of the project. The earliest prompt may introduce several intentions or ask for something later withdrawn. Preserve it in the evidence.

## Outcome

Read the saved title, summary and visible history without the label first. Compare the direction they imply with the stored label. If they conflict, identify the exact passage and check the evidence before deciding which part needs correction. Repeat on the proposed and saved result.

Use the [five direction labels](product.md#how-to-read-an-ending). If the direction is unclear, use `Unresolved` and let the summary distinguish an open choice from a gap in the record. No extra search is needed. A team can choose a direction before verifying that it works. Conversely, a successful test can leave the product decision open.

## Where it stands

- What was actually decided, demonstrated or delivered by the last reliable evidence?
- What can someone do, in which version or setting?
- Which exception, missing check or open choice changes what they should do next?

Use the last known decision or request when delivery is unknown. If a decision specifies which options remain, name them. A request supports saying what someone asked for. A prototype supports saying what happened in that test. A decision to release does not prove that anyone received the release. If the record is silent, distinguish what is unknown from what the user has yet to decide.

## How it evolved

Read each request alongside the assistant’s response and the next user correction. If the user asked to preview a report and the assistant proposed publishing it, the user’s “preview only” restores the original constraint. Describing this as the user reversing a publishing decision would invent a change of mind.

- Who had the original problem? How did they first try to solve it?
- Which experience, constraint, correction or failed attempt changed their understanding?
- Did the aim change, did it become clearer, or did someone find a different way to reach the same goal?
- What did that mean for the person using the result? Which trade-off still matters?

Compare the visible history with the full sequence of exchanges and requirement revisions. Include each step that explains a later choice, even when the original idea ultimately prevailed. A reason that appears only in private notes is missing from the story. One clear decision can take one sentence. Let the evidence determine the length. Write naturally in the reader’s language and preserve the user's preferred wording. Never invent a motive to connect events.

Keep a project event when it explains a choice, a consequence or a constraint. Leave routine verification details, document paths and commit hashes in supporting evidence.

## Worked example

This fictional example separates a choice of edition from a judgment of quality.

**Title**

《山中来信》有两版，读书会选了哪一版？

**Where it stands**

读书会的选集里收录了《山中来信》的插图版。线上书架是否已经更新，还没核实。

**How it evolved**

起初，编辑想找一篇能在午休时读完的短故事，先挑了《山中来信》的节选。试读时，孩子们追问送信人为什么没回家。编辑担心节选漏掉了线索，最后选了篇幅稍长的插图版。

“哪一版讲得更完整？” asks which version tells the story more fully. The editor’s choice alone cannot settle that question. The title asks which edition the club chose. The summary names it, and the history explains why the editor reconsidered the shorter version. We still do not know whether the longer edition answered the children’s question.

## Review the whole row

Hide the status and supporting notes. Read the title, current position and history in order, including any saved text that will stay in place.

1. Does the summary answer the title’s actual question, or explain precisely what remains unknown?
2. Can a reader follow the same intention from the original need to the present position? Is any change of project, owner or scope explicit?
3. Does the history explain the choice without simply repeating the summary? Would removing a sentence lose a decision, a reason or a consequential limit?
4. Do the cited messages and project evidence support that reading? Was a request upgraded to a result, or a later correction missed?

Restore the outcome and compare it with the prose and the evidence. Accept an uncertain ending when the account is consistent. Flag a contradiction even when the label is only a suggestion. Then compare the whole set of rows with the original requests. Would a reader miss a decision, a reason or a goal they could verify separately?

Repair the smallest passage that changes the reader’s understanding. Recheck all four fields together after every edit. Keep simple decisions brief, even when this means a little overlap.

The [skill](../skills/project-trail/SKILL.md) and [reviewer](../skills/project-trail/references/intention-review.md) apply these questions. [Examples in several languages](narrative-examples.md) show how voice and length vary.
