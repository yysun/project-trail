# ProjectTrail

English · [简体中文](README.zh-CN.md)

When you vibe-code with an AI agent, requirements take shape across chats. You ask for a feature, try a version, and revise what you want. By the next session, the original ask, the change of mind, and the final decision may be in three different threads. Which version should the agent build on? What still needs testing?

**ProjectTrail gives each goal a history you can use in the next session.** It calls these goals *intentions* and traces them across local Codex and Claude Code chats and project requirements. For example, a player might start with “resume automatically” and end with “save my place and give me a Resume button.” In Studio, you can see why the plan changed, find the message that changed it, and pick up from the latest decision.

Start with one project and one goal you’d otherwise have to dig through old chats to explain.

## What You Need

Before you start, make sure you use **at least one** of these local tools for your project:

- **ChatGPT app** with Codex (and a running local Codex App Server)
- **Claude app** with local Claude Code transcripts
- **Codex CLI**
- **Claude Code CLI**

*(Regular ChatGPT and Claude web chats aren't supported.)* You'll also need an agent that supports Agent Skills and can run local Node.js scripts (Node.js 22.18+ or 24+).

## Step 1: Install the Skill

Paste this prompt into your agent:

> Install project-trail from GitHub yysun/project-trail.

There's no manual build or global CLI setup required.

## Step 2: Register, Preview and Save One Intention

Open your agent in the project folder you want to review. If it's a Git project, start at the checkout root. Ask the agent to register the folder and preview what it finds:

> Use ProjectTrail to register this folder if needed and import its local chat history. Analyze how the goals evolved and show me a preview of the proposed intentions, with the messages or requirements behind each one. Wait for me to choose which intentions to save.

ProjectTrail uses your messages and any relevant `.docs/reqs/` requirements. If one chat source is unavailable, it can import from the other and report the gap. Add **“chat only”** to use chat evidence alone.

Pick one intention whose history you recognize. Check that the cited messages support it, then ask the agent to save it:

> Use ProjectTrail to save the reviewed intention “Resume playback on demand.” Read it back and show me its saved title and source messages.

Use a title from your own preview. You’ll look for it in Studio next.

## Step 3: Follow One Decision in Studio

**Studio** is ProjectTrail's local web view for reviewing timelines and saving your decisions.

> Use ProjectTrail to open this project in Studio.

Open the local link your agent gives you.

1. Find the title you just saved under **Intentions**. Search by keyword if you need to.
2. Open it and read **How it evolved**. Check **Source messages** on the same page for the original wording.
3. To record a decision, click **Edit intention**. Choose **Accept**, **Pause**, **Abandon**, or **Reopen**, add a note if needed, and click **Save**.

*Seeing chat counts but no intentions?* If you already have a preview, ask the agent to save your selected intention as in Step 2. [Troubleshoot an empty board](docs/reference.md#why-do-i-see-chat-counts-but-no-intentions).

### Read a real example from PeekPal

[![PeekPal report with three red callouts: 1 marks the saved intention, 2 where it stands, and 3 the change from carousel to grid.](docs/images/peekpal-intentions-annotated.jpg)](docs/images/peekpal-intentions-annotated.jpg)

1. **Saved intention.** “Follow several live sessions at a glance” is the goal PeekPal was pursuing.
2. **Where it stands.** The Mac app shows eight sessions side by side. Whether readers can follow all eight at a glance is still untested.
3. **What changed.** PeekPal replaced the carousel with a grid.

To read the original message behind a change, go back to the project board in Studio and choose **Source prompts**. Search for a term from the intention, such as “grid” in this example.

## Go further

[Read the board and troubleshoot empty views](docs/reference.md#read-the-board) · [Trace a decision or verify delivery](docs/reference.md#trace-a-decision) · [Group projects](docs/reference.md#group-related-projects) · [Export a PDF](docs/reference.md#export-a-project-or-group) · [Privacy, storage and recovery](docs/reference.md#storage-and-recovery)

## License

[MIT License](LICENSE)
