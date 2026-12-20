# Evidence for ProjectTrail

Use only the requested scope. A supplied packet replaces live reads unless supplementation was requested. For chat-only requests skip repository access. Page truncated results, retain locators across chunks and report sources, cutoff, skipped members and coverage gaps. Keep all processing local to the authorized host.

## Chat and saved work

- For each selected project, use `trail history list PROJECT` for saved evidence or `trail history read PROJECT` for an authorized fresh import, including linked folders.
- On import, check each provider's `status`, skipped sessions, gaps and undated messages. Local Codex (App Server then CLI) and Claude Code transcripts (`claude:` IDs) are independent. Use available evidence if one fails. Saved citations may survive an outage. If both fail, report the failed refresh, limit personal work to a saved preview and handle team requirements separately.
- Distinguish saved date repairs (`backfilled`) from current scan recovery (`providers.codex.timestamps.recovered`). Leave undated order unknown. Use CLI deduplication and original IDs. Match by provider, chat, turn and item. Reconcile numeric Codex snapshot IDs only for a unique two-way match on project, kind, normalized text and minute. Keep ambiguous records and separate requests distinct.
- For analysis from the library, inspect `trail intention list SCOPE` and relevant `trail intention show ID` records, including shared sources, decisions and full supporting evidence. Treat prior summaries as hypotheses. Keep alternate drafts separate.

## Conversation context

For analysis, refresh or review with local chat access, run `trail --review-context PROJECT` per selected member. This read-only scan returns private messages in source order within each chat. Keep the relevant exchanges intact for the independent reviewer, including interim assistant responses, final answers and subsequent user corrections. Match human IDs to saved sources. Only saved human IDs are citable in structured fields.

For packet-only work use both roles as supplied. For saved-only or human-only work skip the scan. Saved `reply` means a **human** answer. If assistant turns are absent, excluded or unavailable, report the coverage limit. Do not infer agreement or a clean conversation from gaps. Check provider status and preserve chat, turn and item locators. Keep tool output and hidden reasoning out.

## Discovery sources

Gather evidence from **every selected member** before drawing conclusions. During discovery never list, search or read Done reports or Git history. Set delivery records in a mixed packet aside.

1. Anchor personal aims in human requests and replies, including brief answers in context. Use assistant replies to interpret the exchange. They cannot establish a goal, user decision, acceptance or delivery. Exclude generated context and unverified messages. Separate quotations from the speaker's position.
2. Unless excluded, use current folders from `trail project list`. Scan regular Markdown filenames and headings under `.docs/reqs/` for each member. Skip missing and historical folders, symlinks anywhere on the path and nested checkouts. Handle selected members separately. Never search parents or unselected neighbors. Read relevant problems, constraints, non-goals, checks and superseding revisions. Without requirements use chat alone.
3. Use requirements to find overlooked messages across members. Unless restricted to personal goals, include clear requirement-only outcomes as team goals even for members without chats. Identify the beneficiary, owner and defining check. Follow later corrections and explicit removals. A checked criterion or reported quote proves neither delivery nor approval.

## Consolidate by outcome

Group attempts, fixes, reversals and coordinated work across members when one check settles them. Split outcomes that can succeed independently, even inside one request. Enrich a matching personal goal with team context. Reuse saved IDs by scope, intent and evidence, including renamed goals. Label team-only titles in their language, e.g. `[Team] Run concurrent chats` or `【团队】并行处理多段聊天`. Preserve explicit titles.

Give a supported founding idea a visible place under **Product direction**, naming the distinctive behavior. Keep packaging and cleanup separate. Trace forks and transfers with dated evidence. Shared names alone cannot establish continuity. Support principles with explicit intent or repeated choices and check exceptions.

For discovery alone, return the scoped goals, evidence and gaps here.

## Verify delivery

For each established goal, identify the check and relevant members. Compare chat and requirements with **both** matching Done reports and local Git messages by default, including open goals, goals without requirements and single-field refreshes. Reuse this evidence across title, current position and history. For a specific verification request, answer only that claim. Delivery records never create goals.

- Search selected roots and real project subfolders recursively, including hidden containers like `.projects` and `.tests`. Look for `.docs/done/` and local `.git` entries independently at each level, even below empty containers. Skip symlinks, dependency caches, generated copies and review fixtures. Deduplicate overlapping resolved paths under the most specific registered owner. Otherwise cite member and relative subfolder. Include an enclosing selected checkout for a report-only descendant when relevant. Leave registration and groups alone.
- **Done** — Target Markdown by story, outcome or date. Read the exact result, environment, revision, failures and follow-ups. Limit a pass to the recorded checks.
- **Git** — Use only a checkout with its own non-symlink `.git` file or directory. Set `GIT_NO_LAZY_FETCH=1` for all Git commands. Confirm `git -C "$root" rev-parse --show-toplevel` resolves to that folder. Pin HEAD and look up a known local hash or filter messages, for example:

  ```sh
  export GIT_NO_LAZY_FETCH=1
  head=$(git -C "$root" rev-parse --verify HEAD) &&
    git --no-pager -C "$root" log --no-notes --regexp-ignore-case --fixed-strings \
      --grep="$term" --format='%H %cI %B%x00' "$head" --
  ```

Avoid full inventories and unfiltered logs. Check later reversals and parallel versions. Count duplicate reports and cherry-picks once. Record each source per goal with member, relative path or hash, or distinguish excluded, unavailable and searched without a match. Check each allowed source even if the other is missing. Report inaccessible roots and shallow history. A commit records a change. Attribute tests to the relevant revision. Deployment needs separate evidence. Preserve the last supported result, later corrections and remaining uncertainty.
