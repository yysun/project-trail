# ProjectTrail reference

[Back to the quick start](../README.md) · [Command line](#work-from-any-repository) · [History](#import-history) · [Storage and recovery](#storage-and-recovery) · [Development](#development) · [Ollama results](#ollama-and-intention-analysis) · [Historical imports and benchmarks](#historical-imports-and-benchmarks)

## Read the board

Open [All intentions](http://127.0.0.1:43173/intentions) or choose a project or group. To find out whether playback resumes on launch, open that goal and follow its evidence.

| Question | Where to look |
| --- | --- |
| Which part changed? | Filter by Features, Engineering or Exploration. Expand a category. **Across** compares the whole category, including other outcomes. |
| What happened to it? | **All outcomes** counts the labels under **Where it stands** for the current project, search and aspect. The default view also includes rows without an outcome and shows their count separately. **How it evolved** ends with your decision or, for an unreviewed analysis, **AI inferred**. A goal can show both **Survived** and **Accepted by you**. |
| How did it get here? | **How it evolved** traces what people originally wanted, which decisions changed or clarified that goal and what it meant for them. If only the approach changed, it explains what stayed important. |
| When did it change? | Each row gives the date range and counts of prompts or team requirements by day, week, month, quarter or year. A filled circle marks the last active period. Undated prompts stay separate. |
| Why do the totals differ? | One prompt counts once in the header and once on each relevant intention. Worktrees can share a prompt. **Source prompts** lists it once under all matching projects. [Snapshot matches](#recover-history-after-a-move) retain the original citations. |
| What did I decide? | Open the intention for its history, linked replacements and your edits. Use **Source prompts** to search saved messages. **Drafts** shows alternate groupings when available. |

Studio and PDF exports automatically use the finest scale that fits the full scope. A monthly timeline can show **12 consecutive calendar months**, even across New Year. Other scales retain their eight-column limit. Empty periods count. Weeks begin on Monday in your local time zone. A history spanning more than eight calendar years uses labeled year ranges. Filtering or searching keeps the same scale. With no dated evidence, there is no timeline.

On the board, in **Across** comparisons and in PDF exports, intentions within a category run from earliest to latest by first dated evidence. Team goals use the original requirement dates and personal goals use prompt times. Both share the same topic groups. If two start together, the one with the earlier last date comes first. Undated goals come last. Requirement counts stay separate from prompt and session totals.

A generated proposal can suggest what you accepted. Only your edits record a personal decision. Requests alone cannot establish that a feature shipped. Check the implementation or test result separately.

For `trail intention apply`, keep the three English area names and use `category` for a localized topic. The optional `outcome` uses the [five outcome names](product.md#how-to-read-an-ending). The CLI returns this as `suggestedOutcome` on the intention. A refresh without an outcome clears that suggestion. Curated histories and imported drafts keep their own labels.

### Export a project or group

Open a saved project or group and choose **Export PDF**. The preview includes every active intention in that scope, even if you started in a filtered view or **Source prompts**. Choose **Print / Save as PDF**, use the browser’s PDF destination, select A4 and turn off browser headers and footers. Use a desktop browser with printing support. **Back to board** restores the previous view. Reopen the preview to include later changes.

Studio and PDF share display labels. When a majority of active intention titles use Chinese, the areas appear as 功能、探索、工程 and the five outcomes as 保留、方向调整、已被取代、已放弃、待定. The language check counts titles with Han characters and no Japanese kana, ignoring team prefixes, drafts and merged items. Ties and empty scopes use English. Filtering leaves the language unchanged. Detail pages use the individual title. Stored values and filter keys stay in English.

Studio defaults to A4 landscape when the timeline shows exactly 12 monthly columns, including across a year boundary. All other timelines use A4 portrait.

The report counts each shared intention once overall and lists all its owners. Project totals can overlap. Alternate drafts are counted separately and their content is omitted. Coverage includes all saved prompts in the scope. The timeline uses dated citations only.

The overview counts the same **Where it stands** labels as the unfiltered board for the full project or group. Each intention contributes at most one outcome. A recorded status such as **In app** takes precedence over an inferred outcome. Your decisions never replace these labels. Rows without a label are counted separately.

The export runs locally. It excludes raw messages, chat metadata and edit notes. Saved names, titles, summaries and decision text may still contain sensitive details or references. Review them before sharing.

### When to refresh an analysis

[Writing an intention](intention-writing.md) explains the questions behind the title, **Outcome**, **Where it stands** and **How it evolved**, and how to review them together.

Before regenerating a history, check whether the missing decision is already in the supporting evidence. In the [three-group Ollama study](#ollama-and-intention-analysis), PeekPal’s saved proposal named the default story provider and explained which model settings users could change. The visible row omitted both details.

The board and PDF calculate layout and counts from saved records. Restart a running Studio after updating the skill and reopen the PDF preview. No analysis or data migration is required.

**How it evolved** displays the curated conclusion or analyzed decision up to the first blank line, with inline prompt references removed. A single line break separates paragraphs on the board and in the PDF. Open the intention to see supporting evidence and edit history. If an older analysis repeats the current summary or leaves the turning point in the supporting evidence, refresh just that intention using its saved messages and existing ID. A curated conclusion continues to take precedence over a new proposal.

### Trace a decision

Ask “Use ProjectTrail to trace the refresh problem. What did we ask for, what did the team change and what did the last test prove?” For a saved answer alone, ask where the work stopped. For a fresh evidence check, name the result to verify.

The [Memory study](memory-extraction.md) documents earlier research separately.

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

The [incremental workflow](../skills/project-trail/references/incremental.md) compares the current sources with the last completed run. It sends the changed evidence and a compact inventory to the analyst. The analyst retrieves earlier conversations and records for affected goals, checks the entire inventory for conflicts and omissions and leaves unaffected rows alone.

| Source | What triggers review |
| --- | --- |
| Chats | New, edited, reordered or missing messages, including assistant replies. Local readers rescan to detect corrections and late arrivals. Only the delta goes to the analyst, with history available by chat. |
| Requirements and Done | New, changed or removed Markdown paths. Unchanged file identities, sizes and nanosecond change and modification times reuse the previous content hash. Other files are hashed again. |
| Git | Each selected checkout has a pinned HEAD. A normal advance supplies only the new commit messages. A new, missing, deepened or rewritten history requires targeted reconciliation. Registered child folders belong to their own projects. |
| Saved work | Changed intentions, manual decisions, newly available citations and changes in source coverage. Membership, paths or active folder links changing require a fresh baseline. |

The CLI keeps a private, disposable `analysis-*.json` file per scope beside the library. It contains local paths, IDs, timestamps and fingerprints. It keeps no conversation bodies, document contents or commit messages. A preview writes nothing. A staged read has its own token. Only after review, authorized saves and readback can the skill promote that exact scan. Failed runs leave the previous completed baseline available. A new staged read replaces the previous pending token. If a message conflicts with an immutable citation, the skill reports it and withholds completion. The library remains usable without the cache.

For packet-only, saved-only, source-limited or partial reviews, the skill uses the requested evidence directly and leaves the baseline alone. Discovery alone never scans completion reports or Git history.

### What an intention analysis reads

For analysis or conversation review with local chat access, the skill reads the selected conversations in order, including visible assistant replies. This lets the reviewer catch a changed constraint or a claim the user never endorsed. The context read leaves the library unchanged. Ordinary imports and structured citations remain human-only. Saved-only reviews cannot reconstruct missing assistant replies. A supplied packet limits review to its contents.

A saved-row review compares each outcome with that row’s visible title, summary and history before considering a replacement. It reports contradictions even when the proposed revision fixes them. The same check runs on readback after an authorized save. A personal decision stays separate from the suggested outcome.

After discovery, the agent checks **Title**, **Outcome**, **Where it stands** and **How it evolved** together for each personal and team intention. All four use the same available chats, requirements, Done reports and local Git messages by default. The review respects explicit source and field limits, keeps user titles and uses the nested folders described below. Chats establish personal choices. Project records can explain a changed implementation, a trade-off or a reversal. A test or commit cannot establish personal approval. For personal proposals, the visible history ends at the first blank line in `decision`. Supporting references follow it and stay out of the PDF.

For a requested analysis or refresh, the agent discovers goals from human messages and relevant Markdown requirements under `.docs/reqs/` in the selected projects. Chat alone works when requirements are absent. A requirement can establish a team goal on its own, even in a project with no chats. The agent combines revisions and cross-project evidence for the same goal. Team-only goals use localized title labels such as [Team] or 【团队】 and open intentions with evidence notes. Team origin is a flag. Each reviewed goal belongs to Features, Exploration or Engineering and has its own topic. Evidence notes stay in the detail view. Older title-only entries can receive a classification on refresh.

Include `team.evolution` for a reviewed team history. Use 1–4,000 characters of public text, with newlines between paragraphs. Keep the original requirement in `team.goal`, current position in `team.summary` and references in the private edit note. The board, comparison and PDF use the latest review’s evolution, falling back to its goal if omitted. Detail keeps both. Search covers both. A replacement review is a full snapshot, so carry forward an unchanged history.

Team reviews accept the same five suggested outcomes as personal proposals. Send the English name in `team.outcome` with the review. Both `intention list` and `intention show` (under `current`) expose the active `suggestedOutcome`. A new team review replaces the previous suggestion. Omission clears it. Renaming, adding a note or making a personal decision leaves the review intact. An unreviewed team goal can still show Open. No outcome implies a release or personal approval.

For a team-only goal use `intention edit ID` with the current revision, a private evidence note and a `team` object containing `label`, `area`, `category`, `goal` and `summary`. Include `requirementDates`, one `YYYY-MM-DD` or `null` per distinct cited requirement. Use the original date or its dated archive folder, preserving repeated days and unknowns. Existing reviews without dates still open. The last team review survives subsequent notes and title changes. A later personal proposal takes precedence. Existing personal goals keep their IDs and can also cite requirements. Only human messages establish personal intentions and acceptance. Checking a requirement or requesting DD or GC does not prove approval.

For every personal and team review after discovery, the agent checks both matching `.docs/done/` reports and local Git messages by default. It checks relevant project subfolders too, including hidden project folders. A folder can have just a Done archive or just a Git checkout. The agent records gaps for each source, counts overlapping folders once and leaves project registration unchanged. For example, if the user asks whether a podcast resumes on another device, the agent can check the matching `.docs/done/` report for a two-device test and search local Git messages for a later reversal. It distinguishes what changed, what was tested and what remains open. Discovery alone skips both sources.

A separate reviewer checks the same scoped records. Explicit chat-only requests exclude repository reads. A supplied packet limits the evidence unless you ask to supplement it. Ordinary lookups and imports leave repository records alone. The library can retain concise paths and hashes in supporting evidence on authorized saves. It does not import the documents or Git log. See [discovery sources](../skills/project-trail/references/evidence.md#discovery-sources) and [targeted verification](../skills/project-trail/references/evidence.md#verify-delivery).

### Recover history after a move

On Projects, expand the historical folder summary. Under **Archived projects**, verify the old checkout’s identity, then choose **Link to project**. Similar names alone are insufficient. Linking updates the card totals. The next explicit history read includes the missing folder. If it returns, the link becomes inactive. **Unlink** preserves imported evidence and decisions.

For a reviewed batch, use `trail project link-history < links.json`. Supply the current revision from `trail project list` and absolute paths. The whole batch must validate.

```json
{"revision": 7, "links": [{"from": "/old/client", "to": "/current/client"}]}
```

<details>
<summary>Coverage, citations and missing dates</summary>

- **Discovery.** Studio reads local provider metadata and shows activity totals. A separate `TRAIL_HOME` changes the library but still uses the process’s provider directories. Counts can differ from an import, which checks registered worktrees and the active Codex account.
- **Codex.** The [reader](../scripts/codex.ts) first connects to the running App Server over the local Unix socket at `$CODEX_HOME/app-server-control/app-server-control.sock` (default home `~/.codex`). If unavailable or interrupted, it discards that attempt and retries via `codex app-server` over standard input and output within the same two-minute limit. A successful scan reports `providers.codex.transport` as `socket` or `cli`. Both read the current account’s indexed local threads, including archives. Deleted, unindexed, cloud-only or differently scoped chats may be absent. The import rejects more than 20,000 collected messages before filtering.
- **Claude Code files.** The [local reader](../scripts/claude.ts) reads top-level transcripts under `~/.claude/projects/`. They may span accounts. It checks working directories and excludes subagents, shell actions, tool output and attachment bytes. Missing origin metadata and image-only prompts can leave gaps. No Claude executable or API key is needed.
- **Citations.** The library retains provider, chat, turn and item identities. Older numeric snapshot citations match live Codex evidence only when kind, normalized text and minute identify a unique pair in the same project. Ambiguous records stay separate.
- **Dates.** The [timestamp reader](../scripts/codex-time.ts) checks `thread_history_1.sqlite` read-only under `CODEX_HOME`. Missing or conflicting matches stay undated. Repeating a read preserves known dates and citation IDs. `providers.codex.timestamps.recovered` counts recovered timestamps in this scan. `backfilled` counts previously saved gaps filled by this write. `added` counts new sources.

</details>

## Storage and recovery

Studio and the CLI share one library. `trail open` prints a local URL and reuses the running server for that library. Project and group URLs use `/project/<name>` and `/group/<name>`. Names use lowercase and hyphens, with an ID added for duplicates. Old personal `#trail` bookmarks resolve to direct paths. Copy a new link after renaming a group.

Use Studio on a trusted single-user machine. The first library write creates `~/.project-trail/workspace.json` with paths and raw evidence in plaintext. Local processes can access the loopback API. Keep backups private and outside served or tracked directories.

| Situation | Action |
| --- | --- |
| Separate library | Set `TRAIL_HOME` to an absolute private directory. On macOS and Linux use mode `0700` for the directory and `0600` for files. |
| Port occupied | Try `TRAIL_PORT=43200 trail open`. The CLI checks the recorded listener first and reuses it when its library identity matches. |
| Stop the server | Check the actual port with `lsof -nP -iTCP:43173 -sTCP:LISTEN` and verify the process is the skill's Studio server or your development server. A PID in `server.json` can be stale. |
| Concurrent edit | Copy pending edits, refresh and retry against the latest revision. JSON writes require the revision you read. |
| Stale `write.lock` | Stop all writers and verify the recorded process has exited before removing the lock. |
| Invalid workspace | Preserve the damaged file and restore a known good backup with the same permissions. Writes replace the complete file atomically. There is no automatic migration. |

## Development

Run `npm ci` in the source checkout for development. The build starts at `src/cli/entry.ts`. The skill, terminal command and npm use the same executable at `skills/project-trail/scripts/trail.mjs`. Rebuild and include it with changes to the CLI, server or Studio. A running Studio keeps its loaded code until restarted.

| Command | Purpose |
| --- | --- |
| `npm run trail -- help` | Show the bundled CLI commands. |
| `npm start` | Run `trail open` and print the local URL. Studio runs in the background and is reused on subsequent calls. |
| `npm run build:skill` | Compile the interactive Studio and embed its assets in the skill's standalone JavaScript entry point. |
| `npm run build` | Build the static preview in `dist/` and refresh the bundled skill. |
| `npm run dev` | Run Studio in the foreground. Stop with Ctrl+C. |
| `npm run check` | Type-check, build both outputs and run tests with synthetic inputs. No model or private snapshot required. |
| `npm test` | Rebuild the skill, then run the Node test suite against the current code. |
| `npm run preview` | Serve the static build after stopping the dev server. Preview shows startup guidance only. |
| `npm run format` | Format source, tests and configuration. |

See the [product brief](product.md), [design notes](design/README.md) and [design PDF](design/Project-Intentions.pdf). The [standalone HTML](design/index.html) contains private historical prompts. Keep it local. Studio neither serves it nor includes it in the build.

### Ollama and intention analysis

**Keep reviewed intentions.** In a read-only trial with local Ollama `gemma4:e4b`, the improved prompt recovered one more decision than a short prompt but lost two supporting details overall. If you use Gemma for a draft, give it the evidence for one known goal and check the decision, the constraint that changes the next action and any claim of delivery before saving.

#### Can a reader recover the decision?

For six selected intentions per group, both prompts received the same cited human messages, one intention per call. Gemma never saw the saved answers. The improved prompt asked it to trace changes in the goal, check for reversals and distinguish requests from results. A separate reviewer saw the two drafts and the text visible in Studio in random order, with the methods hidden.

| Decisions recovered | Short prompt | Improved prompt | Studio |
| --- | ---: | ---: | ---: |
| Agent World | 5/6 | 4/6 | 6/6 |
| PeekPal | 1/6 | 3/6 | 4/6 |
| Shiqu | 3/6 | 3/6 | 5/6 |
| **All groups** | **9/18** | **10/18** | **15/18** |

The reviewer scored supporting details separately. The short prompt preserved **7/17**, the improved prompt **5/17** and Studio **12/17**. One check lacked evidence and was excluded for all three. For example, both drafts mentioned duplex printing. Only Studio preserved the page order needed to bind the booklet, with pages 1 and 3 on the front and 2 and 4 on the back.

One improved response reached the 800-token limit and counted as a miss. Across the 17 completed pairs, the scores were 8, 10 and 14 decisions respectively. Each prompt ran once per case. The library also benefited from earlier reviews and other evidence. This small sample cannot establish a reliable advantage for either prompt.

#### Can Gemma find the intentions itself?

In a separate first pass, Gemma received chronological batches without the saved groupings. The [scorer](../scripts/score.ts) paired drafts with library rows one-to-one at a citation F1 of at least 0.5. A match measures shared sources. A draft can cite the right messages and still miss the decision.

| Group | Messages processed | Gemma drafts | Matches / eligible library rows |
| --- | ---: | ---: | ---: |
| Agent World | 107/107 | 10 | 5/52 |
| PeekPal | 384/384 | 25 | 10/49 |
| Shiqu | 2,532/4,094 | 147 | 8/91 |

The shared 20-minute limit ended the Shiqu run early. Only 91 of its 263 active intentions had all their citations in the completed batches. The score applies only to those 91. The trial did not consolidate across batches. Gemma’s review of Agent World and PeekPal proposed 32 additions, all with existing titles. No corrections were applied.

This study used saved library revision 109 and left the library unchanged. The commands below run the earlier PeekPal Mac study on a different sample.

### Historical imports and benchmarks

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
