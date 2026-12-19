# Codex App Server first, with CLI fallback

## Summary

ProjectTrail reads Codex history through the running local App Server and retries through the CLI if needed. Claude Code transcripts import independently. The CLI reports coverage for each source so a missing reader is distinguishable from an empty project.

## Verification

VR risk: non-low — History imports affect saved evidence.
VR review round: 1; reviewer: new

- **App Server first — complete.** A synthetic server verified message retrieval without starting the Codex CLI.
- **CLI retry — complete.** A dropped socket triggered a fresh CLI scan and discarded partial socket results. Both attempts share a two-minute limit.
- **Independent imports — complete.** CLI tests covered each provider alone, combined reads, stable citations, repeat imports and coverage diagnostics. With both unavailable, the command failed before writing. Saved revision and evidence stayed unchanged.
- **Documentation — complete.** The README lists all four prerequisites as alternatives and explains local history, fallback and unavailable sources.

`npm run check` passed all 81 tests with Node 22.23.4 using the original `bin/trail.mjs` entry point. Verification used the requested outcomes directly. No separate requirements, plan or E2E spec existed for this implementation.

VR passed: all acceptance criteria complete

## Notes

An import uses the local Unix socket when available. The fallback requires a working `codex` command. Existing citations remain available when a source goes offline. No library migration is required.
