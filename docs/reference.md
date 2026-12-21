# ProjectTrail reference

[Quickstart](../README.md) · [中文上手](../README.zh-CN.md) · [Studio](#read-the-board) · [Command line](#work-from-any-repository) · [History](#import-history) · [Storage and recovery](#storage-and-recovery)

## Read the board

Open [All intentions](http://127.0.0.1:43173/intentions) or choose a project or group. To find out whether playback resumes on launch, open that goal and follow its evidence.

| Question | Where to look |
| --- | --- |
| Which part changed? | Filter by Features, Engineering or Exploration. Expand a category. **Across** compares the whole category, including other outcomes. |
| What happened to it? | **All outcomes** counts the labels under **Where it stands** for the current project, search and aspect. The default view also includes rows without an outcome and shows their count separately. **How it evolved** ends with your decision or, for an unreviewed analysis, **AI inferred**. A goal can show both **Survived** and **Accepted by you**. |
| How did it get here? | **How it evolved** traces what people originally wanted, which decisions changed or clarified that goal and what it meant for them. If only the approach changed, it explains what stayed important. |
| When did it change? | Each row gives the date range and counts of prompts or team requirements by day, week, month, quarter or year. An outlined circle counts earlier activity, a filled circle marks the last active period, and a small gray dot marks an empty period. Undated prompts stay separate. |
| Why do the totals differ? | One prompt counts once in the header and once on each relevant intention. Worktrees can share a prompt. **Source prompts** lists it once under all matching projects. [Snapshot matches](#recover-history-after-a-move) retain the original citations. |
| What did I decide? | Open the intention for its history, linked replacements and your edits. Use **Source prompts** to search saved messages. **Drafts** shows alternate groupings when available. |

Studio and PDF exports automatically use the finest scale that fits the full scope. A monthly timeline can show **12 consecutive calendar months**, even across New Year. Other scales retain their eight-column limit. Empty periods count. Weeks begin on Monday in your local time zone. A history spanning more than eight calendar years uses labeled year ranges. Filtering or searching keeps the same scale. With no dated evidence, there is no timeline.

On the board, in **Across** comparisons and in PDF exports, intentions within a category run from earliest to latest by first dated evidence. Team goals use the original requirement dates and personal goals use prompt times. Both share the same topic groups. If two start together, the one with the earlier last date comes first. Undated goals come last. Requirement counts stay separate from prompt and session totals.

Read **Where it stands** for the last known delivery scope and any remaining gap. **In app** describes where a result exists, **Moved** records a transfer to another project, and **Survived** means the goal continued. Under **How it evolved**, **AI inferred** attributes the outcome to the analysis. **Accepted by you** records your decision, and **No acceptance recorded** means there is no explicit acceptance in the trail. [Verify a specific result](#trace-a-decision) when you need to know what shipped or passed a test.

For `trail intention apply`, keep the three English area names and use `category` for a localized topic. The optional `outcome` uses the [five outcome names](product.md#how-to-read-an-ending). The CLI returns this as `suggestedOutcome` on the intention. A refresh without an outcome clears that suggestion. Curated histories and imported drafts keep their own labels.

### Why do I see chat counts but no intentions?

Studio can show local activity counts before you have imported messages or saved intentions. If your agent already showed you a preview, ask it to save the intention you reviewed. If you have yet to analyze the project, follow the [quickstart](../README.md#step-2-register-preview-and-save-one-intention). You can also choose **New intention** to add a goal yourself.

### Group related projects

Use a group when one goal spans multiple project folders. Choose **Add group** in Studio or ask your agent, replacing **Client** and **Server** with the member project names.

> Use ProjectTrail to group Client and Server under Playback and open it in Studio.

> Use ProjectTrail to analyze each project in Playback and preview a group summary. How did the plan for saving and restoring playback change, and what's still open?

Grouping keeps each intention's project ownership. Removing a project from the group preserves its history and decisions.

### Export a project or group

> Use ProjectTrail to open the PDF preview for this project.

Open a saved project or group and choose **Export PDF**. The preview includes every active intention in that scope, even if you started in a filtered view or **Source prompts**. Choose **Print / Save as PDF**, use the browser’s PDF destination, select A4 and turn off browser headers and footers. Use a desktop browser with printing support. **Back to board** restores the previous view. Reopen the preview to include later changes.

Studio and PDF share display labels. When a majority of active intention titles use Chinese, the areas appear as 功能、探索、工程 and the five outcomes as 保留、方向调整、已被取代、已放弃、待定. The language check counts titles with Han characters and no Japanese kana, ignoring team prefixes, drafts and merged items. Ties and empty scopes use English. Filtering leaves the language unchanged. Detail pages use the individual title. Stored values and filter keys stay in English.

Studio defaults to A4 landscape when the timeline shows exactly 12 monthly columns, including across a year boundary. All other timelines use A4 portrait.

The report counts each shared intention once overall and lists all its owners. Project totals can overlap. Alternate drafts are counted separately and their content is omitted. Coverage includes all saved prompts in the scope. The timeline uses dated citations only.

The overview counts the same **Where it stands** labels as the unfiltered board for the full project or group. Each intention contributes at most one outcome. A recorded status such as **In app** takes precedence over an inferred outcome. Your decisions never replace these labels. Rows without a label are counted separately.

The export runs locally. It excludes raw messages, chat metadata and edit notes. Saved names, titles, summaries and decision text may still contain sensitive details or references. Review them before sharing.

See the [full ProjectTrail report](project-trail-report.pdf) for an example. In the [PeekPal excerpt](images/peekpal-intentions.png), the third row shows how a question about following requests across chats became ProjectTrail.

### When to refresh an analysis

[Writing an intention](intention-writing.md) explains the questions behind the title, **Outcome**, **Where it stands** and **How it evolved**, and how to review them together.

Before regenerating a history, check whether the missing decision is already in the supporting evidence. Open the intention to see its citations and edit history.

The board and PDF calculate layout and counts from saved records. Restart a running Studio after updating the skill and reopen the PDF preview. No analysis or data migration is required.

**How it evolved** displays the curated conclusion or analyzed decision up to the first blank line, with inline prompt references removed. A single line break separates paragraphs on the board and in the PDF. If an older analysis repeats the current summary or leaves the turning point in the supporting evidence, refresh just that intention using its saved messages and existing ID. A curated conclusion continues to take precedence over a new proposal.

### Trace a decision

Ask about a saved intention to pick up without importing more chats.

> Use ProjectTrail to explain why we decided to save playback progress. Show me the message behind that decision and what we left open.

When you need to check what works, name the result. The separate delivery check uses matching `.docs/done/` reports and local Git commit messages.

> Use ProjectTrail to verify whether resume on launch was implemented and tested. Show the evidence and flag anything still unverified.

## Work from any repository

ProjectTrail is an agent skill. Keep [SKILL.md](../skills/project-trail/SKILL.md) with `scripts/` and `references/` together in `skills/project-trail/`. On macOS or Linux, run the following once from the repository root. Skip the link step if `~/.agents/skills/project-trail` already points here. Check any other existing destination before changing it.

```sh
mkdir -p "$HOME/.agents/skills"
ln -s "$PWD/skills/project-trail" "$HOME/.agents/skills/"
node "$HOME/.agents/skills/project-trail/scripts/trail.mjs" help
```

The global symlink uses the project's copy. Keep the checkout in place. The bundled JavaScript runs on Node.js 22.x from 22.18 or 24+ and includes the local Studio server, browser interface and PDF preview. Only development requires npm. Start a new Codex session and ask “Use $project-trail to show the last decision in this project and its evidence.”

### Optional terminal commands

The examples below use `trail` as shorthand for the JavaScript entry point. If you want this command and it isn't installed, put `~/.local/bin` on your `PATH` and create a second link.

```sh
mkdir -p "$HOME/.local/bin"
ln -s "$HOME/.agents/skills/project-trail/scripts/trail.mjs" "$HOME/.local/bin/trail"
trail help
```

Use your own checkout paths in this example. Relative paths resolve from your current directory.

```sh
trail project add ../client Client
trail project add ../server Server
trail group create Playback Client Server
trail intention create Client 'Resume playback on the next launch'
trail intention list Playback
trail open Playback
```

Use exact names or IDs. `trail project list` shows registered projects only. Copy an intention ID from the list to inspect or edit it with `trail intention show ID`, `trail intention pause ID 'Waiting for the server'` or `trail intention reopen ID`. A merge keeps the first intention’s decision. A split carries selected citations to the new goal.

In a new Codex session, try “Use $project-trail to tell me where Playback stands. Show the evidence for the latest decision.” Ask explicitly for analysis when you want proposals. Codex sees the selected evidence and submits cited suggestions through the CLI. Later suggestions preserve your decisions and title corrections.

To disable the global skill, inspect the links with `ls -ld`. If you created the optional command above, remove its link first with `unlink "$HOME/.local/bin/trail"`. Then run `unlink "$HOME/.agents/skills/project-trail"`. Your library stays in place.

## Import history

If you skipped the optional shorthand, replace `trail` with `node "$HOME/.agents/skills/project-trail/scripts/trail.mjs"`.

**These commands can print private messages.** Keep the output local. A fresh read requires a registered project folder and at least one accessible history source. A folder outside any Git repository is read as its own root; a folder inside one must be its checkout root. Either Codex or local Claude Code transcripts are sufficient.

| Command | Effect |
| --- | --- |
| `npm run history -- ../client` | Count locally readable history from the ProjectTrail checkout without updating the library. |
| `trail history read Client` | Import human requests and replies, fill missing Codex dates where possible and return saved evidence. |
| `trail history list Client` | Read the saved evidence without scanning local chats again. |

A read collects evidence for later analysis. It never runs inference. Check `providers.codex.status` and `providers.claude.status` before interpreting counts. An `ok` scan can have zero matching chats, skipped records or gaps. An `unavailable` source contributes no new records. The other source can still import successfully. If neither source is available, the command fails before writing. The `sources` list includes earlier evidence even if a chat has disappeared.

### Refresh from changes

Ask “Use ProjectTrail to refresh Playback since the last completed analysis. Show what changed and save the reviewed updates.” For a comparison without saving, ask for a preview. The first successful saved analysis establishes a baseline. A group has its own baseline with one entry per member. A separate project review cannot mark the group complete.

The [incremental workflow](../skills/project-trail/references/incremental.md) reviews changes since that baseline and updates affected intentions. An authorized refresh advances the baseline after review, save and readback. A preview or failed run leaves the previous baseline available. Routine implementation activity alone needs no rewrite.

### What an intention analysis reads

An analysis traces goals through human messages and relevant Markdown requirements in `.docs/reqs/`. Visible assistant replies can explain the context of a correction. Personal citations come from human messages. Requirements can establish team-only goals, which carry a localized label such as [Team] or 【团队】.

Ask for **chat only** to leave out repository evidence, or supply an evidence packet to limit the review to its contents. For a delivery claim, [name the result to verify](#trace-a-decision) so the agent checks the matching completion reports and Git messages.

The agent reviews the title, outcome, current position and history together. It reports unclear outcomes as **Unresolved** and preserves earlier decisions and title corrections on save. See the [writing guide](intention-writing.md), [evidence rules](../skills/project-trail/references/evidence.md) and [save format](../skills/project-trail/references/save.md) for details.

### Recover history after a move

On Projects, expand the historical folder summary. Under **Archived projects**, verify the old checkout’s identity, then choose **Link to project**. Similar names alone are insufficient. Linking updates the card totals. The next explicit history read includes the missing folder. If it returns, the link becomes inactive. **Unlink** preserves imported evidence and decisions.

For a reviewed batch, use `trail project link-history < links.json`. Supply the current revision from `trail project list` and absolute paths. The whole batch must validate.

```json
{"revision": 7, "links": [{"from": "/old/client", "to": "/current/client"}]}
```

<details>
<summary>Coverage, citations and missing dates</summary>

- **Discovery.** Studio reads local provider metadata and shows activity totals. A separate `TRAIL_HOME` changes the library but still uses the process’s provider directories. Counts can differ from an import, which checks registered worktrees and the active Codex account.
- **Codex.** The [reader](../scripts/codex.ts) first connects to the running App Server over the local Unix socket at `$CODEX_HOME/app-server-control/app-server-control.sock` (default home `~/.codex`). If unavailable or interrupted, it discards that attempt and retries via `codex app-server` over standard input and output within the same two-minute limit. A successful scan reports `providers.codex.transport` as `socket` or `cli`. Both read the current account’s indexed local threads, including archives. Deleted, unindexed, cloud-only or differently scoped chats may be absent. Imports reject more than 20,000 collected messages before filtering.
- **Claude Code files.** The [local reader](../scripts/claude.ts) reads top-level transcripts under `~/.claude/projects/`. They may span accounts. It checks working directories and excludes subagents, shell actions, tool output and attachment bytes. Missing origin metadata and image-only prompts can leave gaps. No Claude executable or API key is needed.
- **Citations.** The library retains provider, chat, turn and item identities. Older numeric snapshot citations match live Codex evidence only when kind, normalized text and minute identify a unique pair in the same project. Ambiguous records stay separate.
- **Dates.** The [timestamp reader](../scripts/codex-time.ts) checks `thread_history_1.sqlite` read-only under `CODEX_HOME`. Missing or conflicting matches stay undated. Repeating a read preserves known dates and citation IDs. `providers.codex.timestamps.recovered` counts recovered timestamps in this scan. `backfilled` counts previously saved gaps filled by this write. `added` counts new sources.

</details>

## Storage and recovery

Studio and the CLI share one library. `trail open` prints a local URL and reuses the running server for that library. Project and group URLs use `/project/<name>` and `/group/<name>`. Names use lowercase and hyphens, with an ID added for duplicates. Old personal `#trail` bookmarks resolve to direct paths. Copy a new link after renaming a group.

Use Studio on a trusted single-user machine. The first library write creates `~/.project-trail/workspace.json` with paths and raw evidence in plaintext. Browsing and PDF export run locally. When you ask an agent to analyze or look up evidence, it receives the messages it reads. You choose which proposals to save and when to record a personal decision. Local processes can access the loopback API. Keep backups private and outside served or tracked directories.

| Situation | Action |
| --- | --- |
| Separate library | Set `TRAIL_HOME` to an absolute private directory. On macOS and Linux use mode `0700` for the directory and `0600` for files. |
| Port occupied | Try `TRAIL_PORT=43200 trail open`. The CLI checks the recorded listener first and reuses it when its library identity matches. |
| Stop the server | Check the actual port with `lsof -nP -iTCP:43173 -sTCP:LISTEN` and verify the process is the skill's Studio server or your development server. A PID in `server.json` can be stale. |
| Concurrent edit | Copy pending edits, refresh and retry against the latest revision. JSON writes require the revision you read. |
| Stale `write.lock` | Stop all writers and verify the recorded process has exited before removing the lock. |
| Invalid workspace | Preserve the damaged file and restore a known good backup with the same permissions. Writes replace the complete file atomically. There is no automatic migration. |

[Research and historical benchmarks](memory-extraction.md) · [Development setup](../.docs/README.md#development)
