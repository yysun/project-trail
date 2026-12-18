# ProjectTrail

Follow an idea across AI coding sessions and repositories, from the first request to the decision that stands today.

[Product brief](docs/product.md) · [Design and evidence](docs/design/README.md) · [Standalone prototype](docs/design/index.html)

## Install for your account

Run once from the ProjectTrail checkout with Node.js 22.18+ on the 22.x line, or Node.js 24+, and npm. These macOS commands link the executable and skill without copying private history or publishing a package. Keep this checkout and its dependencies in place. Ensure `~/.local/bin` is on PATH. If either destination already exists, check where it points before changing it.

```sh
npm ci
mkdir -p "$HOME/.local/bin" "$HOME/.agents/skills"
ln -sh "$PWD/bin/trail.mjs" "$HOME/.local/bin/trail"
ln -sh "$PWD/skills/project-trail" "$HOME/.agents/skills/project-trail"
trail help
trail open
```

Start a new Codex session in any repository and try “Use $project-trail to group these two folders under PeekPal and open it.” The checkout also provides the skill under `.agents/skills` and supports `npm run trail -- help` without installation. To uninstall, check the links with `ls -ld` and use `unlink` on just those two links. This preserves the library.

Open [Projects](http://127.0.0.1:43173/#projects) at `/`, `#trail` or with `trail open`. The home page shows registered projects first, then other local folders found in Codex and Claude Code. Each card shows the providers and saved intention count, including shared histories. Draft counts appear separately. **No intentions** means there is no saved analysis or manual intention for that folder. Browsing never starts analysis.

Use **Add group** or drag a card onto another project or group. Saving registers only the new folders you selected. Search by name or provider. Studio remembers the Projects search in this browser for each library until you clear it. `trail project list` lists registered projects only. [All intentions](http://127.0.0.1:43173/#trail/intentions) spans those projects. When no local folders are available, run `trail project add .` in the project directory.

Green cards have saved intentions. The Codex and Claude Code rows count locally readable user messages and the distinct chats containing them for that folder. Studio reads the local Codex user-message index and top-level Claude Code transcripts without running either app. It sends only totals to the cards. Only human requests and replies count toward activity and provide evidence for inferred intentions. Assistant output, tool results, ambient context alone and chats of unknown origin are excluded. Stored citations remain accessible in intention details and through `trail history list PROJECT`. The local folder totals can differ from an explicit history import, which checks registered worktrees and scopes Codex to the current account.

Studio checks the local Codex index (`state_5.sqlite` project roots and interactive thread folders), Claude Code project keys, history paths and the first working directory in each top-level transcript. It combines folders by real path, separates missing folders from live projects and caches discovery for 30 seconds. A missing or incompatible index, a moved checkout or unreadable metadata can leave gaps. Discovery uses the Studio process’s local provider directories, even with a separate TRAIL_HOME. Folder names and provider labels are visible locally. The browser gets no provider settings or absolute discovery paths.

Open a saved project or group to browse intentions by aspect and category. Filter a group by project or outcome. **Across** compares the whole category, including other outcomes. The timeline counts dated prompts for each intention and marks the last active period with a filled circle. Longer histories use months, quarters or years. Each row shows its exact date range, and undated prompts stay separate. Shared prompts can appear on multiple rows but count once in the header. **Source prompts** searches saved evidence. When a scope has both intentions and alternate drafts, select **Drafts** to inspect the alternate grouping.

[Examples](http://127.0.0.1:43173/#examples) loads the separate snapshot. Opening it never adds projects to your library. In [Agent World](http://127.0.0.1:43173/#group/agent-world), select **Superseded** and follow the YAML requirement to `world.json`. In [PeekPal](http://127.0.0.1:43173/#group/peekpal), choose **Trace handoff** to check what reached the server and what remains unverified on the display.

**Keep the app and its build local.** Both contain real prompts from the eight sample projects. Browsing never imports chats or makes model calls. In the examples, only group names, IDs and membership are saved in the browser. Groups saved under the standalone prototype or port 43172 stay separate from the app on port 43173.

Project and group links use lowercase names with spaces replaced by hyphens. For example, `#agent-world` opens the example project and `#group/agent-world` opens the group. Local links use `#trail/project/mac` and `#trail/group/peekpal`. If two names produce the same link within a category, the app adds the ID to distinguish them. Old ID links still work. After renaming a group, copy its new link to update name-based bookmarks.

## Manage your workspace

The [ProjectTrail skill](skills/project-trail/SKILL.md) follows the Project Manager workflow. The host interprets requests and uses a CLI. The web app and CLI share [TypeScript operations](src/core/trail.ts) and a private file. No MCP server, database setup or background analysis is required.

Run these commands from any directory, substituting your actual project paths. Relative paths resolve from that directory. Changing repositories never registers a project or changes the library.

```sh
trail project add ../mac Mac
trail project add ../server Server
trail group create PeekPal Mac Server
trail intention create Mac 'Resume playback'
trail intention list PeekPal
trail open PeekPal
```

`trail open` prints a scoped browser link. It checks the recorded server first, even if you changed directories or set a different port. If no matching server answers, it checks TRAIL_PORT (default 43173) and starts Studio there when free. If another service or library owns that port, choose a free one with `TRAIL_PORT=43200 trail open`. Later opens reuse the live server without the override. For foreground operation use `npm run dev` in this checkout and stop with Ctrl+C. The static build and preview offer an explicit Examples link and have no library access.

- Use `trail help` for all commands. Group membership never owns evidence. A merge retains the first decision and links the original intentions. A split copies selected references to a new goal.
- For an existing local draft, `trail project import-peekpal` copies the validated PeekPal Mac snapshot and proposals once as a separate project. It leaves the file untouched. No provider is called.
- Only `trail history read PROJECT` imports user messages from **both local Codex and Claude Code histories** into this library. It needs a registered Git checkout and the signed-in Codex App Server. Claude Code need not be installed. The Codex process has a two-minute limit. Imports over 20,000 collected messages (including Codex reports counted before filtering) are rejected. Earlier evidence remains even if a thread disappears. The read, `history list` and `intention show` print private text. Keep outputs local.
- Ask the host to analyze a selected project when you want suggestions. The [skill](skills/project-trail/SKILL.md) explains cited JSON submission and revision checks. The selected host sees that evidence. The CLI never launches inference. An explicit decision and any corrected title survive subsequent proposals. User messages cannot verify delivery.
- The browser polls every two seconds. If another edit wins, copy unsaved changes before cancelling the form and reviewing the latest version. Arbitrary path registration, chat imports and proposal submission stay outside the browser API.

### Preserve the existing analysis

This checkout includes a one-time CLI migration for the original eight sibling repositories. From the ProjectTrail checkout, `trail project import-analysis ..` requires an empty library, those eight Git checkout roots, the original snapshot and the saved 66-proposal Mac draft. It validates and publishes one private workspace. A missing input or nonempty library stops the operation. Do not clear a library to rerun it.

The migration keeps 375 historical messages in their original projects. Each of the 62 curated histories appears once across its participating projects. The outcome project owns its editable proposal. Historical steps and shared references stay attached to the record. The 66 Mac drafts use the same evidence and are labelled separately. Historical outcomes and model proposals never create personal edits. Later library changes leave the examples and input files alone. A fresh installation never imports them automatically.

The snapshot uses numeric citations and Toronto minute precision. Later live imports use original chat IDs and can include the same prompts with different formatting. Existing references remain valid when comparing the two sources. Use `trail intention show ID` for a shared history's complete evidence.

### Historical folders

Open the historical folder summary on Projects. **Archived projects** lists missing folders with identifiable human messages. Search by folder name, choose **Link to project** and select the current checkout. Check the repository history or worktree association first. Similar names alone are ambiguous. **Linked folders** offers **Unlink**. If the original folder returns, its link becomes inactive. Existing evidence and decisions survive unlinking. A missing or unreadable index may limit discovery.

For reviewed batches use `trail project link-history < links.json` with `{"revision":1,"links":[{"from":"/old/checkout","to":"/current/checkout"}]}`. Supply the current library revision and actual absolute paths. The whole batch must pass validation. Both Studio and CLI store only the confirmed path pairs in the user library. A link can point to a discovered folder before registration. Register that checkout to import evidence.

The card combines unique human messages and chats across the current and linked folders. The historical summary includes linked and unlinked activity. Linking does not import messages. The next explicit `trail history read PROJECT` includes the still-missing linked paths. A live message keeps its provider, chat, turn and item identity. The CLI prefers a numeric snapshot citation when the same project has a unique Codex match in both directions by kind, normalized text and minute. The library keeps exact provider IDs in case a later import reveals ambiguity. The CLI reports newly stored IDs in `added` and repaired dates in `backfilled`. The `sources` list deduplicates evidence for analysis. Distinct live messages, different providers and ambiguous matches remain separate. Existing citations still resolve in intention details.

### Reading combined history

Check the `providers` counts for each read. Counts cover the current scan, while `sources` includes previously saved evidence. Codex chat IDs stay unchanged. Claude chats use `claude:<session-id>`. You can cite either or both in one intention. History read and list return dated messages first, then undated messages in stored order. An unknown time cannot establish which decision came last. Codex gaps can also include missing timestamps on agent reports.

When a Codex user timestamp is missing, the [timestamp reader](scripts/codex-time.ts) checks `thread_history_1.sqlite` under CODEX_HOME (default `~/.codex`) read-only. It verifies the thread, turn, item, user message kind and text against the App Server. If that key is absent, only a unique turn and item UUID pair with matching content can supply a date from another thread. No extra messages are imported. Ambiguous matches, invalid times and unavailable or incompatible indexes leave the time unknown.

Run `trail history read PROJECT` again to fill missing dates on matching saved Codex sources. The CLI returns `backfilled` for existing dates filled during this write. Under `providers.codex`, `timestamps.recovered` counts dates recovered in the current scan, `timestamps.alternate` counts the subset matched across threads and `undatedUsers` counts remaining gaps in user dates. Repeating the read can recover the same times while reporting zero backfills. Previously dated sources, citation IDs and decisions stay unchanged.

The [Claude reader](scripts/claude.ts) streams top-level transcript files under `~/.claude/projects/<encoded-checkout>/` for the checkout and registered worktrees. These files are local to the OS user and may span accounts. It checks the original working directory and allows movement into existing subfolders within the same checkout. It collects human text including image captions, slash commands with arguments confirmed in the session queue, and one reply per structured answer linked to AskUserQuestion. It excludes shell actions, attachment bytes, ordinary tool output and subagents. No Claude executable, API key or inference is used.

Missing folders yield zero Claude sessions. Custom storage, older transcripts without origin metadata, moved projects, deleted folders and image-only prompts can leave gaps. Check skipped files and gaps before relying on coverage. Unsupported or malformed rows may be skipped. File read errors or conflicting citations abort the import. Fix the access or source problem and retry. Nothing is sent to a model by these readers.

### Storage and recovery

The first data write creates `~/.project-trail/workspace.json` (format 1). Opening a view alone leaves it untouched. Use an absolute TRAIL_HOME outside any served or tracked folder to isolate workspaces. Keep it private, with mode 0700 for the directory and 0600 for the file on macOS/Linux. Data includes paths and raw evidence in plaintext. Use only on a trusted single-user machine. Local processes can access the loopback API. No remote or multi-user access is supported.

The running server records its PID, port, loopback URL, process start time and library identity in `~/.project-trail/server.json`. TRAIL_HOME overrides the directory for both files. The CLI checks the live library identity and constructs a loopback address from a validated port. After a crash the record may remain. The next successful open repairs it. To rediscover a custom listener if its record is missing or damaged, supply its TRAIL_PORT once. Unsafe file permissions or symbolic links are rejected.

A background server runs until stopped. Check the listener with `lsof -nP -iTCP:43173 -sTCP:LISTEN` using the actual port. Confirm the process belongs to this checkout before stopping it. A saved PID alone is insufficient.

Writes check the revision while holding an exclusive lock and atomically rename a complete file. Back up the file privately. If a crash leaves `write.lock`, stop all writers and confirm the recorded PID has exited before removing that lock. If data fails validation, preserve the damaged file and restore a known good backup with the same permissions. There is no automatic migration. Each operation reads the entire workspace, so keep it small.

## Development

The app uses strict TypeScript, browser DOM APIs and Vite. Edit the interface in [index.html](index.html), [src/main.ts](src/main.ts) [src/workspace.ts](src/workspace.ts), [src/examples.ts](src/examples.ts) and [src/style.css](src/style.css). [src/history.ts](src/history.ts) connects intentions to evidence and keeps shared histories intact across project filters.

[scripts/snapshot.ts](scripts/snapshot.ts) reads the two embedded JSON objects in the standalone prototype for Vite and the tests. If their declarations change, update the reader and rerun the checks. The standalone HTML still opens directly without npm.

| Command | Purpose |
| --- | --- |
| `npm run check` | Type-check, run the tests and build into `dist/`. |
| `npm test` | Check snapshot coverage, source links and the four decisions from the product brief. |
| `npm run preview` | Serve the build locally after stopping the dev server. |
| `npm run format` | Format app code, tests and configuration. |

The tests check the evidence available to the reader. The [15-second reader trial](docs/product.md#what-to-validate-next) still needs a returning developer.

## Local history experiment

The local history and Ollama commands run independently of the browser. Neither writes a transcript or analysis cache. Keep their output local.

- `npm run history -- ../peeky-pal` counts both local histories without updating your library. Replace the argument with another checkout root for its inventory. Only the sibling PeekPal Mac checkout gets the Codex-only snapshot comparison. The command prints counts. [The reader](scripts/codex.ts) returns text and source IDs in memory and never invokes a model.
- `npm run benchmark` sends **only the frozen Mac sample** to a trusted local Ollama server at `127.0.0.1:11434`. It requires the local `gemma4:e4b` model. It does not install models, start a server, switch providers or read live chats. The first stdout line after the npm banner is the summary. Further lines show candidate numbers, matching reference numbers, limited topic keywords and snapshot prompt IDs. Progress goes to stderr.
- `npm run check` uses synthetic fixtures for external services. It requires neither Codex history access nor an Ollama server.

The Codex reader uses current-account indexed history, including archived threads, and exact working directories for the checkout and registered worktrees. It requests user-originated, unattached CLI and desktop/editor threads, then pages through turns without resuming them. It depends on Codex CLI 0.178.0 protocol fields, including experimental attachment metadata. Deleted, unindexed, cloud-only, removed worktree and subdirectory histories may be absent. Read errors stop the run. Check skipped threads and message gaps before relying on counts. The comparison requires a unique time, author kind and normalized text match at Toronto minute precision. A same-minute candidate with different wording stays unmatched.

The benchmark gives Gemma numbered messages from each chat, then asks it to combine matching goals across batches. A truncated extraction is split in half. Every inference request, including a discarded attempt, counts toward 30 calls and a 15-minute run limit. Invalid citations are counted and removed from source sets. Only after inference does [scoring](scripts/score.ts) use curated histories. It greedily pairs the largest source-set F1 scores first (minimum 0.5, one-to-one). IDs in diagnostics use the snapshot numbering. Reference numbers start at one in Mac track order.

A match measures overlap in cited evidence. Read the source before treating it as the same goal. Explicit acceptance requires the matched reference’s acceptance prompt. This user-message-only sample cannot certify implementation, so any positive verification claim is unsupported.

### Compare Codex with local Gemma

`npm run benchmark:codex` is **remote and opt-in**. It sends the frozen 202 Mac messages to OpenAI through the signed-in ChatGPT Codex CLI, then sends the resulting numbered candidate titles for consolidation. It consumes subscription usage. Run it only when authorized to send this private sample. The default `npm run benchmark` remains local.

Use Codex CLI 0.178.0 with ChatGPT sign-in and access to `gpt-6.3-astra`. The command checks the ordered sample digest, excludes API credentials and alternate endpoints from the CLI environment, and runs ephemeral read-only calls in empty temporary directories with only a response schema. An unexpected event, failed call or invalid result stops scoring. No fallback runs.

The prompts, source IDs, response schemas, merge checks and scorer are shared. Codex receives the task and data together on stdin, uses low reasoning effort and includes CLI startup in elapsed time. Ollama receives separate system and user messages and runs with thinking off. Compare the workflows on this sample. These results cannot isolate model quality from runtime differences.

### Test grouping across the whole project

`npm run benchmark:project` uses the same **remote, subscription-only** Codex setup. It sends the pinned 202 Mac messages to OpenAI twice. The first call groups original messages across the 11 numbered chats. The second receives the same messages plus the frozen predicted groups and judges acceptance and verification independently. No reference labels are sent. Run only with authorization for both transmissions.

Each call has a 180-second limit. A missing or duplicate judgment prevents scoring. Out-of-group citations count as invalid. The scoring rules match `npm run benchmark:codex`. A group can clear the overlap threshold with evidence from only one chat, so inspect the matched source IDs for continuity across chats.

### Local Codex draft for the frontend

`npm run analyze:peekpal` sends the pinned 202 PeekPal Mac messages to OpenAI twice through the signed-in ChatGPT Codex CLI. It consumes subscription usage. Run only when authorized to send this private sample. It uses the [detailed grouping prompt](scripts/draft-prompts.ts) and adds summaries and cited decisions in the second pass. The benchmark commands keep their original prompts.

After validation, the command replaces `.local/peekpal-mac.json` atomically. The file is Git-ignored, private to this checkout and contains generated text and source IDs. Keep it local. A new run can produce different groups and IDs. The original messages stay in the existing snapshot.

Import the typed [draft](src/peekpal-draft.ts) from a local Vite view. This reads existing data without model access. It returns `null` when there is no local draft or in a production build. The curated interface remains the default.

```ts
import { peekpalDraft } from './peekpal-draft.ts';

const intentions = peekpalDraft?.intentions ?? [];
```

Each intention has an ID scoped to this run, an area, category, title, summary, source IDs and chronological `sources`. Each source includes its message ID, text, timestamp, chat, session index and clarification flag. Use `decision.source` to open the evidence for `decision.text`. A non-null `decision.accepted` is a model-suggested acceptance message ID. Null means unconfirmed. `decision.verified` stays null because user messages cannot verify delivery. Render generated and source text as plain text with `textContent`. Keep model claims distinct from curated outcomes.
