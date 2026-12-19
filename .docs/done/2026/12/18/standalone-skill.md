# Standalone ProjectTrail agent skill

## Summary

The ProjectTrail skill packages the CLI, Studio and PDF preview in [one executable](../../../../../skills/project-trail/scripts/trail.mjs) alongside the [skill instructions](../../../../../skills/project-trail/SKILL.md). The English and Chinese READMEs introduce the skill through prompts for installation, project review and PDF export. The [history delivery note](app-server-first.md) covers the underlying readers.

## Verification

VR risk: non-low — Packaging changes how every CLI command and Studio session starts.
VR review round: 1; reviewer: reused

- **Skill layout — complete.** The validator passed. `scripts/trail.mjs` is the only executable. The skill has no `package.json` and needs no npm installation.
- **Standalone runtime — complete.** The linked skill ran CLI commands and served interactive Studio without a source checkout or npm installation. Its bundled WebSocket client reached the real Codex v0.179.0 daemon without `codex` on PATH. The empty checkout returned `socket`, `ok` and zero additions.
- **Build and CLI — complete.** npm, tests and installed links use the same bundle. Two builds produced identical hashes. All 82 tests passed on macOS with Node 22.23.4, including the isolated linked-skill test.
- **Printing — complete.** `SKILL.md` covers scope selection, A4 export, privacy and PDF verification. The in-app browser showed Studio and the PDF preview for a synthetic group.
- **Setup — complete.** Both READMEs include the installation prompt and PeekPal PDF example. Local links were verified. Installation from GitHub was not exercised.

VR passed: all acceptance criteria complete

## Notes

An isolated Git archive containing only `skills/project-trail/` passed validation. Its executable registered a temporary project, created a group and retrieved the new intention through that group. The archive, global command and npm command returned identical help.

Node.js remains a runtime requirement. Rebuild with `npm run build:skill` after changing the CLI, server or Studio and include the generated executable with the source changes.
