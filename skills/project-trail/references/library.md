# Library and Studio

## Projects and groups

Register only a selected folder with `trail project add PATH [NAME]`. For “put Mac and Server under PeekPal”, create the group with both project IDs or add missing members to the existing group. Removing a member or ungrouping keeps its evidence.

Studio's Projects page shows saved projects and folders discovered from local Codex and Claude Code metadata. Counts include human requests and replies and chats containing them. Green cards have saved intentions. Discovery alone registers nothing and imports no chats. Saving a group registers selected discovered folders. Use `trail project list` for registered IDs.

## Manual changes

Use `trail intention create PROJECT TITLE [SOURCE...]` for a new goal. For corrections, read `trail intention show ID` and send JSON on stdin to `trail intention edit ID`. For example, after an explicit pause request, send `{"revision":7,"action":"pause","note":"Wait for hardware"}`. Use the revision just read. Include `title` only to change it. On conflict, reread and reconcile before retrying.

A merge keeps the first ID and decision. A split creates a related goal with selected messages and keeps the original citations. Verify changes by ID.

## Print or export PDF

1. Open the requested scope with `trail open ID`. Use the group ID for a group even if a project shares its name.
2. Choose **Export PDF**. Verify the name and count against all active intentions, regardless of board filters. Expect no alternate drafts or raw prompts. Keep the automatic timeline, up to 12 calendar months or eight other columns.
3. Choose **Print / Save as PDF**, A4, browser headers and footers off. For PDF use **Save as PDF** or capture that preview with print styles and CSS page size. If printing is unavailable, reopen the same local URL in a print-capable browser and select **Export PDF** again.
4. Summaries and decisions may be sensitive. Save locally to the requested path or a private folder outside tracked and served files. Open the PDF and check scope, timeline and page breaks before linking it. If only a preview is available, share the Studio link and remaining print steps.

## Historical folders

Leave missing folders with human messages in **Archived projects** until a move, rename or worktree is verified against local Git history, repository identity and original path. A similar name, shared remote or missing path alone is insufficient. Defer ambiguous matches to the user.

Review the mapping, then use **Link to project** or send JSON on stdin to `trail project link-history` with the current `revision` and a `links` array of absolute `from` (missing) and `to` (current) paths. A returning path suspends the link. Linking changes scope only. Unlink in Studio to correct mistakes without losing evidence or decisions.

## Legacy imports

Only on explicit request, run `trail project import-peekpal` for the Mac sample or `trail project import-analysis CHECKOUT_PARENT` for one-time migration of the original eight repositories into an empty library. Both require the original ProjectTrail checkout as working directory, an explicit absolute `TRAIL_SNAPSHOT` and the original local Mac draft. Never run at startup. Keep curated histories, alternate drafts and manual decisions distinct. Inspect shared citations with `trail intention show ID`.
