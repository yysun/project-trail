# ProjectTrail design · December 17, 2026

[Open the interactive view](index.html) · [Product brief](../product.md) · [Compare the earlier PeekPal story](../../../peeky-pal/.docs/design/2026/12/17/peekpal.html)

The interactive view is self-contained. Links to the earlier story and its supporting records assume a sibling `peeky-pal` checkout.

The 27-message layout is superseded by this version. It grouped unrelated requests into one sequence per aspect. A reader returning to the project needs to distinguish a shipped filter, a prototype for unread marks and a paused cat without opening three chats. The new unit is a goal that can change independently. Each aspect now groups related goals into collapsible categories. A category can connect several aspects without merging the decisions or evidence for its individual goals.

## Project home

The home page opens with two editable groups and a library of eight real projects. The library counts source messages in the snapshot, which include only selected messages for the Agent World family. A project can belong to several groups. Grouping never moves a repository or changes a conversation.

- Drag a project onto another, name the group and choose **Create group**. Drag a project onto a folder to add it. On a touch screen, use the dotted grip or project icon. **New group** offers the same selection without dragging.
- Use the three dots to rename, add or remove projects, or ungroup. At least two members make a group. **Undo** reverses the latest change. The browser saves only group names, IDs and membership. If local storage is unavailable, changes last until reload.
- Open **Agent World** for 28 histories, or **PeekPal** for all 34 Mac and server intentions. Select **Trace handoff** to follow the request for a second monitor into the story server. The two histories stay distinct because serving a story and connecting its display have different outcomes.
- Choose **Projects** to return home. The workspace selector and browser history also switch views. Search on the home page filters groups and projects by name.
- Each custom group combines pre-existing histories. A shared intention counts once. A matching history retains its original sources, including steps from other projects. No new semantic analysis runs when a folder changes. The page never writes to the chat archive or calls an external service.

## Agent World project group

The Agent World folder follows 28 intentions through 107 selected user messages and clarification replies from 51 local chats. The first prompt is from October 2025 and the last is from December 15, 2026. This is a curated sample of important decisions across the product family. It does not count every task in every repository.

| Project | Selected chats | Selected prompts | Evidence used alongside prompts |
| --- | ---: | ---: | --- |
| Original · agent-world | 14 | 17 | Retirement notice, package dependencies and original worktrees |
| Skill · agent-world-skill | 15 | 48 | README, changelog, code history, verification and tutorial benchmarks |
| Runner · agent-world-runner | 5 | 14 | Runner guide, three-mode routing and isolation reports |
| Agent CLI · agent-cli | 11 | 19 | Storage separation, Electron removal and session ID changes |
| Runtime · llm-runtime | 4 | 6 | Host questions, file access and completion evidence in the README |
| Catalog · awesome-agent-world | 2 | 3 | README and standalone skill examples |

The former agent-world-codex-skill-poc belongs to Skill. The llm-router project was renamed to agent-world-runner on December 11. The agent-world-router script is a separate piece of code. Runner copied it from Skill at 0bcbe89 before Skill removed its scripts. This is why the router can survive a removal in its original project.

The inventory checked local interactive Codex histories including archived conversations and worktrees. The examples exclude automated runs, demo work directories, unrelated use of a skill in other products and empty chats. There is no separate product history for the test fixture folder. The selected messages are quoted with simplified whitespace and file references. Long payloads have marked omissions. Clarifications show the user's answer. Session numbers are local to this snapshot. Delivery statements are based on local records, including prior agent reports. No original project tests were rerun.

**Read by decision.** Select an outcome, then an aspect. The project selector keeps complete histories with evidence in that project. Comparing across aspects opens the whole category, including other outcomes. Source prompts searches the full selection unless opened from an individual history.

| Outcome | Count | Decision rule |
| --- | ---: | --- |
| Survived | 10 | The capability continues in at least one project. |
| Changed direction | 7 | The same intention continued with a substantial change of approach or responsibility. |
| Superseded | 3 | An explicit later decision replaced the earlier requirement. Each replacement is linked both ways. |
| Abandoned | 2 | The user stopped that work without naming a direct replacement for it. |
| Unresolved | 6 | The central question or reported issue lacks a confirmed answer in the record. |

**Check the distinction.** Open Superseded and follow the YAML requirement to world.json. The JSON file remains in Runner while Skill works without local files. The mandatory workflow choice gave way to goal-only planning. The original app as the starting point gave way to two successors, Skill and Runner. Studio is under Abandoned because the request to delete its editor identifies no replacement editor. A surviving capability may have a remaining gap. Only a response about a delivered result establishes acceptance.

## PeekPal workspaces

| Workspace | Chats | Messages | Features | Engineering | Exploration |
| --- | ---: | ---: | ---: | ---: | ---: |
| Mac app and design · peeky-pal | 11 | 202 | 14 | 6 | 5 |
| Story server · peekpal | 4 | 66 | 3 | 4 | 2 |

