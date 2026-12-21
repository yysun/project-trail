# ProjectTrail

English · [简体中文](README.zh-CN.md)

![Project Trail. A trail connects three chats about playback to a decision to save progress and an open question about automatic resume.](docs/images/project-trail-banner.webp)

**ProjectTrail is an agent skill that reads your local Codex and Claude Code chat histories.** It follows each goal across conversations and repositories so you can see what you decided, what’s still open and which messages led to each decision.

ProjectTrail calls each goal an **intention**. For example, you might have agreed to save the playback position but left one question open. Should the app resume automatically when you reopen it?

## Prerequisites

To import project history, use **at least one** of these tools for your Git project.

- **ChatGPT app** with Codex and a running local Codex App Server
- **Claude app** with Claude Code transcripts saved locally
- **Codex CLI**
- **Claude Code CLI**

ProjectTrail reads local Codex and Claude Code sessions. Regular ChatGPT and Claude chats are outside its scope.

## Install the skill

Give this prompt to an agent that supports Agent Skills and can run local Node.js scripts.

> Install project-trail from GitHub yysun/project-trail.

## Pick up a project

Start a new session with your agent in the project you want to review.

> Use ProjectTrail to show me where we left off in this project. What did I decide, and which messages support it?

If you’re using ProjectTrail here for the first time, [ask your agent to analyze past chats](#analyze-past-chats).

## Open Studio

Studio is the skill’s local view for browsing timelines, recording decisions and printing reports.

> Use ProjectTrail to open this project in Studio. If it’s missing, register this folder first.

Follow the local link. On **Projects**, search by project name. Green cards have saved intentions.

1. **Find a goal.** Open a project and search for a phrase like “resume playback”. Use **Add group** to see related projects together.
2. **Review what changed.** The filled circle on the timeline marks the latest activity. Open an intention for its history. When messages are available, **Source prompts** lets you search the original wording.
3. **Save your decision.** Choose **Edit intention** to accept, pause, abandon or reopen the goal. Add a note about what to do next and select **Save**.

### Three intentions from the PeekPal report

PeekPal gained a grid for watching several sessions at once. The second-monitor display became a separate project. The third row shows how a question about tracking individual requests across chats led to ProjectTrail itself.

[![PeekPal PDF excerpt showing the timeline, current status and history of three goals. The first two have no recorded acceptance. The third is marked “Survived · AI inferred”.](docs/images/peekpal-intentions.png)](docs/images/peekpal-intentions.png)

## Why do I see chats but no intentions?

Studio can show chat counts before you’ve saved any goals. Browsing alone doesn’t import messages or run AI analysis.

Choose **New intention** to add a goal yourself, or [ask your agent to find goals in past chats](#analyze-past-chats).

## Try these prompts

Replace **Client** and **Server** with your project names.

### Create a group

> Use ProjectTrail to group Client and Server under Playback and open it in Studio.

### Print or export a PDF

> Use ProjectTrail to export the PeekPal group as a PDF.

Replace **PeekPal** with your saved group name. To [print from Studio](docs/reference.md#export-a-project-or-group), open a project or group and choose **Export PDF** → **Print / Save as PDF**. Select A4 and turn off browser headers and footers.

The report includes all active intentions, even when the board is filtered. Studio chooses the timeline scale automatically. Raw source prompts are excluded.

### Analyze past chats

ProjectTrail can [import history](docs/reference.md#import-history) from either source independently.

- **Codex** — ProjectTrail connects to the running local Codex App Server first. If the connection or read fails, it retries through the Codex CLI.
- **Claude Code** — ProjectTrail reads local transcript files directly. You don’t need Codex or the Claude Code CLI.

If one source is unavailable, ProjectTrail imports from the other and reports the gap. If neither is available, your saved history stays unchanged.

When you request an [intention analysis](docs/reference.md#what-an-intention-analysis-reads), your agent finds goals in chats and available `.docs/reqs/` requirements. A documented team goal needs no personal chat. Team-only titles carry a label in their own language, such as [Team] or 【团队】. Only human messages establish what you personally wanted or accepted.

**How it evolved** preserves the original idea, why it changed, where the assistant misunderstood it and how you responded. Ideas count even if nobody wrote a requirement or built anything. **Outcome** and **Where it stands** are best effort. Unclear directions get the label `Unresolved`. The reviewer checks every label against the visible text. Ask separately to verify delivery against Done reports and Git. Within each topic, the timeline orders personal prompts and team requirements by first date. Ask for chat only to exclude repository evidence.

**One project**

> Use ProjectTrail to read Client’s chat history and suggest intentions. Show the messages behind each suggestion.

**A whole group**

> Use ProjectTrail to analyze each project in Playback, then summarize the group. Why did we want to save playback progress? How did our thinking about automatic resume change?

### Ask about saved work

You can ask follow-up questions without importing more chats.

- Where did we leave off in Playback? Which decisions are still open?
- When did I first ask Client to resume playback? Show me the original request.
- Did I accept resume on launch or just approve the design? Show me the evidence.
- Which goals did I pause in Server, and why?

**Privacy.** Studio saves imported messages in plain text under `~/.project-trail/` by default. When you request an analysis, your agent receives the selected messages.

[History and missing dates](docs/reference.md#import-history) · [Memory extraction research](docs/memory-extraction.md) · [Storage and lock recovery](docs/reference.md#storage-and-recovery) · [Full reference](docs/reference.md) · [Design PDF](docs/design/Project-Intentions.pdf)
