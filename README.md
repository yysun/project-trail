# ProjectTrail

**Where did I leave off?** ProjectTrail helps you find the last decision about a coding project, even when the discussion spans several chats and repositories.

Studio organizes work by goal. Each goal is called an **intention**. For example, “Save my playback position” might be finished while “Resume playback when I reopen the app” is still open.

## Prerequisites

To import project history, use **at least one** of these tools for your Git project.

- **ChatGPT app** with Codex and a running local Codex App Server
- **Claude app** with Claude Code transcripts saved locally
- **Codex CLI**
- **Claude Code CLI**

ProjectTrail reads local Codex and Claude Code sessions. Regular ChatGPT and Claude chats are outside its scope.

## Open Studio

Use npm with Node.js 22.18 or later in the 22.x series, or Node.js 24+. Run these commands in the ProjectTrail folder.

```sh
npm ci
npm run trail -- open
```

Open the link printed in your terminal. Next time, just run `npm run trail -- open`. On **Projects**, search by project name. Green cards have saved intentions.

## Pick up a project

1. **Find a goal.** Open a project and search for a phrase like “resume playback”. Use **Add group** to see related projects together.
2. **Review what changed.** The filled circle on the timeline marks the latest activity. Open an intention for its history. When messages are available, **Source prompts** lets you search the original wording.
3. **Save your decision.** Choose **Edit intention** to accept, pause, abandon or reopen the goal. Add a note about what to do next and select **Save**.

## Why do I see chats but no intentions?

Studio can show chat counts before you’ve saved any goals. Browsing alone doesn’t import messages or run AI analysis.

Choose **New intention** to add a goal yourself, or [ask Codex to find goals in past chats](#analyze-past-chats).

If your project is missing or the button isn’t available, add the project from the ProjectTrail folder. Replace the path and the name `Client` below.

```sh
npm run trail -- project add "/path/to/your/project" Client
npm run trail -- open Client
```

## Try it in Codex

With the [ProjectTrail skill](docs/reference.md#work-from-any-repository) installed, try these prompts. Replace **Client** and **Server** with your project names.

### Create a group

> Use $project-trail to group Client and Server under Playback and open it in Studio.

### Analyze past chats

ProjectTrail can [import history](docs/reference.md#import-history) from either source independently.

- **Codex** — ProjectTrail connects to the running local Codex App Server first. If the connection or read fails, it retries through the Codex CLI.
- **Claude Code** — ProjectTrail reads local transcript files directly. You don’t need Codex or the Claude Code CLI.

If one source is unavailable, ProjectTrail imports from the other and reports the gap. If neither is available, your saved history stays unchanged.

**One project**

> Use $project-trail to read Client’s chat history and suggest intentions. Show the messages behind each suggestion.

**A whole group**

> Use $project-trail to analyze each project in Playback, then summarize the group. What does Server save, what does Client restore, and what still needs checking?

### Ask about saved work

You can ask follow-up questions without importing more chats.

- Where did we leave off in Playback? Which decisions are still open?
- When did I first ask Client to resume playback? Show me the original request.
- Did I accept resume on launch or just approve the design? Show me the evidence.
- Which goals did I pause in Server, and why?

**Privacy.** Studio saves imported messages in plain text under `~/.project-trail/` by default. When you ask Codex to analyze a project, Codex receives the selected messages.

[History and missing dates](docs/reference.md#import-history) · [Storage and lock recovery](docs/reference.md#storage-and-recovery) · [Full reference](docs/reference.md) · [Design PDF](docs/design/Project-Intentions.pdf)
