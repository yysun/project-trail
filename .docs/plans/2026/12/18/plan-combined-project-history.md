# Combined project history

Git base 2cdbc93975118d72f91b31b5aacc3eeb0fb009e4. Existing benchmark work including the unrelated README addition stays outside this story. No docs index exists.

Use the earlier local trial as feasibility evidence. Read only top-level JSONL in conventional Claude project folders for verified roots. Guard against encoded path collisions, cross-project cwd changes and symlinks. Permit in-project directory changes. Use explicit human origin, verified command input and linked AskUserQuestion results, conservative gaps for unsupported shapes. Earlier findings predict 5 prompts in PeekPal, 85 prompts, 8 commands and 10 answers in Project Manager. Keep commands as requests, answers as replies. No speculative legacy transcript support.

Reuse Evidence, the existing ID hash and revision-checked ingestion. Prefix Claude chat IDs and use stable record identities. Present combined history by time, undated last, without changing stored Codex citations. No one-way format or CLI removal. Older code can read the same sources. Rollback stops collection and preserves collected evidence. Codex remains required. Missing Claude history is normal. Unreadable files fail before writing. No permanent copies of trial data. Budget two CLI imports and one count-only inventory per project plus troubleshooting, no inference.

## Phased Tasks

### 1. Scoped local evidence
- [x] Implement the streaming Claude reader and focused synthetic tests for provenance, filtering, project boundaries, duplicates, malformed rows and answer linkage.
### 2. Combined history
- [x] Share checkout roots and combine both readers for CLI and count-only inventory, retaining Codex-only snapshot comparison. Exercise combined refresh, absence, citations and conflicts through the CLI.
- [x] Update README and skills/project-trail/SKILL.md with source, privacy and coverage limits.
### 3. Verification
- [x] TT run npm run check.
- [x] ET run .docs/tests/test-combined-project-history.md and record aggregate evidence.

AR risk: non-low — private transcripts and persistent citations.
AR review round: 1; reviewer: new
AR passed: no blocking architecture flaws
SS 6fd66a2 — three focused reader tests and type checking passed.
SS 9768e4c — type checking and all 11 focused history and workspace tests passed.

CR risk: non-low — private transcripts and persistent evidence.
CR review round: 1; reviewer: reused
CR passed: no major findings

TT on macOS, Node 22.23.4, Codex CLI 0.178.0. npm run check passed type checking, all 42 tests and Vite build. The suite includes the isolated CLI fixture in ET scenario 1.