Choose **Mac app & design** to open **Features**. Use the workspace selector to see the server project created for the second-monitor work. The projects overlap in purpose. Their counts describe editorial groupings within each workspace. They cannot be summed into a count of unique product requirements.

## How an intention ends

Open **Exploration → Product identity**. The name and localization have different endings. “PeekPal is OK. Keep it.” settles the name. The localization request was withdrawn. Under **Features → Desktop companion**, the cat is on hold. The other 31 intentions have no recorded acceptance of the overall outcome. Choosing tabs settled a design question, for example, but says nothing about whether the finished filter met the need.

Each row separates delivery from the user's decision. Open it to inspect the delivery evidence and the relevant prompt. **Where it ended** closes the timeline and **View outcome** returns to the evidence. The closing summaries are editorial readings of this snapshot. An open question may flag missing verification or a possible next decision. It does not create a requirement. Silence, a request to proceed and an agent's report of success never count as user acceptance. This prototype displays decisions from the record and has no controls for recording new ones.

## Follow a category across aspects

Start with **Features → Storytelling → Across 3 aspects**. The comparison brings together one open product question, three features and three engineering intentions. The seven histories contain 65 distinct messages. Expand **17 prompts linked to multiple aspects** to see exactly where one message supports goals in more than one aspect. Select the cached-story quote in Engineering to jump to that request in its history.

The Mac app has seven categories. Storytelling, Session monitoring, Intention tracking and Desktop companion connect multiple aspects. Navigation and updates, Session cards and Product identity only have goals in one aspect in this snapshot. The server has its own Storytelling and Session monitoring comparisons. Switching workspaces keeps their results separate.

- Click a category name to expand or collapse it. **Collapse all** and **Expand all** apply to the current aspect. Your choices last until reload and are independent across workspaces and aspects.
- The number after a category name counts intentions in the current view. The comparison uses the whole category in the selected workspace. Its prompt total counts shared messages once. The shared list requires links to at least two different aspects in that category.
- Storytelling opens first to demonstrate a three-way comparison. Within each category, rows follow the latest related request first. Dates are prompt dates. The current result can come from a later delivery record. A circle counts messages, and the filled circle marks the latest mention. A connecting line says nothing about effort between mentions.
- Open a row for the current result and the changes behind it. Expand a step to inspect the wording. Shared prompts link to other goals. **Previous intention** returns to the earlier reading.
- **Source prompts** searches wording, session labels, goal titles and category names. The session and aspect filters intersect with search. **Context only** includes permissions, sequencing and other messages that support no independent durable goal.

## PeekPal scope and limits

The local, read-only inventory covered both workspace roots at 19:25 Toronto time on Dec 17, 2026. Six later messages from the intention tracking chat extend that conversation through 19:56. The Mac sample now contains 188 ordinary messages and 14 clarification replies. The server workspace had 64 and two respectively. Each reply counts once, including one with two answers. The snapshot covers all locally indexed top-level chats found in these roots, including a check for archived chats. It cannot establish coverage of cloud-only, unindexed or deleted conversations.

Of the 268 messages, 247 link to at least one intention and 21 remain context only. A message can inform more than one goal. Generated environment and skill instructions, tool traffic, subagents and assistant replies are excluded from the prompt index. Times use the recorded message minute. Session labels are shortened. Attachment data and link destinations are omitted, markup and spacing are normalized, and quoted material in a request remains searchable. A pasted suggestion is not evidence of adoption.

The standalone file contains real user text. Keep it local unless reviewed for sharing. No live history reads, external requests, paid calls or native changes occur in the prototype. Folder layout is the only local preference saved. The category assignments, comparison summaries, example quotes, sequences and status labels are curated. Category membership indicates a common subject. Only the shared prompt list asserts that two aspects refer to the same source message. Automatic extraction remains untested.

## PeekPal evidence and comparison

Mac results use the [app guide](../../../peeky-pal/.docs/peekpal.md), [first build](../../../peeky-pal/.docs/done/2026/12/15/peekypal-v1.md), [provider tests](../../../peeky-pal/.docs/done/2026/12/16/story-providers.md), [Agent CLI checks](../../../peeky-pal/.docs/done/2026/12/16/agent-cli-story-backend.md), [card review](../../../peeky-pal/.docs/done/2026/12/16/session-cards.md), [incremental updates](../../../peeky-pal/.docs/done/2026/12/17/incremental-session-stories.md), [story design](../../../peeky-pal/.docs/design/2026/12/17/README.md) and selected agent reports. Server results use the adjacent peekpal checkout’s README, file-change delivery note and replay reports. Older terminal behavior is labeled separately from the current story stream. No engineering experiments were rerun.

For a quick reader trial, give each design 15 seconds. Can a returning reader name the filter scope, tell whether read synchronization shipped and identify what was paused? Then search for “Simplify all three” and check which goals that one prompt affected. Keep the grouping if the reader can recover more correct answers without mistaking a prototype for released behavior. No timed trial has been run.
