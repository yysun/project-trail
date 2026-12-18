# From PeekPal to ProjectTrail

*December 15–18, 2026 · Toronto time*

On December 16, the creator of PeekPal wanted a live story on a second monitor. Looking back was explicitly out of scope. A day later, the same person asked to move a prototype for tracing old decisions into a new repository.

**What changed was the question.** Seeing an agent finish a task could tell you what happened. It could leave you guessing whether you got what you asked for, especially if you changed your mind halfway through or the work moved to another project.

Two products grew out of that gap. **PeekPal** helps someone watching several agents understand what is happening now. **ProjectTrail** helps someone returning later decide what to resume, what to leave alone and what still needs checking.

```mermaid
flowchart TD
    A["Visualize parallel AI work"] --> B["PeekPal Mac · Tell a story for each session"]
    B --> C["PeekPal Server · Publish live project updates"]
    C -. "Still open" .-> D["Connect the second monitor to the live feed"]
    B --> E["PeekPal design · Did the work meet my request?"]
    E --> F["Follow each intention across chats"]
    F --> G["Show delivery, acceptance and open questions"]
    G --> H["Trace a goal across repositories"]
    H --> I["ProjectTrail · Decide where to resume"]
```

## December 15–16 · From activity to a story

The spark was an Agent CLI video experiment. Seeing plain terminal output rendered visually suggested a way to follow several agents without switching between chats. An autonomous desktop cat briefly became the first milestone. At 15:46 on December 15, the cat was supposed to be fun to watch even when no agent was running. By 16:28, doubts about the result had put it on hold. Live work came first again.

The first dashboard made activity visible, but the reader still had to work out what mattered.

> Currently I don’t see it tells stories. Too much dashboard feeling. We need to focus on the stories.

PeekPal Mac moved toward a self-contained story for each session. A grid replaced the carousel so the reader could scan eight real conversations at once. The next request crossed session boundaries. Could one screen explain what changed in each active part of a project and what remained open?

At 15:23 on December 16, the user asked to move the second-monitor design into a separate repository, `peekpal`. The server went on to publish project stories. A stream test demonstrated publication and reconnection with fixtures. The display still ran a scripted replay.

That split became a useful test for ProjectTrail. **A working feed and a working second monitor have different endings.** Calling the whole feature complete would hide the next piece of work.

## December 17 · The unit of work changes

The morning design gave the reader three ways to examine AI work.

| Purpose | Reader’s question |
| --- | --- |
| Observation | What is the agent doing, and why? |
| Verification | Did it accomplish what I asked? |
| Benchmarking | Could a different approach produce a better result next time? |

Applying all three questions to projects, sessions and prompts produced nine combinations. Each made sense in isolation. Together they made the reader choose a view before they could find the decision they cared about.

At **19:14**, the user proposed a different starting point.

> Maybe we can change from story telling to intention tracking.

The first alternative organized work under Exploration, Features and Engineering. One timeline per area still buried parallel work. A project filter could ship while unread indicators remained a prototype and the cat stayed on hold. Each needed its own history.

That gave the team a practical definition of an **intention**. If one outcome can succeed while another fails, the reader should be able to follow them separately. Several conversations can advance one intention, and one prompt can advance several.

### A timeline needs an ending

At **19:55**, the user spotted the next problem.

> It seems it is missing the ending of each intention, is it?

The follow-up a minute later asked what was delivered, whether the user accepted it and what was still unresolved. Those judgments can differ even for one feature. Choosing tabs establishes a design decision. Seeing the filter work establishes delivery. Neither establishes that the user accepted the finished filter.

The [design notes](design/README.md) explain how the prototype organized independent goals and kept their evidence accessible.

### A goal can outlive its repository

The original PeekPal snapshot ended at 19:56. A later history read recovered 19 more Mac messages that evening. They explain how the alternative view became a separate product.

| Time | Decision or question |
| --- | --- |
| 20:40 | Does a reader looking back need a continuous watcher? Can one app cover several projects? |
| 20:44–20:45 | Combine related repositories and test the idea against real Agent World requests. |
| 20:51 | Distinguish a requirement that was superseded from one that is still open. |
| 20:56 | Let readers group projects and open combined histories for Agent World and PeekPal. |
| 21:13 | Consider a native app, Tauri or a local server with a web frontend. |
| 21:45 | Project Trail appears among the candidate names. |
| **21:48** | Create `../project-trail`, move the design and write a product brief. |
| **22:03** | Commit `0d998f2` preserves the prototype, design notes and [product brief](product.md). |

Agent World showed why grouping matters. Runner had copied a routing script before Skill removed its copy. Someone reading Skill alone might restore code that already had a new home. In the same family, a JSON decision replaced an earlier YAML requirement. The first case calls for following the work to Runner. The second calls for leaving the old requirement closed.

## December 18 · Can the analysis recover the idea?

ProjectTrail grew from a curated prototype into a personal library shared by a skill, a CLI and Studio. Readers could choose when to analyze a project or group, inspect the human messages behind a proposal and save their own decisions. The difficult part was deciding which requests belonged together.

Three historical Codex experiments used the same 202 PeekPal Mac messages and 25 reference intentions.

| Approach | Reference intentions matched | Proposed groups to review |
| --- | ---: | ---: |
| [Per-chat extraction](../.docs/reports/2026/12/18/codex-intention-comparison.md) | 23 of 25 | 129 |
| Project-wide grouping, two runs | 19 of 25 | 20 and 22 |
| Detailed project-wide grouping | 25 of 25 | 62 |

The short lists hid six decisions. The detailed run recovered all 25 by source overlap, but left the reader with 62 groups to inspect. A match measures overlap with the reference evidence. It says little about whether the description captures the idea.

The clearest example came from Agent World. The analysis cited the relevant messages yet missed the defining behavior. An agent could hand work to a teammate with an **@mention**, without a human forwarding every reply.

That failure changed the [analysis method](../skills/project-trail/SKILL.md). Start with the problem and the distinctive behavior the user wanted. Follow corrections, transfers and reversals. Then read the titles and summaries as someone returning to the project. Can they tell what survived, why it changed and what still needs a decision?

## The test for ProjectTrail

Imagine coming back to PeekPal weeks later. The server is publishing stories. Should you rebuild the feed, connect the display, revive the cat or keep developing the intention tracker in the Mac app?

The history gives a concrete answer. **Check the display connection first.** The feed has separate test evidence. The cat was explicitly paused. Work on intention tracking continued in ProjectTrail.

The [original reader trial](product.md#what-to-validate-next) proposed giving someone 15 seconds per question to make decisions like these, then asking them to open the evidence. Whether a returning reader can do that reliably remains unverified.

---

**Source note.** This account uses dated human requests and clarification replies from PeekPal Mac, PeekPal Server and ProjectTrail for intent. The December 17 prototype, Git history and recorded checks establish what was built. The sequence of questions is an interpretation of that evidence. The handoff to ProjectTrail was explicitly requested and recorded in Git.
